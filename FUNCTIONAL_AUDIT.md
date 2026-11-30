# Functional SRS reconciliation, unfinished

The SRS is a requirements input, not independent proof of approval. Later user instructions override reference frames. This audit does not assert full compliance.

| Group | Current implementation and remaining coverage |
| --- | --- |
| Accounts A1-A6 | Email/Google/reset flows implemented, real delivery/Google unverified. Eight-character signup minimum corrected. Public legal exceptions corrected. Deep-link continuation and reset cooldown missing. |
| Home H1-H6 | Hero exists. Current plan/day/next/best derived rather than fabricated. No-plan CTA, schedule/day selection and plan week need implementation/review. |
| Muscles M1-M9 | Body hotspots/chips, catalog, detail, add-to-plan and hearts exist. Search metadata hydration fixed. Sort toggle added, test pending. Loading/error/GIF-off/retry and all regions need coverage. |
| Plans P1-P9 | Presets/counts/muscles/picker/activate exist. Targets/reorder/drafts/archive/date range and discard warning missing. Mobile count/day-card exceptions follow later steering. |
| Logging L1-L10 | Exercise rows, completed-only save, timer, last performance and history exist. Timer default corrected. Resumable persisted draft, warmups/delete rows, multi-exercise session/summary/skip/swap/notes missing. |
| Progress R1-R9 | Exercise tabs, best, six-week chart and history exist. Tabs limited to 3, gain period and zero-height bars need correction. Volume/muscle/PR/bodyweight/period reports missing. |
| Settings S1-S7 | Profile stats, preferences, password reset, delete dialog and credits exist. Invented height/weight removed. Photo upload absent; GIF toggle not applied to log. Profile/prefs not synced to cloud yet. |
| Navigation N1-N5 | Sidebar/pill bar and RTL exist. Sign-in language added, test pending. Copy falls back through dictionary; missing-key logging and complete locale coverage unfinished. |
| Onboarding O1-O4 | Goal/stats form exists; invented measurements removed. Once/account marker and skip handling incomplete. |
| Brand B1-B3 | Shared wordmark, icon assets and splash exist. Cold-start/throttle verification pending. |
| History W1-W3 | Edit/delete/paging and date sorting exist. Mobile muscle filters hidden to match frame but functional access needs reconciliation. |
| Favourites F1-F3 | Per-account local/cloud and hearts/list exist. Picker favourites filter missing. |
| Export X1-X2 | JSON/CSV local downloads exist. File date, plan metadata, true count, last-export persistence and CSV-content explanation need correction. |
| Legal T1-T4 | Placeholder terms/privacy clearly labelled. Public routes corrected. Generated dependency licences page added, test pending. |

## Validation counts
0 complete design passes of 5. 0 complete UI journeys of 15. Focused regressions do not count.

## Implementation increment, not final validation
- Added targets (3×10 default), reorder controls, draft save, bounded plan archive, per-account persisted exercise drafts with resume/discard, warm-up and delete-row controls, notes and per-exercise summary. Multi-exercise aggregate session summary remains unfinished.
- Added local square photo upload, editable mobile stats, validation, dated weights, full JSON metadata and dated download names, persisted last export, generated dependency licences and public legal exceptions.
- Added functional search sort, all logged-exercise tabs, zero-height empty weeks, training volume/muscle/PR insights, saved-rest timer default and wall-clock timer correction, sign-in language and reset cooldown.
- Expanded profile/preferences/weights sync and owner rules. 10 emulator checks passed. Live rules unchanged, expanded live sync must not be called ready.
- Focused rendered mobile regression passed draft reload/resume, warm-up excluded from best, profile save/reload and JSON download content. No browser errors. Not counted as full journey.
- Added active-plan snapshot so saving a draft no longer replaces the active workout; aggregation across exercises in the same workout cycle, next-exercise control, details local cache fallback, and unsaved-plan guard.
- Corrected TypeScript auto-import ambiguity by explicit store imports; application and server TypeScript checks now pass. The root empty-project tsc command alone was not sufficient coverage.
- Outstanding includes swap UI, period switch/bodyweight chart, robust onboarding once behavior across devices, reminders capability, and full browser coverage of the new implementation. These are not hidden behind visual counts.
