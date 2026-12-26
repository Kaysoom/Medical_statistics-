import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { APPENDICES, SECTIONS } from '../data/sections';
import { APPENDIX_1_QUESTIONS } from '../data/appendix1Questions';
import { APPENDIX_2_QUESTIONS } from '../data/appendix2Questions';
import { ALL_QUESTIONS } from '../data/questions';
import { AppendixId, AppView, PersistedState, QuizMode } from '../types/models';
import { computeBucketStats } from '../utils/stats';

interface HomeViewProps {
  state: PersistedState;
  onSelectAppendix: (id: AppendixId) => void;
  onOpenCombined: () => void;
  onStartQuickMode: (mode: QuizMode, appendixFilter: AppendixId | 'all') => void;
  onResumeLastSession: () => void;
  onNavigate: (view: AppView) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onSelectAppendix,
  onOpenCombined,
  onStartQuickMode,
  onResumeLastSession,
  onNavigate,
}) => {
  const allStats = computeBucketStats(ALL_QUESTIONS, state.progress);
  const app1Stats = computeBucketStats(APPENDIX_1_QUESTIONS, state.progress);
  const app2Stats = computeBucketStats(APPENDIX_2_QUESTIONS, state.progress);
  const bookmarksCount = state.bookmarks.length;
  const notesCount = Object.keys(state.notes).filter((k) => state.notes[k]?.trim()).length;

  const canResume = Boolean(
    state.lastSession && state.lastSession.questionIds.length > 0 && state.lastSession.currentIndex < state.lastSession.questionIds.length,
  );

  const appendixCards = [
    {
      info: APPENDICES[0],
      stats: app1Stats,
      sectionsCount: SECTIONS.filter((s) => s.appendixId === 'app1').length,
      onOpenSections: () => onSelectAppendix('app1'),
      onSolveAll: () => onStartQuickMode('appendix_exam', 'app1'),
    },
    {
      info: APPENDICES[1],
      stats: app2Stats,
      sectionsCount: SECTIONS.filter((s) => s.appendixId === 'app2').length,
      onOpenSections: () => onSelectAppendix('app2'),
      onSolveAll: () => onStartQuickMode('appendix_exam', 'app2'),
    },
  ];

  return (
    <div className="space-y-8 animate-fade-soft">
      {/* Hero Section */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1F26] dark:text-[#E8F1F4] text-balance leading-tight">
              أسئلة عملي الإحصاء الطبي
            </h1>
            <p className="mt-2.5 text-base sm:text-lg text-[#485E68] dark:text-[#A8BCC4] leading-relaxed">
              تدرب، اختبر نفسك، وافهم طريقة الحل — بنك أسئلة منظم من الملحقين الأول والثاني مع الشروحات والملاحظات ودليل حل مسائل الوبائيات.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#667B85] dark:text-[#7F97A1] tabular-nums">
              <span>187 سؤالاً أصلياً</span>
              <span aria-hidden="true">·</span>
              <span>10 أقسام موضوعية</span>
              <span aria-hidden="true">·</span>
              <span>يعمل دون اتصال</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 lg:min-w-[220px]">
            {canResume && (
              <button
                type="button"
                onClick={onResumeLastSession}
                className="h-11 px-5 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>متابعة الجلسة السابقة</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('epi_guide')}
              className={`h-11 px-5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                canResume
                  ? 'border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#0F1F26] dark:text-[#E8F1F4] hover:bg-[#EEF3F5] dark:hover:bg-[#223640]'
                  : 'bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A]'
              }`}
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>دليل حل أسئلة الوبائيات</span>
            </button>
          </div>
        </div>

        {/* Quiet 4-metric overview strip */}
        <div className="mt-6 pt-5 border-t border-[#DCE4E8] dark:border-[#253942] grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">الإنجاز الكلي</div>
            <div className="mt-1 text-xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
              {allStats.completionRate}%
            </div>
            <div className="text-xs text-[#485E68] dark:text-[#A8BCC4]">
              {allStats.solved} / {allStats.total} سؤال
            </div>
          </div>
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">نسبة النجاح</div>
            <div className="mt-1 text-xl font-bold text-[#157A57] dark:text-[#34C28F]">
              {allStats.solved > 0 ? `${allStats.successRate}%` : '—'}
            </div>
            <div className="text-xs text-[#485E68] dark:text-[#A8BCC4]">
              {allStats.correct} إجابة صحيحة
            </div>
          </div>
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">سجل الأخطاء</div>
            <div className="mt-1 text-xl font-bold text-[#B91C1C] dark:text-[#F17373]">
              {allStats.inMistakes}
            </div>
            <div className="text-xs text-[#485E68] dark:text-[#A8BCC4]">بانتظار الإتقان</div>
          </div>
          <div>
            <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">المحفوظة والملاحظات</div>
            <div className="mt-1 text-xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
              {bookmarksCount} · {notesCount}
            </div>
            <div className="text-xs text-[#485E68] dark:text-[#A8BCC4]">مفضلة · ملاحظات</div>
          </div>
        </div>
      </section>

      {/* Primary 3 Choices: Appendix 1, Appendix 2, All Questions */}
      <section aria-labelledby="banks-heading">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="banks-heading" className="text-lg sm:text-xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
            اختر بنك الأسئلة
          </h2>
          <span className="text-xs text-[#667B85] dark:text-[#7F97A1]">
            الملحق ← الأقسام ← نمط التدريب ← بدء الحل
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {appendixCards.map(({ info, stats, sectionsCount, onOpenSections, onSolveAll }) => (
            <article
              key={info.id}
              className="flex flex-col rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-6"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                <span>{sectionsCount} أقسام</span>
                <span>{info.questionCount === 100 ? '100 سؤال' : `${info.questionCount} سؤالاً`}</span>
              </div>

              <h3 className="mt-3 text-xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
                {info.title}
              </h3>
              <p className="mt-2 text-sm text-[#485E68] dark:text-[#A8BCC4] leading-relaxed flex-1">
                {info.subtitle}
              </p>

              {/* Progress bar */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs text-[#485E68] dark:text-[#A8BCC4] tabular-nums mb-1.5">
                  <span>المحلولة: {stats.solved} من {stats.total}</span>
                  <span className="font-semibold text-[#0F6270] dark:text-[#3EA6B5]">{stats.completionRate}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0F6270] dark:bg-[#3EA6B5] transition-all duration-300"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onOpenSections}
                  className="h-11 px-3 rounded-lg bg-[#0F6270] hover:bg-[#0B4B56] dark:bg-[#3EA6B5] dark:hover:bg-[#58B8C6] text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>عرض الأقسام</span>
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={onSolveAll}
                  className="h-11 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#0F1F26] dark:text-[#E8F1F4] hover:bg-[#EEF3F5] dark:hover:bg-[#223640] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  حل الملحق كاملاً
                </button>
              </div>
            </article>
          ))}

          {/* All 187 Questions Card */}
          <article className="flex flex-col rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-6">
            <div className="flex items-center justify-between gap-2 text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
              <span>دمج الملحقين</span>
              <span>187 سؤالاً</span>
            </div>

            <h3 className="mt-3 text-xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
              جميع الأسئلة
            </h3>
            <p className="mt-2 text-sm text-[#485E68] dark:text-[#A8BCC4] leading-relaxed flex-1">
              بنك واحد يجمع الملحق الأول والثاني مع الحفاظ على تصنيف وترقيم كل سؤال ضمن ملحقه وقسمه الأصلي دون أي تكرار.
            </p>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-[#485E68] dark:text-[#A8BCC4] tabular-nums mb-1.5">
                <span>المحلولة: {allStats.solved} من {allStats.total}</span>
                <span className="font-semibold text-[#0F6270] dark:text-[#3EA6B5]">{allStats.completionRate}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#157A57] dark:bg-[#34C28F] transition-all duration-300"
                  style={{ width: `${allStats.completionRate}%` }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenCombined}
                className="h-11 px-3 rounded-lg bg-[#0F1F26] hover:bg-[#233741] dark:bg-[#E8F1F4] dark:hover:bg-white text-white dark:text-[#0D161A] text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>تصفح الكل</span>
              </button>
              <button
                type="button"
                onClick={() => onStartQuickMode('comprehensive_exam', 'all')}
                className="h-11 px-3 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-[#F6F8FA] dark:bg-[#1A2B33] text-[#0F1F26] dark:text-[#E8F1F4] hover:bg-[#EEF3F5] dark:hover:bg-[#223640] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                اختبار شامل
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Secondary Quick Access Rows */}
      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="mb-3 text-base font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
          مراجعة وأدوات الدراسة
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onStartQuickMode('mistakes_review', 'all')}
            className="text-right rounded-xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4 hover:border-[#B91C1C]/40 transition-colors cursor-pointer flex items-center gap-3.5"
          >
            <span className="w-10 h-10 rounded-lg bg-[#FDECEC] dark:bg-[#3A191B] text-[#B91C1C] dark:text-[#F17373] inline-flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">مراجعة الأخطاء</div>
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                {allStats.inMistakes} سؤال للإتقان
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartQuickMode('bookmarks_review', 'all')}
            className="text-right rounded-xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4 hover:border-[#A1520A]/40 transition-colors cursor-pointer flex items-center gap-3.5"
          >
            <span className="w-10 h-10 rounded-lg bg-[#FDF4E7] dark:bg-[#352714] text-[#A1520A] dark:text-[#E8A449] inline-flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">الأسئلة المحفوظة</div>
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                {bookmarksCount} سؤال محفوظ
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('notes')}
            className="text-right rounded-xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4 hover:border-[#0F6270]/40 transition-colors cursor-pointer flex items-center gap-3.5"
          >
            <span className="w-10 h-10 rounded-lg bg-[#E6F2F4] dark:bg-[#17343B] text-[#0F6270] dark:text-[#3EA6B5] inline-flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">ملاحظاتي الشخصية</div>
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1] tabular-nums">
                {notesCount} سؤال بملاحظة
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('audit')}
            className="text-right rounded-xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-4 hover:border-[#157A57]/40 transition-colors cursor-pointer flex items-center gap-3.5"
          >
            <span className="w-10 h-10 rounded-lg bg-[#E7F6F0] dark:bg-[#133128] text-[#157A57] dark:text-[#34C28F] inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">تقرير التحقق</div>
              <div className="text-xs text-[#667B85] dark:text-[#7F97A1]">
                مطابقة الـ 187 سؤالاً
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Quiet source note for mobile users */}
      <div className="md:hidden pt-2 text-center text-xs text-[#667B85] dark:text-[#7F97A1] flex items-center justify-center gap-2">
        <BookOpen className="w-3.5 h-3.5" />
        <span>جميع الأسئلة مستخرجة من ملحقات عملي الإحصاء الطبي</span>
        <span>·</span>
        <CheckCircle2 className="w-3.5 h-3.5 text-[#157A57] dark:text-[#34C28F]" />
        <span>محققة</span>
      </div>
    </div>
  );
};
