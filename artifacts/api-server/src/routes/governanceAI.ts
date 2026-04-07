import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { db } from "@workspace/db";
import { siteSettingsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

const DOC_TEMPLATES: Record<string, { title: string; prompt: string }> = {
  governance_charter: {
    title: "ميثاق الحوكمة المؤسسية",
    prompt: `اكتب ميثاق حوكمة مؤسسية متكاملاً ومفصلاً للجمعية، يشمل: مبادئ الحوكمة، هياكل الإدارة، مسؤوليات مجلس الإدارة، آليات الرقابة الداخلية، والالتزام بمتطلبات المركز الوطني لتنمية القطاع غير الربحي (NCNP) ونظام الجمعيات والمؤسسات الأهلية السعودي.`,
  },
  board_regulations: {
    title: "لائحة مجلس الإدارة",
    prompt: `اكتب لائحة تنظيمية شاملة لمجلس إدارة الجمعية، تتضمن: تشكيل المجلس، شروط العضوية، صلاحيات المجلس والأعضاء، آلية انعقاد الاجتماعات، نصاب الحضور، التصويت، تعارض المصالح، وأحكام انتهاء العضوية، وفق المتطلبات التنظيمية للمركز الوطني.`,
  },
  risk_management_policy: {
    title: "سياسة إدارة المخاطر المؤسسية",
    prompt: `اكتب سياسة إدارة مخاطر مؤسسية متخصصة للجمعية العاملة في مجال إدارة المخاطر والأزمات، تشمل: إطار تحديد وتقييم المخاطر، مصفوفة المخاطر، أدوار لجنة المخاطر، آليات المراقبة والإبلاغ، وخطط المعالجة، مع مراعاة تخصص الجمعية في هذا المجال.`,
  },
  transparency_policy: {
    title: "سياسة الشفافية والإفصاح",
    prompt: `اكتب سياسة شفافية وإفصاح متوافقة مع اشتراطات المركز الوطني لتنمية القطاع غير الربحي، تتضمن: التقارير المالية السنوية، الإفصاح عن الأنشطة، نشر القوائم المالية، تقارير الأداء، وآليات التواصل مع الجهات المانحة وأصحاب المصلحة.`,
  },
  conflict_of_interest: {
    title: "سياسة تعارض المصالح",
    prompt: `اكتب سياسة واضحة وشاملة للتعامل مع تعارض المصالح داخل الجمعية، تشمل: تعريف تعارض المصالح، حالاته، إجراءات الإفصاح، دور مجلس الإدارة، العقوبات، وآلية التوثيق والإبلاغ، متوافقة مع أفضل الممارسات الدولية ومتطلبات المركز الوطني.`,
  },
  fundraising_policy: {
    title: "سياسة جمع التبرعات",
    prompt: `اكتب سياسة جمع تبرعات متوافقة مع لوائح المركز الوطني لتنمية القطاع غير الربحي وشروط ترخيص جمع التبرعات في المملكة العربية السعودية، تتضمن: حدود الجمع، قنوات التبرع المعتمدة، توثيق التبرعات، الإقرارات الضريبية، وحقوق المتبرعين.`,
  },
  committees_regulations: {
    title: "لائحة اللجان الفرعية",
    prompt: `اكتب لائحة تنظيمية لعمل اللجان الفرعية في الجمعية (لجنة المراجعة، لجنة المخاطر، لجنة البرامج، وغيرها)، تشمل: آلية التشكيل، الاختصاصات، دورية الاجتماعات، آلية الإبلاغ للمجلس، والعلاقة مع الإدارة التنفيذية.`,
  },
  internal_control: {
    title: "سياسة الرقابة الداخلية",
    prompt: `اكتب سياسة رقابة داخلية شاملة للجمعية، تتضمن: أهداف الرقابة الداخلية، مكونات نظام الرقابة (بيئة الرقابة، تقييم المخاطر، أنشطة الرقابة، المعلومات والتواصل، المراقبة والمتابعة)، أدوار المراجع الداخلي، وآلية الإبلاغ عن الاختلالات.`,
  },
  volunteers_charter: {
    title: "ميثاق المتطوعين ولائحة التطوع",
    prompt: `اكتب ميثاق متطوعين ولائحة عمل تطوعي للجمعية، تشمل: معايير قبول المتطوعين، حقوقهم وواجباتهم، التدريب والتأهيل، قواعد السلوك المهني، بيئة العمل التطوعي الآمنة، وآليات إنهاء التطوع، وفق إرشادات المركز الوطني.`,
  },
  annual_report_template: {
    title: "قالب التقرير السنوي للحوكمة",
    prompt: `اكتب قالباً تفصيلياً للتقرير السنوي للحوكمة، يتضمن: رسالة رئيس مجلس الإدارة، هيكل الحوكمة، أبرز قرارات المجلس خلال العام، تقرير لجنة المراجعة، مؤشرات الأداء الحوكمي، والإفصاحات المطلوبة من المركز الوطني.`,
  },
  business_continuity: {
    title: "خطة الاستمرارية المؤسسية",
    prompt: `اكتب خطة استمرارية مؤسسية متكاملة للجمعية بوصفها جمعية متخصصة في إدارة المخاطر والأزمات، تشمل: تحليل تأثير الأعمال، سيناريوهات الأزمات، استراتيجيات الاستمرارية، فرق الطوارئ، خطط التعافي، وبروتوكولات الاختبار الدوري.`,
  },
  crisis_emergency_plan: {
    title: "خطة الطوارئ والأزمات المؤسسية",
    prompt: `اكتب خطة طوارئ وأزمات مؤسسية متخصصة تليق بجمعية رائدة في إدارة المخاطر والأزمات، تتضمن: تعريف مستويات الأزمات، هيكل فريق إدارة الأزمات، بروتوكولات الاستجابة الفورية، التواصل في الأزمات، التعاون مع الجهات الحكومية، وإجراءات التعافي والدروس المستفادة.`,
  },
};

router.post("/governance/ai-generate", async (req, res) => {
  try {
    const { docType, extraContext } = req.body as { docType: string; extraContext?: string };

    if (!docType || !DOC_TEMPLATES[docType]) {
      res.status(400).json({ error: "نوع الوثيقة غير صحيح" });
      return;
    }

    // Fetch org name from settings
    const settingRows = await db
      .select()
      .from(siteSettingsTable)
      .where(eq(siteSettingsTable.key, "org_name"));
    const orgName = settingRows[0]?.value || "جمعية ارتكاز لإدارة المخاطر والأزمات";

    const template = DOC_TEMPLATES[docType];

    const systemPrompt = `أنت خبير قانوني ومتخصص في الحوكمة المؤسسية للجمعيات والمنظمات غير الربحية في المملكة العربية السعودية. تُعِدّ وثائق رسمية للجمعيات المرخّصة من المركز الوطني لتنمية القطاع غير الربحي (NCNP).

الجمعية: ${orgName}
المجال: إدارة المخاطر والأزمات
الترخيص: مرخّصة وفق نظام الجمعيات والمؤسسات الأهلية السعودي

قواعد الكتابة:
- اكتب بالعربية الفصحى السليمة بأسلوب قانوني ومؤسسي رسمي
- اذكر اسم الجمعية "${orgName}" عند الإشارة إليها في المقدمة ثم استخدم "الجمعية" بعد ذلك
- ضع رقماً تسلسلياً للمواد والبنود (المادة الأولى، المادة الثانية... أو البند 1-1، 1-2...)
- أضف تاريخاً للإصدار بصيغة: "الإصدار الأول | ${new Date().getFullYear()} م"
- الوثيقة يجب أن تكون كاملة وجاهزة للاستخدام المباشر
- لا تضع علامات markdown أو تنسيق HTML — اكتب نصاً عادياً منظماً بالعناوين والبنود`;

    const userPrompt = `${template.prompt}${extraContext ? `\n\nملاحظات إضافية من الإدارة:\n${extraContext}` : ""}`;

    // SSE streaming
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("Governance AI error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "حدث خطأ أثناء التوليد" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "حدث خطأ أثناء التوليد" })}\n\n`);
      res.end();
    }
  }
});

router.get("/governance/ai-doc-types", (_req, res) => {
  const types = Object.entries(DOC_TEMPLATES).map(([key, val]) => ({
    key,
    title: val.title,
  }));
  res.json(types);
});

export default router;
