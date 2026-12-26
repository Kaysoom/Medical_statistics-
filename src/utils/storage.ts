import {
  ChoiceKey,
  PersistedState,
  QuestionProgressRecord,
  TrainingSettings,
} from '../types/models';

export const STORAGE_KEY = 'medstats_practice_state_v1';
export const CURRENT_SCHEMA_VERSION = 1;
export const MASTERY_STREAK_REQUIRED = 2;

export const DEFAULT_SETTINGS: TrainingSettings = {
  revealMode: 'hide_until_answer',
  shuffleQuestions: false,
  darkMode: false,
};

export function createInitialState(): PersistedState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    progress: {},
    bookmarks: [],
    notes: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      version: CURRENT_SCHEMA_VERSION,
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      bookmarks: Array.isArray(parsed.bookmarks) ? Array.from(new Set(parsed.bookmarks)) : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      settings: {
        revealMode:
          parsed.settings?.revealMode === 'show_immediately'
            ? 'show_immediately'
            : 'hide_until_answer',
        shuffleQuestions: Boolean(parsed.settings?.shuffleQuestions),
        darkMode: Boolean(parsed.settings?.darkMode),
      },
      lastSession: parsed.lastSession,
    };
  } catch {
    return createInitialState();
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/storage errors safely in private browsing contexts
  }
}

/**
 * Pure state transition when a student answers a question.
 * Mistakes mastery rule: once answered incorrectly, a question stays in the
 * mistakes queue (`inMistakes: true`) until answered correctly at least
 * `MASTERY_STREAK_REQUIRED` (2) consecutive times.
 */
export function recordAnswerTransition(
  prev: QuestionProgressRecord | undefined,
  selected: ChoiceKey,
  isCorrect: boolean,
  now = Date.now(),
): QuestionProgressRecord {
  const base: QuestionProgressRecord = prev ?? {
    attempts: 0,
    correctCount: 0,
    wrongCount: 0,
    streakSinceWrong: 0,
    inMistakes: false,
    solved: false,
    updatedAt: now,
  };

  if (isCorrect) {
    const nextStreak = base.streakSinceWrong + 1;
    const staysInMistakes = base.inMistakes ? nextStreak < MASTERY_STREAK_REQUIRED : false;
    return {
      attempts: base.attempts + 1,
      correctCount: base.correctCount + 1,
      wrongCount: base.wrongCount,
      lastSelected: selected,
      lastCorrect: true,
      streakSinceWrong: nextStreak,
      inMistakes: staysInMistakes,
      solved: true,
      updatedAt: now,
    };
  }

  return {
    attempts: base.attempts + 1,
    correctCount: base.correctCount,
    wrongCount: base.wrongCount + 1,
    lastSelected: selected,
    lastCorrect: false,
    streakSinceWrong: 0,
    inMistakes: true,
    solved: true,
    updatedAt: now,
  };
}

export function toggleBookmarkList(bookmarks: string[], questionId: string): string[] {
  if (bookmarks.includes(questionId)) {
    return bookmarks.filter((id) => id !== questionId);
  }
  return [...bookmarks, questionId];
}

export function setNoteMap(
  notes: Record<string, string>,
  questionId: string,
  text: string,
): Record<string, string> {
  const trimmed = text.trim();
  if (!trimmed) {
    const next = { ...notes };
    delete next[questionId];
    return next;
  }
  return { ...notes, [questionId]: text };
}

export function shuffleArray<T>(items: T[], seed?: number): T[] {
  const copy = [...items];
  let s = seed ?? Math.floor(Math.random() * 2147483647);
  const nextRand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
