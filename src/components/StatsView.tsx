import React, { useState } from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import { APPENDIX_1_QUESTIONS } from '../data/appendix1Questions';
import { APPENDIX_2_QUESTIONS } from '../data/appendix2Questions';
import { ALL_QUESTIONS, getQuestionsBySections } from '../data/questions';
import { SECTIONS } from '../data/sections';
import { PersistedState } from '../types/models';
import { BucketStats, computeBucketStats } from '../utils/stats';

interface StatsViewProps {
  state: PersistedState;
  onResetProgress: () => void;
}

const SummaryCard: React.FC<{ title: string; subtitle: string; stats: BucketStats }> = ({
  title,
  subtitle,
  stats,
}) => (
  <article className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 space-y-4">
    <div className="flex items-start justify-between gap-2">
      <div>
        <h2 className="text-lg font-bold text-[#0F1F26] dark:text-[#E8F1F4]">{title}</h2>
        <p className="text-xs text-[#667B85] dark:text-[#7F97A1]">{subtitle}</p>
      </div>
      <span className="text-xl font-bold text-[#0F6270] dark:text-[#3EA6B5] tabular-nums">
        {stats.completionRate}%
      </span>
    </div>

    <div className="h-2 rounded-full bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
      <div
        className="h-full rounded-full bg-[#0F6270] dark:bg-[#3EA6B5] transition-all duration-300"
        style={{ width: `${stats.completionRate}%` }}
      />
    </div>

    <div className="grid grid-cols-3 gap-3 text-xs tabular-nums pt-1">
      <div>
        <div className="text-[#667B85] dark:text-[#7F97A1]">الإجمالي</div>
        <div className="text-base font-bold">{stats.total}</div>
      </div>
      <div>
        <div className="text-[#667B85] dark:text-[#7F97A1]">المحلولة</div>
        <div className="text-base font-bold text-[#0F6270] dark:text-[#3EA6B5]">{stats.solved}</div>
      </div>
      <div>
        <div className="text-[#667B85] dark:text-[#7F97A1]">المتبقية</div>
        <div className="text-base font-bold text-[#485E68] dark:text-[#A8BCC4]">{stats.remaining}</div>
      </div>
      <div>
        <div className="text-[#667B85] dark:text-[#7F97A1]">الصحيحة</div>
        <div className="text-base font-bold text-[#157A57] dark:text-[#34C28F]">{stats.correct}</div>
      </div>
      <div>
        <div className="text-[#667B85] dark:text-[#7F97A1]">الخاطئة</div>
        <div className="text-base font-bold text-[#B91C1C] dark:text-[#F17373]">{stats.wrong}</div>
      </div>
      <div>
        <div className="text-[#667B85] dark:text-[#7F97A1]">نسبة النجاح</div>
        <div className="text-base font-bold">{stats.solved > 0 ? `${stats.successRate}%` : '—'}</div>
      </div>
    </div>
  </article>
);

export const StatsView: React.FC<StatsViewProps> = ({ state, onResetProgress }) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const allStats = computeBucketStats(ALL_QUESTIONS, state.progress);
  const app1Stats = computeBucketStats(APPENDIX_1_QUESTIONS, state.progress);
  const app2Stats = computeBucketStats(APPENDIX_2_QUESTIONS, state.progress);

  const sectionRows = SECTIONS.map((sec) => ({
    sec,
    stats: computeBucketStats(getQuestionsBySections([sec.id]), state.progress),
  }));

  return (
    <div className="space-y-6 animate-fade-soft">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F1F26] dark:text-[#E8F1F4]">
            الإحصائيات والتقدم
          </h1>
          <p className="mt-1 text-sm text-[#485E68] dark:text-[#A8BCC4]">
            متابعة مستوى إنجازك ودقة إجاباتك عبر البنك الكامل ولكل ملحق وقسم بشكل مستقل.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="h-10 px-4 rounded-lg border border-[#B91C1C]/30 text-[#B91C1C] dark:text-[#F17373] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FDECEC] dark:hover:bg-[#3A191B] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>تصفير سجل الحل</span>
        </button>
      </div>

      {/* Inline confirm dialog (never window.confirm) */}
      {confirmReset && (
        <div className="rounded-2xl bg-[#FDECEC] dark:bg-[#3A191B] border border-[#B91C1C]/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-[#7F1D1D] dark:text-[#FECACA]">
            هل أنت متأكد من تصفير سجل الحل والإجابات والأخطاء؟ ستبقى ملاحظاتك الشخصية والمفضلة محفوظة.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="h-9 px-4 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
            >
              نعم، تصفير
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 px-4 rounded-lg border border-[#DCE4E8] dark:border-[#253942] bg-white dark:bg-[#132026] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* 3 Main Buckets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SummaryCard title="بنك الأسئلة كاملاً" subtitle="الملحق الأول + الملحق الثاني" stats={allStats} />
        <SummaryCard title="الملحق الأول" subtitle="4 أقسام · 87 سؤالاً" stats={app1Stats} />
        <SummaryCard title="الملحق الثاني" subtitle="6 أقسام · 100 سؤال" stats={app2Stats} />
      </div>

      {/* Visual Chart comparing mastery across sections */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#0F6270] dark:text-[#3EA6B5]" />
          <h2 className="text-lg font-bold">مخطط المستوى في الأقسام المختلفة</h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#667B85] dark:text-[#7F97A1]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-[#157A57] dark:bg-[#34C28F]" />
            <span>نسبة النجاح (الصحيح من المحلول)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-[#0F6270]/35 dark:bg-[#3EA6B5]/40" />
            <span>نسبة الإنجاز (المحلول من الإجمالي)</span>
          </span>
        </div>

        <div className="space-y-4">
          {sectionRows.map(({ sec, stats }) => (
            <div key={sec.id} className="space-y-1.5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs sm:text-sm">
                <span className="font-semibold text-[#0F1F26] dark:text-[#E8F1F4]">
                  {sec.appendixId === 'app1' ? 'م1' : 'م2'} · {sec.title}
                </span>
                <span className="text-xs text-[#485E68] dark:text-[#A8BCC4] tabular-nums">
                  إنجاز: {stats.completionRate}% ({stats.solved}/{stats.total})
                  <span className="mx-1.5">·</span>
                  نجاح: {stats.solved > 0 ? `${stats.successRate}%` : '—'}
                </span>
              </div>
              <div className="relative h-5 rounded-md bg-[#EEF3F5] dark:bg-[#1A2B33] overflow-hidden">
                {/* Completion background bar */}
                <div
                  className="absolute inset-y-0 right-0 bg-[#0F6270]/25 dark:bg-[#3EA6B5]/30 transition-all duration-300"
                  style={{ width: `${stats.completionRate}%` }}
                />
                {/* Success foreground bar */}
                <div
                  className="absolute inset-y-1 right-0 rounded-sm bg-[#157A57] dark:bg-[#34C28F] transition-all duration-300"
                  style={{ width: `${stats.solved > 0 ? (stats.correct / stats.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Detailed Table per Section */}
      <section className="rounded-2xl bg-white dark:bg-[#132026] border border-[#DCE4E8] dark:border-[#253942] p-5 sm:p-6 overflow-x-auto">
        <h2 className="text-base font-bold mb-4">تفصيل الإحصائيات لكل قسم</h2>
        <table className="w-full min-w-[600px] text-sm border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-[#DCE4E8] dark:border-[#253942] text-right text-xs text-[#667B85] dark:text-[#7F97A1]">
              <th className="py-2.5 px-3 font-semibold">القسم</th>
              <th className="py-2.5 px-2 font-semibold text-center">الإجمالي</th>
              <th className="py-2.5 px-2 font-semibold text-center">المحلولة</th>
              <th className="py-2.5 px-2 font-semibold text-center">المتبقية</th>
              <th className="py-2.5 px-2 font-semibold text-center">صحيح</th>
              <th className="py-2.5 px-2 font-semibold text-center">خطأ</th>
              <th className="py-2.5 px-2 font-semibold text-center">النجاح</th>
              <th className="py-2.5 px-2 font-semibold text-center">الإنجاز</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF3F5] dark:divide-[#1F313A]">
            {sectionRows.map(({ sec, stats }) => (
              <tr key={sec.id}>
                <td className="py-2.5 px-3 font-medium">
                  <span className="text-xs text-[#667B85] dark:text-[#7F97A1] ml-1.5">
                    {sec.appendixId === 'app1' ? 'م1' : 'م2'}
                  </span>
                  {sec.title}
                </td>
                <td className="py-2.5 px-2 text-center">{stats.total}</td>
                <td className="py-2.5 px-2 text-center">{stats.solved}</td>
                <td className="py-2.5 px-2 text-center">{stats.remaining}</td>
                <td className="py-2.5 px-2 text-center text-[#157A57] dark:text-[#34C28F] font-semibold">{stats.correct}</td>
                <td className="py-2.5 px-2 text-center text-[#B91C1C] dark:text-[#F17373] font-semibold">{stats.wrong}</td>
                <td className="py-2.5 px-2 text-center">{stats.solved > 0 ? `${stats.successRate}%` : '—'}</td>
                <td className="py-2.5 px-2 text-center font-semibold text-[#0F6270] dark:text-[#3EA6B5]">{stats.completionRate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
