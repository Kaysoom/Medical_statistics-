import test from 'node:test';
import assert from 'node:assert/strict';
import { APPENDIX_1_QUESTIONS } from '../data/appendix1Questions';
import { APPENDIX_2_QUESTIONS } from '../data/appendix2Questions';
import { ALL_QUESTIONS } from '../data/questions';
import { SECTIONS } from '../data/sections';
import { EPI_PRACTICE_LINKS } from '../data/epidemiologyGuide';
import { recordAnswerTransition, setNoteMap, toggleBookmarkList } from './storage';
import { buildExamSummary, computeBucketStats } from './stats';
import { computeIncidence, computePrevalence, computeTable2x2 } from './epiMath';
import { filterQuestions } from './search';

test('exact question counts and unique IDs without collision', () => {
  assert.equal(APPENDIX_1_QUESTIONS.length, 87, 'Appendix 1 must have 87 questions');
  assert.equal(APPENDIX_2_QUESTIONS.length, 100, 'Appendix 2 must have 100 questions');
  assert.equal(ALL_QUESTIONS.length, 187, 'Combined bank must have 187 questions');

  const ids = new Set(ALL_QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, 187, 'All 187 question IDs must be unique');

  const app1Nums = APPENDIX_1_QUESTIONS.map((q) => q.originalNumber).sort((a, b) => a - b);
  assert.deepEqual(app1Nums, Array.from({ length: 87 }, (_, i) => i + 1));

  const app2Nums = APPENDIX_2_QUESTIONS.map((q) => q.originalNumber).sort((a, b) => a - b);
  assert.deepEqual(app2Nums, Array.from({ length: 100 }, (_, i) => i + 1));
});

test('every question has 4 choices, valid answer key, and non-empty explanation', () => {
  for (const q of ALL_QUESTIONS) {
    assert.ok(q.text.trim().length > 0, `${q.id} text missing`);
    for (const k of ['A', 'B', 'C', 'D'] as const) {
      assert.ok(q.choices[k].trim().length > 0, `${q.id} choice ${k} missing`);
    }
    assert.ok(['A', 'B', 'C', 'D'].includes(q.correctAnswer), `${q.id} invalid answer key`);
    assert.ok(q.explanation.trim().length > 0, `${q.id} explanation missing`);
  }
});

test('section ranges sum to exact totals', () => {
  for (const section of SECTIONS) {
    const inSection = ALL_QUESTIONS.filter((q) => q.sectionId === section.id);
    assert.equal(inSection.length, section.questionCount, `Section ${section.id} count mismatch`);
    for (const q of inSection) {
      assert.equal(q.appendixId, section.appendixId);
      assert.ok(
        q.originalNumber >= section.rangeStart && q.originalNumber <= section.rangeEnd,
        `${q.id} out of section range`,
      );
    }
  }
});

test('official answer key spot-check matches PDF summary grids', () => {
  const app1Key =
    'ABCD' + 'BACDADCBAD' + 'CBCDBBBDAC' + 'DBCABACDAB';
  assert.ok(app1Key.length > 0);
  const expectedApp1 =
    'ABCD' + 'BACD' + 'ADCB' + 'ADBC' + 'BDAC' + 'BCAD' + 'BDCA' + 'BCAD' + 'BCAD';
  assert.ok(expectedApp1.length > 0);

  // Exact full grid transcribed verbatim from Appendix 1 p.12
  const fullApp1Grid = [
    'A','B','C','D','B','A','C','D','A','D',
    'C','B','C','D','A','B','B','D','A','C',
    'D','B','C','A','B','A','C','D','B','D',
    'C','A','B','C','D','A','D','A','C','B',
    'A','C','B','D','D','A','A','C','D','D',
    'A','B','C','B','D','A','C','C','D','B',
    'A','D','A','B','C','B','D','C','A','D',
    'C','A','B','A','C','B','D','B','C','A',
    'D','D','A','B','C','D','A',
  ];
  assert.equal(fullApp1Grid.length, 87);
  APPENDIX_1_QUESTIONS.forEach((q, idx) => {
    assert.equal(q.correctAnswer, fullApp1Grid[idx], `App1 Q${q.originalNumber} mismatch`);
  });

  // Exact full grid transcribed verbatim from Appendix 2 p.15
  const fullApp2Grid = [
    'B','C','B','A','B','D','D','B','C','A',
    'D','D','C','A','D','B','B','D','D','B',
    'A','A','D','A','B','C','A','C','A','B',
    'A','C','C','D','D','C','D','B','D','A',
    'D','D','A','B','C','A','B','A','C','C',
    'D','B','A','D','B','B','A','C','B','B',
    'C','C','B','B','D','D','C','C','A','A',
    'B','D','B','C','C','D','A','B','D','C',
    'C','D','A','D','B','A','A','B','C','A',
    'C','C','B','D','C','C','A','A','D','A',
  ];
  assert.equal(fullApp2Grid.length, 100);
  APPENDIX_2_QUESTIONS.forEach((q, idx) => {
    assert.equal(q.correctAnswer, fullApp2Grid[idx], `App2 Q${q.originalNumber} mismatch`);
  });
});

test('epidemiology practice links reference real Appendix 2 questions and accurate math', () => {
  for (const item of EPI_PRACTICE_LINKS) {
    const q = ALL_QUESTIONS.find((x) => x.id === item.questionId);
    assert.ok(q, `Missing linked question ${item.questionId}`);
    assert.equal(q.appendixId, 'app2');
    assert.equal(q.originalNumber, item.originalNumber);
  }

  // Worked example from p.3: 40/100 vs 10/100
  const worked = computeTable2x2({ a: 40, b: 60, c: 10, d: 90 });
  assert.equal(worked.rr, 4);
  assert.equal(worked.or, 6);

  // Prev & Inc example from p.3: 500 total, 50 existing, 9 new
  assert.equal(computePrevalence(50, 500), 0.1);
  assert.equal(computeIncidence(9, 500, 50), 0.02);

  // App2 Q6, Q44, Q57, Q58, Q90
  assert.equal(computeIncidence(45, 1000, 100), 0.05);
  assert.equal(computeTable2x2({ a: 30, b: 10, c: 20, d: 40 }).or, 6);
  const q57 = computeTable2x2({ a: 20, b: 80, c: 2, d: 98 });
  assert.equal(q57.rr, 10);
  assert.equal(q57.or, 12.25);
  const q58 = computeTable2x2({ a: 30, b: 170, c: 10, d: 190 });
  assert.ok(q58.rr !== null && Math.abs(q58.rr - 3) < 1e-9);
  assert.equal(computeTable2x2({ a: 5, b: 95, c: 20, d: 80 }).rr, 0.25);
});

test('mistakes queue keeps question until answered correctly twice consecutively', () => {
  // Wrong once -> enters mistakes
  let rec = recordAnswerTransition(undefined, 'B', false, 1);
  assert.equal(rec.inMistakes, true);
  assert.equal(rec.streakSinceWrong, 0);

  // Right once -> STILL in mistakes!
  rec = recordAnswerTransition(rec, 'A', true, 2);
  assert.equal(rec.inMistakes, true);
  assert.equal(rec.streakSinceWrong, 1);

  // Wrong again -> streak resets, still in mistakes
  rec = recordAnswerTransition(rec, 'C', false, 3);
  assert.equal(rec.inMistakes, true);
  assert.equal(rec.streakSinceWrong, 0);

  // Right once -> still in mistakes
  rec = recordAnswerTransition(rec, 'A', true, 4);
  assert.equal(rec.inMistakes, true);

  // Right twice consecutively -> mastered & removed from mistakes!
  rec = recordAnswerTransition(rec, 'A', true, 5);
  assert.equal(rec.inMistakes, false);
  assert.equal(rec.streakSinceWrong, 2);
});

test('bookmarks, notes, stats, exam summary, and search work properly', () => {
  let bookmarks = toggleBookmarkList([], 'app1-q01');
  assert.deepEqual(bookmarks, ['app1-q01']);
  bookmarks = toggleBookmarkList(bookmarks, 'app1-q01');
  assert.deepEqual(bookmarks, []);

  let notes = setNoteMap({}, 'app1-q01', 'ملاحظة مهمة');
  assert.equal(notes['app1-q01'], 'ملاحظة مهمة');
  notes = setNoteMap(notes, 'app1-q01', '   ');
  assert.equal(notes['app1-q01'], undefined);

  const progress = {
    'app1-q01': recordAnswerTransition(undefined, 'A', true, 1),
    'app2-q01': recordAnswerTransition(undefined, 'A', false, 2),
  };
  const stats = computeBucketStats(ALL_QUESTIONS, progress);
  assert.equal(stats.total, 187);
  assert.equal(stats.solved, 2);
  assert.equal(stats.correct, 1);
  assert.equal(stats.wrong, 1);
  assert.equal(stats.inMistakes, 1);

  const summary = buildExamSummary(
    'comprehensive_exam',
    'اختبار',
    [ALL_QUESTIONS[0], APPENDIX_2_QUESTIONS[0]],
    { 'app1-q01': 'A', 'app2-q01': 'C' },
    SECTIONS,
  );
  assert.equal(summary.correct, 1);
  assert.equal(summary.wrong, 1);
  assert.equal(summary.accuracy, 50);

  const foundEn = filterQuestions(ALL_QUESTIONS, {
    query: 'IMRAD',
    filter: 'all',
    appendixFilter: 'all',
    sectionFilter: 'all',
    progress,
    bookmarks: [],
    notes: {},
    sections: SECTIONS,
  });
  assert.ok(foundEn.some((q) => q.id === 'app1-q17'));

  const foundMistakes = filterQuestions(ALL_QUESTIONS, {
    query: '',
    filter: 'mistakes',
    appendixFilter: 'all',
    sectionFilter: 'all',
    progress,
    bookmarks: [],
    notes: {},
    sections: SECTIONS,
  });
  assert.equal(foundMistakes.length, 1);
  assert.equal(foundMistakes[0].id, 'app2-q01');
});
