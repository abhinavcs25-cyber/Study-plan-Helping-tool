# SyllabusSprint: AI Study Planner

Paste or upload your syllabus, pick your exam date and daily study hours, and an AI model builds a
day-by-day schedule. Generate important practice questions for each plan, tick tasks off, edit them,
add your own, and track progress.

**Target users:** students preparing for exams with limited days.
**Problem:** a long syllabus and a deadline, with no clear idea of what to study each day.

## Tech stack
Next.js 14 (App Router), React 18, Tailwind CSS, React Context API, Google Gemini API.

## Run locally
```bash
npm install
cp .env.example .env.local     # then paste your Gemini key into .env.local
npm run dev
```
Open http://localhost:3000. Get a free key at https://aistudio.google.com/apikey.

## Deploy on Vercel
1. Push this folder to a GitHub repository (`.env.local` is git-ignored).
2. On vercel.com choose **Add New > Project** and import the repo.
3. Under **Environment Variables** add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`).
4. Click **Deploy** and copy the live URL.

## How it maps to the Milestone 2 requirements
| Requirement | Where |
|---|---|
| Next.js, routing, dynamic routes | `app/page.js`, `app/plans/page.js`, `app/plans/[id]/page.js` |
| Reusable components, props destructuring | `components/` (Button, Field, TaskCard, ProgressBar, ...) |
| Conditional + list rendering | Plan detail page groups tasks by day; empty, loading and not-found states |
| useState / useEffect, events | `PlanForm`, `TaskCard`, `QuoteBar`, `PlannerContext` |
| Controlled forms + validation | `PlanForm`, `AddTaskForm`, inline edit in `TaskCard` |
| Context API | `context/PlannerContext.js` (createContext, Provider, useContext via `usePlanner`) |
| Tailwind, responsive Flexbox/Grid | All components; works on mobile and desktop |
| REST API with Fetch, loading and error handling | `QuoteBar` (public quotes API) and `/api/generate-plan` |
| CRUD | Plans: create, read, delete. Tasks: create, read, update, delete, toggle. Saved in localStorage |
| File uploads | PDF, DOCX, TXT, and Markdown text is extracted into the syllabus; original files are not retained |
| AI feature | Gemini generates study schedules and saved topic-by-topic practice questions with answers through server-side API routes |
| No exposed keys | Key is read server-side from `process.env.GEMINI_API_KEY` only |

## Submission checklist
- [ ] GitHub repository link
- [ ] Live Vercel link
- [ ] Screenshots: home form, generated plan, mobile view, plans list
