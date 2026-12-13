# Ealdforn Academy — Build Ledger

Honest count. No book is claimed complete when only its first pages are taught.

## First deliverables (2026-12-13, Master Directive Part IX)
1. Source Register — `library/source-register.json` + `library/index.html` (9 sources verified).
2. Curriculum Map — `curriculum.html` (four classes, concurrent history, integrative biblical studies).
3. Lesson Template — `systems/lesson-template.html` + shared `page-lesson.css/js`.
4. Four demonstration lessons — Latin p.3, Greek p.9, History p.11, Biblical Source Unit 1 (John 1:1-3).
5. Verification — mobile/desktop checks recorded in the push report; defects below.

## Inventory
| Book | Printed extent | Inventoried | Transcribed (Academy) | Taught | Reviewed |
|---|---|---|---|---|---|
| Ritchie, Fabulae Faciles (1903) | xvi + 134 pp.; 172 scan leaves | Contents + pagination verified | p.3 | p.3 | p.3 (Clio) |
| Machen, NT Greek for Beginners (1923) | 285 pp.; Intro pp.1-8, Lesson I p.9 | Contents verified | p.9 table | p.9 | p.9 (Clio) |
| Guerber, Story of the Greeks (1896) | 115 ch., pp.11-282, Index p.283 | Contents + page markers verified | p.11 | p.11 | p.11 (Clio) |
| Biblical corpus (LXX/SBLGNT/Vulgate/manuscripts) | 12-unit sequence | Sources + rights verified | John 1:1-3 | Unit 1 | Unit 1 (Clio) |

Front matter (title, preface, contents, dedication) is inventoried for every book and
receives page-lessons in printed sequence. Nothing is silently skipped.

## Rights questions outstanding
- CCEL Machen transcription is uncorrected: every Greek page must be checked against the page image.
- Manuscript images (Sinaiticus/Vaticanus): link-only until specific reuse terms are recorded per image.
- OpenLXX data: license and underlying edition unverified — do not copy yet.
- SBLGNT is CC BY 4.0: attribution on every page that quotes it.

## Known defects / next stones
- Only demonstration pages taught; sequential page production is the standing work, one page at a time.
- No page-scan images embedded yet in demo lessons (linked instead); embed PD plates where rights are clean.
- Vocabulary bank is per-page tables; cumulative cross-lesson bank not yet built.
- Simulations (Taurineaux / Tribune) not yet linked from lessons.
- Matthew's eye is the publication gate: teaching prose is house-drafted, marked reviewed by Clio only.

## 2026-12-13 — Chunked reading UI + plates
- Page-lessons now chunk into 9 manageable parts, one at a time (thumb bar, jump menu, See-all toggle, place remembered on-device).
- 8 new public-domain/CC0 plates (Leighton Perseus, Cellini Perseus CC0, Graecia Antiqua map, Zeus columns 1839, Jerome/Vulgate, Rylands 458, Homer, Greek ligatures) credited in place; plate strips on Great Hall + Curriculum; hero plate on each class door.
- Service worker v4 caches new plates offline.

## 2026-12-13 — Mobile plate formatting
- Plates reformatted for the phone: full-width parchment mats; art plates in 4/5 focal frames (wide plates 4/3), document plates (map, ligatures, Sinaiticus, Rylands, Jerome miniature) shown whole and uncropped on the mat; tap any plate for the entire plate in a lightbox.
- Plate strips 2x2 on mobile with focal crops; Alexandria hero/manuscript plates in phone frames; mosaic tiles smaller on mobile.
- Mobile derivatives (`images/*-480.jpg`) served via srcset/sizes with width/height + decoding=async; service worker v5.
