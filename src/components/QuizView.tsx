import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Grid3X3,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { getAppendixById, getSectionById } from '../data/sections';
import {
  ChoiceKey,
  PersistedState,
  Question,
  QuizMode,
} from '../types/models';
import { BidiText } from './BidiText';

interface QuizViewProps {
  questions: Question[];
  mode: QuizMode;
  sessionAnswers: Record<string, ChoiceKey>;
  currentIndex: number;
  state: PersistedState;
  onIndexChange: (idx: number) => void;
  onSelectAnswer: (question: Question, choice: ChoiceKey) => void;
  onRetryQuestion: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onToggleRevealMode: () => void;
  onOpenExplanation: (question: Question, hideAnswer: boolean) => void;
  onFinishExam: () => void;
  onBackToSections: () => void;
  onOpenStats: () => void;
}

const CHOICE_KEYS: ChoiceKey[] = ['A', 'B', 'C', 'D'];

const MODE_LABELS: Record<QuizMode, string> = {
  practice: 'التدريب العادي',
  section_exam: 'اختبار القسم',
  appendix_exam: 'اختبار الملحق كاملاً',
  comprehensive_exam: 'الاختبار الشامل',
  mistakes_review: 'مراجعة الأخطاء',
  bookmarks_review: 'الأسئلة المحفوظة',
};

export const QuizView: React.FC<QuizViewProps> = ({
  questions,
  mode,
  sessionAnswers,
  currentIndex,
  state,
  onIndexChange,
  onSelectAnswer,
  onRetryQuestion,
  onToggleBookmark,
  onToggleRevealMode,
  onOpenExplanation,
  onFinishExam,
  onBackToSections,
  onOpenStats,
}) => {
  const [showGrid, setShowGrid] = useState(false);

  const isExamMode =
    mode === 'section_exam' || mode === 'appendix_exam' || mode === 'comprehensive_exam';

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () => questions.filter((q) => sessionAnswers[q.id] !== undefined).length,
    [questions, sessionAnswers],
  );

  if (questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-8 text-center">
        <h2 className="text-xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
          لا توجد أسئلة في هذا النمط حالياً
        </h2>
        <p className="mt-2 text-sm text-[#485E68] dark:text-[#A8BCC4]">
          {mode === 'mistakes_review'
            ? 'رائع! لا توجد أخطاء بانتظار المراجعة حالياً.'
            : mode === 'bookmarks_review'
              ? 'لم تقم بحفظ أي أسئلة في المفضلة بعد. اضغط أيقونة الحفظ داخل أي سؤال للرجوع إليه لاحقاً.'
              : 'اختر قسماً واحداً على الأقل لبدء التدريب.'}
        </p>
        <button
          type="button"
          onClick={onBackToSections}
          className="mt-5 h-11 px-6 rounded-lg bg-[#0F6270] text-white text-sm font-semibold hover:bg-[#0B4B56] transition-colors cursor-pointer"
        >
          العودة للأقسام
        </button>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const appendix = getAppendixById(currentQuestion.appendixId);
  const section = getSectionById(currentQuestion.sectionId);
  const selected = sessionAnswers[currentQuestion.id];
  const isAnswered = selected !== undefined;
  const isBookmarked = state.bookmarks.includes(currentQuestion.id);
  const hasNote = Boolean(state.notes[currentQuestion.id]?.trim());
  const progressRec = state.progress[currentQuestion.id];

  const showRevealImmediately = !isExamMode && state.settings.revealMode === 'show_immediately';
  const revealFeedback = !isExamMode && (isAnswered || showRevealImmediately);
  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5 animate-fade-soft">
      {/* Top Session Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToSections}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#0F6270] dark:text-[#3EA6B5] hover:underline whitespace-nowrap cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span>العودة للأقسام</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGrid((s) => !s)}
              aria-expanded={showGrid}
              className="h-9 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#0F1F26] dark:text-[#E8F1F4] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#EEF3F5] dark:hover:bg-[#223640] cursor-pointer"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span className="tabular-nums">{currentIndex + 1} / {questions.length}</span>
            </button>
            <button
              type="button"
              onClick={onOpenStats}
              aria-label="الإحصائيات"
              className="h-9 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#0F1F26] dark:text-[#E8F1F4] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#EEF3F5] dark:hover:bg-[#223640] cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">الإحصائيات</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#667B85] dark:text-[#7F97A1]">
          <div className="min-w-0 truncate">
            <span className="font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">{appendix?.title}</span>
            <span className="mx-1.5">·</span>
            <span>{section?.title}</span>
          </div>
          <span className="whitespace-nowrap shrink-0">{MODE_LABELS[mode]}</span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0F6270] dark:bg-[#3EA6B5] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Expandable question navigator grid */}
        {showGrid && (
          <div className="pt-3 border-t border-[#DCE4E8] dark:border-[#253942]">
            <div className="flex items-center justify-between text-xs text-[#667B85] dark:text-[#7F97A1] mb-2">
              <span>الانتقال السريع إلى سؤال</span>
              <span className="tabular-nums">أُجيب عن {answeredCount} من {questions.length}</span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 max-h-44 overflow-y-auto p-0.5">
              {questions.map((q, idx) => {
                const ans = sessionAnswers[q.id];
                const isCurrent = idx === currentIndex;
                let cls = 'bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#485E68] dark:text-[#A8BCC4] border-[#DCE4E8] dark:border-[#253942]';
                if (ans !== undefined) {
                  if (isExamMode) {
                    cls = 'bg-[#E6F2F4] dark:bg-[#17343B] text-[#0F6270] dark:text-[#3EA6B5] border-[#0F6270]/40';
                  } else if (ans === q.correctAnswer) {
                    cls = 'bg-[#E7F6F0] dark:bg-[#133128] text-[#157A57] dark:text-[#34C28F] border-[#157A57]/40';
                  } else {
                    cls = 'bg-[#FDECEC] dark:bg-[#3A191B] text-[#B91C1C] dark:text-[#F17373] border-[#B91C1C]/40';
                  }
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      onIndexChange(idx);
                      setShowGrid(false);
                    }}
                    className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${cls} ${
                      isCurrent ? 'ring-2 ring-[#0F6270] dark:ring-[#3EA6B5]' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Mode Visibility Toggle (practice modes only) */}
      {!isExamMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EEF3F5] dark:bg-[#1A2B33] text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                if (state.settings.revealMode !== 'hide_until_answer') onToggleRevealMode();
              }}
              className={`h-8 px-3 rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                state.settings.revealMode === 'hide_until_answer'
                  ? 'bg-white dark:bg-[#132026] text-[#0F1F26] dark:text-[#E8F1F4] shadow-xs'
                  : 'text-[#485E68] dark:text-[#A8BCC4]'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>إخفاء الإجابة حتى أجيب</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (state.settings.revealMode !== 'show_immediately') onToggleRevealMode();
              }}
              className={`h-8 px-3 rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                state.settings.revealMode === 'show_immediately'
                  ? 'bg-white dark:bg-[#132026] text-[#0F1F26] dark:text-[#E8F1F4] shadow-xs'
                  : 'text-[#485E68] dark:text-[#A8BCC4]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>إظهار الإجابة والتفسير</span>
            </button>
          </div>

          <span className="text-xs text-[#667B85] dark:text-[#7F97A1] hidden sm:inline">
            اضغط مرتين على بطاقة السؤال لفتح الشرح والملاحظات
          </span>
        </div>
      )}

      {/* Question Card */}
      <article
        data-testid="question-card"
        onDoubleClick={() => onOpenExplanation(currentQuestion, isExamMode || (!revealFeedback && !isAnswered))}
        className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-7 select-text"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
            <span>السؤال الأصلي #{currentQuestion.originalNumber}</span>
            <span className="mx-1.5">·</span>
            <span>ص {currentQuestion.sourcePage}</span>
            {progressRec?.inMistakes && !isExamMode && (
              <>
                <span className="mx-1.5">·</span>
                <span className="text-[#B91C1C] dark:text-[#F17373] font-medium">
                  سجل الأخطاء ({progressRec.streakSinceWrong}/2 للإتقان)
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(currentQuestion.id)}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? 'إزالة من المحفوظة' : 'حفظ السؤال في المفضلة'}
            className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              isBookmarked
                ? 'border-[#A1520A]/40 bg-[#FDF4E7] dark:bg-[#352714] text-[#A1520A] dark:text-[#E8A449]'
                : 'border-[#DCE4E8] dark:border-[#253942] text-[#485E68] dark:text-[#A8BCC4] hover:bg-[#F6F8FA] dark:hover:bg-[#1A2B33]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            <span>{isBookmarked ? 'محفوظ' : 'حفظ'}</span>
          </button>
        </div>

        <h2 className="text-lg sm:text-xl font-bold leading-relaxed text-[#0F1F26] dark:text-[#E8F1F4]">
          <BidiText text={currentQuestion.text} />
        </h2>

        {/* Choices A / B / C / D */}
        <div className="mt-6 space-y-3" role="group" aria-label="خيارات الإجابة">
          {CHOICE_KEYS.map((key) => {
            const isSelected = selected === key;
            const isCorrectChoice = key === currentQuestion.correctAnswer;

            let containerCls =
              'border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA]/70 dark:bg-[#1A2B33]/60 hover:border-[#0F6270] dark:hover:border-[#3EA6B5] hover:bg-[#E6F2F4]/40 dark:hover:bg-[#17343B]/50 cursor-pointer';
            let badgeCls =
              'bg-white dark:bg-[#132026] border-[#DCE4E8] dark:border-[#253942] text-[#0F1F26] dark:text-[#E8F1F4]';
            let statusNode: React.ReactNode = null;

            if (isExamMode) {
              if (isSelected) {
                containerCls =
                  'border-[#0F6270] dark:border-[#3EA6B5] bg-[#E6F2F4] dark:bg-[#17343B] cursor-pointer';
                badgeCls =
                  'bg-[#0F6270] dark:bg-[#3EA6B5] border-[#0F6270] dark:border-[#3EA6B5] text-white dark:text-[#0D161A]';
              }
            } else if (revealFeedback) {
              if (isCorrectChoice) {
                containerCls =
                  'border-[#157A57] dark:border-[#34C28F] bg-[#E7F6F0] dark:bg-[#133128] cursor-default';
                badgeCls =
                  'bg-[#157A57] dark:bg-[#34C28F] border-[#157A57] dark:border-[#34C28F] text-white dark:text-[#0D161A]';
                statusNode = (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#157A57] dark:text-[#34C28F] whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>إجابة صحيحة</span>
                  </span>
                );
              } else if (isSelected && !isCorrectChoice) {
                containerCls =
                  'border-[#B91C1C] dark:border-[#F17373] bg-[#FDECEC] dark:bg-[#3A191B] cursor-default';
                badgeCls =
                  'bg-[#B91C1C] dark:bg-[#F17373] border-[#B91C1C] dark:border-[#F17373] text-white dark:text-[#0D161A]';
                statusNode = (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B91C1C] dark:text-[#F17373] whitespace-nowrap shrink-0">
                    <XCircle className="w-4 h-4" />
                    <span>إجابتك</span>
                  </span>
                );
              } else {
                containerCls =
                  'border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA]/40 dark:bg-[#1A2B33]/30 opacity-75 cursor-default';
              }
            }

            const locked = !isExamMode && isAnswered;

            return (
              <button
                key={key}
                type="button"
                disabled={locked}
                onClick={() => onSelectAnswer(currentQuestion, key)}
                className={`w-full min-h-[52px] rounded-xl border px-4 py-3 text-right flex items-center gap-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6270] ${containerCls}`}
              >
                <span
                  className={`w-8 h-8 rounded-lg border font-math text-sm font-semibold inline-flex items-center justify-center shrink-0 ${badgeCls}`}
                >
                  {key}
                </span>
                <span className="flex-1 text-sm sm:text-base font-medium leading-relaxed text-[#0F1F26] dark:text-[#E8F1F4]">
                  <BidiText text={currentQuestion.choices[key]} />
                </span>
                {statusNode}
              </button>
            );
          })}
        </div>

        {/* Inline Feedback Explanation */}
        {revealFeedback && (
          <div className="mt-6 rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4 space-y-2.5 animate-fade-soft">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4] inline-flex items-center gap-2">
                {isAnswered ? (
                  selected === currentQuestion.correctAnswer ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#157A57] dark:text-[#34C28F]" />
                      <span className="text-[#157A57] dark:text-[#34C28F]">أحسنت! إجابتك صحيحة</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#F17373]" />
                      <span className="text-[#B91C1C] dark:text-[#F17373]">
                        إجابة خاطئة — الصحيحة هي {currentQuestion.correctAnswer}
                      </span>
                    </>
                  )
                ) : (
                  <span>الإجابة الصحيحة: {currentQuestion.correctAnswer}</span>
                )}
              </div>

              {isAnswered && (
                <button
                  type="button"
                  onClick={() => onRetryQuestion(currentQuestion.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F6270] dark:text-[#3EA6B5] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة المحاولة</span>
                </button>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#485E68] dark:text-[#A8BCC4]">
              <BidiText text={currentQuestion.explanation} />
            </p>

            {currentQuestion.solutionMethod && (
              <div className="pt-2 border-t border-[#DCE4E8] dark:border-[#253942] text-xs sm:text-sm leading-relaxed text-[#0F1F26] dark:text-[#E8F1F4] whitespace-pre-line tabular-nums">
                <span className="font-bold text-[#0F6270] dark:text-[#3EA6B5]">طريقة الحل: </span>
                <BidiText text={currentQuestion.solutionMethod} />
              </div>
            )}
          </div>
        )}

        {/* Action Row inside Card */}
        <div className="mt-5 pt-4 border-t border-[#EEF3F5] dark:border-[#1F313A] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenExplanation(currentQuestion, isExamMode || (!revealFeedback && !isAnswered))}
            className="h-10 px-4 rounded-lg border border-[#0F6270]/30 dark:border-[#3EA6B5]/40 bg-[#E6F2F4]/60 dark:bg-[#17343B]/60 text-[#0F6270] dark:text-[#3EA6B5] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#E6F2F4] dark:hover:bg-[#17343B] transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>شرح وطريقة الحل</span>
            {hasNote && <FileText className="w-3.5 h-3.5 text-[#A1520A] dark:text-[#E8A449]" />}
          </button>

          {hasNote && (
            <span className="text-xs text-[#A1520A] dark:text-[#E8A449] font-medium">
              يوجد لديك ملاحظة شخصية محفوظة لهذا السؤال
            </span>
          )}
        </div>
      </article>

      {/* Bottom Prev / Next / Submit Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => onIndexChange(currentIndex - 1)}
          className="h-12 px-5 rounded-xl border border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#132026] text-[#0F1F26] dark:text-[#E8F1F4] text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>السابق</span>
        </button>

        {isExamMode && (
          <button
            type="button"
            onClick={onFinishExam}
            className="h-12 px-5 rounded-xl bg-[#157A57] hover:bg-[#106346] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>إنهاء الاختبار ({answeredCount}/{questions.length})</span>
          </button>
        )}

        {currentIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => onIndexChange(currentIndex + 1)}
            className="h-12 px-6 rounded-xl bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>السؤال التالي</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        ) : !isExamMode ? (
          <button
            type="button"
            onClick={onFinishExam}
            className="h-12 px-6 rounded-xl bg-[#157A57] hover:bg-[#106346] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>عرض الملخص</span>
            <CheckCircle2 className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onFinishExam}
            className="h-12 px-6 rounded-xl bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>تصحيح الاختبار</span>
            <CheckCircle2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
