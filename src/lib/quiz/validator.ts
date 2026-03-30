import type { QuizDocument, QuizQuestion, ValidationIssue } from "@/types/quiz";

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value === "object") {
    if (value === null) {
      return false;
    }

    return Array.isArray(value) === false;
  }

  return false;
}

function addIssue(issues: ValidationIssue[], path: string, message: string) {
  issues.push({ path, message });
}

export function validateQuizDocument(input: unknown) {
  const issues: ValidationIssue[] = [];

  if (isRecord(input) === false) {
    addIssue(issues, "root", "The JSON root must be an object.");
    return { success: false as const, issues };
  }

  if (input.title === undefined || typeof input.title === "string") {
  } else {
    addIssue(issues, "title", "Title must be a string when provided.");
  }

  if (Array.isArray(input.questions) === false) {
    addIssue(issues, "questions", "Questions is required and must be an array.");
    return { success: false as const, issues };
  }

  if (input.questions.length === 0) {
    addIssue(issues, "questions", "Add at least one question to the quiz.");
  }

  const normalizedQuestions: QuizQuestion[] = [];

  input.questions.forEach((rawQuestion, index) => {
    const basePath = "questions[" + index + "]";

    if (isRecord(rawQuestion) === false) {
      addIssue(issues, basePath, "Question " + (index + 1) + " must be an object.");
      return;
    }

    const { question, options, answers, explanation } = rawQuestion;

    if (typeof question === "string" && question.trim().length > 0) {
    } else {
      addIssue(issues, basePath + ".question", "Question " + (index + 1) + " needs a non-empty question string.");
    }

    if (Array.isArray(options)) {
    } else {
      addIssue(issues, basePath + ".options", "Question " + (index + 1) + " must include an options array.");
    }

    if (Array.isArray(answers)) {
    } else {
      addIssue(issues, basePath + ".answers", "Question " + (index + 1) + " must include an answers array.");
    }

    if (explanation === undefined || typeof explanation === "string") {
    } else {
      addIssue(issues, basePath + ".explanation", "Question " + (index + 1) + " explanation must be a string when provided.");
    }

    if (Array.isArray(options) === false || Array.isArray(answers) === false) {
      return;
    }

    if (options.length < 2) {
      addIssue(issues, basePath + ".options", "Question " + (index + 1) + " must have at least 2 options.");
    }

    if (answers.length === 0) {
      addIssue(issues, basePath + ".answers", "Question " + (index + 1) + " must have at least one correct answer.");
    }

    const optionIssues = options.some((option) => {
      if (typeof option === "string") {
        return option.trim().length === 0;
      }

      return true;
    });

    if (optionIssues) {
      addIssue(issues, basePath + ".options", "Question " + (index + 1) + " options must all be non-empty strings.");
    }

    const answerIssues = answers.some((answer) => {
      if (typeof answer === "string") {
        return answer.trim().length === 0;
      }

      return true;
    });

    if (answerIssues) {
      addIssue(issues, basePath + ".answers", "Question " + (index + 1) + " answers must all be non-empty strings.");
    }

    if (optionIssues || answerIssues) {
      return;
    }

    const optionStrings = options as string[];
    const answerStrings = answers as string[];
    const duplicateOptions = optionStrings.filter((option, optionIndex) => optionStrings.indexOf(option) === optionIndex ? false : true);

    if (duplicateOptions.length > 0) {
      addIssue(issues, basePath + ".options", "Question " + (index + 1) + " has duplicate option values.");
    }

    const missingAnswers = answerStrings.filter((answer) => optionStrings.includes(answer) === false);
    if (missingAnswers.length > 0) {
      addIssue(
        issues,
        basePath + ".answers",
        "Question " + (index + 1) + " has an answer not found in options: " + missingAnswers.join(", ") + ".",
      );
    }

    normalizedQuestions.push({
      id: "question-" + (index + 1),
      question: question as string,
      options: optionStrings,
      answers: answerStrings,
      explanation: typeof explanation === "string" && explanation.trim().length > 0 ? explanation : undefined,
      kind: answerStrings.length > 1 ? "multiple" : "single",
    });
  });

  if (issues.length > 0) {
    return { success: false as const, issues };
  }

  const quiz: QuizDocument = {
    title: typeof input.title === "string" && input.title.trim().length > 0 ? input.title : undefined,
    questions: normalizedQuestions,
  };

  return { success: true as const, quiz };
}
