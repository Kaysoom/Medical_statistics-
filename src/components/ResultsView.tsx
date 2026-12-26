import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ExamSubmissionSummary, Question } from '../types/models';
import { getAppendixById, getSectionById } from '../data/sections';
import { BidiText } from './BidiText';

interface ResultsViewProps {
  summary: ExamSubmissionSummary;
  onRetryAll: () => void;
  onReviewWrong: () => void;
  onBackHome: () => void;
  onOpenExplanation: (q: Question) => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  summary,
  onRetryAll,
  onReviewWrong,
  onBackHome,
  onOpenExplanation,
}) => {
  const showAppendixSplit =
    summary.byAppendix.app1.total > 0 && summary.byAppendix.app2.total > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-soft">
      {/* Header Summary Card */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#667B85] dark:text-[#7F97A1]">نتيجة الجلسة</div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
              {summary.title}
            </h1>
          </div>
          <div className="text-right sm:text-left tabular-nums">
            <div className="text-4xl font-bold text-[#0F6270] dark:text-[#3EA6B5]">
              {summary.accuracy}%
            </div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">
              {summary.correct} صحيح من {summary.total}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#DCE4E8] dark:border-[#253942] grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">الإجمالي</div>
            <div className="mt-1 text-xl font-bold">{summary.total}</div>
          </div>
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">الصحيحة</div>
            <div className="mt-1 text-xl font-bold text-[#157A57] dark:text-[#34C28F]">{summary.correct}</div>
          </div>
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">الخاطئة</div>
            <div className="mt-1 text-xl font-bold text-[#B91C1C] dark:text-[#F17373]">{summary.wrong}</div>
          </div>
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">دون إجابة</div>
            <div className="mt-1 text-xl font-bold text-[#485E68] dark:text-[#A8BCC4]">{summary.unanswered}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {summary.wrongItems.length > 0 && (
            <button
              type="button"
              onClick={onReviewWrong}
              className="h-11 px-5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>إعادة حل الأخطاء ({summary.wrongItems.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRetryAll}
            className="h-11 px-5 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="h-11 px-5 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#0F1F26] dark:text-[#E8F1F4] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#EEF3F5] dark:hover:bg-[#223640] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الرئيسية</span>
          </button>
        </div>
      </section>

      {/* Distribution by Appendix (comprehensive exam) */}
      {showAppendixSplit && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(['app1', 'app2'] as const).map((id) => {
            const b = summary.byAppendix[id];
            const pct = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
            return (
              <div
                key={id}
                className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 tabular-nums"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">{id === 'app1' ? 'الملحق الأول' : 'الملحق الثاني'}</h2>
                  <span className="text-lg font-bold text-[#0F6270] dark:text-[#3EA6B5]">{pct}%</span>
                </div>
                <div className="mt-1 text-xs text-[#667B85] dark:text-[#7F97A1]">
                  {b.correct} صحيح · {b.wrong} خطأ · من أصل {b.total} سؤال
                </div>
                <div className="mt-3 h-2 rounded-full bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F6270] dark:bg-[#3EA6B5]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Breakdown by Section */}
      {summary.bySection.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-6">
          <h2 className="text-base font-bold mb-4">توزيع النتيجة حسب الأقسام</h2>
          <div className="space-y-4">
            {summary.bySection.map((sec) => {
              const pct = sec.total > 0 ? Math.round((sec.correct / sec.total) * 100) : 0;
              return (
                <div key={sec.sectionId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-[#0F1F26] dark:text-[#E8F1F4]">
                      {sec.appendixId === 'app1' ? 'الملحق 1' : 'الملحق 2'} · {sec.sectionTitle}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#0F6270] dark:text-[#3EA6B5] whitespace-nowrap">
                      {sec.correct}/{sec.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#157A57] dark:bg-[#34C28F]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Wrong / Unanswered Questions with explanations */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-6">
        <h2 className="text-base font-bold mb-4">
          {summary.wrongItems.length === 0
            ? 'أداء ممتاز!'
            : `الأسئلة الخاطئة أو غير المجاب عنها (${summary.wrongItems.length})`}
        </h2>

        {summary.wrongItems.length === 0 ? (
          <div className="flex items-center gap-3 text-sm text-[#157A57] dark:text-[#34C28F]">
            <CheckCircle2 className="w-5 h-5" />
            <span>أجبت عن جميع الأسئلة بشكل صحيح.</span>
          </div>
        ) : (
          <div className="divide-y divide-[#EEF3F5] dark:divide-[#1F313A]">
            {summary.wrongItems.map(({ question, selected }) => {
              const app = getAppendixById(question.appendixId);
              const sec = getSectionById(question.sectionId);
              return (
                <div key={question.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                        {app?.title} · {sec?.title} · السؤال #{question.originalNumber}
                      </div>
                      <h3 className="mt-1 text-sm sm:text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                        <BidiText text={question.text} />
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenExplanation(question)}
                      className="h-9 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] text-xs font-semibold text-[#0F6270] dark:text-[#3EA6B5] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#E6F2F4]/60 dark:hover:bg-[#17343B]"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>الشرح والملاحظات</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs sm:text-sm">
                    <span className="text-[#B91C1C] dark:text-[#F17373]">
                      إجابتك: {selected ? `${selected} — ${question.choices[selected]}` : 'لم يُجب'}
                    </span>
                    <span className="text-[#157A57] dark:text-[#34C28F] font-semibold">
                      الصحيحة: {question.correctAnswer} — <BidiText text={question.choices[question.correctAnswer]} />
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#485E68] dark:text-[#A8BCC4] leading-relaxed">
                    <BidiText text={question.explanation} />
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
