import React, { useMemo } from 'react';
import { BookOpen, FileText, Play, Trash2 } from 'lucide-react';
import { ALL_QUESTIONS } from '../data/questions';
import { getAppendixById, getSectionById } from '../data/sections';
import { PersistedState, Question } from '../types/models';
import { BidiText } from './BidiText';

interface NotesViewProps {
  state: PersistedState;
  onSaveNote: (questionId: string, text: string) => void;
  onOpenExplanation: (question: Question) => void;
  onPracticeQuestion: (questionId: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  state,
  onSaveNote,
  onOpenExplanation,
  onPracticeQuestion,
}) => {
  const notedQuestions = useMemo(
    () => ALL_QUESTIONS.filter((q) => Boolean(state.notes[q.id]?.trim())),
    [state.notes],
  );

  return (
    <div className="space-y-6 animate-fade-soft">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
          ملاحظاتي الشخصية
        </h1>
        <p className="mt-1 text-sm text-[#485E68] dark:text-[#A8BCC4]">
          جميع الأسئلة التي أضفت لها ملاحظات خاصة بك — محفوظة محلياً ومنفصلة تماماً عن الشرح الأصلي.
        </p>
      </div>

      {notedQuestions.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-10 text-center space-y-2">
          <FileText className="w-8 h-8 mx-auto text-[#667B85] dark:text-[#7F97A1]" />
          <h2 className="text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
            لا توجد ملاحظات محفوظة بعد
          </h2>
          <p className="text-sm text-[#667B85] dark:text-[#7F97A1]">
            أثناء حل أي سؤال، اضغط زر «شرح وطريقة الحل» أو اضغط مرتين على بطاقة السؤال لإضافة ملاحظتك الخاصة.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notedQuestions.map((q) => {
            const app = getAppendixById(q.appendixId);
            const sec = getSectionById(q.sectionId);
            return (
              <article
                key={q.id}
                className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 space-y-3"
              >
                <div className="text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                  {app?.title} · {sec?.title} · السؤال #{q.originalNumber}
                </div>
                <h2 className="text-sm sm:text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                  <BidiText text={q.text} />
                </h2>

                <div className="rounded-xl bg-[#FDF4E7]/60 dark:bg-[#352714]/50 border border-[#A1520A]/20 p-3.5">
                  <div className="text-xs font-semibold text-[#A1520A] dark:text-[#E8A449] mb-1">
                    ملاحظتي
                  </div>
                  <p className="text-sm text-[#0F1F26] dark:text-[#E8F1F4] whitespace-pre-line leading-relaxed">
                    {state.notes[q.id]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EEF3F5] dark:border-[#1F313A]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenExplanation(q)}
                      className="h-9 px-3.5 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>تعديل الملاحظة والشرح</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPracticeQuestion(q.id)}
                      className="h-9 px-3.5 rounded-lg border border-[#DCE4E8] dark:border-[#253942] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>حل السؤال</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSaveNote(q.id, '')}
                    className="h-9 px-3 rounded-lg text-xs font-semibold text-[#B91C1C] dark:text-[#F17373] hover:bg-[#FDECEC] dark:hover:bg-[#3A191B] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
