import { sql } from "drizzle-orm";
import { db, projectsTable, newsTable, governanceTable } from "./index";

const PROJECTS = [
  {
    title: "مبادرة سلامة",
    description: "برنامج متكامل لنشر ثقافة السلامة المجتمعية وتعزيز الاستعداد للطوارئ في المناطق الحضرية والريفية بالمملكة العربية السعودية. تهدف المبادرة إلى بناء مجتمعات قادرة على التعامل مع الأزمات والكوارث بكفاءة واحترافية.",
    status: "active",
    category: "السلامة المجتمعية",
    targetAudience: "المجتمعات السكانية والأحياء العمرانية",
    goals: "رفع مستوى الوعي بثقافة السلامة وتدريب أفراد المجتمع على أساليب التعامل مع الطوارئ والإسعافات الأولية وإجراءات الإخلاء الآمن",
    beneficiariesCount: 45000,
    trainingSessionsCount: 180,
    completionPercentage: 75,
    startDate: "2023-01-15",
    endDate: "2025-12-31",
  },
  {
    title: "برنامج إدارة الأزمات المؤسسية",
    description: "برنامج تدريبي متخصص يستهدف القيادات المؤسسية والمديرين التنفيذيين لتأهيلهم على منهجيات إدارة الأزمات واتخاذ القرار في الأوقات الحرجة، وفق أفضل الممارسات الدولية.",
    status: "active",
    category: "التدريب المؤسسي",
    targetAudience: "القيادات والمديرون التنفيذيون في القطاعين العام والخاص",
    goals: "تأهيل ٥٠٠ قائد مؤسسي سنوياً على منهجيات إدارة الأزمات وبناء خطط الاستمرارية المؤسسية",
    beneficiariesCount: 1200,
    trainingSessionsCount: 48,
    completionPercentage: 60,
    startDate: "2024-03-01",
    endDate: "2025-12-31",
  },
  {
    title: "مشروع درع الأمان للمنشآت الحيوية",
    description: "مشروع شامل لتقييم المخاطر الأمنية والتشغيلية في المنشآت الحيوية والبنية التحتية الاستراتيجية، وتطوير خطط الحماية والاستجابة للطوارئ وفق المعايير الوطنية والدولية.",
    status: "completed",
    category: "حماية المنشآت",
    targetAudience: "المنشآت الحيوية والبنية التحتية الاستراتيجية",
    goals: "تقييم وتحصين ٢٠٠ منشأة حيوية وتطوير خطط الطوارئ الخاصة بها",
    beneficiariesCount: 0,
    trainingSessionsCount: 120,
    completionPercentage: 100,
    startDate: "2022-06-01",
    endDate: "2024-01-31",
  },
  {
    title: "مبادرة الشباب والوعي الأمني",
    description: "برنامج توعوي موجه للشباب من سن ١٥ إلى ٣٠ عاماً يهدف إلى تنمية الوعي الأمني والمجتمعي وتأهيلهم ليكونوا عناصر فاعلة في منظومة الدفاع المدني المجتمعي.",
    status: "upcoming",
    category: "التوعية الشبابية",
    targetAudience: "الشباب والطلاب من سن ١٥ إلى ٣٠ عاماً",
    goals: "الوصول إلى ١٠٠,٠٠٠ شاب وتأهيل ١٠,٠٠٠ متطوع أمني مجتمعي خلال عامين",
    beneficiariesCount: null,
    trainingSessionsCount: null,
    completionPercentage: 0,
    startDate: "2025-09-01",
    endDate: "2027-08-31",
  },
  {
    title: "منصة إرتكاز الرقمية لإدارة المخاطر",
    description: "تطوير منصة رقمية متكاملة تربط جميع الجهات المعنية بإدارة المخاطر والأزمات وتتيح التنسيق الفوري وتبادل المعلومات في الوقت الحقيقي لتعزيز كفاءة الاستجابة.",
    status: "active",
    category: "التحول الرقمي",
    targetAudience: "الجهات الحكومية ومنظمات الدفاع المدني وشركاء القطاع الخاص",
    goals: "توحيد منظومة إدارة المخاطر رقمياً وتقليل وقت الاستجابة للأزمات بنسبة ٤٠٪",
    beneficiariesCount: null,
    trainingSessionsCount: null,
    completionPercentage: 40,
    startDate: "2024-01-15",
    endDate: "2026-06-30",
  },
  {
    title: "برنامج الشراكات الإقليمية للأمن المجتمعي",
    description: "برنامج لبناء شراكات استراتيجية مع منظمات إدارة المخاطر في دول الخليج العربي وتبادل الخبرات وأفضل الممارسات وتنسيق الاستجابة للأزمات ذات الطابع الإقليمي.",
    status: "completed",
    category: "الشراكات الدولية",
    targetAudience: "المنظمات الإقليمية والدولية لإدارة المخاطر",
    goals: "إبرام ١٥ اتفاقية شراكة إقليمية وتنظيم ٢٠ تمرين مشترك للأزمات",
    beneficiariesCount: 5000,
    trainingSessionsCount: 60,
    completionPercentage: 100,
    startDate: "2021-01-01",
    endDate: "2023-12-31",
  },
];

const NEWS = [
  {
    title: "ارتكاز تطلق برنامجها السنوي لتدريب المجتمعات على إدارة الكوارث",
    content: "أطلقت جمعية ارتكاز للمخاطر والأزمات برنامجها السنوي لعام ٢٠٢٥ لتدريب المجتمعات على إدارة الكوارث والطوارئ. يستهدف البرنامج في دورته الجديدة أكثر من ٥٠٠٠ مستفيد في مختلف مناطق المملكة العربية السعودية، ويشمل تدريبات ميدانية ومحاكاة للسيناريوهات الحرجة.",
    summary: "إطلاق البرنامج السنوي لتدريب المجتمعات على إدارة الكوارث مع استهداف ٥٠٠٠ مستفيد",
    category: "أخبار الجمعية",
    author: "فريق التواصل",
    featured: true,
    publishedAt: "2025-01-15",
    imageUrl: null,
  },
  {
    title: "توقيع اتفاقية تعاون مع هيئة الهلال الأحمر السعودي",
    content: "وقّعت جمعية ارتكاز للمخاطر والأزمات اتفاقية تعاون استراتيجي مع هيئة الهلال الأحمر السعودي بهدف تعزيز التنسيق المشترك في مجال الاستجابة للطوارئ والكوارث. تتضمن الاتفاقية تبادل الخبرات وتطوير البرامج التدريبية المشتركة وتنسيق العمليات الميدانية.",
    summary: "اتفاقية تعاون مع الهلال الأحمر لتعزيز الاستجابة المشتركة للطوارئ",
    category: "شراكات",
    author: "إدارة الشراكات",
    featured: true,
    publishedAt: "2025-02-03",
    imageUrl: null,
  },
  {
    title: "ارتكاز تشارك في مؤتمر إدارة المخاطر الخليجي الثالث",
    content: "شاركت جمعية ارتكاز للمخاطر والأزمات في مؤتمر إدارة المخاطر الخليجي الثالث المنعقد في دولة الكويت، حيث قدّمت الجمعية عدة أوراق بحثية حول أحدث المنهجيات في إدارة الأزمات وتجربتها في بناء القدرات المجتمعية بالمملكة العربية السعودية.",
    summary: "مشاركة فاعلة في مؤتمر إدارة المخاطر الخليجي بالكويت",
    category: "مؤتمرات وفعاليات",
    author: "فريق البحث والتطوير",
    featured: false,
    publishedAt: "2025-02-20",
    imageUrl: null,
  },
  {
    title: "إصدار الدليل الوطني لإدارة المخاطر في المنشآت الصناعية",
    content: "أصدرت جمعية ارتكاز للمخاطر والأزمات الدليل الوطني لإدارة المخاطر في المنشآت الصناعية، وهو أول دليل شامل من نوعه يُعدّ وفق المعايير السعودية والدولية. يهدف الدليل إلى مساعدة المنشآت الصناعية على تحديد المخاطر وتقييمها ووضع خطط الاستجابة الفعّالة.",
    summary: "إصدار أول دليل وطني شامل لإدارة المخاطر في المنشآت الصناعية",
    category: "إصدارات وتقارير",
    author: "لجنة البحث العلمي",
    featured: false,
    publishedAt: "2025-03-08",
    imageUrl: null,
  },
  {
    title: "تدريب ٣٠٠ متطوع في الإسعافات الأولية بمنطقة الرياض",
    content: "نفّذت جمعية ارتكاز للمخاطر والأزمات، بالتعاون مع مديرية الدفاع المدني بمنطقة الرياض، برنامجاً تدريبياً مكثفاً استفاد منه ٣٠٠ متطوع في مجالات الإسعافات الأولية والإنقاذ الأولي والتعامل مع الحوادث الطارئة.",
    summary: "تأهيل ٣٠٠ متطوع في الإسعافات الأولية بمنطقة الرياض",
    category: "برامج تدريبية",
    author: "قسم التدريب",
    featured: false,
    publishedAt: "2025-03-25",
    imageUrl: null,
  },
  {
    title: "ارتكاز تحتفل بالذكرى السنوية العاشرة لتأسيسها",
    content: "احتفلت جمعية ارتكاز للمخاطر والأزمات بمناسبة مرور عشر سنوات على تأسيسها، وخلال هذه الفترة استطاعت الجمعية أن تُؤسّس لنفسها مكانة رائدة في مجال إدارة المخاطر والأزمات بالمملكة العربية السعودية، وأن تُقدّم خدماتها لأكثر من ١٠٠,٠٠٠ مستفيد.",
    summary: "الاحتفال بالذكرى العاشرة لتأسيس ارتكاز وإنجازاتها عبر عقد من العطاء",
    category: "أخبار الجمعية",
    author: "فريق التواصل",
    featured: true,
    publishedAt: "2025-04-01",
    imageUrl: null,
  },
];

const GOVERNANCE_DOCS = [
  {
    title: "سياسة الحماية من المخاطر",
    description: "السياسة الشاملة لإدارة المخاطر التشغيلية والمالية والأمنية في الجمعية",
    type: "policy",
    year: 2024,
    fileUrl: "https://example.com/docs/risk-protection-policy.pdf",
  },
  {
    title: "لائحة الموارد البشرية",
    description: "اللائحة المنظِّمة لشؤون الموظفين والعاملين في الجمعية",
    type: "policy",
    year: 2023,
    fileUrl: "https://example.com/docs/hr-policy.pdf",
  },
  {
    title: "التقرير المالي السنوي 2024",
    description: "التقرير المالي الشامل للسنة المالية المنتهية في ديسمبر ٢٠٢٤",
    type: "financial",
    year: 2024,
    fileUrl: "https://example.com/docs/financial-report-2024.pdf",
  },
  {
    title: "التقرير المالي السنوي 2023",
    description: "التقرير المالي الشامل للسنة المالية المنتهية في ديسمبر ٢٠٢٣",
    type: "financial",
    year: 2023,
    fileUrl: "https://example.com/docs/financial-report-2023.pdf",
  },
  {
    title: "التقرير السنوي للجمعية 2024",
    description: "التقرير السنوي الشامل الذي يستعرض إنجازات الجمعية وبرامجها ومبادراتها لعام ٢٠٢٤",
    type: "annual_report",
    year: 2024,
    fileUrl: "https://example.com/docs/annual-report-2024.pdf",
  },
  {
    title: "التقرير السنوي للجمعية 2023",
    description: "التقرير السنوي الشامل الذي يستعرض إنجازات الجمعية وبرامجها ومبادراتها لعام ٢٠٢٣",
    type: "annual_report",
    year: 2023,
    fileUrl: "https://example.com/docs/annual-report-2023.pdf",
  },
  {
    title: "نموذج إفصاح أعضاء مجلس الإدارة",
    description: "نموذج الإفصاح السنوي عن المصالح والتعارض الوظيفي لأعضاء مجلس الإدارة",
    type: "disclosure",
    year: 2024,
    fileUrl: "https://example.com/docs/board-disclosure-2024.pdf",
  },
  {
    title: "نموذج الإفصاح عن المانحين والمستفيدين",
    description: "قائمة المانحين الرئيسيين والمستفيدين من برامج الجمعية طبقاً لمتطلبات الإفصاح",
    type: "disclosure",
    year: 2024,
    fileUrl: "https://example.com/docs/donors-disclosure-2024.pdf",
  },
  {
    title: "النظام الأساسي للجمعية",
    description: "النظام الأساسي المعتمد للجمعية والذي يحدد أهدافها وهيكلها التنظيمي وآليات عملها",
    type: "bylaw",
    year: 2022,
    fileUrl: "https://example.com/docs/bylaw.pdf",
  },
  {
    title: "لائحة الحوكمة والرقابة الداخلية",
    description: "لائحة الحوكمة المؤسسية ومعايير الرقابة الداخلية والتدقيق في الجمعية",
    type: "bylaw",
    year: 2023,
    fileUrl: "https://example.com/docs/governance-bylaw.pdf",
  },
];

export async function seed() {
  const [{ projectCount }] = await db
    .select({ projectCount: sql<number>`count(*)::int` })
    .from(projectsTable);

  if (projectCount === 0) {
    console.log("Seeding projects...");
    await db.insert(projectsTable).values(PROJECTS);
    console.log(`Inserted ${PROJECTS.length} projects.`);
  } else {
    console.log(`Projects already seeded (${projectCount} records). Skipping.`);
  }

  const [{ newsCount }] = await db
    .select({ newsCount: sql<number>`count(*)::int` })
    .from(newsTable);

  if (newsCount === 0) {
    console.log("Seeding news...");
    await db.insert(newsTable).values(NEWS);
    console.log(`Inserted ${NEWS.length} news articles.`);
  } else {
    console.log(`News already seeded (${newsCount} records). Skipping.`);
  }

  const [{ govCount }] = await db
    .select({ govCount: sql<number>`count(*)::int` })
    .from(governanceTable);

  if (govCount === 0) {
    console.log("Seeding governance documents...");
    await db.insert(governanceTable).values(GOVERNANCE_DOCS);
    console.log(`Inserted ${GOVERNANCE_DOCS.length} governance documents.`);
  } else {
    console.log(`Governance docs already seeded (${govCount} records). Skipping.`);
  }

  console.log("Seed complete.");
}
