import { MAX_FILE_SIZE_BYTES } from "@/constants/quiz";
import type { QuizImportResult } from "@/types/quiz";

import { validateQuizDocument } from "./validator";

export async function parseQuizFile(file: File): Promise<QuizImportResult> {
  if (file.name.toLowerCase().endsWith(".json") === false) {
    return {
      success: false,
      issues: [{ path: "file", message: "Please upload a .json file." }],
      fileName: file.name,
    };
  }

  if (file.size === 0) {
    return {
      success: false,
      issues: [{ path: "file", message: "The uploaded file is empty." }],
      fileName: file.name,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      success: false,
      issues: [
        {
          path: "file",
          message: "This file is too large. Please keep uploads under " + Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024)) + " MB.",
        },
      ],
      fileName: file.name,
    };
  }

  let sourceText = "";

  try {
    sourceText = await file.text();
  } catch {
    return {
      success: false,
      issues: [{ path: "file", message: "The file could not be read in the browser." }],
      fileName: file.name,
    };
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(sourceText);
  } catch {
    return {
      success: false,
      issues: [{ path: "json", message: "The file contains invalid JSON syntax." }],
      fileName: file.name,
    };
  }

  const validation = validateQuizDocument(parsed);
  if (validation.success === false) {
    return {
      success: false,
      issues: validation.issues,
      fileName: file.name,
    };
  }

  return {
    success: true,
    quiz: validation.quiz,
    sourceText,
    fileName: file.name,
    fileSize: file.size,
  };
}
