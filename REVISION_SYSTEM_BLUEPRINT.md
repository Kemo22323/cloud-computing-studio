# Revision System Blueprint (reusable)

A reusable description of this study/revision web app so the **same system can be rebuilt for any other course or material**. Hand this file (plus the new subject's materials) to an AI assistant and ask it to "build a revision website like this for <subject>".

> Note: the **exam format is intentionally NOT specified here** — it differs per subject. Always derive the exam format from the new subject's own past papers (see "Per‑subject inputs").

---

## 1. What it is

An **offline, no-install, single-purpose study website** that turns a set of course materials (lecture slides/notes + past exams) into an **active study + practice + self-testing tool**. It must run by simply double-clicking `index.html` — no server, no build step, no internet, works from `file://`. All user progress is saved locally in the browser.

Design goals, in priority order:
1. **Zero friction** — open and use instantly; no install/build/server.
2. **Active recall over passive reading** — every concept has questions/flip-cards.
3. **Faithful to the source** — content is extracted from the user's real materials, not invented; past-exam questions are reused verbatim where possible.
4. **Self-contained & portable** — one folder, copy anywhere, deploy as static.

---

## 2. Tech stack & hard constraints

- **Plain static site**: HTML + CSS + vanilla JavaScript. **No framework, no bundler, no npm build.**
- **Data as JS files, not JSON.** Content lives in `js/data/*.js` that assign to globals (`window.LECTURES`, `window.QUESTIONS`, `window.EXAMS`) and are loaded via `<script>` tags. This is deliberate: it avoids `fetch()`/CORS errors when opened from `file://`.
- **Hash-based router** (`#/route/param`) so deep links work without a server.
- **Persistence: `localStorage`** under a single namespaced key (e.g. `*_studio_v1`) holding one JSON state object.
- **Light/dark theme** via `data-theme` attribute on `<html>` + CSS variables; theme choice persisted.
- **Responsive** (mobile → desktop), with a collapsible nav on small screens.
- **Accessibility**: semantic elements, `aria-label`s, keyboard-focusable interactive bits.

---

## 3. File structure

```
index.html              app shell: header/nav, <main id="app">, footer; loads data files then app.js
css/styles.css          all styling; CSS variables + light/dark themes; component + view styles
js/app.js               everything: DOM helpers, router, all views, quiz/exam engines, progress store
js/data/lectures.js     study content  -> window.LECTURES
js/data/questions.js    practice bank  -> window.QUESTIONS
js/data/exams.js        past + mock exams -> window.EXAMS
README.md               how to open / what's inside / reset progress
netlify.toml            static deploy config (publish ".", security + cache headers)
.gitignore              keeps the original source materials OUT of the repo/deploy
```

Script load order in `index.html` matters: data files **before** `app.js`.

---

## 4. Data schemas (generic — reuse exactly)

**Lectures / study content** (`window.LECTURES`):
```js
LECTURES = [{
  id, num, title, subtitle,
  important,            // bool: flag a high-yield lecture
  blurb,                // 1-2 sentence summary
  sections: [{
    id, title,
    important,          // bool
    overview: [ "...bullet (may contain <b>, <code>)" ],
    cards:    [ { front, back } ]   // flip-cards for active recall
  }]
}]
```

**Practice question bank** (`window.QUESTIONS`):
```js
// Common fields: { id, lecture, type, important? }
mcq:   { q, options:[], answer:index, explanation }
tf:    { q, answer:bool, explanation }
fill:  { q, answer:"term", accept:[alts lowercased], explanation }
match: { q, pairs:[{left,right}], explanation }   // app scrambles the rights
short: { q, scenario?, model:"...", keywords?:[], explanation? }  // self-graded
```

**Exams** (`window.EXAMS`):
```js
EXAMS = [{
  id, title,
  source:"real" | "mock",
  duration,            // minutes (timed)
  marks,               // must equal sum of question marks (validate!)
  intro,
  questions: [ { id, type, marks, lecture, ... } ]  // types reuse mcq|tf|fill|short
}]
```
Real past-exam questions are **tagged with a `lecture`** so the app can fold them into that lecture's practice. The app copies/flags them (`fromExam`) and shows a "PAST EXAM" badge.

---

## 5. Features / views (rebuild all of these)

1. **Dashboard** — progress per lecture, counts (attempted / to-review / flagged / best exam score), quick links, and a "high-yield hit list". Includes a **Reset progress** action.
2. **Study (by lecture → section)** — concise overviews + key points, **"Important" callouts** for high-yield areas, and inline **flip-cards** for memorization. Per-lecture progress bar.
3. **Practice** — quizzes per lecture or mixed sets (all / past-exam-only / high-yield / quick-10). Immediate feedback + explanations. **Anything answered wrong is auto-sent to Review.** Per-lecture practice **includes that lecture's real past-exam questions**.
4. **Exam simulator** — **timed** runs of real + mock papers; auto/keyword scoring for objective types and **self-grading for essay/short** answers against model answers; end-of-exam review; best score stored. (Timer must stop when navigating away.)
5. **Review** — auto-collected **missed** questions, user-**flagged "important"** questions, high-yield set, and targeted drills. Re-attempting clears items once correct.
6. **Abbreviation tooltips** — a glossary in `app.js`; a `glossify()` pass walks text nodes after each render and wraps known abbreviations in `<abbr class="gloss" data-full="...">` with a CSS hover bubble. Case-sensitive, word-boundary matching; skips form controls / code / already-wrapped nodes; longest token first.

**Question card** is a single shared renderer used by practice, review, and exams (consistent UI + grading across all modes).

---

## 6. Progress / state model

Single `localStorage` key → one object, e.g.:
```js
{ missed:{}, important:{}, seen:{}, studyDone:{}, examScores:[], quiz:{} }
```
- `seen`/`missed` drive mastery % and the Review queue.
- `important` is the user's manual flag (star button on any question).
- `examScores` keeps `{examId, pct, ...}` for "best score".
- Mastery per lecture = correct ÷ total over that lecture's combined (authored + past-exam) questions.

---

## 7. UX / design conventions

- Dark-first palette with a light theme; everything themed via CSS variables (`--bg`, `--text`, `--accent`, `--good`, `--bad`, `--important`, …).
- Cards, pill "tags", progress bars/rings, callout boxes for "Important".
- Quizzes: one question at a time, progress bar, reveal feedback, then Next.
- Keep copy concise and exam-oriented; bold the keywords.

---

## 8. Deployment (static)

- `netlify.toml`: `publish = "."`, no build command, plus security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) and cache headers for `/css/*` and `/js/*`.
- `.gitignore`: **exclude the original source materials** (slides, PDFs, DOCX, images) so only the ~small app is committed/published. The content is already extracted into `js/data`, and raw copyrighted materials should not be hosted publicly.
- Deploy = push to GitHub → Netlify "Import existing project" → zero config. Every push auto-redeploys.

---

## 9. Quality bar before "done"

- A small validator pass over the data: unique IDs, valid `answer` indices for MCQ, `fill.accept` lowercased, `exam.marks` == sum of question marks, every question's `lecture` exists.
- Sanity-check that each route renders and a quiz/exam can be completed.
- `node --check` all JS files.

---

## 10. Per-subject inputs (what changes each time)

When reusing this for a new subject, only these change:
1. **Source materials** → re-extract into `lectures.js` (overviews + flip-cards), `questions.js` (typed bank), `exams.js` (past papers with model answers/keys + a couple of mocks).
2. **Lecture range / numbering**, titles, and which lectures are "important".
3. **Glossary** of that subject's abbreviations.
4. **Exam format** — **derive it from that subject's real past papers** (number/types/marks/structure of questions). Do **not** copy this project's exam format; it is subject-specific.
5. Branding text (title, header) and the high-yield hit list.

Everything else (architecture, schemas, engines, persistence, deploy) stays the same.

---

## 11. One-paragraph reuse prompt (paste this)

> Build an offline, no-install study website (plain HTML/CSS/vanilla JS, no framework or build step, must work by double-clicking `index.html` from `file://`) for the materials I'll provide. Use the architecture in `REVISION_SYSTEM_BLUEPRINT.md`: hash routing, `localStorage` progress, content in `js/data/*.js` globals (`LECTURES`, `QUESTIONS`, `EXAMS`) with the schemas given there, a shared question card supporting mcq/tf/fill/match/short with feedback and self-graded essays, and the views Dashboard, Study (overviews + Important callouts + flip-cards), Practice (per-lecture + mixed, wrong answers go to Review, fold in real past-exam questions tagged per lecture), a **timed** Exam simulator, Review (missed/flagged/drills), light/dark theme, abbreviation hover tooltips, and a `netlify.toml` + `.gitignore` that excludes the raw source files. Extract all content faithfully from my materials (don't invent facts). **For the exam simulator, first infer the exam format from the past papers I give you — do not reuse any other subject's format.**
