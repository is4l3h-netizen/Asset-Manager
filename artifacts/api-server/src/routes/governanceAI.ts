import { Router } from "express";
import { streamGeminiText, isGeminiConfigured } from "@workspace/integrations-openai-ai-server/gemini";
import { db } from "@workspace/db";
import { siteSettingsTable, governanceSectionsTable, governanceFilesTable } from "@workspace/db/schema";
import { eq, and, asc, desc } from "drizzle-orm";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();

export interface DocTemplate {
  title: string;
  prompt: string;
  section: string;   // Suggested governance section name
  group: string;     // UI group label
}

export const DOC_TEMPLATES: Record<string, DocTemplate> = {
  // ── الحوكمة والهيكل ──
  governance_charter: {
    title: "ميثاق الحوكمة المؤسسية",
    group: "الحوكمة والهيكل المؤسسي",
    section: "وثائق الحوكمة الأساسية",
    prompt: `اكتب ميثاق حوكمة مؤسسية متكاملاً للجمعية يشمل: مبادئ الحوكمة الرشيدة، هياكل الإدارة، مسؤوليات مجلس الإدارة، آليات الرقابة الداخلية، والالتزام بمتطلبات المركز الوطني (NCNP) ونظام الجمعيات الأهلية السعودي.`,
  },
  board_regulations: {
    title: "لائحة مجلس الإدارة",
    group: "الحوكمة والهيكل المؤسسي",
    section: "وثائق الحوكمة الأساسية",
    prompt: `اكتب لائحة تنظيمية شاملة لمجلس الإدارة تتضمن: تشكيل المجلس، شروط العضوية، صلاحيات الأعضاء، آليات الاجتماعات، نصاب الحضور، التصويت، تعارض المصالح، وأحكام انتهاء العضوية وفق المتطلبات التنظيمية.`,
  },
  committees_regulations: {
    title: "لائحة اللجان الفرعية",
    group: "الحوكمة والهيكل المؤسسي",
    section: "وثائق الحوكمة الأساسية",
    prompt: `اكتب لائحة تنظيمية لعمل اللجان الفرعية (المراجعة، المخاطر، البرامج) تشمل: آلية التشكيل، الاختصاصات، دورية الاجتماعات، آلية الإبلاغ للمجلس، والعلاقة مع الإدارة التنفيذية.`,
  },
  conflict_of_interest: {
    title: "سياسة تعارض المصالح",
    group: "الحوكمة والهيكل المؤسسي",
    section: "وثائق الحوكمة الأساسية",
    prompt: `اكتب سياسة تعارض مصالح شاملة تشمل: تعريف تعارض المصالح، حالاته، إجراءات الإفصاح، دور المجلس، العقوبات، وآلية التوثيق والإبلاغ وفق أفضل الممارسات الدولية.`,
  },
  annual_report_template: {
    title: "قالب التقرير السنوي للحوكمة",
    group: "الحوكمة والهيكل المؤسسي",
    section: "وثائق الحوكمة الأساسية",
    prompt: `اكتب قالباً تفصيلياً للتقرير السنوي للحوكمة يتضمن: رسالة رئيس المجلس، هيكل الحوكمة، أبرز القرارات، تقرير لجنة المراجعة، مؤشرات الأداء الحوكمي، والإفصاحات المطلوبة من المركز الوطني.`,
  },

  // ── الشفافية والإفصاح ──
  transparency_policy: {
    title: "سياسة الشفافية والإفصاح",
    group: "الشفافية والإفصاح",
    section: "سياسات الشفافية",
    prompt: `اكتب سياسة شفافية وإفصاح متوافقة مع اشتراطات المركز الوطني تتضمن: التقارير المالية السنوية، الإفصاح عن الأنشطة، نشر القوائم المالية، تقارير الأداء، وآليات التواصل مع الجهات المانحة.`,
  },
  document_retention_policy: {
    title: "سياسة الاحتفاظ بالوثائق وإتلافها",
    group: "الشفافية والإفصاح",
    section: "سياسات الشفافية",
    prompt: `اكتب سياسة احتفاظ بالوثائق وإتلافها تشمل: أنواع الوثائق وفترات الاحتفاظ، آلية الأرشفة الآمنة، إجراءات الإتلاف الآمن، المسؤوليات، والسجلات التي يُحظر إتلافها وفق التشريعات السعودية.`,
  },
  whistleblowing_policy: {
    title: "سياسة الإبلاغ عن المخالفات وحماية مقدمي البلاغات",
    group: "الشفافية والإفصاح",
    section: "سياسات الشفافية",
    prompt: `اكتب سياسة إبلاغ عن المخالفات تشمل: قنوات الإبلاغ الآمنة، ضمانات السرية، حماية مقدمي البلاغات من الانتقام، آلية التحقيق، وضمانات العدالة الإجرائية.`,
  },

  // ── السياسات المالية ──
  financial_regulations: {
    title: "اللائحة المالية للجمعية",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب لائحة مالية شاملة للجمعية تتضمن: الهيكل المالي، صلاحيات الصرف، إجراءات الميزانية، آليات المحاسبة والتدقيق، إدارة الحسابات المصرفية، الضوابط المالية، وآليات المراجعة الداخلية والخارجية وفق معايير المحاسبة السعودية.`,
  },
  financial_procedures_manual: {
    title: "دليل الإجراءات المالية وسياسة الصرف على البرامج",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب دليل إجراءات مالية مفصلاً يشمل: دورة الصرف الكاملة، مستويات الاعتماد، إجراءات العطاءات والمشتريات، سياسة الصرف على برامج الجمعية، إجراءات السلف والتسوية، وآليات الرقابة على التكاليف.`,
  },
  receipts_handling_procedures: {
    title: "إجراءات التعامل مع المقبوضات في الجمعية",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب إجراءات تفصيلية للتعامل مع المقبوضات النقدية والإلكترونية تشمل: الاستلام الآمن، الترقيم والتوثيق، الإيداع المصرفي، الرقابة المزدوجة، تسوية الحسابات، وإجراءات الحالات الطارئة.`,
  },
  receipts_policy: {
    title: "سياسة التعامل مع المقبوضات في الجمعية",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب سياسة شاملة لإدارة المقبوضات تشمل: مبادئ السيطرة الداخلية، صلاحيات التعامل مع النقد، حدود المقبوضات النقدية، بروتوكولات الأمان، وآليات التدقيق الدوري.`,
  },
  investment_policy: {
    title: "سياسة الاستثمار في الجمعية",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب سياسة استثمار متوافقة مع أهداف الجمعية غير الربحية تشمل: أهداف الاستثمار، الأدوات المسموح بها، حدود المخاطر، آلية اتخاذ قرارات الاستثمار، الرقابة والتقارير، والتوافق مع مبادئ التمويل الإسلامي.`,
  },
  donation_redirect_policy: {
    title: "سياسة إعادة توجيه مبلغ التبرع لمشروع آخر",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب سياسة لإعادة توجيه التبرعات تشمل: حالات الإعادة المسموح بها، شروط موافقة المتبرع، آلية الإخطار والتوثيق، الضوابط الشرعية والتنظيمية، وحقوق المتبرعين في الاعتراض.`,
  },
  resource_development_regulations: {
    title: "لائحة تنمية الموارد المالية",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب لائحة تنمية موارد مالية شاملة تشمل: مصادر التمويل المشروعة، استراتيجيات جمع التبرعات، إدارة علاقات المانحين، الوقف المؤسسي، الشراكات التمويلية، وضوابط قبول التبرعات وفق متطلبات ترخيص جمع التبرعات.`,
  },
  fundraising_policy: {
    title: "سياسة جمع التبرعات",
    group: "السياسات المالية",
    section: "السياسات والإجراءات المالية",
    prompt: `اكتب سياسة جمع تبرعات متوافقة مع ترخيص جمع التبرعات ولوائح المركز الوطني تتضمن: حدود الجمع، القنوات المعتمدة، توثيق التبرعات، وحقوق المتبرعين.`,
  },

  // ── إدارة المخاطر والامتثال ──
  risk_management_policy: {
    title: "سياسة إدارة المخاطر المؤسسية",
    group: "إدارة المخاطر والامتثال",
    section: "إدارة المخاطر",
    prompt: `اكتب سياسة إدارة مخاطر مؤسسية متخصصة للجمعية العاملة في إدارة المخاطر والأزمات تشمل: إطار تحديد وتقييم المخاطر، مصفوفة المخاطر، أدوار لجنة المخاطر، وخطط المعالجة.`,
  },
  risk_assessment: {
    title: "تقييم المخاطر المتأصلة والكامنة",
    group: "إدارة المخاطر والامتثال",
    section: "إدارة المخاطر",
    prompt: `اكتب تقرير تقييم مخاطر مؤسسي يشمل: منهجية التقييم، تحديد المخاطر المتأصلة (Inherent Risks) لكل عملية، الضوابط الموجودة، المخاطر الكامنة (Residual Risks) بعد الضوابط، مصفوفة 5×5 للتقييم، وخطة المعالجة ذات الأولوية.`,
  },
  aml_cft_policy: {
    title: "سياسات الوقاية من غسل الأموال وتمويل الإرهاب",
    group: "إدارة المخاطر والامتثال",
    section: "الامتثال والمخاطر",
    prompt: `اكتب سياسة وقاية شاملة من غسل الأموال وجرائم تمويل الإرهاب (AML/CFT) للجمعية غير الربحية تشمل: مؤشرات الاشتباه، إجراءات العناية الواجبة (KYC)، آلية الإبلاغ لوحدة التحريات المالية، تدريب الموظفين، ومراجعة العمليات المشبوهة وفق متطلبات هيئة الرقابة المالية السعودية.`,
  },
  internal_control: {
    title: "سياسة الرقابة الداخلية",
    group: "إدارة المخاطر والامتثال",
    section: "الامتثال والمخاطر",
    prompt: `اكتب سياسة رقابة داخلية شاملة تتضمن: مكونات نظام الرقابة (بيئة الرقابة، تقييم المخاطر، أنشطة الرقابة، المعلومات والتواصل، المراقبة)، أدوار المراجع الداخلي، وآلية الإبلاغ عن الاختلالات.`,
  },
  oversight_policy: {
    title: "سياسة الرقابة والإشراف على الجمعية وفروعها",
    group: "إدارة المخاطر والامتثال",
    section: "الامتثال والمخاطر",
    prompt: `اكتب سياسة رقابة وإشراف على الجمعية وفروعها ومكاتبها تشمل: هيكل الإشراف الهرمي، آليات التقارير الدورية، مؤشرات الأداء الرقابية، زيارات الميدان، وآليات التصحيح عند الانحرافات.`,
  },
  third_party_policy: {
    title: "سياسة التعامل مع الشركاء المنفذين والطرف الثالث",
    group: "إدارة المخاطر والامتثال",
    section: "الامتثال والمخاطر",
    prompt: `اكتب سياسة شاملة للتعامل مع الشركاء المنفذين والجهات الثالثة تشمل: معايير الاختيار والتأهيل، إجراءات العناية الواجبة، بنود العقود الإلزامية، آليات الرقابة والمتابعة، وإجراءات إنهاء الشراكة.`,
  },
  business_continuity: {
    title: "خطة الاستمرارية المؤسسية",
    group: "إدارة المخاطر والامتثال",
    section: "خطط الطوارئ والاستمرارية",
    prompt: `اكتب خطة استمرارية مؤسسية متكاملة تشمل: تحليل تأثير الأعمال، سيناريوهات الأزمات، استراتيجيات الاستمرارية، فرق الطوارئ، خطط التعافي، وبروتوكولات الاختبار الدوري.`,
  },
  crisis_emergency_plan: {
    title: "خطة الطوارئ والأزمات المؤسسية",
    group: "إدارة المخاطر والامتثال",
    section: "خطط الطوارئ والاستمرارية",
    prompt: `اكتب خطة طوارئ وأزمات مؤسسية متخصصة تشمل: مستويات الأزمات، هيكل فريق إدارة الأزمات، بروتوكولات الاستجابة الفورية، التواصل في الأزمات، التعاون مع الجهات الحكومية، وإجراءات التعافي والدروس المستفادة.`,
  },

  // ── الموارد البشرية ──
  ethical_charter: {
    title: "الميثاق الأخلاقي والمهني للعاملين",
    group: "الموارد البشرية والعاملون",
    section: "سياسات الموارد البشرية",
    prompt: `اكتب ميثاقاً أخلاقياً ومهنياً شاملاً للعاملين في الجمعية يتضمن: قيم العمل، معايير السلوك المهني، أخلاقيات العمل مع المستفيدين، ضوابط التعامل مع الموارد المؤسسية، قواعد التواصل الإلكتروني، وإجراءات الإبلاغ عن الانتهاكات.`,
  },
  job_descriptions_manual: {
    title: "دليل الأوصاف الوظيفية",
    group: "الموارد البشرية والعاملون",
    section: "سياسات الموارد البشرية",
    prompt: `اكتب دليل أوصاف وظيفية شاملاً للمناصب الرئيسية في الجمعية (المدير التنفيذي، مدير المالية، مدير البرامج، مدير التطوع، منسق إدارة المخاطر، وغيرها)، يتضمن لكل وظيفة: المسمى، الدرجة، التبعية، المهام، المتطلبات، الصلاحيات، ومعايير الأداء.`,
  },
  employee_handbook: {
    title: "دليل الموظف التعريفي",
    group: "الموارد البشرية والعاملون",
    section: "سياسات الموارد البشرية",
    prompt: `اكتب دليلاً تعريفياً شاملاً للموظف الجديد يشمل: نبذة عن الجمعية ورسالتها، هيكلها التنظيمي، حقوق وواجبات الموظف، إجراءات العمل اليومي، سياسات الإجازات والمكافآت، قواعد السلوك المهني، وإجراءات الشكاوى.`,
  },

  // ── التطوع والمستفيدون ──
  volunteers_charter: {
    title: "ميثاق المتطوعين ولائحة التطوع",
    group: "التطوع والمستفيدون",
    section: "إدارة التطوع",
    prompt: `اكتب ميثاق متطوعين ولائحة تطوع شاملة تشمل: معايير قبول المتطوعين، حقوقهم وواجباتهم، التدريب والتأهيل، قواعد السلوك المهني، آليات إنهاء التطوع، وفق إرشادات المركز الوطني.`,
  },
  volunteering_policies_manual: {
    title: "دليل السياسات والإجراءات لإدارة التطوع",
    group: "التطوع والمستفيدون",
    section: "إدارة التطوع",
    prompt: `اكتب دليلاً شاملاً لإدارة التطوع يتضمن: دورة التطوع الكاملة (التجنيد، التدريب، التوظيف، التقييم، التكريم)، إجراءات توثيق ساعات التطوع، آليات إدارة المخاطر في بيئة التطوع، وإجراءات التحقق من خلفيات المتطوعين.`,
  },
  beneficiary_relations_policy: {
    title: "سياسة تنظيم العلاقة مع المستفيدين",
    group: "التطوع والمستفيدون",
    section: "حماية المستفيدين",
    prompt: `اكتب سياسة تنظيم علاقة شاملة مع المستفيدين تشمل: معايير الاستهداف وتحديد المستفيدين، حقوق المستفيدين وحمايتهم، إجراءات الشكاوى، ضمانات السرية، ضوابط التواصل بين الموظفين والمستفيدين، وآليات التقييم والمتابعة.`,
  },
  membership_manual: {
    title: "دليل العضويات",
    group: "التطوع والمستفيدون",
    section: "العضوية والهيكل",
    prompt: `اكتب دليل عضويات شاملاً للجمعية يتضمن: أنواع العضوية وشروطها، إجراءات التقديم والقبول، حقوق وواجبات الأعضاء، رسوم العضوية، الجمعية العمومية للأعضاء، إجراءات إيقاف أو إلغاء العضوية، وآليات مشاركة الأعضاء في الحوكمة.`,
  },
};

// Group docs by their group label
export const DOC_GROUPS: Record<string, string[]> = {};
for (const [key, tmpl] of Object.entries(DOC_TEMPLATES)) {
  if (!DOC_GROUPS[tmpl.group]) DOC_GROUPS[tmpl.group] = [];
  DOC_GROUPS[tmpl.group].push(key);
}

// ─── helper: get effective Gemini config from DB → env fallback ───
async function getGeminiConfig(): Promise<{ apiKey: string; model: string }> {
  const rows = await db.select().from(siteSettingsTable)
    .where(eq(siteSettingsTable.key, "gemini_api_key"));
  const modelRows = await db.select().from(siteSettingsTable)
    .where(eq(siteSettingsTable.key, "gemini_model"));
  return {
    apiKey: rows[0]?.value || process.env.GEMINI_API_KEY || "",
    model: modelRows[0]?.value || process.env.GEMINI_MODEL || "gemini-2.5-flash",
  };
}

// ─── GET AI status ────────────────────────────────────────────────
router.get("/governance/ai-status", async (_req, res) => {
  const { apiKey, model } = await getGeminiConfig();
  res.json({
    configured: isGeminiConfigured(apiKey),
    provider: "gemini",
    model,
  });
});

// ─── GET doc types list ───────────────────────────────────────────
router.get("/governance/ai-doc-types", (_req, res) => {
  const types = Object.entries(DOC_TEMPLATES).map(([key, val]) => ({
    key,
    title: val.title,
    group: val.group,
    section: val.section,
  }));
  res.json(types);
});

// ─── POST single doc generate (SSE streaming) ─────────────────────
router.post("/governance/ai-generate", aiLimiter, async (req, res) => {
  try {
    const { docType, extraContext } = req.body as { docType: string; extraContext?: string };

    if (!docType || !DOC_TEMPLATES[docType]) {
      res.status(400).json({ error: "نوع الوثيقة غير صحيح" });
      return;
    }

    const [settingRows, geminiConfig] = await Promise.all([
      db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, "org_name")),
      getGeminiConfig(),
    ]);
    const orgName = settingRows[0]?.value || "جمعية ارتكاز لإدارة المخاطر والأزمات";
    const template = DOC_TEMPLATES[docType];

    const systemPrompt = buildSystemPrompt(orgName);
    const userPrompt = `${template.prompt}${extraContext ? `\n\nبيانات الجمعية:\n${extraContext}` : ""}`;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    for await (const chunk of streamGeminiText(userPrompt, { systemPrompt, maxTokens: 8192, apiKey: geminiConfig.apiKey, model: geminiConfig.model })) {
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("Governance AI error:", err);
    const msg = err instanceof Error ? err.message : "";
    const isQuota = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota");
    const errMsg = isQuota
      ? "نفدت حصة Gemini API المجانية. أدخل مفتاح API خاصاً في الإعدادات > الذكاء الاصطناعي."
      : "حدث خطأ أثناء التوليد";
    const isKeyMissing = !msg && !(await getGeminiConfig()).apiKey;
    const finalMsg = isKeyMissing ? "لم يتم إعداد مفتاح Gemini API. اذهب إلى الإعدادات > الذكاء الاصطناعي." : errMsg;
    if (!res.headersSent) {
      const code = isQuota ? 429 : 500;
      res.status(code).json({ error: finalMsg, quota: isQuota });
    } else {
      res.write(`data: ${JSON.stringify({ error: finalMsg, quota: isQuota })}\n\n`);
      res.end();
    }
  }
});

// ─── POST custom free-title doc generate (SSE streaming) ──────────
router.post("/governance/ai-generate-custom", aiLimiter, async (req, res) => {
  try {
    const { title, description, extraContext } = req.body as {
      title: string;
      description?: string;
      extraContext?: string;
    };

    if (!title?.trim()) {
      res.status(400).json({ error: "عنوان الوثيقة مطلوب" });
      return;
    }

    const geminiConfig = await getGeminiConfig();
    const orgRows = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, "org_name"));
    const orgName = orgRows[0]?.value || "جمعية ارتكاز لإدارة المخاطر والأزمات";
    const systemPrompt = buildSystemPrompt(orgName);

    const parts = [
      `اكتب وثيقة رسمية مؤسسية متكاملة بعنوان: "${title}"`,
      description ? `نطاق الوثيقة وأهدافها: ${description}` : "",
      extraContext ? `بيانات الجمعية:\n${extraContext}` : "",
      `الوثيقة يجب أن تكون شاملة ومنظّمة بمواد وبنود وقابلة للاستخدام المباشر.`,
    ].filter(Boolean).join("\n\n");

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    for await (const chunk of streamGeminiText(parts, {
      systemPrompt,
      maxTokens: 8192,
      apiKey: geminiConfig.apiKey,
      model: geminiConfig.model,
    })) {
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("Custom governance AI error:", err);
    const msg = err instanceof Error ? err.message : "";
    const isQuota = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota");
    const errMsg = isQuota
      ? "نفدت حصة Gemini API المجانية. أدخل مفتاح API خاصاً في الإعدادات > الذكاء الاصطناعي."
      : "حدث خطأ أثناء التوليد";
    if (!res.headersSent) {
      res.status(isQuota ? 429 : 500).json({ error: errMsg, quota: isQuota });
    } else {
      res.write(`data: ${JSON.stringify({ error: errMsg, quota: isQuota })}\n\n`);
      res.end();
    }
  }
});

// ─── POST link uploaded doc to governance section ─────────────────
router.post("/governance/ai-link", aiLimiter, async (req, res) => {
  try {
    const { docType, fileUrl, title, year, sectionName: customSection } = req.body as {
      docType?: string;
      fileUrl: string;
      title?: string;
      year?: number;
      sectionName?: string;
    };

    if (!fileUrl) {
      res.status(400).json({ error: "بيانات ناقصة" });
      return;
    }

    // Custom doc (free-title) — uses sectionName directly, no template lookup
    if (!docType || docType === "custom") {
      if (!title) {
        res.status(400).json({ error: "العنوان مطلوب للوثائق الحرة" });
        return;
      }
      const targetYear = year ?? new Date().getFullYear();
      const sectionName = customSection || "وثائق أخرى";
      const existingSections = await db
        .select()
        .from(governanceSectionsTable)
        .where(eq(governanceSectionsTable.year, targetYear))
        .orderBy(asc(governanceSectionsTable.sortOrder));

      let section = existingSections.find(s => s.name === sectionName);
      if (!section) {
        const [created] = await db.insert(governanceSectionsTable).values({
          year: targetYear, name: sectionName,
          description: `${sectionName} — ${targetYear}`,
          sortOrder: existingSections.length,
        }).returning();
        section = created;
      }
      const [file] = await db.insert(governanceFilesTable).values({
        sectionId: section!.id, title, fileUrl, fileType: "pdf", sortOrder: 0,
      }).returning();
      res.json({ section, file });
      return;
    }

    const template = DOC_TEMPLATES[docType];
    if (!template) {
      res.status(400).json({ error: "نوع الوثيقة غير صحيح" });
      return;
    }

    const targetYear = year ?? new Date().getFullYear();
    const sectionName = template.section;
    const docTitle = title || template.title;

    // Find or create the section
    const existingSections = await db
      .select()
      .from(governanceSectionsTable)
      .where(eq(governanceSectionsTable.year, targetYear))
      .orderBy(asc(governanceSectionsTable.sortOrder));

    let section = existingSections.find(s => s.name === sectionName);
    if (!section) {
      const [created] = await db.insert(governanceSectionsTable).values({
        year: targetYear,
        name: sectionName,
        description: `وثائق ${template.group} — ${targetYear}`,
        sortOrder: existingSections.length,
      }).returning();
      section = created;
    }

    // Create file entry
    const [file] = await db.insert(governanceFilesTable).values({
      sectionId: section!.id,
      title: docTitle,
      fileUrl,
      fileType: "pdf",
      sortOrder: 0,
    }).returning();

    res.json({ section, file });
  } catch (err) {
    console.error("Governance AI link error:", err);
    res.status(500).json({ error: "فشل ربط الوثيقة" });
  }
});

function buildSystemPrompt(orgName: string): string {
  return `أنت خبير قانوني ومتخصص في الحوكمة المؤسسية للجمعيات والمنظمات غير الربحية في المملكة العربية السعودية. تُعِدّ وثائق رسمية للجمعيات المرخّصة من المركز الوطني لتنمية القطاع غير الربحي (NCNP).

الجمعية: ${orgName}
المجال: إدارة المخاطر والأزمات
الترخيص: مرخّصة وفق نظام الجمعيات والمؤسسات الأهلية السعودي

قواعد الكتابة:
- اكتب بالعربية الفصحى السليمة بأسلوب قانوني ومؤسسي رسمي
- اذكر اسم الجمعية "${orgName}" في المقدمة فقط ثم استخدم "الجمعية"
- رقّم المواد والبنود بشكل منظم (المادة الأولى، البند 1-1، 1-2...)
- أضف: "الإصدار الأول | ${new Date().getFullYear()} م" في البداية
- الوثيقة يجب أن تكون كاملة وقابلة للاستخدام المباشر
- لا تضع علامات markdown أو HTML — نصٌّ عادي منظّم فقط`;
}

export default router;
