import { DEFAULT_SETTINGS, STORAGE_KEY, STORAGE_VERSION } from "@/constants/quiz";
import type { PersistedQuizState } from "@/types/quiz";

const EMPTY_STATE: PersistedQuizState = {
  version: STORAGE_VERSION,
  mode: "landing",
  sourceQuiz: null,
  sessionQuestionIds: [],
  activeQuestionIndex: 0,
  responses: {},
  settings: DEFAULT_SETTINGS,
  sourceFileName: null,
  loadedAt: null,
};

export function getInitialState(): PersistedQuizState {
  return structuredClone(EMPTY_STATE);
}

export function loadPersistedState() {
  if (typeof window === "undefined") {
    return getInitialState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return getInitialState();
    }

    const parsed = JSON.parse(raw) as PersistedQuizState;

    if (parsed.version === STORAGE_VERSION) {
      return {
        ...getInitialState(),
        ...parsed,
        settings: {
          ...DEFAULT_SETTINGS,
          ...parsed.settings,
        },
      };
    }

    return getInitialState();
  } catch {
    return getInitialState();
  }
}

export function persistState(state: PersistedQuizState) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearPersistedState() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}
