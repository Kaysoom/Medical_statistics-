import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Play,
  Shuffle,
} from 'lucide-react';
import { APPENDICES, getSectionsByAppendix, SECTIONS } from '../data/sections';
import { ALL_QUESTIONS, getQuestionsBySections } from '../data/questions';
import { AppendixId, PersistedState, QuizMode } from '../types/models';
import { computeBucketStats } from '../utils/stats';

interface AppendixViewProps {
  appendixFilter: AppendixId | 'all';
  state: PersistedState;
  onBack: () => void;
  onStartQuiz: (sectionIds: string[], mode: QuizMode, shuffle: boolean) => void;
  onOpenEpiGuide: () => void;
  onUpdateShuffle: (val: boolean) => void;
}

export const AppendixView: React.FC<AppendixViewProps> = ({
  appendixFilter,
  state,
  onBack,
  onStartQuiz,
  onOpenEpiGuide,
  onUpdateShuffle,
}) => {
  const sections = useMemo(() => {
    if (appendixFilter === 'all') return SECTIONS;
    return getSectionsByAppendix(appendixFilter);
  }, [appendixFilter]);

  const [selectedIds, setSelectedIds] = useState<string[]>(() => sections.map((s) => s.id));
  const [selectedMode, setSelectedMode] = useState<QuizMode>(
    appendixFilter === 'all' ? 'comprehensive_exam' : 'practice',
  );

  // Sync selectedIds when appendixFilter changes
  React.useEffect(() => {
    setSelectedIds(sections.map((s) => s.id));
    setSelectedMode(appendixFilter === 'all' ? 'comprehensive_exam' : 'practice');
  }, [appendixFilter, sections]);

  const appendixInfo =
    appendixFilter === 'all' ? null : APPENDICES.find((a) => a.id === appendixFilter);

  const totalCount =
    appendixFilter === 'all'
      ? ALL_QUESTIONS.length
      : appendixInfo?.questionCount ?? 0;

  const selectedCount = useMemo(
    () => getQuestionsBySections(selectedIds).length,
    [selectedIds],
  );

  const allSelected = selectedIds.length === sections.length;

  const toggleSection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(sections.map((s) => s.id));
    }
  };

  const handleLaunchSelected = () => {
    if (selectedIds.length === 0) return;
    onStartQuiz(selectedIds, selectedMode, state.settings.shuffleQuestions);
  };

  const modeOptions: Array<{ id: QuizMode; label: string; desc: string }> = [
    {
      id: 'practice',
      label: 'التدريب العادي',
      desc: 'سؤال واحد، تصحيح مباشر وإظهار الشرح.',
    },
    {
      id: 'section_exam',
      label: 'اختبار الأقسام المختارة',
      desc: 'لا تظهر الإجابات إلا بعد إنهاء الاختبار.',
    },
    {
      id: appendixFilter === 'all' ? 'comprehensive_exam' : 'appendix_exam',
      label: appendixFilter === 'all' ? 'اختبار شامل (187)' : 'اختبار الملحق كاملاً',
      desc: appendixFilter === 'all' ? 'توزيع النتيجة حسب الملحق والقسم.' : 'يشمل جميع أسئلة هذا الملحق.',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-soft">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
            {appendixFilter === 'all' ? 'جميع الأسئلة' : appendixInfo?.title}
          </h1>
          <p className="mt-1 text-sm text-[#485E68] dark:text-[#A8BCC4]">
            {appendixFilter === 'all'
              ? 'اختر قسماً واحداً أو عدة أقسام أو جميع الأقسام من الملحقين (187 سؤالاً).'
              : `${appendixInfo?.subtitle} · ${totalCount === 100 ? '100 سؤال' : `${totalCount} سؤالاً`}.`}
          </p>
        </div>
      </div>

      {/* Dedicated Epidemiology Guide Banner in Appendix 2 */}
      {(appendixFilter === 'app2' || appendixFilter === 'all') && (
        <section className="rounded-2xl bg-[#E6F2F4] dark:bg-[#17343B] border border-[#0F6270]/25 dark:border-[#3EA6B5]/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="w-11 h-11 rounded-xl bg-[#0F6270] dark:bg-[#3EA6B5] text-white dark:text-[#0D161A] inline-flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                دليل حل أسئلة الوبائيات
              </h2>
              <p className="mt-0.5 text-sm text-[#485E68] dark:text-[#A8BCC4]">
                شجرة قرارات تفاعلية لتحديد نوع الدراسة، جدول 2×2 تفاعلي، القوانين الأربعة، وتطبيق عملي على الأسئلة الأصلية.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenEpiGuide}
            className="h-11 px-5 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>فتح الدليل</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Training Mode & Selection Controls */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
            نمط التدريب
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#485E68] dark:text-[#A8BCC4] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={state.settings.shuffleQuestions}
                onChange={(e) => onUpdateShuffle(e.target.checked)}
                className="w-4 h-4 accent-[#0F6270] rounded cursor-pointer"
              />
              <Shuffle className="w-3.5 h-3.5" />
              <span>خلط ترتيب الأسئلة</span>
            </label>
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs font-semibold text-[#0F6270] dark:text-[#3EA6B5] hover:underline cursor-pointer"
            >
              {allSelected ? 'إلغاء تحديد الكل' : 'تحديد جميع الأقسام'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {modeOptions.map((opt) => {
            const active = selectedMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedMode(opt.id)}
                className={`text-right rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0F6270] bg-[#E6F2F4]/70 dark:border-[#3EA6B5] dark:bg-[#17343B]'
                    : 'border-[#DCE4E8] dark:border-[#253942] hover:bg-[#F6F8FA] dark:hover:bg-[#1A2B33]'
                }`}
              >
                <div className="text-sm font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">
                  {opt.label}
                </div>
                <div className="mt-0.5 text-xs text-[#667B85] dark:text-[#7F97A1]">
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#DCE4E8] dark:border-[#253942]">
          <div className="text-sm text-[#485E68] dark:text-[#A8BCC4] tabular-nums">
            الأقسام المختارة: <strong className="text-[#0F1F26] dark:text-[#E8F1F4]">{selectedIds.length}</strong> من {sections.length}
            <span className="mx-2">·</span>
            إجمالي الأسئلة: <strong className="text-[#0F1F26] dark:text-[#E8F1F4]">
              {selectedMode === 'appendix_exam' || selectedMode === 'comprehensive_exam'
                ? totalCount
                : selectedCount}
            </strong>
          </div>
          <button
            type="button"
            disabled={
              selectedMode !== 'appendix_exam' &&
              selectedMode !== 'comprehensive_exam' &&
              selectedIds.length === 0
            }
            onClick={() => {
              if (selectedMode === 'appendix_exam' || selectedMode === 'comprehensive_exam') {
                onStartQuiz(
                  sections.map((s) => s.id),
                  selectedMode,
                  state.settings.shuffleQuestions,
                );
              } else {
                handleLaunchSelected();
              }
            }}
            className="h-11 px-6 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] disabled:opacity-45 disabled:cursor-not-allowed text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 shrink-0" />
            <span>بدء الحل الآن</span>
          </button>
        </div>
      </section>

      {/* Sections Grid */}
      <section aria-label="الأقسام">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((section) => {
            const secQuestions = getQuestionsBySections([section.id]);
            const stats = computeBucketStats(secQuestions, state.progress);
            const isSelected = selectedIds.includes(section.id);
            const appendixLabel = section.appendixId === 'app1' ? 'الملحق الأول' : 'الملحق الثاني';

            return (
              <article
                key={section.id}
                className={`rounded-2xl bg-white dark:bg-[#132026] border p-5 flex flex-col transition-colors ${
                  isSelected
                    ? 'border-[#0F6270] dark:border-[#3EA6B5]'
                    : 'border-[#DCE4E8] dark:border-[#253942]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                      {appendixFilter === 'all' ? `${appendixLabel} · ` : ''}
                      القسم {section.order} · الأسئلة {section.rangeStart}–{section.rangeEnd}
                    </div>
                    <h3 className="mt-1 text-base sm:text-lg font-bold text-[#0F1F26] dark:text-[#E8F1F4] leading-snug">
                      {section.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-pressed={isSelected}
                    aria-label={isSelected ? `إلغاء تحديد قسم ${section.title}` : `تحديد قسم ${section.title}`}
                    className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F6270] border-[#0F6270] dark:bg-[#3EA6B5] dark:border-[#3EA6B5] text-white dark:text-[#0D161A]'
                        : 'border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-transparent hover:border-[#0F6270]'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>

                <p className="mt-2 text-xs sm:text-sm text-[#485E68] dark:text-[#A8BCC4] leading-relaxed flex-1">
                  {section.description}
                </p>

                {/* Metrics row */}
                <div className="mt-4 pt-3 border-t border-[#EEF3F5] dark:border-[#1F313A] grid grid-cols-4 gap-2 text-xs tabular-nums">
                  <div>
                    <div className="text-[#667B85] dark:text-[#7F97A1]">الأسئلة</div>
                    <div className="font-bold text-[#0F1F26] dark:text-[#E8F1F4]">{stats.total}</div>
                  </div>
                  <div>
                    <div className="text-[#667B85] dark:text-[#7F97A1]">المحلولة</div>
                    <div className="font-bold text-[#157A57] dark:text-[#34C28F]">{stats.solved}</div>
                  </div>
                  <div>
                    <div className="text-[#667B85] dark:text-[#7F97A1]">المتبقية</div>
                    <div className="font-bold text-[#485E68] dark:text-[#A8BCC4]">{stats.remaining}</div>
                  </div>
                  <div>
                    <div className="text-[#667B85] dark:text-[#7F97A1]">الإنجاز</div>
                    <div className="font-bold text-[#0F6270] dark:text-[#3EA6B5]">{stats.completionRate}%</div>
                  </div>
                </div>

                <div className="mt-3 h-1.5 rounded-full bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F6270] dark:bg-[#3EA6B5] transition-all duration-300"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartQuiz([section.id], 'practice', state.settings.shuffleQuestions)}
                    className="flex-1 h-10 px-4 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>بدء التدريب</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartQuiz([section.id], 'section_exam', state.settings.shuffleQuestions)}
                    className="h-10 px-3.5 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#0F1F26] dark:text-[#E8F1F4] hover:bg-[#EEF3F5] dark:hover:bg-[#223640] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    اختبار القسم
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
