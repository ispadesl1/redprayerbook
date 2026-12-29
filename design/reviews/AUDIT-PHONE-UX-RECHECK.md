# Red Prayer Book selected screens: phone UI/UX recheck

- **Pencil:** `/workspace/redprayerbook-selected-screens-proposal/red-prayer-book-selected-screens.pen`, md5 `3da2011ab261b838499ec1ecc9cf0f16`
- **Backup:** `red-prayer-book-selected-screens.before-phone-fixes.pen`, md5 `e8925cc438445e93806b5478540bf125`
- **Earlier phone report:** `AUDIT-PHONE-UX.md`, md5 `b63e3bc36ebd613c63ef839eeb5df1b1`, unchanged
- **Chosen routine:** layout B, `sel-01b-routine-choose`, Choose From the Book
- **Mode:** read-only

**Verdict: PASS**

Twenty-four of the twenty-five earlier findings are resolved. One is partly resolved. The new screens cover reorder, reminder time, empty and error states, undo, keyboard and the completed rule. Two new SHOULD items remain. Neither ships a wrong flow, a confession feature, wrong calendar results, or invented placeholder content.

Light and night geometry match on all 24 screens. Night counterparts are in `recheck/raw/night-ids.json`.

## File integrity

- The Pencil file is valid JSON.
- 4022 nodes, no duplicate ids.
- No image assets and no unknown color variables.
- No overlapping canvas frames. Estimated label and arrow boxes also do not overlap.
- Diff against the backup: removed `sel-01a-routine-day` and `sel-01a-routine-day-night`. Added 11 screens in light and night. New color variables: `scrim` and `progressTrack`.

## Layout A and the routine picker

- Layout A is gone from the light page, the night page, the previews and the contact sheet.
- Layout B remains the first routine screen. The canvas label `t-l1937` reads "1. MY PRAYER RULE: Choose From the Book".
- `routine-picker.html` is now a static retired page. It says layout A was dropped and shows `screens/sel-01b-routine-choose.png`. It contains no script, so the earlier escaped-script bug is gone.
- Leftover generated files `_html/sel-01a-routine-day.html` and `_html/sel-01a-routine-day-night.html` are still in the proposal folder. They are not used by the current previews.

## Earlier findings

| # | Earlier finding | Status | Current evidence |
| --- | --- | --- | --- |
| 1 | Safe areas | Resolved | Top bars start at y = 59 or 60. Layout B `f-l8` is at 60. `f-l133` Pray this rule ends at 809. Tab bars end at 809 or 810. The tab dock fills the home-indicator zone behind them. |
| 2 | No scrim | Resolved | `r-l1294` on sel-09, `r-l1934` on sel-13, `r-l411` on sel-01d and `r-l1366` on sel-09b are full-frame `$scrim` at 0.45. |
| 3 | Reorder grip 18 × 18 | Resolved | Layout B grips sit in 44 × 44 `Grip Hit` frames, `f-l45` through `f-l89`. |
| 4 | All sections 18 pt | Resolved | `f-l102` All Sections Hit is 85.8 × 44. |
| 5 | Segments 40 pt | Resolved | Hit wrappers are 48 pt: `f-l18` on 01b, `f-l943` on 06, `f-l1030` on 07, `f-l1381` on 10. The visual capsule stays 40 pt. |
| 6 | Note editor keyboard and title | Resolved | Title field `f-l790` is 348 × 44. Body hint `t-l793` is 16 pt. sel-05b ends the body field `f-l816` at y = 570, above keyboard `f-l884` at 582. Delete note is hidden and Done stays in the top bar. |
| 7 | Off toggles below 3:1 | Resolved | Off toggles `f-l1638`, `f-l1727` and `f-l1854` use `$ink2` for the stroke and knob. That is 7.28:1 on light paper and 9.44:1 on night paper. |
| 8 | Readings scroll contradiction | Resolved | The other-calendar note and the reading strip sit above the passage. The passage is the last content in `f-l977` Readings Scroll and is cut above Return. |
| 9 | Book-order copy | Resolved | sel-02 `t-l544` reads "The rule continues in your order". |
| 10 | End of rule has no exit | Resolved | sel-03 `t-l587` no longer mentions Home. `f-l594` Later today is 314 × 44. sel-03b is the completed state with `f-l609` Done, 310 × 52. |
| 11 | Empty and error states | Resolved | sel-01e empty rule, sel-04c no notes, sel-10c no history, sel-06b readings failed, sel-09b no translations. |
| 12 | Long values overflow | Resolved | Version pill `f-l1160` is 120 pt wide with ellipsis. Translation rows such as `f-l1197` are fit-content. Email `t-l1687` and settings value `t-l1717` truncate. A stress test kept all of these inside their clips. |
| 13 | Faint grabber | Partly resolved | Grabber `r-l1229` is `$ink2`, 6.67:1 light and 8.22:1 night. Its hit frame `f-l1230` is still 356 × 20. |
| 14 | Add does not read as a capsule | Resolved | `f-l109` Pill Add has a `$rule2` stroke and radius 999. Hit `f-l110` is 77.5 × 44. |
| 15 | Reading rows 24 pt | Resolved | Reading capsules are 44 pt tall, for example `f-l889` and `f-l893`. |
| 16 | Back and Done unclear | Resolved | `t-l13` says "Changes save as you make them." Settings carries the same note. |
| 17 | Undrawn parent screens | Resolved | `PROPOSAL.md` names the Prayers root and the You root, and says notes is reached from You. |
| 18 | Settings lacked the tab bar | Resolved | Settings now has tab bars `f-l1667` and `f-l1794`, with You selected. |
| 19 | Delete and Clear are single taps | Resolved | sel-04b Undo Hit `f-l731` is 85 × 44. sel-10b Undo Hit `f-l1508` is 85 × 44. |
| 20 | Delete dialog omits history | Resolved | `t-l1927` says notes and history stay on this device. |
| 21 | Signed-out Terms of use | Resolved | `f-l1600` Setting Terms of use is 320 × 48. |
| 22 | Tab labels 10 pt | Resolved | Labels remain 10 pt. `PROPOSAL.md` now has a Dynamic Type handoff note, which was the requested fix. |
| 23 | Faint prayer progress | Resolved | Unfilled segments `r-l508` to `r-l511` use `$progressTrack`, 3.89:1 light and 4.40:1 night. |
| 24 | Drag-only reorder and no time edit | Resolved | sel-01c adds 44 × 44 Move up and Move down. sel-01b `f-l29` Reminder Time Hit is 98.9 × 44 and opens sel-01d. |
| 25 | Layout A still in the file | Resolved | sel-01a is removed from both pages. |

### Overlapping items from AUDIT-SELECTED-SCREENS.md

| Earlier item | Status |
| --- | --- |
| S1 routine picker | Resolved. The picker is retired and has no script. |
| S2 scrim | Resolved. |
| S3 off toggles | Resolved. |
| S4 All sections | Resolved. |
| S5 version pill width | Resolved. |
| S6 translation rows | Resolved. |
| S7 signed-in email overflow | Resolved. |

## New screens

- **sel-01c-routine-reorder.** Move up and Move down are 44 × 44 and 6 pt apart. The long fourth row grows. Done `f-l172` is 61.4 × 44.
- **sel-01d-reminder-time.** Sheet `f-l409` has a scrim, grabber, 44 × 44 close and 52 pt Done ending at 769. Steppers and AM/PM hits are 44 pt.
- **sel-01e-routine-empty.** The empty card offers `f-l453` Use the book's order, 310 × 46.
- **sel-03b-rule-marked.** Completed state with Done and a 44 pt midday button.
- **sel-04b-notes-undo and sel-10b-history-undo.** Undo toasts sit above the primary button or tab bar. Undo hits are 85 × 44.
- **sel-04c-notes-empty and sel-10c-history-empty.** Each empty state has one sentence and a next action.
- **sel-05b-note-keyboard.** The body field stops 12 pt above the keyboard.
- **sel-06b-readings-failed.** `f-l1120` Try again is 310 × 46.
- **sel-09b-bible-version-missing.** The sheet keeps scrim, grabber, close and Done.

## Remaining items

### MUST

None.

### SHOULD

**N1. Layout B row 4 collides with its dividers.**
- Page: light and night. Screen: `sel-01b-routine-choose`. Same on the underlying screen of `sel-01d-reminder-time`.
- Node: `f-l86` "In Rule 4", `f-l85` "Txt", `t-l83`, `t-l84`. Night `f-n2072-night`. On 01d, `f-l325` and `f-l324`.
- Measured problem: the row is fixed at 52 pt, y = 518 to 570. The text block is 54.8 pt, y = 516.6 to 571.4. "Prayer to the Most Holy Theotokos" sits against the divider above, and "Morning Prayer · p. 6" sits on the divider below.
- Fix: let `f-l86` grow with its text, as reorder row 4 on sel-01c already does, and add vertical padding inside the row.
- Evidence: `recheck/images/layout-b-row4-collision.png`

**N2. An empty rule still offers Pray this rule.**
- Page: light and night. Screen: `sel-01e-routine-empty`.
- Node: `f-l493` "Button Pray this rule", `t-l492`. Night `f-n2479-night`.
- Measured problem: the button is 348 × 52 at y = 757 to 809. It is outlined rather than filled, but the label is full `$ink`, so it still reads as available.
- Fix: hide the button while the rule is empty, or show a clearly disabled state and say in the handoff that it cannot start an empty rule.

### OPTIONAL

**N3. Sheet bottom corners are rounded.**
- Page: light and night. Screens: `sel-09-bible-version-picker`, `sel-09b-bible-version-missing`, `sel-01d-reminder-time`.
- Node: `f-l1238` Version Sheet, `f-l1310`, `f-l409` Reminder Time Sheet.
- Measured problem: each sheet uses corner radius 32 on all four corners and ends at y = 844. The bottom corners show the scrim.
- Fix: round only the top corners.
- Evidence: `recheck/images/sheet-bottom-corner.png`

**N4. The night scrim barely darkens the background.**
- Page: night. Screens: sel-09, sel-09b, sel-01d, sel-13.
- Node: `r-l1294` Scrim. Night `r-n3280-night`.
- Measured problem: night `$scrim` is black at 0.45. The scrimmed night paper is about #0F0D0B. The sheet fill against that is 1.26:1. In light it is 2.56:1. The dialog border still separates the overlay.
- Fix: raise the night scrim opacity, or keep the sheet and dialog border so the overlay stays distinct.

**N5. Grabber hit areas are 20 pt tall.**
- Page: light and night. Screens: sel-09, sel-09b, sel-01d.
- Node: `f-l1230`, `f-l1302`, `f-l375`.
- Measured problem: each Grabber Hit is 356 × 20. Close and Done remain available.
- Fix: extend the grab area to about 44 pt without moving the 5 pt bar.

**N6. The drawn keyboard has no home-indicator space.**
- Page: light and night. Screen: `sel-05b-note-keyboard`.
- Node: `f-l884` Keyboard.
- Measured problem: the keyboard is 390 × 262 and ends at 844. The bottom key row sits close to the screen edge.
- Fix: treat this as a stand-in. In the build, shrink the body field by the real keyboard height, including any suggestion bar.

**N7. Reorder Done sits inside the scrolling list.**
- Page: light and night. Screen: `sel-01c-routine-reorder`.
- Node: `f-l172` Hit Done inside `f-l236` Rule List Scroll.
- Measured problem: Done is 61.4 × 44 at y = 332. It will scroll away if the rule grows.
- Fix: put Done in the top bar, where layout B keeps it.

**N8. Stale layout A HTML remains.**
- Page: proposal folder `_html/`.
- Node: `_html/sel-01a-routine-day.html` and `_html/sel-01a-routine-day-night.html`.
- Measured problem: these generated files are left from the retired layout. The Pencil file and previews no longer include layout A.
- Fix: delete those two files when the builder next regenerates `_html/`.

**N9. Tight heading line boxes.**
- Page: light and night. Screens: layout B and the notes and history titles.
- Node: `t-l10` "My prayer rule" and the matching titles.
- Measured problem: the title box is 33 pt tall and the rendered text needs 36 pt.
- Fix: give these headings a little more line height.

## Content checks

- Placeholders remain bracketed: translations, notes, history times, account and donation.
- Notes stay private notes to bring to Confession. There is no in-app confession, absolution or scoring.
- Daily readings match the saved orthocal responses. New Calendar feast dots are on 24, 25, 26 and 27. Old Calendar feast dots are on civil 22, 26 and 27. The shown passages match Galatians 1.11-19 and Colossians 3.4-11 exactly.
- Buttons, pills, toggles, segmented controls and tab bars use radius 999.
- No em or en dashes in visible copy, light or night.
- No gold color is used. All fills and strokes are Vellum variables.

## Preview match

A fresh render of the Pencil JSON produced HTML identical to the supplied `_html` for all 48 screens. All 48 supplied previews are pixel-identical to that render. The contact sheet is pixel-identical as well.

## Implementation-only motion

The Pencil file is static. These stay build recommendations.

- Press: `transform: scale(0.97)` on pointer-down, about 120 ms with `cubic-bezier(0.23, 1, 0.32, 1)`.
- Animate only transform and opacity.
- Keep UI motion at or under 300 ms. Do not use ease-in.
- Sheets enter and leave from the bottom edge. The delete dialog stays centered.
- When reduced motion is on, use no motion.
- Gate hover to fine pointers. Replace the default tap flash with the press state.
- Track a reorder drag 1:1 and settle with a spring.
- Keep an undo toast long enough to reach, and do not rely on motion to announce it.

`PROPOSAL.md` already records this motion guidance.

## Evidence

- `recheck/raw/structure.txt`
- `recheck/raw/measure.json`
- `recheck/raw/preview-compare.json`
- `recheck/raw/readings-compare.txt`
- `recheck/raw/break.json`
- `recheck/images/layout-b-row4-collision.png`
- `recheck/images/sheet-bottom-corner.png`
