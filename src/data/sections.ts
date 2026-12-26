import { AdminReviewNote, AppendixInfo, SectionInfo } from '../types/models';

export const APPENDICES: AppendixInfo[] = [
  {
    id: 'app1',
    title: 'الملحق الأول',
    shortTitle: 'الملحق 1',
    subtitle: 'البحث العلمي ومخططه، أجزاء المقالة، الأخلاقيات، الاستبيان والمتغيرات',
    questionCount: 87,
    sourceFile: 'أسئلة ملحق العملي 1.pdf',
    theoreticalFile: 'ملحق العملي 1.pdf',
    hasEpiGuide: false,
  },
  {
    id: 'app2',
    title: 'الملحق الثاني',
    shortTitle: 'الملحق 2',
    subtitle: 'تصاميم الدراسات الوبائية، OR و RR، التجارب السريرية، المراجعات المنهجية والبروتوكول',
    questionCount: 100,
    sourceFile: 'أسئلة ملحق العملي الثاني.pdf',
    theoreticalFile: 'ملحق العملي الثاني.pdf',
    hasEpiGuide: true,
  },
];

export const SECTIONS: SectionInfo[] = [
  // Appendix 1 (87 questions)
  {
    id: 'app1-s1',
    appendixId: 'app1',
    order: 1,
    title: 'البحث العلمي ومخطط البحث والعنوان والملخص',
    rangeStart: 1,
    rangeEnd: 24,
    questionCount: 24,
    description: 'المفهوم الإحصائي للبحث، الفرضيات، مراحل البحث، مخطط البحث والمقالة، IMRAD، العنوان والملخص والكلمات المفتاحية.',
  },
  {
    id: 'app1-s2',
    appendixId: 'app1',
    order: 2,
    title: 'من مقدمة المقالة حتى الملاحق',
    rangeStart: 25,
    rangeEnd: 46,
    questionCount: 22,
    description: 'المقدمة، الأهداف و SMARTER، المنهجية، النتائج، المناقشة، التوصيات، القيود، الملاحق، الاعتبارات الأخلاقية والشكر.',
  },
  {
    id: 'app1-s3',
    appendixId: 'app1',
    order: 3,
    title: 'تصميم البحث والأخلاقيات',
    rangeStart: 47,
    rangeEnd: 62,
    questionCount: 16,
    description: 'تضارب المصالح، هرم الدراسات، المبادئ الأخلاقية الثلاثة، الخطر الأصغري، الموافقة المستنيرة وخصوصية البيانات.',
  },
  {
    id: 'app1-s4',
    appendixId: 'app1',
    order: 4,
    title: 'الاستبيان والمتغيرات',
    rangeStart: 63,
    rangeEnd: 87,
    questionCount: 25,
    description: 'ترتيب إعداد الاستبيان، الأسئلة المفتوحة والمغلقة، أنواع المتغيرات ومقاييس القياس وإعادة الترميز.',
  },

  // Appendix 2 (100 questions)
  {
    id: 'app2-s1',
    appendixId: 'app2',
    order: 1,
    title: 'المصطلحات وتصاميم الدراسات',
    rangeStart: 1,
    rangeEnd: 15,
    questionCount: 15,
    description: 'التعرض والحصيلة، الوقوع والانتشار، الفرق بين الدراسات الوصفية والتحليلية والرقابية والتجريبية.',
  },
  {
    id: 'app2-s2',
    appendixId: 'app2',
    order: 2,
    title: 'الدراسات الوصفية',
    rangeStart: 16,
    rangeEnd: 30,
    questionCount: 15,
    description: 'تقرير الحالة، سلسلة الحالات، والدراسة المقطعية المستعرضة Cross-sectional وخصائصها ومزاياها ومساوئها.',
  },
  {
    id: 'app2-s3',
    appendixId: 'app2',
    order: 3,
    title: 'دراسة الحالة – شاهد ونسبة الأرجحية',
    rangeStart: 31,
    rangeEnd: 48,
    questionCount: 18,
    description: 'Case-Control، انحياز الاستذكار، حساب وتفسير Odds Ratio ومجال الثقة 95% والأهمية الإحصائية.',
  },
  {
    id: 'app2-s4',
    appendixId: 'app2',
    order: 4,
    title: 'الدراسات الحشدية والبيئية والخطر النسبي',
    rangeStart: 49,
    rangeEnd: 67,
    questionCount: 19,
    description: 'Prospective & Retrospective Cohort، حساب وتفسير RR، الالتباس، انحياز التسرب والدراسات البيئية.',
  },
  {
    id: 'app2-s5',
    appendixId: 'app2',
    order: 5,
    title: 'الدراسات التجريبية',
    rangeStart: 68,
    rangeEnd: 90,
    questionCount: 23,
    description: 'التعشية والتعمية، RCT، Double-Dummy، SNOSE، التصاميم التصالبية والعاملية والعنقودية والمطاوعة.',
  },
  {
    id: 'app2-s6',
    appendixId: 'app2',
    order: 6,
    title: 'المراجعات المنهجية وبروتوكول البحث',
    rangeStart: 91,
    rangeEnd: 100,
    questionCount: 10,
    description: 'Systematic Review، التحليل التلوي ومخطط الغابة، هرم الأدلة، مقارنة OR و RR، وبروتوكول البحث.',
  },
];

export const ADMIN_REVIEW_NOTES: AdminReviewNote[] = [
  {
    id: 'rev-app1-q30',
    questionId: 'app1-q30',
    appendixId: 'app1',
    originalNumber: 30,
    severity: 'info',
    title: 'ملاحظة مطبعية في شرح السؤال 30 (الملحق الأول)',
    detail: 'ورد في جدول الشرح الأصلي في الصفحة 14 النص «.Reachableو Ethical» بخطأ التصاق مطبعي بسيط، وقد أُثبت المعنى الصحيح دون تغيير جوهر الإجابة (D).',
  },
  {
    id: 'rev-app1-q44',
    questionId: 'app1-q44',
    appendixId: 'app1',
    originalNumber: 44,
    severity: 'info',
    title: 'توضيح لفظي في السؤال 44 (الملحق الأول)',
    detail: 'الإجابة الصحيحة (D: المتكلم) مطابقة لمفتاح الإجابات (44D) وجدول الشرح والملحق النظري ص 15؛ وترد عبارة «صيغة المتكلم (الأول)» في المرجع النظري.',
  },
  {
    id: 'rev-app1-q82',
    questionId: 'app1-q82',
    appendixId: 'app1',
    originalNumber: 82,
    severity: 'info',
    title: 'تنبيه مفاهيمي في السؤال 82 (الملحق الأول)',
    detail: 'اعتُمد الخيار (D: عدد الحوادث في شهر) بوصفه متغيراً متقطعاً؛ وأوضح الشرح الأصلي سبب استبعاد الخيار (B: عدد ساعات النوم) لأن عدد ساعات النوم مستمر قد يأخذ قيماً كسرية مثل 5 ساعات ونصف.',
  },
  {
    id: 'rev-app2-q26',
    questionId: 'app2-q26',
    appendixId: 'app2',
    originalNumber: 26,
    severity: 'warning',
    title: 'اختلاف تصنيف بين الشرح الشفهي والسلايدات (الملحق الثاني – س26)',
    detail: 'ينص الشرح الأصلي في ص 16 على أن الدراسة المقطعية المستعرضة وُضعت في مخطط السلايدات ضمن التحليلية، بينما المعتمد حسب الدكتور هو تصنيفها ضمن «الوصفية» (الخيار C).',
  },
  {
    id: 'rev-app2-note-or-table',
    questionId: 'app2-q44',
    appendixId: 'app2',
    originalNumber: 44,
    severity: 'info',
    title: 'توضيح اتجاه جدول 2×2 في الملحق الثاني',
    detail: 'في جدول نسبة الأرجحية (OR) في دليل ص 2–3 وملحق ص 10 يوضع التعرض في الأسطر والحصيلة في الأعمدة، بينما في جدول الخطر النسبي (RR) بملحق ص 13 يوضع التعرض في الأعمدة والحصيلة في الأسطر؛ والنتيجة الرياضية متطابقة في الحالتين كما نبّه المصدر.',
  },
  {
    id: 'rev-app2-q93',
    questionId: 'app2-q93',
    appendixId: 'app2',
    originalNumber: 93,
    severity: 'info',
    title: 'تأكيد مفتاح السؤال 93 (الملحق الثاني)',
    detail: 'تتطابق جميع مصادر الملف (الهامش الجانبي B، وجدول الإجابات 93B، وجدول الشرح ص 20: لا تحليل تلوي دون مراجعة منهجية).',
  },
];

export function getAppendixById(id: string): AppendixInfo | undefined {
  return APPENDICES.find((a) => a.id === id);
}

export function getSectionById(id: string): SectionInfo | undefined {
  return SECTIONS.find((s) => s.id === id);
}

export function getSectionsByAppendix(appendixId: string): SectionInfo[] {
  return SECTIONS.filter((s) => s.appendixId === appendixId);
}
