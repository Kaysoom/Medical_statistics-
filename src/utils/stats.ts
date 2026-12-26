import {
  AppendixId,
  ChoiceKey,
  ExamSubmissionSummary,
  Question,
  QuestionProgressRecord,
  QuizMode,
  SectionInfo,
} from '../types/models';

export interface BucketStats {
  total: number;
  solved: number;
  remaining: number;
  correct: number;
  wrong: number;
  inMistakes: number;
  completionRate: number;
  successRate: number;
}

export function computeBucketStats(
  questions: Question[],
  progress: Record<string, QuestionProgressRecord>,
): BucketStats {
  const total = questions.length;
  let solved = 0;
  let correct = 0;
  let wrong = 0;
  let inMistakes = 0;

  for (const q of questions) {
    const rec = progress[q.id];
    if (!rec) continue;
    if (rec.solved) {
      solved += 1;
      if (rec.lastCorrect) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }
    if (rec.inMistakes) {
      inMistakes += 1;
    }
  }

  const remaining = Math.max(0, total - solved);
  const completionRate = total > 0 ? Math.round((solved / total) * 100) : 0;
  const successRate = solved > 0 ? Math.round((correct / solved) * 100) : 0;

  return {
    total,
    solved,
    remaining,
    correct,
    wrong,
    inMistakes,
    completionRate,
    successRate,
  };
}

export function buildExamSummary(
  mode: QuizMode,
  title: string,
  questions: Question[],
  answers: Record<string, ChoiceKey>,
  sections: SectionInfo[],
): ExamSubmissionSummary {
  const byAppendix: Record<AppendixId, { total: number; correct: number; wrong: number }> = {
    app1: { total: 0, correct: 0, wrong: 0 },
    app2: { total: 0, correct: 0, wrong: 0 },
  };
  const sectionMap = new Map<string, { sectionId: string; sectionTitle: string; appendixId: AppendixId; total: number; correct: number; wrong: number }>();

  let answered = 0;
  let correct = 0;
  let wrong = 0;
  const wrongItems: Array<{ question: Question; selected?: ChoiceKey }> = [];

  for (const q of questions) {
    const sel = answers[q.id];
    const isCorrect = sel !== undefined && sel === q.correctAnswer;

    byAppendix[q.appendixId].total += 1;

    let sBucket = sectionMap.get(q.sectionId);
    if (!sBucket) {
      const info = sections.find((s) => s.id === q.sectionId);
      sBucket = {
        sectionId: q.sectionId,
        sectionTitle: info?.title ?? q.sectionId,
        appendixId: q.appendixId,
        total: 0,
        correct: 0,
        wrong: 0,
      };
      sectionMap.set(q.sectionId, sBucket);
    }
    sBucket.total += 1;

    if (sel !== undefined) {
      answered += 1;
      if (isCorrect) {
        correct += 1;
        byAppendix[q.appendixId].correct += 1;
        sBucket.correct += 1;
      } else {
        wrong += 1;
        byAppendix[q.appendixId].wrong += 1;
        sBucket.wrong += 1;
        wrongItems.push({ question: q, selected: sel });
      }
    } else {
      wrongItems.push({ question: q, selected: undefined });
    }
  }

  const total = questions.length;
  const unanswered = Math.max(0, total - answered);
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    mode,
    title,
    total,
    answered,
    correct,
    wrong,
    unanswered,
    accuracy,
    byAppendix,
    bySection: Array.from(sectionMap.values()),
    wrongItems,
  };
}
