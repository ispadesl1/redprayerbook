# Red Prayer Book selected screens: leftover-fix recheck

- **Pencil:** `red-prayer-book-selected-screens.pen`
  - md5 `930517023a30e8c844ce2376040cd271`
  - SHA-256 `8673b2e6896fce27fd99c9677f3dd25689d0b3d9bf0d1078c295b60b0d5a3513`
- **Backup:** `red-prayer-book-selected-screens.before-leftover-fixes.pen`, md5 `3da2011ab261b838499ec1ecc9cf0f16`
- **Notes:** `PROPOSAL.md`, md5 `32951807baea6a104fa091b69110d828`
- **Mode:** read-only

**Verdict: PASS**

Eight of the nine leftover items are resolved. N5 is partly resolved: the grabber hit is now 44 pt, but it overlaps the Close button by 8 pt. No MUST or SHOULD items remain.

## File integrity

- The Pencil file is valid JSON.
- 4026 nodes, no duplicate ids.
- No image assets and no unknown color variables.
- No overlapping canvas frames. Every screen frame has `clip: true`.
- The same 24 screens remain in light and night. Many node ids were regenerated. The new variable is `overlayEdge`: light `#C4B293`, night `#857562`.
- Layout A stays dropped. Layout B, `sel-01b-routine-choose`, remains the chosen routine.

## Previews

The `screens/` directory timestamp is 20:29 because that directory entry was not rewritten. The preview files inside it are from 20:35. A fresh render of the current Pencil JSON matches all 48 supplied previews pixel for pixel, and the contact sheet matches as well. The previews are current.

## The nine items

| Item | Status | Light | Night |
| --- | --- | --- | --- |
| N1 Layout B row 4 | Resolved | `f-l86` In Rule 4 is 338 × 66.8 at y = 533. Text `f-l85` is 54.8 at y = 539, with 6 pt inside the row above and below. On sel-01d, `f-l325` is also 66.8. | `f-n2074-night` and `f-n2313-night` are 66.8. |
| N2 Empty rule Pray button | Resolved | Pray this rule is removed from sel-01e. `f-l454` Use the book's order remains 310 × 46. The list `f-l492` ends at y = 809. | Night sel-01e has no Pray this rule. `f-n2442-night` remains. |
| N3 Sheet bottom corners | Resolved | Sheets end at y = 876: `f-l410` 400 + 476, `f-l1239` 324 + 552, `f-l1312` 444 + 432. The clipped bottom corners show the sheet stroke, not the scrim. | `f-n2398-night`, `f-n3227-night`, `f-n3300-night` match. |
| N4 Night scrim | Resolved | Light scrim stays 0.45. | Night scrim is 0.75. `overlayEdge` `#857562` is 4.55:1 against scrimmed night paper and 3.45:1 against the sheet. |
| N5 Grabber hits | Partly resolved | `f-l380`, `f-l1235`, `f-l1308` are 356 × 44, but each overlaps Close by 8 pt. | `f-n2368-night`, `f-n3223-night`, `f-n3296-night` overlap Close by 8 pt. |
| N6 Keyboard home indicator | Resolved | Bottom key row `f-l883` ends at 790. Home indicator `r-l817` is at 831. Body field `f-l815` still ends at 570, above keyboard `f-l884` at 582. | `r-n2805-night` and `f-n2872-night` match. |
| N7 Reorder Done | Resolved | `f-l137` Hit Done is in top bar `f-l142`, 61.4 × 44 at y = 60. | `f-n2125-night` is in the top bar. |
| N8 Stale layout A HTML | Resolved | `_html/sel-01a-routine-day.html` and its night copy are gone. | Same. |
| N9 Heading line boxes | Resolved | `t-l10` My prayer rule is 36 pt tall. No heading text box is shorter than its rendered text. | `t-n1998-night` is 36 pt. |

### Sheets

Extending the sheets 32 pt below the screen hides the bottom corners. The screen frames clip, so the extension does not reach neighboring canvas frames. No sheet content extends below y = 810. Sheet Done buttons end at 769 on sel-01d and 809 on sel-09 and sel-09b.

The night scrim alone still leaves the sheet fill at 1.32:1 against the scrimmed paper. The overlay edge carries the separation, and it is clear on both the sheets and the delete dialog `f-n3922-night`.

## Remaining items

### MUST

None.

### SHOULD

None.

### OPTIONAL

**1. The grabber hit overlaps Close.**
- Page: light and night. Screens: `sel-09-bible-version-picker`, `sel-09b-bible-version-missing`, `sel-01d-reminder-time`.
- Node: `f-l1235` Grabber Hit and `f-l1232` Close; `f-l1308` and `f-l1305`; `f-l380` and `f-l377`. Night: `f-n3223-night` and `f-n3220-night`, `f-n3296-night` and `f-n3293-night`, `f-n2368-night` and `f-n2365-night`.
- Measured problem: each Grabber Hit is 356 × 44 and runs 8 pt into the 44 × 44 Close. The grabber is drawn after the sheet head, so that overlap can take the top of Close.
- Fix: keep the 44 pt grabber height, but stop it above Close, or cut Close's area out of the grabber. Close should stay fully on top.
- Evidence: `leftovers/images/grabber-close-overlap.png`

**2. The first Add on layout B is cut by the pray button.**
- Page: light and night. Screens: `sel-01b-routine-choose`, and the underlying screen of `sel-01d-reminder-time`.
- Node: `f-l110` Hit Add inside `f-l131` Rule List Scroll. Night `f-n2098-night`. On 01d, `f-l349`.
- Measured problem: the scroll ends at y = 749. The first Add hit is at y = 724.8 to 768.8, so 24.2 pt of it is visible. The taller fourth rule row pushed this control down.
- Fix: this is an acceptable scroll cue. If the first Add should be fully visible at rest, shorten the header slightly or show four rule rows before the Add list.
- Evidence: `/workspace/redprayerbook-selected-screens-proposal/screens/sel-01b-routine-choose.png`

## Previously resolved findings

No regressions were found in the earlier resolved items.

- Top bars stay at y = 59 or 60. Primary buttons and tab bars end at or above 810.
- Hit wrappers remain at least 44 pt.
- Off toggles still use `$ink2`.
- The note title field is 44 pt and the body hint is 16 pt.
- The version pill stays 120 pt with ellipsis. Email truncates.
- Undo hits remain 85 × 44.
- sel-02 still says "The rule continues in your order."
- Light and night geometry match.

## Content checks

- Placeholders remain bracketed.
- Notes stay private notes to bring to Confession. There is no in-app confession feature.
- Daily readings match the orthocal data in light and night. New Calendar dots are on 24, 25, 26 and 27. Old Calendar dots are on civil 22, 26 and 27.
- Buttons, pills, toggles, segmented controls and tabs remain capsules.
- No em or en dashes and no gold.

## Implementation-only motion

Motion stays a build recommendation: `scale(0.97)` on press, transform and opacity only, UI motion at or under 300 ms, no ease-in, no motion when reduced motion is on, and hover only for fine pointers.
