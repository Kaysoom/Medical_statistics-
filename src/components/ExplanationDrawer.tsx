import React, { useEffect, useState } from 'react';
import { BookOpen, Calculator, Check, FileText, Trash2, X } from 'lucide-react';
import { getAppendixById, getSectionById } from '../data/sections';
import { Question } from '../types/models';
import { BidiText } from './BidiText';

interface ExplanationDrawerProps {
  open: boolean;
  question: Question | null;
  noteValue: string;
  hideAnswerNotice?: boolean;
  onClose: () => void;
  onSaveNote: (questionId: string, note: string) => void;
}

export const ExplanationDrawer: React.FC<ExplanationDrawerProps> = ({
  open,
  question,
  noteValue,
  hideAnswerNotice = false,
  onClose,
  onSaveNote,
}) => {
  const [draft, setDraft] = useState(noteValue);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(noteValue);
    setSavedNotice(false);
  }, [noteValue, question?.id, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !question) return null;

  const appendix = getAppendixById(question.appendixId);
  const section = getSectionById(question.sectionId);

  const handleDraftChange = (value: string) => {
    setDraft(value);
    onSaveNote(question.id, value);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1200);
  };

  const handleDeleteNote = () => {
    setDraft('');
    onSaveNote(question.id, '');
    setSavedNotice(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="شرح وطريقة الحل والملاحظات الشخصية"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full md:max-w-2xl max-h-[88vh] flex flex-col rounded-t-3xl md:rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] shadow-2xl animate-sheet overflow-hidden">
        {/* Grab handle on mobile */}
        <div className="md:hidden pt-2.5 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-[#DCE4E8] dark:bg-[#253942]" />
        </div>

        {/* Header */}
        <div className="px-5 py-4 border-b border-[#DCE4E8] dark:border-[#253942] flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
              شرح وطريقة الحل
            </h2>
            <p className="mt-0.5 text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
              {appendix?.title} · {section?.title} · السؤال {question.originalNumber} (ص {question.sourcePage} / الإجابة ص {question.answerPage})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الشرح"
            className="w-9 h-9 rounded-lg text-[#485E68] dark:text-[#A8BCC4] hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* 1. Original Explanation */}
          <section className="rounded-xl bg-[#F6F8FA] dark:bg-[#1A2B33] border border-[#DCE4E8] dark:border-[#253942] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4] mb-2">
              <BookOpen className="w-4 h-4 text-[#0F6270] dark:text-[#3EA6B5]" />
              <span>الشرح الأصلي من ملف الأسئلة</span>
            </div>
            {hideAnswerNotice ? (
              <p className="text-sm text-[#667B85] dark:text-[#7F97A1]">
                أنت الآن في وضع الاختبار أو إخفاء الإجابة — أجب عن السؤال أو أظهر الإجابة لعرض التفسير الأصلي.
              </p>
            ) : (
              <>
                <p className="text-sm text-[#0F1F26] dark:text-[#E8F1F4] font-semibold mb-2">
                  الإجابة الصحيحة:{' '}
                  <span className="font-math text-[#157A57] dark:text-[#34C28F]">{question.correctAnswer}</span>
                  {' — '}
                  <BidiText text={question.choices[question.correctAnswer]} />
                </p>
                <p className="text-sm leading-relaxed text-[#485E68] dark:text-[#A8BCC4]">
                  <BidiText text={question.explanation} />
                </p>
              </>
            )}
          </section>

          {/* 2. Solution Method (only when present in source / math calculation) */}
          {!hideAnswerNotice && question.solutionMethod && (
            <section className="rounded-xl bg-[#E6F2F4]/60 dark:bg-[#17343B]/60 border border-[#0F6270]/25 dark:border-[#3EA6B5]/30 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4] mb-2">
                <Calculator className="w-4 h-4 text-[#0F6270] dark:text-[#3EA6B5]" />
                <span>طريقة الحل والخطوات</span>
              </div>
              <div className="space-y-1.5 text-sm leading-relaxed text-[#0F1F26] dark:text-[#E8F1F4] whitespace-pre-line tabular-nums">
                <BidiText text={question.solutionMethod} />
              </div>
            </section>
          )}

          {/* Review flag if source file had a subtle clarification */}
          {question.reviewFlag && !hideAnswerNotice && (
            <div className="rounded-xl bg-[#FDF4E7] dark:bg-[#352714] border border-[#A1520A]/25 p-3.5 text-xs leading-relaxed text-[#7C3F08] dark:text-[#F0C27B]">
              <strong>ملاحظة مرجعية من المصدر: </strong>
              <BidiText text={question.reviewFlag} />
            </div>
          )}

          {/* 3. Personal Notes (completely separated) */}
          <section className="rounded-xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <label
                htmlFor={`note-input-${question.id}`}
                className="flex items-center gap-2 text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4]"
              >
                <FileText className="w-4 h-4 text-[#A1520A] dark:text-[#E8A449]" />
                <span>ملاحظاتي الشخصية (منفصلة عن الشرح الأصلي)</span>
              </label>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#157A57] dark:text-[#34C28F]">
                  <Check className="w-3.5 h-3.5" />
                  تم الحفظ تلقائياً
                </span>
              )}
            </div>

            <textarea
              id={`note-input-${question.id}`}
              value={draft}
              onChange={(e) => handleDraftChange(e.target.value)}
              rows={4}
              placeholder="اكتب ملاحظتك الخاصة حول هذا السؤال أو نقطة تذكّر للمراجعة... تُحفظ تلقائياً على جهازك."
              className="w-full rounded-xl border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] px-3.5 py-2.5 text-sm text-[#0F1F26] dark:text-[#E8F1F4] placeholder:text-[#667B85] dark:placeholder:text-[#7F97A1] focus:outline-none focus:ring-2 focus:ring-[#0F6270]/40 resize-y"
            />

            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="text-xs text-[#667B85] dark:text-[#7F97A1]">
                تبقى محفوظة بعد إغلاق التطبيق أو تحديث الصفحة.
              </span>
              {draft.trim().length > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteNote}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] dark:text-[#F17373] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف الملاحظة</span>
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-6 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold transition-colors cursor-pointer"
          >
            تم
          </button>
        </div>
      </div>
    </div>
  );
};
