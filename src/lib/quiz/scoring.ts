import type { QuizDocument, SessionStats, UserQuestionState } from "@/types/quiz";

export function isQuestionCorrect(selected: string[], answers: string[]) {
  if (selected.length === answers.length) {
    const selectedSet = new Set(selected);
    return answers.every((answer) => selectedSet.has(answer));
  }

  return false;
}

export function createEmptyResponses(quiz: QuizDocument, existing?: Record<string, UserQuestionState>) {
  return quiz.questions.reduce<Record<string, UserQuestionState>>((accumulator, question) => {
    accumulator[question.id] = existing?.[question.id]
      ? {
          ...existing[question.id],
          selected: [],
          submitted: false,
          isCorrect: false,
        }
      : {
          selected: [],
          submitted: false,
          isCorrect: false,
          bookmarked: false,
        };

    return accumulator;
  }, {});
}

export function getSessionStats(
  quiz: QuizDocument | null,
  sessionQuestionIds: string[],
  responses: Record<string, UserQuestionState>,
): SessionStats {
  if (quiz === null) {
    return {
      total: 0,
      correct: 0,
      incorrect: 0,
      answered: 0,
      percentage: 0,
      bookmarked: 0,
    };
  }

  const sessionQuestions = quiz.questions.filter((question) => sessionQuestionIds.includes(question.id));

  const answered = sessionQuestions.filter((question) => responses[question.id]?.submitted === true).length;
  const correct = sessionQuestions.filter((question) => responses[question.id]?.isCorrect === true).length;
  const incorrect = answered - correct;
  const bookmarked = quiz.questions.filter((question) => responses[question.id]?.bookmarked === true).length;
  const total = sessionQuestions.length;

  return {
    total,
    correct,
    incorrect,
    answered,
    percentage: total > 0 ? (correct / total) * 100 : 0,
    bookmarked,
  };
}

export function getWrongQuestionIds(
  sessionQuestionIds: string[],
  responses: Record<string, UserQuestionState>,
) {
  return sessionQuestionIds.filter((questionId) => {
    const response = responses[questionId];
    return response?.submitted === true && response.isCorrect === false;
  });
}

export function getBookmarkedQuestionIds(
  sessionQuestionIds: string[],
  responses: Record<string, UserQuestionState>,
) {
  return sessionQuestionIds.filter((questionId) => responses[questionId]?.bookmarked === true);
}

export function areAllSessionQuestionsSubmitted(
  sessionQuestionIds: string[],
  responses: Record<string, UserQuestionState>,
) {
  return sessionQuestionIds.every((questionId) => responses[questionId]?.submitted === true);
}
