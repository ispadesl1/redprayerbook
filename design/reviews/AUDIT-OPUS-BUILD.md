# Opus build audit: Red Prayer Book selected screens

**Verdict: PASS**

No defect was found that would ship a wrong flow, a broken layout, a missing requested feature, an in-app confession feature, wrong calendar results, or invented placeholder content.

## What was audited

- Pull request: https://github.com/ispadesl1/redprayerbook/pull/5
- Branch: `cursor/selected-screens-ecd8`
- Commit: `14b461f64c9527d37114b51d0387b63a3232e4f0` ("Let a notice's button drop under its text at large text sizes")
- Approved design: `red-prayer-book-selected-screens.pen`, SHA-256 `4dafb7c8090a67b3de4ee11592345421156833c29aa366d49a5d702f522e24ef`, md5 `5b00df40d719339b40ac3a063d0536d6`
- Scope: layout B, Choose From the Book, and the other selected screens, in light and night.

The PR was cloned into a separate audit workspace. It was not merged, pushed, commented on, or edited.

## Local run

The branch was installed and exported as an Expo web build, then served locally at 390 × 844. Safe-area insets were simulated as top 59 and bottom 34. This was the web build in Chrome, not a native iOS device.

The supplied screenshots match that local build. Mean pixel differences were about 0.05 to 0.33 on the screens compared. The one larger difference, `light_04_empty_rule.png` at 4.55, came from an undo toast left open in the local capture, not from a different layout.

## Design comparison

All 24 selected screens were compared with the approved Pencil frames in light and night. Comparison sheets are in `images/compare/`.

The build follows the approved layout, EB Garamond type, Vellum colors, capsule controls, and navigation.

| Screen | Result |
| --- | --- |
| My prayer rule, layout B | Matches. Morning, Midday and Evening, reminder row, the rule list, and Add from the Prayer Book. |
| Reorder | Matches. Grips are 44 × 44. Move up and Move down are 44 × 44. Done reordering stays in the top bar. |
| Reminder time | Bottom sheet, as designed. The build adds a Close control and places Done at the bottom of the sheet, ending at y = 810. |
| Empty rule | Matches. Pray this rule is hidden. Use the book's order remains. |
| Pray the rule | Matches. One prayer is current, the next prayer begins below it, and Next prayer advances. |
| End of the rule | Matches. Mark the rule as prayed and Later today are present. The build shows more of the last prayer above that ending. |
| Rule marked as prayed | Matches. It is a full screen, not a dialog. |
| Things on my mind and note editor | Match. Private-notes copy, lock line, New note, Delete note, and undo. |
| Daily readings, New and Old | Full screens, as designed. |
| Readings could not load | Matches, with Try again. |
| Bible reader | Matches, apart from the KJV label and an added Aa text-size control. |
| Bible version picker | Bottom sheet, as designed. KJV is listed ahead of the four bracketed placeholders. |
| No translations | The empty state exists. It is also reused on a missing chapter. See SHOULD 1. |
| History | Matches, including clear and undo. |
| Settings and delete account | Match. Delete account is a centered 350 pt dialog with a scrim. Account, email, donation, privacy and terms stay bracketed. |

Color tokens match the Pencil variables for paper, paper2, ink, ink2, rubric, onRubric, rule, rule2 and liturgicalGreen in both modes. The light scrim is `rgba(31,26,22,0.45)`. The night scrim is `rgba(0,0,0,0.78)`, slightly darker than the design's 0.75. Night overlays use `rule2` `#5C4E40` rather than the design's `overlayEdge` `#857562`.

Buttons, pills, segmented controls and the tab dock remain capsules.

## Video leads

1. **Home Daily readings row.** Not reproduced. A touch on the Home row opened `/readings?from=home`. Back returned to Home. The walkthrough frames around 0:24 show Home and then Calendar, but the running build does navigate from that row.

2. **Home indicator over tab labels.** Not reproduced. With a 34 pt bottom inset, the tab controls end at y = 806 on an 844 pt screen. `TabDock` pads by `Math.max(insets.bottom, 12)`.

3. **Daily readings as a sheet, and the version picker as a dialog.** Neither is true on the build. Calendar's Daily readings button opened the full screen `/readings?date=2026-12-28`, with Back to Calendar and no modal. The Bible version picker is a bottom sheet with a grabber, Close, and Done. Both match the approved design.

4. **KJV in the picker.** KJV is the existing translation already on `main`. The previous Bible screen and settings named King James Version from bible-api.com, and `lib/bible-fetch.ts` already fetched `translation=kjv`. The approved design also uses KJV wording in the reader, while labeling the picker control `[Version]`. The build names that existing translation. The other four rows stay `[CODE]`, `[Translation 1]` through `[Translation 4]`, and `[Source and license]`. This is not invented content.

5. **Paginated praying.** Matches the approved design. sel-02 shows Prayer 1 of 5, the start of the next prayer, "The rule continues in your order", and Next prayer. On the build, Next prayer moved from Prayer 1 of 5 to Prayer 2 of 5.

6. **Rule-marked state.** It is a full screen, matching sel-03b. Done returns to My prayer rule.

7. **Reorder motion.** Entering and leaving reorder mode swaps the badge, remove and move controls at once. Dragging itself is not abrupt. The held row follows the finger, neighboring rows move over 200 ms with an ease-out curve, and a dropped row settles over 200 ms with no bounce. Instant date-swipe and theme changes are accepted.

## Phone UI findings

### MUST

None.

### SHOULD

**1. A missing Bible chapter empties the version picker.**
- Page: Bible reader, for example Psalm 151, light and night.
- Component: `app/(tabs)/(bible)/bible/[book]/[chapter].tsx`, `VersionSheet` with `versions={missing ? [] : undefined}`.
- Problem: when the chapter is missing, Other translations and the KJV pill open a sheet that says "No translations are listed yet." KJV and the four placeholder rows are hidden, even though KJV is still the selected translation.
- Fix: pass the normal `BIBLE_VERSIONS` list. Inside that sheet, add one line that this chapter is not in the current translation. Keep "No translations are listed yet" only for a catalog that is actually empty.
- Evidence: the supplied `light_18_no_translations.png`.

**2. Entering and leaving reorder mode is abrupt.**
- Page: My prayer rule, reorder.
- Component: `components/rule/RuleList.tsx`.
- Problem: switching `reordering` immediately removes the number badge and the remove button and inserts Move up and Move down. Drag and drop are already animated.
- Fix: fade the outgoing and incoming controls over `motion.fade` (200 ms) with `EASE_OUT`, using opacity only. Skip that fade when reduced motion is on.

### OPTIONAL

**1. Night sheets and dialogs do not use `overlayEdge`.**
- Page: reminder, version and delete-account overlays at night.
- Component: `components/ui/Sheet.tsx`, `borderColor: C.rule2`.
- Problem: night `rule2` is `#5C4E40`. Measured on the night version sheet, that edge is 2.54:1 against the scrimmed paper and 1.91:1 against the sheet. The approved night `overlayEdge` `#857562` would be about 4.58:1 against that scrimmed paper. The 0.78 scrim still makes the sheet easy to see.
- Fix: add `overlayEdge` to `theme/colors.ts`, light `#C4B293` and night `#857562`, and use it for the sheet and dialog borders.

**2. Two You controls have no press scale.**
- Page: You.
- Component: `app/(tabs)/(you)/you.tsx`, the Settings link and Add your name.
- Problem: both are plain `Pressable` elements. They are 44 pt tall, but they do not use `PressableScale`.
- Fix: switch both to `PressableScale`.

**3. The calendar day entry uses the default easing.**
- Page: Calendar.
- Component: `components/ui/FadeIn.tsx`, used by `FadeInBlock` in `components/calendar/DaySheet.tsx`.
- Problem: `withTiming` is called without an easing, so Reanimated uses its default in-out curve. The duration is 280 ms, and reduced motion skips it.
- Fix: pass `easing: EASE_OUT`.

**4. Small copy and chrome differences from the design.**
- Readings says "READINGS TODAY" and "Tap to open" on the current day, and "READINGS THIS DAY" and "Swipe and tap to open" on another day. The design uses the today wording on 27 December.
- The Bible reader adds an Aa text-size control that sel-08 does not draw.
- Sheets add a Close button. That is useful and already 44 × 44.
- The picker names KJV instead of the design's `[Version]`. Keep KJV, and update the design if the two should match exactly.
- Fix: none required. Align the design notes if an exact copy match is wanted.

## Previously fixed phone findings

These survived in the build.

- Safe areas: top bars start at y = 59. Pray this rule, Return to the day's prayers, and the sheet Done buttons end at y = 810. The tab dock clears the home indicator.
- Touch targets: every measured control on rule, pray, notes, readings, bible, history, settings, you and home was at least 44 × 44. Undo is 85 × 44.
- Sheets: only the top corners are rounded. The scrim dismisses the sheet. The grabber hit is 270 × 44 and meets Close at its left edge without covering it.
- Empty rule: Pray this rule is removed.
- Reorder: grips and move buttons are 44 pt, and Done stays in the top bar.
- Keyboard: the note editor reserves the keyboard height, and Delete note is hidden while the keyboard is open. The supplied keyboard screenshot shows the body field above the keyboard.
- Undo: history and note deletion both offer Undo, and Undo restored the history.
- Focus: keyboard focus on Done showed a rubric-colored outline.
- Contrast: body and secondary text meet WCAG AA in both modes. Light ink2 on paper is 7.28:1. Night ink2 on paper is 9.44:1. Rubric on paper is 7.12:1 in light and 6.81:1 at night.
- No glass, glow or gradient was found on the selected screens.

## Motion on the running build

- Press on Pray this rule measured `scale(0.97)`. Press in is 120 ms and press out is 140 ms, both with `EASE_OUT`.
- With reduced motion, the same press used opacity 0.7 and no scale. The sheet opened without a slide. Stack pages use `animation: "none"`.
- Sheets enter in 280 ms and leave in 220 ms, ease-out.
- Undo toast motion is opacity and a 12 pt translate, and the translate is dropped for reduced motion.
- Drag reorder is animated as described above. The remaining abrupt change is entering and leaving reorder mode.

## Content checks

- Placeholders remain bracketed: translation rows, translation credits, account name, email, donation status, privacy, terms, and what delete account removes. Sign-in says it is not connected yet.
- Notes are stored only in AsyncStorage under `rpb:notes`. The copy tells the reader to bring the note to Confession and speak with a priest. This PR does not add an in-app confession feature. The older Prayer Book already contains printed preparation and order-of-confession texts on `main`.
- Sample notes and history rows in the supplied screenshots are entries made for those pictures. A fresh local session opened with no notes.
- Daily readings come from `https://orthocal.info/api`. New Calendar uses the Gregorian date. Old Calendar uses the Julian date.
- On 27 December 2026, the New Calendar list was John 20.11-18, Galatians 1.11-19, Acts 6.8-7.5, 47-60, Matthew 2.13-23 and Matthew 21.33-42. The Old Calendar list was John 20.11-18, Colossians 3.4-11 and Luke 14.16-24, church date 14 December. Both match the saved orthocal responses.
- On 28 December 2026, every verse of every reading was opened. New Calendar matched 19 of 19 orthocal verses. Old Calendar matched 23 of 23.
- Capsule buttons remain.

## Integrity

Start and end md5 snapshots of `/workspace/redprayerbook-opus-build/` match. Start and end md5 snapshots of `/workspace/redprayerbook-selected-screens-proposal/` match. The approved Pencil SHA-256 is still `4dafb7c8090a67b3de4ee11592345421156833c29aa366d49a5d702f522e24ef`.

Snapshots: `raw/build-start.md5`, `raw/build-end.md5`, `raw/proposal-start.md5`, `raw/proposal-end.md5`.

## Evidence

- `images/shots/light-home-to-readings.png`: Home Daily readings opened the full readings screen.
- `images/shots/night-version.png`: night Bible version bottom sheet with KJV and bracketed placeholders.
- `images/compare/`: design beside build for all selected screens.
- `images/video/around24.png`: walkthrough frames around 0:24.
