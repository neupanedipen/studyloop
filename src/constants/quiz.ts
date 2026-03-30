import type { QuizDocument, QuizSettings } from "@/types/quiz";

export const STORAGE_KEY = "studyloop-session";
export const STORAGE_VERSION = 1;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const DEFAULT_SETTINGS: QuizSettings = {
  shuffleQuestions: false,
  shuffleOptions: false,
};

export const SAMPLE_QUIZ: QuizDocument = {
  title: "Sample Knowledge Check",
  questions: [
    {
      id: "sample-1",
      question: "Which layer of the atmosphere contains the ozone layer?",
      options: ["Troposphere", "Stratosphere", "Mesosphere", "Thermosphere"],
      answers: ["Stratosphere"],
      explanation: "The ozone layer is concentrated in the stratosphere.",
      kind: "single",
    },
    {
      id: "sample-2",
      question: "Which of the following are renewable energy sources?",
      options: ["Solar", "Wind", "Coal", "Hydroelectric"],
      answers: ["Solar", "Wind", "Hydroelectric"],
      explanation:
        "Solar, wind, and hydroelectric power are renewable, while coal is a fossil fuel.",
      kind: "multiple",
    },
  ],
};

export const SHORTCUTS = {
  submit: "Enter",
  next: "Shift + Enter",
  bookmark: "B",
};
