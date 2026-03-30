"use client";

import {
  ArrowPathIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  PlayCircleIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useMemo, useState } from "react";

import { BrandMark } from "@/components/layout/brand-mark";
import { QuizPreview } from "@/components/quiz/quiz-preview";
import { QuestionCard } from "@/components/quiz/question-card";
import { ResultsScreen } from "@/components/quiz/results-screen";
import { ReviewScreen } from "@/components/quiz/review-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/upload/file-dropzone";
import { SampleJsonPanel } from "@/components/upload/sample-json-panel";
import { DEFAULT_SETTINGS, SAMPLE_QUIZ, SHORTCUTS, STORAGE_VERSION } from "@/constants/quiz";
import { useMounted } from "@/hooks/use-mounted";
import { clamp, shuffleArray } from "@/lib/quiz/helpers";
import { parseQuizFile } from "@/lib/quiz/parser";
import {
  areAllSessionQuestionsSubmitted,
  createEmptyResponses,
  getBookmarkedQuestionIds,
  getSessionStats,
  getWrongQuestionIds,
  isQuestionCorrect,
} from "@/lib/quiz/scoring";
import { clearPersistedState, getInitialState, loadPersistedState, persistState } from "@/lib/quiz/storage";
import type { PersistedQuizState, QuizDocument, QuizQuestion, ReviewFilter, UserQuestionState, ValidationIssue } from "@/types/quiz";

function buildSessionQuestionIds(quiz: QuizDocument, shuffleQuestions: boolean) {
  const ids = quiz.questions.map((question) => question.id);
  return shuffleQuestions ? shuffleArray(ids) : ids;
}

function buildOptionOrder(question: QuizQuestion, shuffleOptions: boolean) {
  if (shuffleOptions === false) {
    return question.options;
  }

  return [...question.options].sort((left, right) => {
    const leftScore = (question.id + left).split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const rightScore = (question.id + right).split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return leftScore - rightScore;
  });
}

export function QuizApp() {
  const mounted = useMounted();
  const [appState, setAppState] = useState<PersistedQuizState>(getInitialState);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("all");
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  useEffect(() => {
    if (mounted === false) {
      return;
    }

    const stored = loadPersistedState();
    setAppState(stored);
    setHasLoadedStorage(true);
  }, [mounted]);

  useEffect(() => {
    if (mounted === false || hasLoadedStorage === false) {
      return;
    }

    persistState(appState);
  }, [appState, hasLoadedStorage, mounted]);

  const sessionQuestions = useMemo(() => {
    if (appState.sourceQuiz === null) {
      return [] as QuizQuestion[];
    }

    return appState.sessionQuestionIds
      .map((questionId) => appState.sourceQuiz?.questions.find((question) => question.id === questionId))
      .filter((question): question is QuizQuestion => question !== undefined);
  }, [appState.sessionQuestionIds, appState.sourceQuiz]);

  const boundedIndex = clamp(appState.activeQuestionIndex, 0, Math.max(sessionQuestions.length - 1, 0));
  const activeQuestion = sessionQuestions[boundedIndex];
  const activeResponse: UserQuestionState =
    activeQuestion === undefined
      ? {
          selected: [],
          submitted: false,
          isCorrect: false,
          bookmarked: false,
        }
      : appState.responses[activeQuestion.id] ?? {
          selected: [],
          submitted: false,
          isCorrect: false,
          bookmarked: false,
        };

  const stats = getSessionStats(appState.sourceQuiz, appState.sessionQuestionIds, appState.responses);
  const remainingUnanswered = appState.sessionQuestionIds.filter((id) => appState.responses[id]?.submitted === true ? false : true).length;
  const hasResumeData = appState.sourceQuiz !== null && appState.sessionQuestionIds.length > 0;

  function resetToLanding() {
    clearPersistedState();
    setIssues([]);
    setReviewFilter("all");
    setAppState(getInitialState());
  }

  function initializeQuiz(quiz: QuizDocument, fileName: string | null) {
    setAppState({
      version: STORAGE_VERSION,
      mode: "preview",
      sourceQuiz: quiz,
      sessionQuestionIds: buildSessionQuestionIds(quiz, DEFAULT_SETTINGS.shuffleQuestions),
      activeQuestionIndex: 0,
      responses: createEmptyResponses(quiz),
      settings: DEFAULT_SETTINGS,
      sourceFileName: fileName,
      loadedAt: Date.now(),
    });
    setIssues([]);
    setReviewFilter("all");
  }

  async function handleFileSelect(file: File) {
    setIsParsing(true);
    const result = await parseQuizFile(file);
    setIsParsing(false);

    if (result.success === false) {
      setIssues(result.issues);
      return;
    }

    initializeQuiz(result.quiz, result.fileName);
  }

  function startSession(questionIds?: string[]) {
    setAppState((current) => {
      if (current.sourceQuiz === null) {
        return current;
      }

      const nextIds = questionIds ?? buildSessionQuestionIds(current.sourceQuiz, current.settings.shuffleQuestions);
      return {
        ...current,
        mode: "quiz",
        sessionQuestionIds: nextIds,
        activeQuestionIndex: 0,
        responses: createEmptyResponses(current.sourceQuiz, current.responses),
        loadedAt: Date.now(),
      };
    });
  }

  function handleUseSample() {
    initializeQuiz(SAMPLE_QUIZ, "studyloop-sample-quiz.json");
  }

  function toggleOption(option: string) {
    if (activeQuestion === undefined || activeResponse.submitted) {
      return;
    }

    setAppState((current) => {
      const response = current.responses[activeQuestion.id];
      if (response === undefined) {
        return current;
      }

      const alreadySelected = response.selected.includes(option);
      const nextSelected =
        activeQuestion.kind === "single"
          ? alreadySelected
            ? []
            : [option]
          : alreadySelected
            ? response.selected.filter((item) => item !== option)
            : [...response.selected, option];

      return {
        ...current,
        responses: {
          ...current.responses,
          [activeQuestion.id]: {
            ...response,
            selected: nextSelected,
          },
        },
      };
    });
  }

  function submitQuestion() {
    if (activeQuestion === undefined || activeResponse.selected.length === 0) {
      return;
    }

    setAppState((current) => ({
      ...current,
      responses: {
        ...current.responses,
        [activeQuestion.id]: {
          ...current.responses[activeQuestion.id],
          submitted: true,
          isCorrect: isQuestionCorrect(current.responses[activeQuestion.id].selected, activeQuestion.answers),
        },
      },
    }));
  }

  function navigateQuestion(offset: number) {
    setAppState((current) => ({
      ...current,
      activeQuestionIndex: clamp(current.activeQuestionIndex + offset, 0, Math.max(current.sessionQuestionIds.length - 1, 0)),
    }));
  }

  function finishQuiz() {
    if (areAllSessionQuestionsSubmitted(appState.sessionQuestionIds, appState.responses) === false) {
      const firstUnansweredIndex = appState.sessionQuestionIds.findIndex((questionId) =>
        appState.responses[questionId]?.submitted === true ? false : true,
      );
      setAppState((current) => ({
        ...current,
        activeQuestionIndex: firstUnansweredIndex >= 0 ? firstUnansweredIndex : current.activeQuestionIndex,
      }));
      return;
    }

    setAppState((current) => ({
      ...current,
      mode: "results",
    }));
  }

  function toggleBookmark() {
    if (activeQuestion === undefined) {
      return;
    }

    setAppState((current) => {
      const response = current.responses[activeQuestion.id];
      if (response === undefined) {
        return current;
      }

      return {
        ...current,
        responses: {
          ...current.responses,
          [activeQuestion.id]: {
            ...response,
            bookmarked: response.bookmarked ? false : true,
          },
        },
      };
    });
  }

  function restartFullQuiz() {
    if (appState.sourceQuiz === null) {
      return;
    }

    startSession(buildSessionQuestionIds(appState.sourceQuiz, appState.settings.shuffleQuestions));
  }

  function retryWrongAnswers() {
    const wrongIds = getWrongQuestionIds(appState.sessionQuestionIds, appState.responses);
    if (wrongIds.length === 0) {
      return;
    }

    startSession(wrongIds);
  }

  function studyBookmarkedQuestions() {
    if (appState.sourceQuiz === null) {
      return;
    }

    const bookmarkedIds = getBookmarkedQuestionIds(
      appState.sourceQuiz.questions.map((question) => question.id),
      appState.responses,
    );
    if (bookmarkedIds.length === 0) {
      return;
    }

    startSession(bookmarkedIds);
  }

  useEffect(() => {
    if (activeQuestion === undefined) {
      return;
    }

    const handleKeydown = (event: KeyboardEvent) => {
      if (appState.mode !== "quiz") {
        return;
      }

      if (event.key.toLowerCase() === "b") {
        event.preventDefault();
        toggleBookmark();
        return;
      }

      if (event.key === "Enter" && event.shiftKey && activeResponse.submitted) {
        event.preventDefault();
        if (appState.activeQuestionIndex === sessionQuestions.length - 1) {
          finishQuiz();
        } else {
          navigateQuestion(1);
        }
        return;
      }

      if (event.key === "Enter" && event.shiftKey === false && activeResponse.submitted === false) {
        event.preventDefault();
        submitQuestion();
      }
    };

    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestion, activeResponse.submitted, appState.activeQuestionIndex, appState.mode, sessionQuestions.length]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(251,191,36,0.10),transparent_30%),linear-gradient(180deg,#06131a_0%,#071922_40%,#020817_100%)] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-[2rem] border border-white/12 bg-white/8 px-5 py-5 shadow-[0_24px_70px_rgba(2,6,23,0.34)] backdrop-blur-xl sm:px-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <BrandMark />
            <div className="flex flex-wrap items-center gap-3">
              <Badge>Client-side validation</Badge>
              <Badge>Local progress restore</Badge>
              <Badge>Accessibility-first flow</Badge>
            </div>
          </div>
        </header>

        {issues.length > 0 ? (
          <section className="rounded-[1.8rem] border border-rose-300/25 bg-rose-300/10 p-5">
            <div className="flex items-start gap-3">
              <ExclamationTriangleIcon className="mt-0.5 h-6 w-6 text-rose-200" />
              <div>
                <h2 className="text-lg font-semibold text-white">We could not import that quiz</h2>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-rose-50/90">
                  {issues.map((issue) => (
                    <li key={issue.path + issue.message}>
                      <span className="font-semibold">{issue.path}</span>: {issue.message}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ) : null}

        {appState.mode === "landing" ? (
          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <FileDropzone onFileSelect={handleFileSelect} onUseSample={handleUseSample} isBusy={isParsing} />
            <SampleJsonPanel />
          </div>
        ) : null}

        {appState.mode === "preview" && appState.sourceQuiz ? (
          <QuizPreview
            quiz={appState.sourceQuiz}
            fileName={appState.sourceFileName}
            settings={appState.settings}
            onSettingsChange={(settings) => setAppState((current) => ({ ...current, settings }))}
            onStart={() => startSession()}
            onReset={resetToLanding}
            hasResumeData={hasResumeData}
            onResume={() => setAppState((current) => ({ ...current, mode: "quiz" }))}
          />
        ) : null}

        {appState.mode === "quiz" && activeQuestion ? (
          <>
            <section className="rounded-[1.8rem] border border-white/12 bg-white/8 p-5 shadow-[0_20px_60px_rgba(2,6,23,0.28)] backdrop-blur-xl">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200/75">Study session</p>
                  <h1 className="mt-2 text-2xl font-semibold text-white">{appState.sourceQuiz?.title ?? "Untitled quiz"}</h1>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge>
                    {stats.correct} correct / {stats.answered} checked
                  </Badge>
                  <Badge>{remainingUnanswered} remaining</Badge>
                  <Button variant="ghost" className="gap-2" onClick={() => setAppState((current) => ({ ...current, mode: "preview" }))}>
                    <ArrowPathIcon className="h-5 w-5" />
                    Back to setup
                  </Button>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex flex-col gap-2 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    Progress: {appState.activeQuestionIndex + 1} / {sessionQuestions.length}
                  </span>
                  <span>
                    Shortcuts: {SHORTCUTS.submit} submit, {SHORTCUTS.next} next, {SHORTCUTS.bookmark} bookmark
                  </span>
                </div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#67e8f9,#fde68a)] transition-[width] duration-500"
                    style={{ width: String(((appState.activeQuestionIndex + 1) / sessionQuestions.length) * 100) + "%" }}
                  />
                </div>
              </div>
            </section>

            <QuestionCard
              question={activeQuestion}
              response={activeResponse}
              questionNumber={appState.activeQuestionIndex + 1}
              totalQuestions={sessionQuestions.length}
              displayOptions={buildOptionOrder(activeQuestion, appState.settings.shuffleOptions)}
              canGoPrevious={appState.activeQuestionIndex > 0}
              canGoNext={appState.activeQuestionIndex < sessionQuestions.length - 1}
              remainingUnanswered={remainingUnanswered}
              onToggleOption={toggleOption}
              onSubmit={submitQuestion}
              onPrevious={() => navigateQuestion(-1)}
              onNext={() => navigateQuestion(1)}
              onFinish={finishQuiz}
              onToggleBookmark={toggleBookmark}
            />
          </>
        ) : null}

        {appState.mode === "results" && appState.sourceQuiz ? (
          <ResultsScreen
            quiz={appState.sourceQuiz}
            stats={stats}
            onReview={() => setAppState((current) => ({ ...current, mode: "review" }))}
            onRestart={restartFullQuiz}
            onRetryWrong={retryWrongAnswers}
            onStudyBookmarked={studyBookmarkedQuestions}
            hasWrongAnswers={getWrongQuestionIds(appState.sessionQuestionIds, appState.responses).length > 0}
            hasBookmarked={
              getBookmarkedQuestionIds(
                appState.sourceQuiz.questions.map((question) => question.id),
                appState.responses,
              ).length > 0
            }
          />
        ) : null}

        {appState.mode === "review" && appState.sourceQuiz ? (
          <ReviewScreen
            quiz={appState.sourceQuiz}
            responses={appState.responses}
            filter={reviewFilter}
            onFilterChange={setReviewFilter}
            onBackToResults={() => setAppState((current) => ({ ...current, mode: "results" }))}
          />
        ) : null}

        <footer className="rounded-[1.8rem] border border-white/10 bg-slate-950/35 px-5 py-4 text-sm text-slate-400 backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <InformationCircleIcon className="h-5 w-5 text-cyan-200" />
              <span>Your quiz data stays in the browser. Refresh-safe progress uses local storage only.</span>
            </div>
            {appState.mode === "landing" ? null : (
              <div className="flex gap-2">
                <Button variant="ghost" onClick={resetToLanding}>
                  Clear session
                </Button>
                {appState.mode === "quiz" || appState.sourceQuiz === null ? null : (
                  <Button variant="secondary" className="gap-2" onClick={() => setAppState((current) => ({ ...current, mode: "quiz" }))}>
                    <PlayCircleIcon className="h-5 w-5" />
                    Continue studying
                  </Button>
                )}
              </div>
            )}
          </div>
        </footer>
      </div>
    </main>
  );
}
