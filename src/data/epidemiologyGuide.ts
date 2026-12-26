import { EpiPracticeLink } from '../types/models';

export interface DecisionStep {
  id: 'exposure' | 'comparison' | 'direction' | 'random';
  number: string;
  question: string;
  englishHint: string;
  yesLabel: string;
  noLabel: string;
  yesOutcome: string;
  noOutcome: string;
}

export const DECISION_TREE_STEPS: DecisionStep[] = [
  {
    id: 'exposure',
    number: '1',
    question: 'هل حدد الباحث التعرض بنفسه؟',
    englishHint: 'Did the Investigator Assign Exposures?',
    yesLabel: 'نعم',
    noLabel: 'لا',
    yesOutcome: 'دراسة تجريبية (Experimental) — ثم نسأل: هل وُزّع المشاركون عشوائياً؟',
    noOutcome: 'دراسة رقابية (Observational) — وننتقل إلى السؤال 2.',
  },
  {
    id: 'comparison',
    number: '2',
    question: 'هل توجد مجموعة مقارنة؟',
    englishHint: 'Comparison Group?',
    yesLabel: 'نعم',
    noLabel: 'لا',
    yesOutcome: 'دراسة تحليلية (Analytical) — وننتقل إلى السؤال 3.',
    noOutcome: 'دراسة وصفية (Descriptive): تقرير حالة، سلسلة حالات، أو مقطعية مستعرضة.',
  },
  {
    id: 'direction',
    number: '3',
    question: 'هل بدأت الدراسة من التعرض؟',
    englishHint: 'Direction: E → O vs O → E',
    yesLabel: 'نعم (E → O)',
    noLabel: 'لا (O → E)',
    yesOutcome: 'دراسة حشدية Cohort Study — المقياس: الخطر النسبي RR.',
    noOutcome: 'بدأت من الحصيلة: دراسة حالة – شاهد Case-Control — المقياس: نسبة الأرجحية OR.',
  },
];

export interface StudyKeywordRow {
  clue: string;
  studyType: string;
  measure: string;
}

export const STUDY_KEYWORD_ROWS: StudyKeywordRow[] = [
  { clue: 'مريض واحد بحالة نادرة أو غير مألوفة', studyType: 'تقرير حالة', measure: 'وصف دون مقياس خطر' },
  { clue: 'عدة مرضى بحالات متشابهة دون مقارنة', studyType: 'سلسلة حالات', measure: 'وصف دون مقياس خطر' },
  { clue: 'نسبة المصابين الآن، في نقطة زمنية واحدة', studyType: 'مقطعية مستعرضة', measure: 'الانتشار Prevalence' },
  { clue: 'مصابون وغير مصابين سُئلوا عن الماضي', studyType: 'حالة – شاهد', measure: 'نسبة الأرجحية OR' },
  { clue: 'معرضون وغير معرضين توبعوا مع الزمن', studyType: 'حشدية', measure: 'الخطر النسبي RR' },
  { clue: 'توزيع عشوائي على دواء ودواء وهمي', studyType: 'تجريبية معشاة RCT', measure: 'الخطر النسبي RR' },
  { clue: 'جمع أبحاث منشورة سابقاً وتلخيصها', studyType: 'مراجعة منهجية', measure: 'تلخيص نتائج الأبحاث' },
];

export interface StudyComparisonCard {
  name: string;
  english: string;
  category: string;
  summary: string;
  measure: string;
}

export const STUDY_COMPARISONS: StudyComparisonCard[] = [
  {
    name: 'الدراسة التجريبية',
    english: 'Experimental / Interventional',
    category: 'تدخل الباحث بالتعرض',
    summary: 'يحدد الباحث من يتعرض للتدخل (دواء، لقاح، إجراء)، ثم يتابع الحصيلة تقدمياً.',
    measure: 'الخطر النسبي RR',
  },
  {
    name: 'الدراسة المعشاة RCT',
    english: 'Randomized Controlled Trial',
    category: 'تجريبية عشوائية',
    summary: 'وُزّع المشاركون عشوائياً على مجموعتي التدخل والشاهد بحيث يكون الفرق الوحيد هو التدخل.',
    measure: 'الخطر النسبي RR',
  },
  {
    name: 'الدراسة غير العشوائية',
    english: 'Non-Randomised Trial',
    category: 'تجريبية دون تعشية',
    summary: 'يُعيَّن المشاركون دون توزيع عشوائي (لأسباب أخلاقية أو قدرة المريض)، لذا تكون أكثر عرضة للتحيز.',
    measure: 'الخطر النسبي RR',
  },
  {
    name: 'الدراسة الوصفية',
    english: 'Descriptive Study',
    category: 'رقابية دون مجموعة مقارنة',
    summary: 'تصف المرض وتوزعه (ماذا؟ متى؟ من؟ أين؟) وتساعد في طرح الفرضيات لكنها لا تثبت السببية.',
    measure: 'وصف / انتشار',
  },
  {
    name: 'الدراسة المقطعية المستعرضة',
    english: 'Cross-sectional (Snapshot)',
    category: 'وصفية (وفق المعتمد)',
    summary: 'تقيس التعرض والحصيلة في الوقت نفسه في نقطة زمنية واحدة، وتسمى دراسة الانتشار.',
    measure: 'الانتشار Prevalence',
  },
  {
    name: 'دراسة الحالة – شاهد',
    english: 'Case-Control Study',
    category: 'رقابية تحليلية تراجعية',
    summary: 'تبدأ من الحصيلة (مرضى/شواهد أصحاء سريرياً) وتعود للماضي للتحري عن التعرض. مناسبة للأمراض النادرة.',
    measure: 'نسبة الأرجحية OR',
  },
  {
    name: 'الدراسة الحشدية',
    english: 'Cohort Study',
    category: 'رقابية تحليلية (E → O)',
    summary: 'تبدأ من التعرض لدى أصحاء (جمهرة تحت الخطر) وتتابعهم لرصد الحصيلة. مناسبة للتعرضات النادرة.',
    measure: 'الخطر النسبي RR',
  },
];

export interface FormulaCardData {
  key: 'prevalence' | 'incidence' | 'rr' | 'or';
  titleAr: string;
  titleEn: string;
  formula: string;
  altFormula?: string;
  whenToUse: string;
  howToExtract: string;
  howToSubstitute: string;
  howToCalculate: string;
  howToInterpret: string;
}

export const EPI_FORMULAS: FormulaCardData[] = [
  {
    key: 'prevalence',
    titleAr: 'الانتشار',
    titleEn: 'Prevalence',
    formula: 'عدد المصابين ÷ عدد أفراد الجمهرة',
    altFormula: 'Prevalence = Incidence × Duration',
    whenToUse: 'الدراسة المقطعية المستعرضة، وعند السؤال عن نسبة المصابين الآن.',
    howToExtract: 'البسط = جميع المصابين الموجودين حالياً؛ المقام = كامل أفراد الجمهرة.',
    howToSubstitute: 'مثال الملخص: 50 مصاباً أصلاً من جمهرة 500 شخص.',
    howToCalculate: '50 ÷ 500 = 0.10 = 10%.',
    howToInterpret: 'يمثل عبء المرض الحالي (النسبة المئوية للمصابين في تلك اللحظة).',
  },
  {
    key: 'incidence',
    titleAr: 'الوقوع',
    titleEn: 'Incidence',
    formula: 'الحالات الجديدة ÷ عدد من هم تحت الخطر',
    whenToUse: 'الدراسة الحشدية، وعند السؤال عن حالات جديدة خلال فترة زمنية.',
    howToExtract: 'البسط = الحالات الجديدة فقط؛ المقام = الجمهرة الكلية ناقص المصابين أصلاً (At risk).',
    howToSubstitute: 'مثال الملخص: جمهرة 500، مصابون أصلاً 50، حالات جديدة 9.',
    howToCalculate: 'عدد من هم تحت الخطر = 500 − 50 = 450 ← الوقوع = 9 ÷ 450 = 0.02 = 2%.',
    howToInterpret: 'معدل حدوث إصابات جديدة لدى الأشخاص القابلين للإصابة خلال المدة المحددة.',
  },
  {
    key: 'rr',
    titleAr: 'الخطر النسبي',
    titleEn: 'Relative Risk (RR)',
    formula: '[A / (A + B)] ÷ [C / (C + D)]',
    altFormula: 'عند وضع التعرض في الأعمدة: [A / (A + C)] ÷ [B / (B + D)]',
    whenToUse: 'الدراسات الحشدية (التقدمية والتراجعية) والتجريبية (RCT).',
    howToExtract: 'A: معرض ومصاب، B: معرض وغير مصاب (مجموع المعرضين A+B)، C: غير معرض ومصاب، D: غير معرض وغير مصاب (مجموع غير المعرضين C+D).',
    howToSubstitute: 'نحسب وقوع المرض لدى المعرضين ثم لدى غير المعرضين، ثم نقسم الأول على الثاني.',
    howToCalculate: 'مثال الملخص: 40/100 ÷ 10/100 = 0.40 ÷ 0.10 = 4.',
    howToInterpret: 'RR > 1 عامل خطورة، RR = 1 لا ارتباط، RR < 1 عامل واقٍ (مع فحص مجال الثقة 95% و p-value).',
  },
  {
    key: 'or',
    titleAr: 'نسبة الأرجحية',
    titleEn: 'Odds Ratio (OR)',
    formula: '(A × D) ÷ (B × C)',
    whenToUse: 'دراسة الحالة – شاهد (Case-Control) وكافة الدراسات التقهقرية.',
    howToExtract: 'A: معرض ومصاب، B: معرض وغير مصاب، C: غير معرض ومصاب، D: غير معرض وغير مصاب.',
    howToSubstitute: 'نضرب القطر الأول (A × D) ونضرب القطر الثاني (B × C).',
    howToCalculate: 'مثال الملخص: (40 × 90) ÷ (60 × 10) = 3600 ÷ 600 = 6.',
    howToInterpret: 'OR > 1 ارتباط إيجابي، OR = 1 لا ارتباط، OR < 1 ارتباط سلبي. وإذا حوى مجال الثقة 95% الرقم 1 فالنتيجة غير مهمة إحصائياً.',
  },
];

export const EPI_WORKED_EXAMPLE = {
  title: 'المثال المحلول الأصلي من الدليل (ص 3)',
  statement: '100 شخص معرض أُصيب منهم 40، و100 شخص غير معرض أُصيب منهم 10.',
  table: {
    exposedInfected: 40,
    exposedHealthy: 60,
    exposedTotal: 100,
    unexposedInfected: 10,
    unexposedHealthy: 90,
    unexposedTotal: 100,
  },
  cohortNote: 'إذا كانت حشدية: RR = (40 / 100) ÷ (10 / 100) = 4، فوقوع المرض أربعة أضعاف.',
  caseControlNote: 'إذا كانت حالة – شاهد: OR = (40 × 90) ÷ (60 × 10) = 6، فالأرجحية ستة أضعاف.',
  prevIncNote: 'مثال الوقوع والانتشار: جمهرة من 500 شخص، منهم 50 مصاباً أصلاً، وظهرت 9 حالات جديدة خلال سنة. الانتشار = 50 / 500 = 10%، والوقوع = 9 / 450 = 2% بعد استبعادهم.',
};

export const EPI_KEY_NOTES = [
  {
    title: 'الحشدية التراجعية والحالة – شاهد',
    body: 'كلتاهما تعود إلى الماضي. إذا اختير الأفراد على أساس التعرض فهي حشدية، وإذا اختيروا على أساس المرض فهي حالة – شاهد.',
  },
  {
    title: 'الحشدية والمعشاة',
    body: 'إذا وزّع الباحث التعرض عشوائياً فهي معشاة، وإلا فهي حشدية.',
  },
  {
    title: 'التعشية والتعمية',
    body: 'التعشية توزيع الأفراد عشوائياً، أما التعمية فهي إخفاء نوع التدخل.',
  },
  {
    title: 'الندرة',
    body: 'المرض النادر تناسبه الحالة – شاهد، والتعرض النادر تناسبه الحشدية.',
  },
  {
    title: 'الارتباط والسببية',
    body: 'وجود ارتباط مهم إحصائياً لا يعني بالضرورة أن التعرض سبب المرض.',
  },
  {
    title: 'تنبيه الملحق حول نسبة الأرجحية',
    body: 'ورد في الملحق أن المطلوب في نسبة الأرجحية هو تأويل النتيجة لا حسابها، وقد أُدرجت طريقة الحساب تيسيراً للفهم.',
  },
];

export const EPI_PRACTICE_LINKS: EpiPracticeLink[] = [
  {
    questionId: 'app2-q06',
    originalNumber: 6,
    studyType: 'حساب الوقوع (Incidence)',
    formulaKey: 'incidence',
    givenSummary: 'جمهرة 1000 شخص · مصابون أصلاً 100 · حالات جديدة 45 خلال سنة',
    substitutionSteps: [
      'الجمهرة تحت الخطر = 1000 − 100 = 900 شخص',
      'Incidence = 45 ÷ 900',
    ],
    finalResult: '0.05 = 5%',
    interpretation: 'يُستبعد المصابون أصلاً لأنهم ليسوا تحت خطر الإصابة بالمرض مجدداً.',
  },
  {
    questionId: 'app2-q43',
    originalNumber: 43,
    studyType: 'الأرجحية من الاحتمال',
    formulaKey: 'odds',
    givenSummary: 'احتمال الفوز = 60% (0.60)',
    substitutionSteps: [
      'احتمال عدم الفوز = 1 − 0.60 = 0.40',
      'Odds = 0.60 ÷ 0.40',
    ],
    finalResult: '1.5',
    interpretation: 'الأرجحية تساوي نسبة وقوع الحدث إلى عدم وقوعه.',
  },
  {
    questionId: 'app2-q44',
    originalNumber: 44,
    studyType: 'حالة – شاهد (Case-Control)',
    formulaKey: 'or',
    table2x2: {
      a: 30,
      b: 10,
      c: 20,
      d: 40,
      exposureLabel: 'معرض (+Exposure)',
      unexposedLabel: 'غير معرض (-Exposure)',
      outcomeLabel: 'الحالات (+Outcome)',
      noOutcomeLabel: 'الشواهد (-Outcome)',
    },
    givenSummary: 'الحالات: 30 معرضاً و20 غير معرض · الشواهد: 10 معرضين و40 غير معرض',
    substitutionSteps: [
      'A = 30 · B = 10 · C = 20 · D = 40',
      'OR = (A × D) ÷ (B × C) = (30 × 40) ÷ (10 × 20) = 1200 ÷ 200',
    ],
    finalResult: 'OR = 6',
    interpretation: 'OR > 1 ← ارتباط إيجابي (أرجحية المرض لدى المعرضين 6 أضعاف غير المعرضين).',
  },
  {
    questionId: 'app2-q45',
    originalNumber: 45,
    studyType: 'تفسير مجال الثقة 95% لـ OR',
    formulaKey: 'ci',
    givenSummary: 'OR = 2.4 · مجال الثقة 95% من 0.8 إلى 7.1',
    substitutionSteps: [
      'هل يقع الرقم 1 داخل المجال [0.8 , 7.1]؟ نعم (0.8 < 1 < 7.1)',
    ],
    finalResult: 'غير مهمة إحصائياً',
    interpretation: 'احتواء مجال الثقة 95% على الرقم 1 يلغي الأهمية الإحصائية مهما كانت قيمة OR.',
  },
  {
    questionId: 'app2-q46',
    originalNumber: 46,
    studyType: 'تفسير مجال الثقة 95% لـ OR',
    formulaKey: 'ci',
    givenSummary: 'OR = 3.88 · مجال الثقة 95% من 1.03 إلى 14.66',
    substitutionSteps: [
      'قيمة OR = 3.88 > 1 ← اتجاه إيجابي',
      'هل يقع الرقم 1 داخل المجال [1.03 , 14.66]؟ لا',
    ],
    finalResult: 'ارتباط إيجابي مهم إحصائياً',
    interpretation: 'التعرض عامل خطورة ذو دلالة إحصائية عند مستوى ثقة 95%.',
  },
  {
    questionId: 'app2-q57',
    originalNumber: 57,
    studyType: 'دراسة حشدية (Cohort)',
    formulaKey: 'rr',
    table2x2: {
      a: 20,
      b: 80,
      c: 2,
      d: 98,
      exposureLabel: 'مدخن (+Exposure)',
      unexposedLabel: 'غير مدخن (-Exposure)',
      outcomeLabel: 'سرطان رئة (+Outcome)',
      noOutcomeLabel: 'سليم (-Outcome)',
    },
    givenSummary: '20 مصاباً من 100 مدخن · 2 مصابان من 100 غير مدخن',
    substitutionSteps: [
      'وقوع المرض لدى المدخنين = 20 ÷ 100 = 0.20',
      'وقوع المرض لدى غير المدخنين = 2 ÷ 100 = 0.02',
      'RR = 0.20 ÷ 0.02',
    ],
    finalResult: 'RR = 10 (بينما OR = 12.25)',
    interpretation: 'RR > 1 ← خطر الإصابة لدى المدخنين 10 أضعاف غير المدخنين.',
  },
  {
    questionId: 'app2-q58',
    originalNumber: 58,
    studyType: 'دراسة حشدية (Cohort)',
    formulaKey: 'rr',
    table2x2: {
      a: 30,
      b: 170,
      c: 10,
      d: 190,
      exposureLabel: 'معرض (+Exposure)',
      unexposedLabel: 'غير معرض (-Exposure)',
      outcomeLabel: 'مصاب (+Outcome)',
      noOutcomeLabel: 'غير مصاب (-Outcome)',
    },
    givenSummary: '30 مصاباً من 200 معرض · 10 مصابين من 200 غير معرض',
    substitutionSteps: [
      'وقوع المرض لدى المعرضين = 30 ÷ 200 = 0.15',
      'وقوع المرض لدى غير المعرضين = 10 ÷ 200 = 0.05',
      'RR = 0.15 ÷ 0.05',
    ],
    finalResult: 'RR = 3',
    interpretation: 'RR > 1 ← وقوع المرض لدى المعرضين 3 أضعاف غير المعرضين.',
  },
  {
    questionId: 'app2-q90',
    originalNumber: 90,
    studyType: 'تجربة سريرية (لقاح مقابل غفل)',
    formulaKey: 'rr',
    table2x2: {
      a: 5,
      b: 95,
      c: 20,
      d: 80,
      exposureLabel: 'ملقّح (+Intervention)',
      unexposedLabel: 'لقاح غفل (Placebo)',
      outcomeLabel: 'مصاب (+Outcome)',
      noOutcomeLabel: 'غير مصاب (-Outcome)',
    },
    givenSummary: '5 مصابين من 100 ملقح · 20 مصاباً من 100 في مجموعة الغفل',
    substitutionSteps: [
      'وقوع المرض لدى الملقحين = 5 ÷ 100 = 0.05',
      'وقوع المرض لدى الغفل = 20 ÷ 100 = 0.20',
      'RR = 0.05 ÷ 0.20',
    ],
    finalResult: 'RR = 0.25',
    interpretation: 'RR < 1 ← ارتباط سلبي: اللقاح عامل واقٍ ويخفض وقوع المرض إلى الربع.',
  },
];
