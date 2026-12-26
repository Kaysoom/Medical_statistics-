import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  FileText,
  Play,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { ALL_QUESTIONS } from '../data/questions';
import { getAppendixById, getSectionById, SECTIONS } from '../data/sections';
import { AppendixId, BankFilter, PersistedState, Question } from '../types/models';
import { filterQuestions } from '../utils/search';
import { BidiText } from './BidiText';

interface SearchViewProps {
  state: PersistedState;
  onPracticeResults: (questions: Question[], startIndex: number) => void;
  onOpenExplanation: (question: Question) => void;
  onToggleBookmark: (questionId: string) => void;
}

const FILTER_TABS: Array<{ id: BankFilter; label: string }> = [
  { id: 'all', label: 'جميع الأسئلة' },
  { id: 'solved', label: 'المحلولة' },
  { id: 'unsolved', label: 'غير المحلولة' },
  { id: 'mistakes', label: 'الأخطاء' },
  { id: 'bookmarks', label: 'المحفوظة' },
  { id: 'notes', label: 'بها ملاحظات' },
];

export const SearchView: React.FC<SearchViewProps> = ({
  state,
  onPracticeResults,
  onOpenExplanation,
  onToggleBookmark,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<BankFilter>('all');
  const [appendixFilter, setAppendixFilter] = useState<AppendixId | 'all'>('all');
  const [sectionFilter, setSectionFilter] = useState<string | 'all'>('all');

  const availableSections = useMemo(() => {
    if (appendixFilter === 'all') return SECTIONS;
    return SECTIONS.filter((s) => s.appendixId === appendixFilter);
  }, [appendixFilter]);

  const results = useMemo(
    () =>
      filterQuestions(ALL_QUESTIONS, {
        query,
        filter,
        appendixFilter,
        sectionFilter,
        progress: state.progress,
        bookmarks: state.bookmarks,
        notes: state.notes,
        sections: SECTIONS,
      }),
    [query, filter, appendixFilter, sectionFilter, state.progress, state.bookmarks, state.notes],
  );

  return (
    <div className="space-y-6 animate-fade-soft">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
          البحث وتصفية الأسئلة
        </h1>
        <p className="mt-1 text-sm text-[#485E68] dark:text-[#A8BCC4]">
          ابحث بنص السؤال أو الكلمات المفتاحية أو المصطلحات الإنجليزية أو اسم القسم عبر 187 سؤالاً.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#667B85] dark:text-[#7F97A1] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="مثال: Odds Ratio، IMRAD، SMARTER، التحليل التلوي، الاستبيان..."
            aria-label="البحث في الأسئلة"
            className="w-full h-11 pr-10 pl-10 rounded-xl border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] text-sm text-[#0F1F26] dark:text-[#E8F1F4] placeholder:text-[#667B85] dark:placeholder:text-[#7F97A1] focus:outline-none focus:ring-2 focus:ring-[#0F6270]/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="w-8 h-8 rounded-lg text-[#667B85] hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] absolute left-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status filter tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="تصفية حسب الحالة">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0F6270] text-white dark:bg-[#3EA6B5] dark:text-[#0D161A]'
                    : 'bg-[#EEF3F5] dark:bg-[#1A2B33] text-[#485E68] dark:text-[#A8BCC4] hover:text-[#0F1F26] dark:hover:text-[#E8F1F4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Appendix / Section selects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#EEF3F5] dark:border-[#1F313A]">
          <div>
            <label htmlFor="filter-appendix" className="block text-xs text-[#667B85] dark:text-[#7F97A1] mb-1">
              الملحق
            </label>
            <select
              id="filter-appendix"
              value={appendixFilter}
              onChange={(e) => {
                setAppendixFilter(e.target.value as AppendixId | 'all');
                setSectionFilter('all');
              }}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] text-sm"
            >
              <option value="all">جميع الملحقين (187)</option>
              <option value="app1">الملحق الأول (87)</option>
              <option value="app2">الملحق الثاني (100)</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-section" className="block text-xs text-[#667B85] dark:text-[#7F97A1] mb-1">
              القسم
            </label>
            <select
              id="filter-section"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#0D161A] text-sm"
            >
              <option value="all">جميع الأقسام</option>
              {availableSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.appendixId === 'app1' ? 'م1' : 'م2'} · {s.title} ({s.rangeStart}–{s.rangeEnd})
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-[#485E68] dark:text-[#A8BCC4] tabular-nums">
          عدد النتائج: <strong className="text-[#0F1F26] dark:text-[#E8F1F4]">{results.length}</strong> سؤال
        </span>
        {results.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeResults(results, 0)}
            className="h-9 px-4 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>حل النتائج بالترتيب</span>
          </button>
        )}
      </div>

      {/* Results List */}
      {results.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-8 text-center text-sm text-[#667B85] dark:text-[#7F97A1]">
          لا توجد أسئلة مطابقة لخيارات البحث والتصفية الحالية.
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((q, idx) => {
            const app = getAppendixById(q.appendixId);
            const sec = getSectionById(q.sectionId);
            const rec = state.progress[q.id];
            const isBookmarked = state.bookmarks.includes(q.id);
            const hasNote = Boolean(state.notes[q.id]?.trim());

            return (
              <article
                key={q.id}
                className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                  <div>
                    <span className="font-semibold text-[#0F6270] dark:text-[#3EA6B5]">{app?.shortTitle}</span>
                    <span className="mx-1.5">·</span>
                    <span>{sec?.title}</span>
                    <span className="mx-1.5">·</span>
                    <span>سؤال #{q.originalNumber}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {rec?.inMistakes && (
                      <span className="inline-flex items-center gap-1 text-[#B91C1C] dark:text-[#F17373] font-medium">
                        <XCircle className="w-3.5 h-3.5" /> خطأ للمراجعة
                      </span>
                    )}
                    {rec?.solved && !rec.inMistakes && (
                      <span className="inline-flex items-center gap-1 text-[#157A57] dark:text-[#34C28F] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> محلول
                      </span>
                    )}
                    {hasNote && (
                      <span className="inline-flex items-center gap-1 text-[#A1520A] dark:text-[#E8A449] font-medium">
                        <FileText className="w-3.5 h-3.5" /> ملاحظة
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-sm sm:text-base font-bold leading-relaxed text-[#0F1F26] dark:text-[#E8F1F4]">
                  <BidiText text={q.text} />
                </h2>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EEF3F5] dark:border-[#1F313A]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPracticeResults(results, idx)}
                      className="h-9 px-3.5 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>حل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenExplanation(q)}
                      className="h-9 px-3.5 rounded-lg border border-[#DCE4E8] dark:border-[#253942] text-[#0F1F26] dark:text-[#E8F1F4] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#EEF3F5] dark:hover:bg-[#1A2B33] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>الشرح والملاحظات</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(q.id)}
                    aria-label={isBookmarked ? 'إزالة من المحفوظة' : 'حفظ السؤال'}
                    className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                      isBookmarked
                        ? 'border-[#A1520A]/40 bg-[#FDF4E7] dark:bg-[#352714] text-[#A1520A] dark:text-[#E8A449]'
                        : 'border-[#DCE4E8] dark:border-[#253942] text-[#485E68] dark:text-[#A8BCC4]'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                    <span>{isBookmarked ? 'محفوظ' : 'حفظ'}</span>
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
