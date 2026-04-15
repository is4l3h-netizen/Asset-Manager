import { Router } from "express";
import { streamGeminiText } from "@workspace/integrations-openai-ai-server/gemini";
import { db } from "@workspace/db";
import { siteSettingsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAdminAuth } from "../middleware/adminAuth";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();

async function getGeminiConfig(): Promise<{ apiKey: string; model: string }> {
  const [keyRow] = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, "gemini_api_key"));
  const [modelRow] = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, "gemini_model"));
  return {
    apiKey: keyRow?.value || process.env.GEMINI_API_KEY || "",
    model: modelRow?.value || process.env.GEMINI_MODEL || "gemini-2.5-flash",
  };
}

async function getOrgName(): Promise<string> {
  const [row] = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, "org_name"));
  return row?.value || "جمعية ارتكاز لإدارة المخاطر والأزمات";
}

function buildNewsSystemPrompt(orgName: string): string {
  return `أنت محرر صحفي متخصص وخبير في الصياغة الإعلامية الاحترافية.
تعمل في المركز الإعلامي لـ "${orgName}"، وهي جمعية سعودية غير ربحية متخصصة في إدارة المخاطر والأزمات.

قواعد الكتابة الإعلامية:
- استخدم اللغة العربية الفصحى السلسة والدقيقة
- ابدأ بالمعلومة الأهم (هرم مقلوب)
- العنوان: جذاب، واضح، دقيق — لا يتجاوز 12 كلمة
- الملخص (اللِّيد): يجيب على أسئلة من؟ ماذا؟ متى؟ أين؟ لماذا؟ — 2-3 جمل
- الجسم: فقرات قصيرة منظمة، حقائق وأرقام إن أمكن، اقتباسات مناسبة
- التصنيف: حدده بكلمة أو اثنتين (مثال: بيانات، تقارير، فعاليات، مبادرات، شراكات)
- أسلوب مؤسسي محايد يعكس ثقل الجمعية وتخصصها
- تجنّب الحشو والمبالغة والتكرار`;
}

// ─── POST /api/news/ai-generate — streaming article generation ─────
router.post("/news/ai-generate", requireAdminAuth, aiLimiter, async (req, res): Promise<void> => {
  try {
    const { topic, angle, keywords, category, additionalContext } = req.body as {
      topic: string;
      angle?: string;
      keywords?: string;
      category?: string;
      additionalContext?: string;
    };

    if (!topic?.trim()) {
      res.status(400).json({ error: "موضوع الخبر مطلوب" });
      return;
    }

    const [geminiConfig, orgName] = await Promise.all([getGeminiConfig(), getOrgName()]);
    const systemPrompt = buildNewsSystemPrompt(orgName);

    const parts = [
      `اكتب خبراً صحفياً احترافياً كاملاً عن: ${topic}`,
      angle ? `الزاوية الإعلامية: ${angle}` : "",
      keywords ? `الكلمات المفتاحية التي يجب تضمينها: ${keywords}` : "",
      category ? `التصنيف المقترح: ${category}` : "",
      additionalContext ? `معلومات ومعطيات إضافية:\n${additionalContext}` : "",
      `
أخرج النتيجة بهذا التنسيق الحرفي:

##TITLE##
[العنوان هنا]

##SUMMARY##
[الملخص التحريري هنا — 2 إلى 3 جمل]

##CATEGORY##
[التصنيف هنا]

##CONTENT##
[محتوى الخبر الكامل هنا — فقرات منظمة]

##META_TITLE##
[عنوان SEO هنا — أقل من 60 حرفاً]

##META_DESC##
[وصف SEO هنا — أقل من 160 حرفاً]
      `.trim(),
    ].filter(Boolean).join("\n\n");

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    for await (const chunk of streamGeminiText(parts, {
      systemPrompt,
      maxTokens: 4096,
      apiKey: geminiConfig.apiKey,
      model: geminiConfig.model,
    })) {
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("News AI generate error:", err);
    const msg = err instanceof Error ? err.message : "";
    const isQuota = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota");
    const errMsg = isQuota
      ? "نفدت حصة Gemini API المجانية. أدخل مفتاح API خاصاً في الإعدادات > الذكاء الاصطناعي."
      : "حدث خطأ أثناء توليد الخبر";
    if (!res.headersSent) {
      res.status(isQuota ? 429 : 500).json({ error: errMsg, quota: isQuota });
    } else {
      res.write(`data: ${JSON.stringify({ error: errMsg, quota: isQuota })}\n\n`);
      res.end();
    }
  }
});

// ─── POST /api/news/ai-extract-fields — fill fields from content ───
router.post("/news/ai-extract-fields", requireAdminAuth, aiLimiter, async (req, res): Promise<void> => {
  try {
    const { content, title } = req.body as { content: string; title?: string };

    if (!content?.trim()) {
      res.status(400).json({ error: "محتوى الخبر مطلوب" });
      return;
    }

    const [geminiConfig, orgName] = await Promise.all([getGeminiConfig(), getOrgName()]);
    const systemPrompt = buildNewsSystemPrompt(orgName);

    const prompt = [
      title ? `عنوان الخبر المقترح: ${title}` : "",
      `محتوى الخبر:\n${content}`,
      `
بناءً على هذا الخبر، استخرج وأنشئ الحقول التالية بصيغة JSON فقط (بدون أي نص آخر خارج الـ JSON):

{
  "title": "عنوان الخبر الأمثل (أقل من 12 كلمة)",
  "summary": "ملخص تحريري يجيب على من/ماذا/متى/أين/لماذا (2-3 جمل)",
  "category": "التصنيف بكلمة أو اثنتين",
  "metaTitle": "عنوان SEO (أقل من 60 حرفاً)",
  "metaDescription": "وصف SEO (أقل من 160 حرفاً)"
}
      `.trim(),
    ].filter(Boolean).join("\n\n");

    const gemini = await import("@workspace/integrations-openai-ai-server/gemini");
    let fullText = "";
    for await (const chunk of gemini.streamGeminiText(prompt, {
      systemPrompt,
      maxTokens: 2048,
      apiKey: geminiConfig.apiKey,
      model: geminiConfig.model,
    })) {
      fullText += chunk;
    }

    const firstBrace = fullText.indexOf("{");
    const lastBrace = fullText.lastIndexOf("}");
    const rawJson = firstBrace >= 0 && lastBrace > firstBrace
      ? fullText.substring(firstBrace, lastBrace + 1)
      : null;
    if (!rawJson) {
      res.status(500).json({ error: "لم يتمكن الذكاء الاصطناعي من استخراج الحقول" });
      return;
    }
    const fields = JSON.parse(rawJson.trim());
    res.json({ fields });
  } catch (err) {
    console.error("News AI extract error:", err);
    res.status(500).json({ error: "حدث خطأ أثناء استخراج الحقول" });
  }
});

export default router;
