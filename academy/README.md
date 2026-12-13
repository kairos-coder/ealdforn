# Academia Ealdforniana — The Ealdforn Academy

First release: **Academy Foundation** — Great Hall with five school doors,
first-year curriculum navigator (5 schools, 4 terms, 12 modules), common
lesson renderer, five founding lessons (one per school), study desk with
on-device progress/notes/vocabulary, JSON export/import, offline cache.

Live: https://kairos-coder.github.io/ealdforn/academy/

## Architecture

Content is data; presentation is separate. A lesson is structured JSON; the
lesson engine renders it. Redesign the Academy without rewriting lessons.

```
academy/
  index.html            Great Hall + views (curriculum, library, desk, charter, lesson)
  academy.css           parchment-and-gold visual identity
  academy.js            navigation, curriculum navigator, library, study desk
  sw.js                 offline cache for shell, data and founding lessons
  ACADEMY_CHARTER.md    the institutional charter
  data/
    curriculum.json     schools, terms, 12 modules, milestones, capstone
    library.json        curated shelves with rights named per item
    faculty.json        seven faculty duties, lesson cycle, status rule
  lessons/term-01/
    lat-001.json  gre-001.json  bib-001.json  hist-001.json  phil-001.json
  engines/
    lesson-engine.js    renders lesson JSON; attempt-before-answer exercises
    progress-engine.js  on-device student record (localStorage), export/import
```

## Rules kept

- Scholar Mode records never mix with public curriculum data; nothing leaves
  the device except a backup the student exports by hand.
- Attempt before answer; hints free, explanations after an attempt.
- Every lesson declares status (draft/reviewed/published/revised).
- Rights are named per source; copyrighted textbooks are linked, never copied.
- Biblical Hebrew deferred to year two, as chartered.

## Roadmap (per blueprint)

1. ✅ Academy Foundation (this release)
2. Latin & Greek Foundations — alphabet lessons done; grammar tables, vocabulary drills, translation workshop next
3. History & Scripture — timeline, reading sequences, Second Temple shelf
4. Student's Study Desk — local record done; assessment engine deepening, IndexedDB if records grow
5. Faculty — subject tutors behind the duties in `data/faculty.json`
6. Grand Library — knowledge graph (the Logos connection first), search, related concepts

## Release 1.5 — The Library at Alexandria (2026-12-13)
College of Strange Scholars (faculty/severus|theon|cassian|varro|diogenes.json — fictional personas, grounded, inventions labelled), Manuscript Room with actual plates (data/manuscripts.json, rights per plate), Ritchie 1903 reader embedded from Internet Archive, attempt-before-answer sittings kept on-device. Door: alexandria.html, linked from Great Hall nav + hall panel.
