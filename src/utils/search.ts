import { AppendixId, BankFilter, Question, QuestionProgressRecord, SectionInfo } from '../types/models';

export interface SearchFilterOptions {
  query: string;
  filter: BankFilter;
  appendixFilter: AppendixId | 'all';
  sectionFilter: string | 'all';
  progress: Record<string, QuestionProgressRecord>;
  bookmarks: string[];
  notes: Record<string, string>;
  sections: SectionInfo[];
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Strip Arabic diacritics for forgiving search
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

export function filterQuestions(questions: Question[], opts: SearchFilterOptions): Question[] {
  const qNorm = normalizeText(opts.query);
  const bookmarkSet = new Set(opts.bookmarks);
  const sectionTitleById = new Map(opts.sections.map((s) => [s.id, s.title]));

  return questions.filter((q) => {
    if (opts.appendixFilter !== 'all' && q.appendixId !== opts.appendixFilter) {
      return false;
    }
    if (opts.sectionFilter !== 'all' && q.sectionId !== opts.sectionFilter) {
      return false;
    }

    const rec = opts.progress[q.id];
    const hasNote = Boolean(opts.notes[q.id]?.trim());

    switch (opts.filter) {
      case 'solved':
        if (!rec?.solved) return false;
        break;
      case 'unsolved':
        if (rec?.solved) return false;
        break;
      case 'mistakes':
        if (!rec?.inMistakes) return false;
        break;
      case 'bookmarks':
        if (!bookmarkSet.has(q.id)) return false;
        break;
      case 'notes':
        if (!hasNote) return false;
        break;
      case 'all':
      default:
        break;
    }

    if (!qNorm) {
      return true;
    }

    const sectionTitle = sectionTitleById.get(q.sectionId) ?? '';
    const haystack = normalizeText(
      [
        q.text,
        q.choices.A,
        q.choices.B,
        q.choices.C,
        q.choices.D,
        q.explanation,
        q.solutionMethod ?? '',
        sectionTitle,
        (q.keywords ?? []).join(' '),
        String(q.originalNumber),
      ].join(' '),
    );

    return haystack.includes(qNorm);
  });
}
