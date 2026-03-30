export type QuestionKind = "single" | "multiple";

export type ValidationIssue = {
  path: string;
  message: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answers: string[];
  explanation?: string;
  kind: QuestionKind;
};

export type QuizDocument = {
  title?: string;
  questions: QuizQuestion[];
};

export type QuizImportResult =
  | {
      success: true;
      quiz: QuizDocument;
      sourceText: string;
      fileName: string;
      fileSize: number;
    }
  | {
      success: false;
      issues: ValidationIssue[];
      fileName: string;
    };

export type UserQuestionState = {
  selected: string[];
  submitted: boolean;
  isCorrect: boolean;
  bookmarked: boolean;
};

export type QuizSettings = {
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
};

export type AppMode = "landing" | "preview" | "quiz" | "results" | "review";

export type ReviewFilter = "all" | "incorrect" | "bookmarked";

export type PersistedQuizState = {
  version: number;
  mode: AppMode;
  sourceQuiz: QuizDocument | null;
  sessionQuestionIds: string[];
  activeQuestionIndex: number;
  responses: Record<string, UserQuestionState>;
  settings: QuizSettings;
  sourceFileName: string | null;
  loadedAt: number | null;
};

export type SessionStats = {
  total: number;
  correct: number;
  incorrect: number;
  answered: number;
  percentage: number;
  bookmarked: number;
};
