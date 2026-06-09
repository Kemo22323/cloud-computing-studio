# Cloud Computing Studio

An **offline, no-install study website** for a Cloud Computing course. It turns the
8 lecture decks into an active **study → practice → exam** tool. No server, no build
step, no internet required — just open `index.html`.

## How to open

- **Double-click `index.html`** (works from `file://` in any modern browser), or
- serve the folder with any static server.

## What's inside

- **Dashboard** — overall mastery, per-lecture progress, high-yield hit list, reset.
- **Study** — concise overviews, "Important" callouts, and flip-cards per lecture/section.
- **Practice** — quizzes per lecture or mixed sets (all / quick-10 / high-yield / past-exam).
  Wrong answers are auto-sent to **Review**.
- **Exam simulator** — **timed** mock papers; objective questions auto-graded, short
  answers self-graded against model answers; best score saved.
- **Review** — drills built from missed + flagged + high-yield questions.
- **Abbreviation tooltips** — hover dotted terms (IaaS, KVM, VLAN, RAID, …).

## Lectures covered

1. Introduction to Cloud Computing
2. Compute Virtualization – Part 1 (VM, hypervisor, CPU & memory)
3. Compute Virtualization – Part 2 (I/O virtualization, KVM, Xen)
4. Network Basics – Part 1 (network virtualization, VLAN, traffic)
5. Network Basics – Part 2 (physical networks, bridged/NAT, DVS)
6. Storage Virtualization (RAID, SAN/NAS, LUN, distributed storage)
7. Virtualization Features (HA, load balancing, snapshots, overcommitment)
8. Cloud Computing Trends (IoT, big data, containers, edge/fog, serverless)

## Reset progress

All progress is stored locally in your browser under `localStorage` key
`cloud_studio_v1`. Use **Dashboard → Reset all progress**, or clear site data.

## File structure

```
index.html            app shell; loads data files then app.js
css/styles.css         styling + light/dark themes
js/app.js              router, views, quiz/exam engines, progress store, glossary
js/data/lectures.js    study content   -> window.LECTURES
js/data/questions.js   practice bank   -> window.QUESTIONS
js/data/exams.js       mock exams      -> window.EXAMS
netlify.toml           static deploy config
.gitignore             keeps raw lecture files out of the repo
```

## Notes

- Content is extracted from the course lecture decks. Raw `.pptx` files are
  git-ignored so only the small app is committed.
- Built on the architecture in `REVISION_SYSTEM_BLUEPRINT.md`.
