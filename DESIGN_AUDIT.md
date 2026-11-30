# Design and UI audit, in progress

## Counts
- Complete SRS design passes: 2 of 5.
- Complete varied UI journeys: 0 of 15.
- Focused regressions are not counted as journeys.

## Current review
First state-by-state rendered comparison completed at 01:04 EET on December 1, 2026. Captured 22 states at desktop and mobile widths, plus workout logging and rest timer in EN/AR. Inspected 24 matched states at 1440×900 and 420×880. All 48 captures had no page exceptions or horizontal overflow. Auth-sent rendering used a page-only stub, not email-delivery evidence. Differences include real catalog content, truthful empty personal fields, required extra controls and later user steering. Found mobile workout child-width shrinkage and corrected align-items, then queued a full second pass. Captures use actual ExerciseDB data and seeded local workout records, so names, totals and progress values differ from the static reference.

## Corrections during the first review
- Restored responsive cards and corrected sign-in, reset, export, history and progress layouts.
- Removed invented personal data from home and settings. Home now derives plan, day, picked exercises and weight from the user's records.
- Sorted workout records newest first; placed the mobile set editor directly after the selected workout's sets.
- Corrected desktop progress panel sizing without stretching the mobile chart.
- Retained later requested steering: red Train/own/way, larger shared red-Z wordmark, taller Muscles figure with no background panel and stronger glow.
- Retained exercise names/instructions in English in Arabic mode.

## Outstanding
- Complete four further full rendered review passes; first complete review findings are recorded below.
- Complete 15 different real UI journeys with fixes and retests, including account separation, persistence, reload, Arabic and mobile.
- Search API returns summaries without muscle/equipment. Added detail hydration before filtering. Production build passed; API returned equipment and muscles for all 7 bench results; mobile UI confirmed Barbell reduces 7 results to 1 with subtitle visible. This is a focused regression, not a full journey.
- Further tune plan desktop proportions, mobile empty/error states, reset screen and delete dialog.
- Verify real Google authentication and reset-email delivery separately from rendered auth-state checks.
- Legal content remains provisional, not a claim of final legal review.

## Validation so far
- Production build succeeded after current layout and data changes.
- Focused account A/B/A and second-tab isolation checks passed before this review.
- Focused Firestore owner/cross-account/anonymous and invalid-write rule checks passed before this review.
- EN/AR desktop/mobile workout log and rest captures had no page errors or horizontal overflow in the focused check.
- None of these focused checks substitutes for the complete journeys requested.

No deployment. Local user testing is required before considering Vercel.

## Pass 1, all 24 states, desktop/mobile English
Compared actual pixels against all SRS reference pairs. Corrected mobile workout/rest width shrinkage, default-rest preference, plan proportions and scrolling-list height, destructive confirm caption, reset form positioning, progress mobile height and splash vertical offset during the review. Remaining differences: later brand/figure/glow steering, real exercise content/counts, required search/favourites/language/session controls, truthful blank profile metrics and provisional legal label. Some screens require scrolling for longer live instructions. Error state no longer invents Bench Press or a nonfunctional GIF-retry card when no exercise loaded.

## Pass 2, 24 states, desktop 1440 and mobile 390, reviewed 01:08 EET
All 12 contact sheets inspected. 48 captures had no page errors or overflow. Findings fixed after review: mobile Muscles showed 14 chips and pushed the summary under the nav (the four extra delt/forearm chips are now hidden on mobile, still on web and in the plan builder); Reset heading wrapped to two lines (now one line at 390). Acknowledged non-defects: real catalog data and names, empty profile metrics, extra functional controls below the fold (insights, periods, set options), later user steering overrides. Fixes need a rerender in pass 3.

## Pass 3, Arabic RTL, 24 states, desktop and mobile, reviewed 01:41 EET
All 12 sheets inspected. Fixed: reset-sent email address bidi (now isolated LTR), Arabic home headline full stop now inside the red span, English exercise instructions use dir=auto so their punctuation stays right. Capture artifact, not an app defect: the Error state showed raw nav keys because the capture switched to Arabic after going offline, so the lazy locale file could not load; to be verified in a journey by going offline after Arabic has loaded. Mobile dock clearance verified by scroll-to-bottom measurement on 8 pages (all clear; Plan CTA sits above the dock).

## Pass 4, English, 24 states, desktop and mobile, reviewed 01:44 EET
All 12 sheets inspected after pass 2 and 3 fixes. Geometry now matches within a few pixels across top offsets, headings, card padding, delete dialog, reset/check-email headings and the Muscles mobile summary. Remaining accepted differences: real catalog data and GIFs, functional extras (favourites link, search on mobile, insights, set options), the Error state shows a media text card instead of the reference's GIF placeholder tile, and the Last time panel only appears with matching history.
