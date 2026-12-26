export type AppendixId = 'app1' | 'app2';

export type ChoiceKey = 'A' | 'B' | 'C' | 'D';

export interface QuestionChoices {
  A: string;
  B: string;
  C: string;
  D: string;
}

export interface Question {
  id: string;
  originalNumber: number;
  appendixId: AppendixId;
  sectionId: string;
  text: string;
  choices: QuestionChoices;
  correctAnswer: ChoiceKey;
  explanation: string;
  solutionMethod?: string;
  sourcePage: number;
  answerPage: number;
  keywords?: string[];
  reviewFlag?: string;
}

export interface SectionInfo {
  id: string;
  appendixId: AppendixId;
  order: number;
  title: string;
  rangeStart: number;
  rangeEnd: number;
  questionCount: number;
  description: string;
}

export interface AppendixInfo {
  id: AppendixId;
  title: string;
  shortTitle: string;
  subtitle: string;
  questionCount: number;
  sourceFile: string;
  theoreticalFile: string;
  hasEpiGuide: boolean;
}

export interface AdminReviewNote {
  id: string;
  questionId?: string;
  appendixId: AppendixId;
  originalNumber?: number;
  severity: 'info' | 'warning';
  title: string;
  detail: string;
}

export interface QuestionProgressRecord {
  attempts: number;
  correctCount: number;
  wrongCount: number;
  lastSelected?: ChoiceKey;
  lastCorrect?: boolean;
  /** Number of consecutive correct answers since last wrong answer */
  streakSinceWrong: number;
  /** Stays true in mistakes queue until answered correctly at least 2 consecutive times */
  inMistakes: boolean;
  solved: boolean;
  updatedAt: number;
}

export type QuizMode =
  | 'practice'
  | 'section_exam'
  | 'appendix_exam'
  | 'comprehensive_exam'
  | 'mistakes_review'
  | 'bookmarks_review';

export interface TrainingSettings {
  revealMode: 'hide_until_answer' | 'show_immediately';
  shuffleQuestions: boolean;
  darkMode: boolean;
}

export interface PersistedState {
  version: number;
  progress: Record<string, QuestionProgressRecord>;
  bookmarks: string[];
  notes: Record<string, string>;
  settings: TrainingSettings;
  lastSession?: {
    appendixFilter: AppendixId | 'all';
    sectionIds: string[];
    mode: QuizMode;
    currentIndex: number;
    questionIds: string[];
    updatedAt: number;
  };
}

export interface ExamSubmissionSummary {
  mode: QuizMode;
  title: string;
  total: number;
  answered: number;
  correct: number;
  wrong: number;
  unanswered: number;
  accuracy: number;
  byAppendix: Record<AppendixId, { total: number; correct: number; wrong: number }>;
  bySection: Array<{
    sectionId: string;
    sectionTitle: string;
    appendixId: AppendixId;
    total: number;
    correct: number;
    wrong: number;
  }>;
  wrongItems: Array<{
    question: Question;
    selected?: ChoiceKey;
  }>;
}

export interface EpiPracticeLink {
  questionId: string;
  originalNumber: number;
  studyType: string;
  formulaKey: 'prevalence' | 'incidence' | 'rr' | 'or' | 'odds' | 'ci';
  table2x2?: {
    a: number;
    b: number;
    c: number;
    d: number;
    exposureLabel: string;
    unexposedLabel: string;
    outcomeLabel: string;
    noOutcomeLabel: string;
  };
  givenSummary: string;
  substitutionSteps: string[];
  finalResult: string;
  interpretation: string;
}

export type AppView =
  | 'home'
  | 'appendix'
  | 'quiz'
  | 'results'
  | 'epi_guide'
  | 'search'
  | 'notes'
  | 'stats'
  | 'audit';

export type BankFilter =
  | 'all'
  | 'solved'
  | 'unsolved'
  | 'mistakes'
  | 'bookmarks'
  | 'notes';
