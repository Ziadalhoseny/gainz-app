# Design and UI audit, in progress

## Counts
- Complete SRS design passes: 0 of 5.
- Complete varied UI journeys: 0 of 15.
- Focused regressions are not counted as journeys.

## Current review
First state-by-state rendered comparison is in progress. Captured 22 states at desktop and mobile widths, plus workout logging and rest timer in EN/AR. Several captures and corrections remain to be reviewed before the first pass can count. Captures use actual ExerciseDB data and seeded local workout records, so names, totals and progress values differ from the static reference.

## Corrections during the first review
- Restored responsive cards and corrected sign-in, reset, export, history and progress layouts.
- Removed invented personal data from home and settings. Home now derives plan, day, picked exercises and weight from the user's records.
- Sorted workout records newest first; placed the mobile set editor directly after the selected workout's sets.
- Corrected desktop progress panel sizing without stretching the mobile chart.
- Retained later requested steering: red Train/own/way, larger shared red-Z wordmark, taller Muscles figure with no background panel and stronger glow.
- Retained exercise names/instructions in English in Arabic mode.

## Outstanding
- Finish first visual pass including legal screens and remaining revised states, then four distinct full passes.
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
