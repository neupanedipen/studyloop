"use client";

import {
  ClipboardDocumentIcon,
  DocumentDuplicateIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { useMemo, useState } from "react";

import { SAMPLE_QUIZ } from "@/constants/quiz";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/quiz/helpers";

type AnswerMode = "single" | "multiple" | "mixed";

const answerModeOptions: Array<{
  value: AnswerMode;
  label: string;
  description: string;
}> = [
  {
    value: "single",
    label: "One answer",
    description: "Every question must have exactly one correct answer.",
  },
  {
    value: "multiple",
    label: "Multiple answers",
    description: "Every question must have more than one correct answer.",
  },
  {
    value: "mixed",
    label: "Mixed type",
    description: "Allow a mix of single-answer and multi-answer questions.",
  },
];

function getAnswerRule(mode: AnswerMode) {
  if (mode === "single") {
    return [
      "- Every question must have exactly one correct answer.",
      "- \"answers\" must contain exactly one item for each question.",
    ].join("\n");
  }

  if (mode === "multiple") {
    return [
      "- Every question must have multiple correct answers.",
      "- \"answers\" must contain at least two items for each question.",
    ].join("\n");
  }

  return [
    "- Questions may be single-answer or multiple-answer depending on the content.",
    "- Use one item in \"answers\" when only one option is correct, and multiple items when more than one option is correct.",
  ].join("\n");
}

export function SampleJsonPanel() {
  const [copied, setCopied] = useState(false);
  const [copiedSample, setCopiedSample] = useState(false);
  const [answerMode, setAnswerMode] = useState<AnswerMode>("mixed");

  const promptText = useMemo(() => {
    return [
      "Convert the provided content into multiple-choice questions in strict JSON format.",
      "",
      "Rules:",
      "- Output ONLY valid JSON (no explanations outside JSON).",
      "- Follow this exact structure:",
      "{",
      '  \"title\": \"Optional title\",',
      '  \"questions\": [',
      "    {",
      '      \"question\": \"Question text\",',
      '      \"options\": [\"Option 1\", \"Option 2\", \"Option 3\", \"Option 4\"],',
      '      \"answers\": [\"Correct option(s)\"],',
      '      \"explanation\": \"Optional explanation\"',
      "    }",
      "  ]",
      "}",
      "",
      "Requirements:",
      "- Generate clear, meaningful questions from the content.",
      "- Each question must have at least 2 options.",
      getAnswerRule(answerMode),
      '- \"answers\" must always be an array and must exactly match items in \"options\".',
      "- Include explanations where helpful (optional).",
      "- Do not repeat questions.",
      "- Keep JSON clean and properly formatted.",
      "",
      "Now generate the quiz from the provided content.",
    ].join("\n");
  }, [answerMode]);

  const sampleText = JSON.stringify(
    {
      title: SAMPLE_QUIZ.title,
      questions: SAMPLE_QUIZ.questions.map(({ question, options, answers, explanation }) => ({
        question,
        options,
        answers,
        explanation,
      })),
    },
    null,
    2,
  );

  return (
    <section className="rounded-[2rem] border border-white/12 bg-slate-950/45 p-6 shadow-[0_20px_55px_rgba(2,6,23,0.32)] backdrop-blur xl:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-200/75">Prompt builder</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Create app-ready quiz JSON with AI</h3>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
            Pick the answer style, copy the prompt, and paste it along with your source file or content into your AI tool.
            The output should come back ready to upload here.
          </p>
        </div>
        <div className="hidden rounded-2xl border border-white/10 bg-white/8 p-3 text-amber-100 lg:block">
          <SparklesIcon className="h-8 w-8" />
        </div>
      </div>

      <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
        <label htmlFor="answer-mode" className="text-sm font-semibold text-white">
          Correct answer style
        </label>
        <p className="mt-1 text-sm text-slate-400">
          This changes the prompt so the generated JSON matches the kind of quiz you want.
        </p>
        <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
          <div>
            <select
              id="answer-mode"
              value={answerMode}
              onChange={(event) => setAnswerMode(event.target.value as AnswerMode)}
              className="min-h-11 w-full rounded-2xl border border-white/12 bg-slate-950/75 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300"
            >
              {answerModeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-4 text-sm text-slate-300">
            {answerModeOptions.map((option) => (
              <p
                key={option.value}
                className={cn(option.value === answerMode ? "block" : "hidden")}
              >
                <span className="font-semibold text-white">{option.label}:</span> {option.description}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          className="gap-2"
          onClick={async () => {
            await navigator.clipboard.writeText(promptText);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          }}
        >
          <ClipboardDocumentIcon className="h-5 w-5" />
          {copied ? "Prompt copied" : "Copy prompt"}
        </Button>
        <Button
          variant="ghost"
          className="gap-2"
          onClick={async () => {
            await navigator.clipboard.writeText(sampleText);
            setCopiedSample(true);
            window.setTimeout(() => setCopiedSample(false), 1800);
          }}
        >
          <DocumentDuplicateIcon className="h-5 w-5" />
          {copiedSample ? "Sample copied" : "Copy sample JSON"}
        </Button>
      </div>

      <div className="mt-5 rounded-[1.4rem] border border-white/10 bg-slate-950/80 p-4">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-100/80">Generated prompt</h4>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
            {answerModeOptions.find((option) => option.value === answerMode)?.label}
          </span>
        </div>
        <pre className="mt-4 overflow-x-auto text-xs leading-6 text-cyan-100/90">
          <code>{promptText}</code>
        </pre>
      </div>

      <div className="mt-5 rounded-[1.4rem] border border-white/10 bg-white/5 p-4">
        <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">Sample output shape</h4>
        <pre className="mt-4 overflow-x-auto rounded-[1.1rem] border border-white/10 bg-slate-950/80 p-4 text-xs leading-6 text-slate-200">
          <code>{sampleText}</code>
        </pre>
      </div>
    </section>
  );
}
