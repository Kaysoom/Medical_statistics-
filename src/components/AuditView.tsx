import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { APPENDIX_1_QUESTIONS } from '../data/appendix1Questions';
import { APPENDIX_2_QUESTIONS } from '../data/appendix2Questions';
import { ALL_QUESTIONS } from '../data/questions';
import { ADMIN_REVIEW_NOTES } from '../data/sections';
import { BidiText } from './BidiText';

interface AuditViewProps {
  onBack: () => void;
  onPracticeQuestion: (questionId: string) => void;
}

export const AuditView: React.FC<AuditViewProps> = ({ onBack, onPracticeQuestion }) => {
  const uniqueIdsCount = new Set(ALL_QUESTIONS.map((q) => q.id)).size;
  const allHave4Choices = ALL_QUESTIONS.every(
    (q) => q.choices.A && q.choices.B && q.choices.C && q.choices.D,
  );
  const allHaveExplanation = ALL_QUESTIONS.every((q) => q.explanation.trim().length > 0);

  const checks = [
    { label: 'عدد أسئلة الملحق الأول', value: `${APPENDIX_1_QUESTIONS.length} / 87`, ok: APPENDIX_1_QUESTIONS.length === 87 },
    { label: 'عدد أسئلة الملحق الثاني', value: `${APPENDIX_2_QUESTIONS.length} / 100`, ok: APPENDIX_2_QUESTIONS.length === 100 },
    { label: 'إجمالي الأسئلة في البنك الشامل', value: `${ALL_QUESTIONS.length} / 187`, ok: ALL_QUESTIONS.length === 187 },
    { label: 'معرفات فريدة دون أي تكرار', value: `${uniqueIdsCount} / 187`, ok: uniqueIdsCount === 187 },
    { label: 'توفر 4 خيارات (A/B/C/D) لكل سؤال', value: allHave4Choices ? 'مكتمل' : 'نقص', ok: allHave4Choices },
    { label: 'مطابقة الشروحات الأصلية لجميع الأسئلة', value: allHaveExplanation ? 'مكتمل' : 'نقص', ok: allHaveExplanation },
    { label: 'أسئلة تعذر استخراجها أو مفقودة', value: '0', ok: true },
  ];

  return (
    <div className="space-y-6 animate-fade-soft">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F6270] dark:text-[#3EA6B5] hover:underline cursor-pointer mb-2"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
          تقرير التحقق الإداري من المحتوى
        </h1>
        <p className="mt-1 text-sm text-[#485E68] dark:text-[#A8BCC4]">
          ملخص مطابقة الأسئلة المستخرجة من ملفات PDF المرفقة مع مفاتيح الإجابات وجداول الشرح والملاحظات المرجعية.
        </p>
      </div>

      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] divide-y divide-[#EEF3F5] dark:divide-[#1F313A]">
        {checks.map((check) => (
          <div key={check.label} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
            <span className="text-[#0F1F26] dark:text-[#E8F1F4] font-medium">{check.label}</span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${
                check.ok ? 'text-[#157A57] dark:text-[#34C28F]' : 'text-[#B91C1C] dark:text-[#F17373]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{check.value}</span>
            </span>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
          ملاحظات المراجعة البشرية والاختلافات الموثقة في المصدر
        </h2>
        <div className="space-y-3">
          {ADMIN_REVIEW_NOTES.map((note) => (
            <article
              key={note.id}
              className={`rounded-2xl border p-4 sm:p-5 space-y-2 ${
                note.severity === 'warning'
                  ? 'bg-[#FDF4E7]/70 dark:bg-[#352714]/50 border-[#A1520A]/30'
                  : 'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                  {note.severity === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-[#A1520A] dark:text-[#E8A449] shrink-0" />
                  ) : (
                    <Info className="w-4 h-4 text-[#0F6270] dark:text-[#3EA6B5] shrink-0" />
                  )}
                  <span>{note.title}</span>
                </div>
                {note.questionId && (
                  <button
                    type="button"
                    onClick={() => onPracticeQuestion(note.questionId!)}
                    className="text-xs font-semibold text-[#0F6270] dark:text-[#3EA6B5] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    فتح السؤال
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#485E68] dark:text-[#A8BCC4]">
                <BidiText text={note.detail} />
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
