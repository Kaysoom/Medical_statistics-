import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  GitBranch,
  RotateCcw,
} from 'lucide-react';
import {
  DECISION_TREE_STEPS,
  EPI_FORMULAS,
  EPI_KEY_NOTES,
  EPI_PRACTICE_LINKS,
  EPI_WORKED_EXAMPLE,
  STUDY_COMPARISONS,
  STUDY_KEYWORD_ROWS,
} from '../data/epidemiologyGuide';
import { getQuestionById } from '../data/questions';
import { computeIncidence, computePrevalence, computeTable2x2, formatStatNumber } from '../utils/epiMath';
import { BidiText } from './BidiText';

interface EpidemiologyGuideViewProps {
  onBack: () => void;
  onPracticeQuestion: (questionId: string) => void;
}

export const EpidemiologyGuideView: React.FC<EpidemiologyGuideViewProps> = ({
  onBack,
  onPracticeQuestion,
}) => {
  // Interactive Decision Tree state
  const [ans1, setAns1] = useState<'yes' | 'no' | null>(null);
  const [ans1Random, setAns1Random] = useState<'yes' | 'no' | null>(null);
  const [ans2, setAns2] = useState<'yes' | 'no' | null>(null);
  const [ans2SameTime, setAns2SameTime] = useState<'yes' | 'no' | null>(null);
  const [ans3, setAns3] = useState<'yes' | 'no' | null>(null);

  const resetTree = () => {
    setAns1(null);
    setAns1Random(null);
    setAns2(null);
    setAns2SameTime(null);
    setAns3(null);
  };

  const treeResult = useMemo(() => {
    if (ans1 === 'yes') {
      if (ans1Random === 'yes') {
        return { title: 'تجربة معشاة محكومة RCT', measure: 'الخطر النسبي RR', detail: 'حدد الباحث التعرض ووزّع المشاركين عشوائياً على المجموعات.' };
      }
      if (ans1Random === 'no') {
        return { title: 'تجربة غير عشوائية Non-Randomised Trial', measure: 'الخطر النسبي RR', detail: 'حدد الباحث التعرض لكن دون توزيع عشوائي (أكثر عرضة للتحيز).' };
      }
      return null;
    }
    if (ans1 === 'no') {
      if (ans2 === 'no') {
        if (ans2SameTime === 'yes') {
          return { title: 'دراسة مقطعية مستعرضة Cross-sectional', measure: 'الانتشار Prevalence', detail: 'قيس التعرض والحصيلة في الوقت نفسه (Snapshot).' };
        }
        if (ans2SameTime === 'no') {
          return { title: 'دراسة وصفية (تقرير حالة أو سلسلة حالات)', measure: 'وصف دون مقياس خطر', detail: 'لا توجد مجموعة مقارنة؛ تصف حالة مفردة أو عدة حالات متشابهة.' };
        }
        return null;
      }
      if (ans2 === 'yes') {
        if (ans3 === 'yes') {
          return { title: 'دراسة حشدية Cohort Study', measure: 'الخطر النسبي RR', detail: 'بدأت الدراسة من التعرض وتتبعت الحصيلة (E → O).' };
        }
        if (ans3 === 'no') {
          return { title: 'دراسة حالة – شاهد Case-Control Study', measure: 'نسبة الأرجحية OR', detail: 'بدأت الدراسة من الحصيلة وعادت للماضي للتحري عن التعرض (O → E).' };
        }
        return null;
      }
    }
    return null;
  }, [ans1, ans1Random, ans2, ans2SameTime, ans3]);

  // Interactive 2x2 Table state (initialized to original worked example from p.3)
  const [cellA, setCellA] = useState(40);
  const [cellB, setCellB] = useState(60);
  const [cellC, setCellC] = useState(10);
  const [cellD, setCellD] = useState(90);

  const calc2x2 = useMemo(
    () => computeTable2x2({ a: cellA, b: cellB, c: cellC, d: cellD }),
    [cellA, cellB, cellC, cellD],
  );

  // Quick Prev/Inc calculator from original p.3 example
  const [popTotal, setPopTotal] = useState(500);
  const [existingCases, setExistingCases] = useState(50);
  const [newCases, setNewCases] = useState(9);

  const prevVal = computePrevalence(existingCases, popTotal);
  const incVal = computeIncidence(newCases, popTotal, existingCases);

  // Practical step-by-step selector
  const [activeCaseIdx, setActiveCaseIdx] = useState(2); // Q44 default (has 2x2 table)
  const [caseStep, setCaseStep] = useState<1 | 2 | 3 | 4>(1);
  const activeCase = EPI_PRACTICE_LINKS[activeCaseIdx];
  const linkedQuestion = getQuestionById(activeCase.questionId);

  const loadPresetInto2x2 = (a: number, b: number, c: number, d: number) => {
    setCellA(a);
    setCellB(b);
    setCellC(c);
    setCellD(d);
  };

  return (
    <div className="space-y-8 animate-fade-soft">
      {/* Header */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F6270] dark:text-[#3EA6B5] hover:underline cursor-pointer mb-2"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
          دليل حل أسئلة الوبائيات
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-[#485E68] dark:text-[#A8BCC4] max-w-3xl">
          خطوات منهجية مستخرجة مباشرةً من الملحق الثاني (صفحات 2–4) لتحديد نوع الدراسة، تنظيم جدول 2×2، اختيار القانون المناسب، والتطبيق العملي على الأسئلة الأصلية.
        </p>
      </div>

      {/* Part 1: Interactive Decision Tree */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#E6F2F4] dark:bg-[#17343B] text-[#0F6270] dark:text-[#3EA6B5] inline-flex items-center justify-center">
              <GitBranch className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold">أولاً: تحديد نوع الدراسة (شجرة قرارات تفاعلية)</h2>
              <p className="text-xs text-[#667B85] dark:text-[#7F97A1]">أجب عن الأسئلة الثلاثة بالترتيب الوارد في الملحق</p>
            </div>
          </div>
          {ans1 !== null && (
            <button
              type="button"
              onClick={resetTree}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F6270] dark:text-[#3EA6B5] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة من البداية</span>
            </button>
          )}
        </div>

        <div className="space-y-3">
          {/* Q1 */}
          <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="text-sm font-bold">1. {DECISION_TREE_STEPS[0].question}</div>
                <div className="text-xs text-[#667B85] dark:text-[#7F97A1] font-math mt-0.5">
                  {DECISION_TREE_STEPS[0].englishHint}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAns1('yes');
                    setAns2(null);
                    setAns2SameTime(null);
                    setAns3(null);
                  }}
                  className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                    ans1 === 'yes'
                      ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                      : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                  }`}
                >
                  نعم (تجريبية)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAns1('no');
                    setAns1Random(null);
                  }}
                  className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                    ans1 === 'no'
                      ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                      : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                  }`}
                >
                  لا (رقابية)
                </button>
              </div>
            </div>
          </div>

          {/* Experimental Follow-up */}
          {ans1 === 'yes' && (
            <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 animate-fade-soft">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">في التجريبية: هل وُزّع المشاركون عشوائياً؟</div>
                  <div className="text-xs text-[#667B85] dark:text-[#7F97A1] font-math mt-0.5">Random Allocation?</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAns1Random('yes')}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      ans1Random === 'yes'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    نعم (معشاة RCT)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAns1Random('no')}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      ans1Random === 'no'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    لا (غير عشوائية)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Q2 */}
          {ans1 === 'no' && (
            <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 animate-fade-soft">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">2. {DECISION_TREE_STEPS[1].question}</div>
                  <div className="text-xs text-[#667B85] dark:text-[#7F97A1] font-math mt-0.5">
                    {DECISION_TREE_STEPS[1].englishHint}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAns2('yes');
                      setAns2SameTime(null);
                    }}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      ans2 === 'yes'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    نعم (تحليلية)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAns2('no');
                      setAns3(null);
                    }}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      ans2 === 'no'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    لا (وصفية)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Descriptive follow-up: same time? */}
          {ans1 === 'no' && ans2 === 'no' && (
            <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 animate-fade-soft">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">هل قيس التعرض والحصيلة في الوقت نفسه؟</div>
                  <div className="text-xs text-[#667B85] dark:text-[#7F97A1] font-math mt-0.5">Outcome & Exposure at the same time</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAns2SameTime('yes')}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      ans2SameTime === 'yes'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    نعم (مقطعية)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAns2SameTime('no')}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      ans2SameTime === 'no'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    لا (حالة / سلسلة)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Q3 */}
          {ans1 === 'no' && ans2 === 'yes' && (
            <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 animate-fade-soft">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-sm font-bold">3. {DECISION_TREE_STEPS[2].question}</div>
                  <div className="text-xs text-[#667B85] dark:text-[#7F97A1] font-math mt-0.5">
                    {DECISION_TREE_STEPS[2].englishHint}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAns3('yes')}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                      ans3 === 'yes'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    <span>نعم — حشدية</span>
                    <span dir="ltr" className="font-math text-xs opacity-90 inline-flex items-center gap-0.5">
                      <span>(E</span>
                      <span>→</span>
                      <span>O)</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAns3('no')}
                    className={`h-10 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                      ans3 === 'no'
                        ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                        : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
                    }`}
                  >
                    <span>لا — حالة–شاهد</span>
                    <span dir="ltr" className="font-math text-xs opacity-90 inline-flex items-center gap-0.5">
                      <span>(O</span>
                      <span>→</span>
                      <span>E)</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Decision Result */}
          {treeResult && (
            <div className="rounded-xl bg-[#E7F6F0] dark:bg-[#133128] border border-[#157A57]/35 p-4 flex items-start gap-3 animate-fade-soft">
              <CheckCircle2 className="w-5 h-5 text-[#157A57] dark:text-[#34C28F] shrink-0 mt-0.5" />
              <div>
                <div className="text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                  النتيجة: <BidiText text={treeResult.title} />
                </div>
                <p className="text-sm text-[#485E68] dark:text-[#A8BCC4] mt-0.5">
                  <BidiText text={treeResult.detail} />
                </p>
                <div className="mt-1.5 text-xs font-semibold text-[#157A57] dark:text-[#34C28F]">
                  المقياس المناسب: <BidiText text={treeResult.measure} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Study Keyword Clues Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE4E8] dark:border-[#253942] text-right text-xs text-[#667B85] dark:text-[#7F97A1]">
                <th className="py-2.5 px-3 font-semibold">إذا ورد في نص السؤال</th>
                <th className="py-2.5 px-3 font-semibold">فالدراسة غالباً</th>
                <th className="py-2.5 px-3 font-semibold">المقياس المناسب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F5] dark:divide-[#1F313A]">
              {STUDY_KEYWORD_ROWS.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 text-[#0F1F26] dark:text-[#E8F1F4]">{row.clue}</td>
                  <td className="py-2.5 px-3 font-semibold text-[#0F6270] dark:text-[#3EA6B5]"><BidiText text={row.studyType} /></td>
                  <td className="py-2.5 px-3 text-[#485E68] dark:text-[#A8BCC4]"><BidiText text={row.measure} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 7 Study Comparisons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {STUDY_COMPARISONS.map((item) => (
            <div
              key={item.name}
              className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4"
            >
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">{item.category}</div>
              <h3 className="mt-1 text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                <BidiText text={item.name} />
              </h3>
              <div className="text-xs font-math text-[#0F6270] dark:text-[#3EA6B5] mt-0.5">{item.english}</div>
              <p className="mt-2 text-xs leading-relaxed text-[#485E68] dark:text-[#A8BCC4]">
                {item.summary}
              </p>
              <div className="mt-2 text-xs font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">
                المقياس: <BidiText text={item.measure} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Part 2: Interactive 2x2 Table */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-[#E6F2F4] dark:bg-[#17343B] text-[#0F6270] dark:text-[#3EA6B5] inline-flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold">ثانياً: جدول 2×2 التفاعلي</h2>
              <p className="text-xs text-[#667B85] dark:text-[#7F97A1]">التعرض في الأسطر والحصيلة في الأعمدة كما ورد في الدليل (ص 2)</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => loadPresetInto2x2(40, 60, 10, 90)}
              className="h-8 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] cursor-pointer"
            >
              مثال الدليل (ص 3)
            </button>
            <button
              type="button"
              onClick={() => loadPresetInto2x2(30, 10, 20, 40)}
              className="h-8 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] cursor-pointer"
            >
              السؤال 44
            </button>
            <button
              type="button"
              onClick={() => loadPresetInto2x2(20, 80, 2, 98)}
              className="h-8 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] cursor-pointer"
            >
              السؤال 57
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="p-3 border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-right font-semibold">
                  التعرض / الحصيلة
                </th>
                <th className="p-3 border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-center font-semibold">
                  مصاب <span className="font-math">(Outcome +)</span>
                </th>
                <th className="p-3 border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-center font-semibold">
                  غير مصاب <span className="font-math">(Outcome -)</span>
                </th>
                <th className="p-3 border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-center font-semibold">
                  المجموع
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th className="p-3 border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-right font-semibold">
                  معرض <span className="font-math">(Exposure +)</span>
                </th>
                <td className="p-3 border border-[#DCE4E8] dark:border-[#253942] text-center">
                  <label className="text-xs font-math text-[#0F6270] dark:text-[#3EA6B5] block mb-1">A</label>
                  <input
                    type="number"
                    min={0}
                    value={cellA}
                    onChange={(e) => setCellA(Number(e.target.value) || 0)}
                    aria-label="الخانة A: معرض ومصاب"
                    className="w-24 h-10 text-center rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#0D161A] font-math font-semibold"
                  />
                </td>
                <td className="p-3 border border-[#DCE4E8] dark:border-[#253942] text-center">
                  <label className="text-xs font-math text-[#0F6270] dark:text-[#3EA6B5] block mb-1">B</label>
                  <input
                    type="number"
                    min={0}
                    value={cellB}
                    onChange={(e) => setCellB(Number(e.target.value) || 0)}
                    aria-label="الخانة B: معرض وغير مصاب"
                    className="w-24 h-10 text-center rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#0D161A] font-math font-semibold"
                  />
                </td>
                <td className="p-3 border border-[#DCE4E8] dark:border-[#253942] text-center font-math font-bold tabular-nums">
                  {calc2x2.exposedTotal}
                </td>
              </tr>
              <tr>
                <th className="p-3 border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-right font-semibold">
                  غير معرض <span className="font-math">(Exposure -)</span>
                </th>
                <td className="p-3 border border-[#DCE4E8] dark:border-[#253942] text-center">
                  <label className="text-xs font-math text-[#0F6270] dark:text-[#3EA6B5] block mb-1">C</label>
                  <input
                    type="number"
                    min={0}
                    value={cellC}
                    onChange={(e) => setCellC(Number(e.target.value) || 0)}
                    aria-label="الخانة C: غير معرض ومصاب"
                    className="w-24 h-10 text-center rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#0D161A] font-math font-semibold"
                  />
                </td>
                <td className="p-3 border border-[#DCE4E8] dark:border-[#253942] text-center">
                  <label className="text-xs font-math text-[#0F6270] dark:text-[#3EA6B5] block mb-1">D</label>
                  <input
                    type="number"
                    min={0}
                    value={cellD}
                    onChange={(e) => setCellD(Number(e.target.value) || 0)}
                    aria-label="الخانة D: غير معرض وغير مصاب"
                    className="w-24 h-10 text-center rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#0D161A] font-math font-semibold"
                  />
                </td>
                <td className="p-3 border border-[#DCE4E8] dark:border-[#253942] text-center font-math font-bold tabular-nums">
                  {calc2x2.unexposedTotal}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Live RR & OR Output */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 space-y-1.5">
            <div className="text-xs font-semibold text-[#667B85] dark:text-[#7F97A1]">الخطر النسبي (RR) — للحشدية والتجريبية</div>
            <div className="text-2xl font-bold font-math text-[#0F6270] dark:text-[#3EA6B5]">
              RR = {formatStatNumber(calc2x2.rr)}
            </div>
            <div className="text-xs font-math text-[#485E68] dark:text-[#A8BCC4]">
              ({cellA} / {calc2x2.exposedTotal}) ÷ ({cellC} / {calc2x2.unexposedTotal})
            </div>
            <p className="text-xs text-[#0F1F26] dark:text-[#E8F1F4]">{calc2x2.rrInterpretation}</p>
          </div>

          <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 space-y-1.5">
            <div className="text-xs font-semibold text-[#667B85] dark:text-[#7F97A1]">نسبة الأرجحية (OR) — للحالة والشاهد</div>
            <div className="text-2xl font-bold font-math text-[#0F6270] dark:text-[#3EA6B5]">
              OR = {formatStatNumber(calc2x2.or)}
            </div>
            <div className="text-xs font-math text-[#485E68] dark:text-[#A8BCC4]">
              ({cellA} × {cellD}) ÷ ({cellB} × {cellC})
            </div>
            <p className="text-xs text-[#0F1F26] dark:text-[#E8F1F4]">{calc2x2.orInterpretation}</p>
          </div>
        </div>

        {/* Mini Prevalence / Incidence Calculator */}
        <div className="pt-4 border-t border-[#DCE4E8] dark:border-[#253942] grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs text-[#667B85] dark:text-[#7F97A1] mb-1">الجمهرة الكلية</label>
              <input
                type="number"
                min={1}
                value={popTotal}
                onChange={(e) => setPopTotal(Number(e.target.value) || 0)}
                className="w-full h-10 px-2 text-center rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] font-math text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#667B85] dark:text-[#7F97A1] mb-1">مصابون أصلاً</label>
              <input
                type="number"
                min={0}
                value={existingCases}
                onChange={(e) => setExistingCases(Number(e.target.value) || 0)}
                className="w-full h-10 px-2 text-center rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] font-math text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#667B85] dark:text-[#7F97A1] mb-1">حالات جديدة</label>
              <input
                type="number"
                min={0}
                value={newCases}
                onChange={(e) => setNewCases(Number(e.target.value) || 0)}
                className="w-full h-10 px-2 text-center rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] font-math text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm tabular-nums">
            <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] p-3">
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">الانتشار (Prevalence)</div>
              <div className="text-lg font-bold font-math text-[#0F6270] dark:text-[#3EA6B5]">
                {prevVal !== null ? `${formatStatNumber(prevVal * 100)}%` : '—'}
              </div>
            </div>
            <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] p-3">
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">الوقوع (Incidence)</div>
              <div className="text-lg font-bold font-math text-[#0F6270] dark:text-[#3EA6B5]">
                {incVal !== null ? `${formatStatNumber(incVal * 100)}%` : '—'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Part 3: Formulas & Interpretation */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-7 space-y-5">
        <h2 className="text-lg font-bold">ثالثاً: القوانين وطريقة التفسير</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EPI_FORMULAS.map((f) => (
            <article
              key={f.key}
              className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 space-y-2.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">{f.titleAr}</h3>
                <span className="text-xs font-math text-[#0F6270] dark:text-[#3EA6B5]">{f.titleEn}</span>
              </div>

              <div className="rounded-lg bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] px-3 py-2 text-sm font-bold text-center">
                <BidiText text={f.formula} />
              </div>

              {f.altFormula && (
                <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">
                  <BidiText text={f.altFormula} />
                </div>
              )}

              <dl className="space-y-1.5 text-xs leading-relaxed text-[#485E68] dark:text-[#A8BCC4]">
                <div><strong className="text-[#0F1F26] dark:text-[#E8F1F4]">متى نستخدمه: </strong>{f.whenToUse}</div>
                <div><strong className="text-[#0F1F26] dark:text-[#E8F1F4]">استخراج الأرقام: </strong><BidiText text={f.howToExtract} /></div>
                <div><strong className="text-[#0F1F26] dark:text-[#E8F1F4]">التعويض: </strong><BidiText text={f.howToSubstitute} /></div>
                <div><strong className="text-[#0F1F26] dark:text-[#E8F1F4]">الحساب: </strong><BidiText text={f.howToCalculate} /></div>
                <div><strong className="text-[#0F1F26] dark:text-[#E8F1F4]">التفسير: </strong><BidiText text={f.howToInterpret} /></div>
              </dl>
            </article>
          ))}
        </div>

        {/* Original Worked Example + Interpretation Table */}
        <div className="rounded-xl bg-[#E6F2F4]/60 dark:bg-[#17343B]/60 border border-[#0F6270]/25 p-4 space-y-2 text-sm">
          <h3 className="font-bold text-[#0F1F26] dark:text-[#E8F1F4]">{EPI_WORKED_EXAMPLE.title}</h3>
          <p className="text-[#485E68] dark:text-[#A8BCC4]">{EPI_WORKED_EXAMPLE.statement}</p>
          <ul className="space-y-1 text-[#0F1F26] dark:text-[#E8F1F4] text-xs sm:text-sm list-disc list-inside">
            <li><BidiText text={EPI_WORKED_EXAMPLE.cohortNote} /></li>
            <li><BidiText text={EPI_WORKED_EXAMPLE.caseControlNote} /></li>
            <li><BidiText text={EPI_WORKED_EXAMPLE.prevIncNote} /></li>
          </ul>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DCE4E8] dark:border-[#253942] text-right text-xs text-[#667B85] dark:text-[#7F97A1]">
                <th className="py-2.5 px-3 font-semibold">قيمة OR أو RR</th>
                <th className="py-2.5 px-3 font-semibold">نوع الارتباط</th>
                <th className="py-2.5 px-3 font-semibold">التفسير</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF3F5] dark:divide-[#1F313A]">
              <tr>
                <td className="py-2.5 px-3 font-semibold">أكبر من 1</td>
                <td className="py-2.5 px-3">ارتباط إيجابي</td>
                <td className="py-2.5 px-3">التعرض عامل خطورة للمرض</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">تساوي 1</td>
                <td className="py-2.5 px-3">لا يوجد ارتباط</td>
                <td className="py-2.5 px-3">لا علاقة بين التعرض والمرض</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold">أصغر من 1</td>
                <td className="py-2.5 px-3">ارتباط سلبي</td>
                <td className="py-2.5 px-3">التعرض عامل واقٍ من المرض</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {EPI_KEY_NOTES.map((note) => (
            <div key={note.title} className="rounded-xl border border-[#DCE4E8] dark:border-[#253942] p-3.5 text-xs leading-relaxed">
              <div className="font-bold text-[#0F1F26] dark:text-[#E8F1F4] mb-1">{note.title}</div>
              <p className="text-[#485E68] dark:text-[#A8BCC4]">{note.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Part 4: Practical Application using Original Appendix 2 Questions */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-7 space-y-5">
        <div>
          <h2 className="text-lg font-bold">رابعاً: تطبيق عملي على أسئلة الملحق الثاني الأصلية</h2>
          <p className="text-xs text-[#667B85] dark:text-[#7F97A1] mt-0.5">
            انتقل خطوة بخطوة من نص السؤال الأصلي إلى جدول 2×2 ثم القانون ثم النتيجة والتفسير.
          </p>
        </div>

        {/* Selector buttons */}
        <div className="flex flex-wrap gap-2">
          {EPI_PRACTICE_LINKS.map((item, idx) => (
            <button
              key={item.questionId}
              type="button"
              onClick={() => {
                setActiveCaseIdx(idx);
                setCaseStep(1);
              }}
              className={`h-9 px-3.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                idx === activeCaseIdx
                  ? 'bg-[#0F6270] text-white border-[#0F6270] dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                  : 'bg-[#F6F8FA] dark:bg-[#1A2B33] border-[#DCE4E8] dark:border-[#253942] text-[#0F1F26] dark:text-[#E8F1F4]'
              }`}
            >
              سؤال {item.originalNumber} · {item.studyType.split('(')[0].trim()}
            </button>
          ))}
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { s: 1 as const, label: '1. السؤال' },
            { s: 2 as const, label: '2. الجدول / المعطيات' },
            { s: 3 as const, label: '3. القانون والتعويض' },
            { s: 4 as const, label: '4. النتيجة' },
          ].map((st) => (
            <button
              key={st.s}
              type="button"
              onClick={() => setCaseStep(st.s)}
              className={`h-10 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                caseStep === st.s
                  ? 'border-[#0F6270] bg-[#E6F2F4] text-[#0F6270] dark:border-[#3EA6B5] dark:bg-[#17343B] dark:text-[#3EA6B5]'
                  : 'border-[#DCE4E8] dark:border-[#253942] text-[#667B85] dark:text-[#7F97A1]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Step Content */}
        <div className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-5 space-y-4">
          {caseStep === 1 && linkedQuestion && (
            <div className="space-y-3">
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">
                الملحق الثاني · السؤال #{linkedQuestion.originalNumber} (ص {linkedQuestion.sourcePage})
              </div>
              <p className="text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                <BidiText text={linkedQuestion.text} />
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-math">
                {(['A', 'B', 'C', 'D'] as const).map((k) => (
                  <div key={k} className="rounded-lg bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-2.5 text-center">
                    <strong>{k}:</strong> <BidiText text={linkedQuestion.choices[k]} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {caseStep === 2 && (
            <div className="space-y-3">
              <div className="text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4]">تنظيم المعطيات</div>
              <p className="text-sm text-[#485E68] dark:text-[#A8BCC4]">
                <BidiText text={activeCase.givenSummary} />
              </p>
              {activeCase.table2x2 && (
                <div className="overflow-x-auto">
                  <table className="w-full max-w-lg text-sm border-collapse bg-white dark:bg-[#132026]">
                    <thead>
                      <tr>
                        <th className="p-2.5 border border-[#DCE4E8] dark:border-[#253942]" />
                        <th className="p-2.5 border border-[#DCE4E8] dark:border-[#253942]">{activeCase.table2x2.outcomeLabel}</th>
                        <th className="p-2.5 border border-[#DCE4E8] dark:border-[#253942]">{activeCase.table2x2.noOutcomeLabel}</th>
                      </tr>
                    </thead>
                    <tbody className="text-center font-math">
                      <tr>
                        <th className="p-2.5 border border-[#DCE4E8] dark:border-[#253942] font-sans text-right">{activeCase.table2x2.exposureLabel}</th>
                        <td className="p-2.5 border border-[#DCE4E8] dark:border-[#253942]">A = {activeCase.table2x2.a}</td>
                        <td className="p-2.5 border border-[#DCE4E8] dark:border-[#253942]">B = {activeCase.table2x2.b}</td>
                      </tr>
                      <tr>
                        <th className="p-2.5 border border-[#DCE4E8] dark:border-[#253942] font-sans text-right">{activeCase.table2x2.unexposedLabel}</th>
                        <td className="p-2.5 border border-[#DCE4E8] dark:border-[#253942]">C = {activeCase.table2x2.c}</td>
                        <td className="p-2.5 border border-[#DCE4E8] dark:border-[#253942]">D = {activeCase.table2x2.d}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {caseStep === 3 && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4]">خطوات التعويض والحساب</div>
              <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#0F1F26] dark:text-[#E8F1F4] tabular-nums">
                {activeCase.substitutionSteps.map((s, i) => (
                  <li key={i}><BidiText text={s} /></li>
                ))}
              </ol>
            </div>
          )}

          {caseStep === 4 && (
            <div className="space-y-2">
              <div className="text-xl font-bold font-math text-[#157A57] dark:text-[#34C28F]">
                {activeCase.finalResult}
              </div>
              <p className="text-sm text-[#0F1F26] dark:text-[#E8F1F4]">
                <BidiText text={activeCase.interpretation} />
              </p>
              {linkedQuestion && (
                <p className="text-xs text-[#667B85] dark:text-[#7F97A1]">
                  الخيار الصحيح في بنك الأسئلة: <strong>{linkedQuestion.correctAnswer}</strong> ({linkedQuestion.choices[linkedQuestion.correctAnswer]})
                </p>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-[#DCE4E8] dark:border-[#253942] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onPracticeQuestion(activeCase.questionId)}
              className="text-xs font-semibold text-[#0F6270] dark:text-[#3EA6B5] hover:underline cursor-pointer"
            >
              حل هذا السؤال مباشرةً في وضع التدريب
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={caseStep === 1}
                onClick={() => setCaseStep((p) => (Math.max(1, p - 1) as 1 | 2 | 3 | 4))}
                className="h-9 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                السابق
              </button>
              <button
                type="button"
                disabled={caseStep === 4}
                onClick={() => setCaseStep((p) => (Math.min(4, p + 1) as 1 | 2 | 3 | 4))}
                className="h-9 px-3 rounded-lg bg-[#0F6270] text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <span>التالي</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
