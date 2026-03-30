# StudyLoop

StudyLoop is a polished Next.js web app for studying multiple-choice quizzes from a local JSON file. It validates uploads on the client, preserves progress in browser storage, supports single-answer and multiple-answer questions automatically, and includes review, retry, bookmarks, and a celebratory finish experience.

## Tech Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS 4
- Heroicons React

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` starts the local dev server.
- `npm run build` creates a production build.
- `npm run start` runs the production server.
- `npm run lint` runs ESLint.

## Supported JSON Format

The app accepts exactly this shape:

```json
{
  "title": "Optional quiz title",
  "questions": [
    {
      "question": "Question text",
      "options": ["Option 1", "Option 2", "Option 3"],
      "answers": ["Option 2"],
      "explanation": "Optional explanation"
    }
  ]
}
```

## Validation Rules

- `title` is optional.
- `questions` is required and must be an array.
- Each question must include:
  - `question`: required string
  - `options`: required array of strings with at least 2 items
  - `answers`: required array of strings with at least 1 item
  - `explanation`: optional string
- Every answer must exactly match one of the question's options.
- Duplicate option values in a question are rejected.
- Invalid JSON, malformed files, empty content, and oversized uploads are rejected with friendly messages.

## Example JSON

```json
{
  "title": "Biology Warmup",
  "questions": [
    {
      "question": "Which organelle is known as the powerhouse of the cell?",
      "options": ["Ribosome", "Mitochondrion", "Golgi apparatus", "Nucleus"],
      "answers": ["Mitochondrion"],
      "explanation": "Mitochondria generate most of the cell's ATP."
    },
    {
      "question": "Which of these are nucleic acids?",
      "options": ["DNA", "RNA", "Glucose", "ATP"],
      "answers": ["DNA", "RNA"],
      "explanation": "DNA and RNA are the main nucleic acids involved in genetic storage and expression."
    }
  ]
}
```

## Feature Overview

- Drag-and-drop or file-picker JSON import
- Client-side parsing and field-level validation
- Beautiful preview and setup screen
- Single-answer and multiple-answer question modes inferred from `answers`
- Immediate correctness feedback and optional explanations
- Previous and next navigation with progress tracking
- Score, percentage, breakdown, and celebratory completion
- Review mode with filters for all, incorrect, and bookmarked questions
- Retry full quiz or wrong answers only
- Bookmark difficult questions
- Local persistence of uploaded quiz and in-progress session
