import { AppendixId, Question } from '../types/models';
import { APPENDIX_1_QUESTIONS } from './appendix1Questions';
import { APPENDIX_2_QUESTIONS } from './appendix2Questions';

export const ALL_QUESTIONS: Question[] = [
  ...APPENDIX_1_QUESTIONS,
  ...APPENDIX_2_QUESTIONS,
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);

export function getQuestionsByAppendix(appendixId: AppendixId | 'all'): Question[] {
  if (appendixId === 'all') {
    return ALL_QUESTIONS;
  }
  return ALL_QUESTIONS.filter((q) => q.appendixId === appendixId);
}

export function getQuestionsBySections(sectionIds: string[]): Question[] {
  if (sectionIds.length === 0) return [];
  const allowed = new Set(sectionIds);
  return ALL_QUESTIONS.filter((q) => allowed.has(q.sectionId));
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS_BY_ID[id];
}
