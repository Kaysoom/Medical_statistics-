import { useCallback, useEffect, useState } from 'react';
import { ALL_QUESTIONS, getQuestionById, getQuestionsByAppendix, getQuestionsBySections } from './data/questions';
import { SECTIONS } from './data/sections';
import {
  AppendixId,
  AppView,
  ChoiceKey,
  ExamSubmissionSummary,
  PersistedState,
  Question,
  QuizMode,
} from './types/models';
import {
  loadPersistedState,
  recordAnswerTransition,
  savePersistedState,
  setNoteMap,
  shuffleArray,
  toggleBookmarkList,
} from './utils/storage';
import { buildExamSummary } from './utils/stats';
import { AppShell } from './components/AppShell';
import { HomeView } from './components/HomeView';
import { AppendixView } from './components/AppendixView';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { EpidemiologyGuideView } from './components/EpidemiologyGuideView';
import { SearchView } from './components/SearchView';
import { NotesView } from './components/NotesView';
import { StatsView } from './components/StatsView';
import { AuditView } from './components/AuditView';
import { ExplanationDrawer } from './components/ExplanationDrawer';
import { OfflineBanner } from './components/PWAControls';

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [view, setView] = useState<AppView>('home');
  const [appendixFilter, setAppendixFilter] = useState<AppendixId | 'all'>('app1');

  // Active quiz session state
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [quizMode, setQuizMode] = useState<QuizMode>('practice');
  const [quizIndex, setQuizIndex] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, ChoiceKey>>({});
  const [lastSummary, setLastSummary] = useState<ExamSubmissionSummary | null>(null);

  // Explanation & Personal Notes drawer
  const [drawerQuestion, setDrawerQuestion] = useState<Question | null>(null);
  const [drawerHideAnswer, setDrawerHideAnswer] = useState(false);

  // Persist every state change automatically to localStorage
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.darkMode]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchSession = useCallback(
    (
      questions: Question[],
      mode: QuizMode,
      appFilter: AppendixId | 'all',
      sectionIds: string[],
      startIdx = 0,
      shouldShuffle = false,
    ) => {
      const ordered = shouldShuffle ? shuffleArray(questions) : questions;
      setQuizQuestions(ordered);
      setQuizMode(mode);
      setQuizIndex(Math.min(startIdx, Math.max(0, ordered.length - 1)));
      setSessionAnswers({});
      setAppendixFilter(appFilter);
      setView('quiz');
      scrollToTop();

      if (ordered.length > 0) {
        setState((prev) => ({
          ...prev,
          lastSession: {
            appendixFilter: appFilter,
            sectionIds,
            mode,
            currentIndex: Math.min(startIdx, ordered.length - 1),
            questionIds: ordered.map((q) => q.id),
            updatedAt: Date.now(),
          },
        }));
      }
    },
    [],
  );

  const handleSelectAppendix = (id: AppendixId) => {
    setAppendixFilter(id);
    setView('appendix');
    scrollToTop();
  };

  const handleOpenCombined = () => {
    setAppendixFilter('all');
    setView('appendix');
    scrollToTop();
  };

  const handleStartFromAppendix = (sectionIds: string[], mode: QuizMode, shuffle: boolean) => {
    const questions =
      mode === 'appendix_exam' && appendixFilter !== 'all'
        ? getQuestionsByAppendix(appendixFilter)
        : mode === 'comprehensive_exam'
          ? ALL_QUESTIONS
          : getQuestionsBySections(sectionIds);

    launchSession(questions, mode, appendixFilter, sectionIds, 0, shuffle);
  };

  const handleStartQuickMode = (mode: QuizMode, filter: AppendixId | 'all') => {
    let qs: Question[] = [];
    if (mode === 'appendix_exam') {
      qs = getQuestionsByAppendix(filter);
    } else if (mode === 'comprehensive_exam') {
      qs = ALL_QUESTIONS;
    } else if (mode === 'mistakes_review') {
      qs = ALL_QUESTIONS.filter((q) => state.progress[q.id]?.inMistakes);
    } else if (mode === 'bookmarks_review') {
      const set = new Set(state.bookmarks);
      qs = ALL_QUESTIONS.filter((q) => set.has(q.id));
    }
    const sectionIds = Array.from(new Set(qs.map((q) => q.sectionId)));
    launchSession(qs, mode, filter, sectionIds, 0, state.settings.shuffleQuestions);
  };

  const handleResumeLastSession = () => {
    const s = state.lastSession;
    if (!s) return;
    const qs = s.questionIds
      .map((id) => getQuestionById(id))
      .filter((q): q is Question => Boolean(q));
    if (qs.length === 0) return;
    setQuizQuestions(qs);
    setQuizMode(s.mode);
    setQuizIndex(Math.min(s.currentIndex, qs.length - 1));
    setSessionAnswers({});
    setAppendixFilter(s.appendixFilter);
    setView('quiz');
    scrollToTop();
  };

  const handlePracticeQuestion = (questionId: string) => {
    const q = getQuestionById(questionId);
    if (!q) return;
    const secQuestions = getQuestionsBySections([q.sectionId]);
    const idx = Math.max(0, secQuestions.findIndex((x) => x.id === q.id));
    launchSession(secQuestions, 'practice', q.appendixId, [q.sectionId], idx, false);
  };

  const handleQuizIndexChange = (nextIdx: number) => {
    setQuizIndex(nextIdx);
    setState((prev) =>
      prev.lastSession
        ? {
            ...prev,
            lastSession: { ...prev.lastSession, currentIndex: nextIdx, updatedAt: Date.now() },
          }
        : prev,
    );
    scrollToTop();
  };

  const handleSelectAnswer = (question: Question, choice: ChoiceKey) => {
    const isExamMode =
      quizMode === 'section_exam' ||
      quizMode === 'appendix_exam' ||
      quizMode === 'comprehensive_exam';

    setSessionAnswers((prev) => ({ ...prev, [question.id]: choice }));

    // In practice modes commit immediately; in exam modes commit on submit
    if (!isExamMode) {
      const isCorrect = choice === question.correctAnswer;
      setState((prev) => ({
        ...prev,
        progress: {
          ...prev.progress,
          [question.id]: recordAnswerTransition(prev.progress[question.id], choice, isCorrect),
        },
      }));
    }
  };

  const handleRetryQuestion = (questionId: string) => {
    setSessionAnswers((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const handleFinishExam = () => {
    const isExamMode =
      quizMode === 'section_exam' ||
      quizMode === 'appendix_exam' ||
      quizMode === 'comprehensive_exam';

    if (isExamMode) {
      setState((prev) => {
        const nextProgress = { ...prev.progress };
        for (const q of quizQuestions) {
          const sel = sessionAnswers[q.id];
          if (sel !== undefined) {
            nextProgress[q.id] = recordAnswerTransition(
              nextProgress[q.id],
              sel,
              sel === q.correctAnswer,
            );
          }
        }
        return { ...prev, progress: nextProgress };
      });
    }

    const titleMap: Record<QuizMode, string> = {
      practice: 'ملخص جلسة التدريب',
      section_exam: 'نتيجة اختبار الأقسام المختارة',
      appendix_exam: appendixFilter === 'app1' ? 'اختبار الملحق الأول كاملاً' : 'اختبار الملحق الثاني كاملاً',
      comprehensive_exam: 'الاختبار الشامل (187 سؤالاً)',
      mistakes_review: 'ملخص مراجعة الأخطاء',
      bookmarks_review: 'ملخص الأسئلة المحفوظة',
    };

    const summary = buildExamSummary(
      quizMode,
      titleMap[quizMode],
      quizQuestions,
      sessionAnswers,
      SECTIONS,
    );
    setLastSummary(summary);
    setView('results');
    scrollToTop();
  };

  const handleToggleBookmark = (questionId: string) => {
    setState((prev) => ({
      ...prev,
      bookmarks: toggleBookmarkList(prev.bookmarks, questionId),
    }));
  };

  const handleSaveNote = (questionId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      notes: setNoteMap(prev.notes, questionId, text),
    }));
  };

  const handleToggleRevealMode = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        revealMode:
          prev.settings.revealMode === 'hide_until_answer'
            ? 'show_immediately'
            : 'hide_until_answer',
      },
    }));
  };

  const handleUpdateShuffle = (shuffleQuestions: boolean) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, shuffleQuestions },
    }));
  };

  const handleToggleDarkMode = () => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, darkMode: !prev.settings.darkMode },
    }));
  };

  const handleResetProgress = () => {
    setState((prev) => ({
      ...prev,
      progress: {},
      lastSession: undefined,
    }));
  };

  const handleNavigate = (nextView: AppView) => {
    setView(nextView);
    scrollToTop();
  };

  return (
    <AppShell
      currentView={view}
      onNavigate={handleNavigate}
      darkMode={state.settings.darkMode}
      onToggleDarkMode={handleToggleDarkMode}
      hideBottomNav={view === 'quiz'}
    >
      {view === 'home' && (
        <HomeView
          state={state}
          onSelectAppendix={handleSelectAppendix}
          onOpenCombined={handleOpenCombined}
          onStartQuickMode={handleStartQuickMode}
          onResumeLastSession={handleResumeLastSession}
          onNavigate={handleNavigate}
        />
      )}

      {view === 'appendix' && (
        <AppendixView
          appendixFilter={appendixFilter}
          state={state}
          onBack={() => handleNavigate('home')}
          onStartQuiz={handleStartFromAppendix}
          onOpenEpiGuide={() => handleNavigate('epi_guide')}
          onUpdateShuffle={handleUpdateShuffle}
        />
      )}

      {view === 'quiz' && (
        <QuizView
          questions={quizQuestions}
          mode={quizMode}
          sessionAnswers={sessionAnswers}
          currentIndex={quizIndex}
          state={state}
          onIndexChange={handleQuizIndexChange}
          onSelectAnswer={handleSelectAnswer}
          onRetryQuestion={handleRetryQuestion}
          onToggleBookmark={handleToggleBookmark}
          onToggleRevealMode={handleToggleRevealMode}
          onOpenExplanation={(q, hideAnswer) => {
            setDrawerQuestion(q);
            setDrawerHideAnswer(hideAnswer);
          }}
          onFinishExam={handleFinishExam}
          onBackToSections={() => handleNavigate('appendix')}
          onOpenStats={() => handleNavigate('stats')}
        />
      )}

      {view === 'results' && lastSummary && (
        <ResultsView
          summary={lastSummary}
          onRetryAll={() =>
            launchSession(
              quizQuestions,
              quizMode,
              appendixFilter,
              Array.from(new Set(quizQuestions.map((q) => q.sectionId))),
              0,
              state.settings.shuffleQuestions,
            )
          }
          onReviewWrong={() => {
            const wrongQs = lastSummary.wrongItems.map((i) => i.question);
            launchSession(
              wrongQs,
              'mistakes_review',
              appendixFilter,
              Array.from(new Set(wrongQs.map((q) => q.sectionId))),
              0,
              false,
            );
          }}
          onBackHome={() => handleNavigate('home')}
          onOpenExplanation={(q) => {
            setDrawerQuestion(q);
            setDrawerHideAnswer(false);
          }}
        />
      )}

      {view === 'epi_guide' && (
        <EpidemiologyGuideView
          onBack={() => {
            setAppendixFilter('app2');
            handleNavigate('appendix');
          }}
          onPracticeQuestion={handlePracticeQuestion}
        />
      )}

      {view === 'search' && (
        <SearchView
          state={state}
          onPracticeResults={(results, startIdx) =>
            launchSession(
              results,
              'practice',
              'all',
              Array.from(new Set(results.map((q) => q.sectionId))),
              startIdx,
              false,
            )
          }
          onOpenExplanation={(q) => {
            setDrawerQuestion(q);
            setDrawerHideAnswer(false);
          }}
          onToggleBookmark={handleToggleBookmark}
        />
      )}

      {view === 'notes' && (
        <NotesView
          state={state}
          onSaveNote={handleSaveNote}
          onOpenExplanation={(q) => {
            setDrawerQuestion(q);
            setDrawerHideAnswer(false);
          }}
          onPracticeQuestion={handlePracticeQuestion}
        />
      )}

      {view === 'stats' && (
        <StatsView state={state} onResetProgress={handleResetProgress} />
      )}

      {view === 'audit' && (
        <AuditView
          onBack={() => handleNavigate('home')}
          onPracticeQuestion={handlePracticeQuestion}
        />
      )}

      <ExplanationDrawer
        open={drawerQuestion !== null}
        question={drawerQuestion}
        noteValue={drawerQuestion ? state.notes[drawerQuestion.id] ?? '' : ''}
        hideAnswerNotice={drawerHideAnswer}
        onClose={() => setDrawerQuestion(null)}
        onSaveNote={handleSaveNote}
      />

      <OfflineBanner />
    </AppShell>
  );
}
