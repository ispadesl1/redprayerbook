# Red Prayer Book: selected screens

A separate Vellum Pencil proposal. Existing Pencil files, app code, and Andy's computer were not changed.

The prayer book stays the main focus. This is an Orthodox app. Light Vellum is the default, and every screen also has a night Vellum version.

## Files

- Pencil file: `red-prayer-book-selected-screens.pen`
- Previews: `screens/` for light and `screens/night/` for night
- Contact sheet: `selected-screens-contact-sheet.png`
- Routine picker: `routine-picker.html` is retired. It now only says that layout A was dropped and shows layout B.
- Backup before the phone fixes: `red-prayer-book-selected-screens.before-phone-fixes.pen`
- Backup before the leftover fixes: `red-prayer-book-selected-screens.before-leftover-fixes.pen`
- Backup before the grabber fix: `red-prayer-book-selected-screens.before-grabber-fix.pen`
- Safe-area check of layout B: `screens/safe-area-01b-layout-b.png`

The previews were rendered from the Pencil JSON. `_render_pen.py` reads the layers in the `.pen` file and writes HTML, and `_shoot.cjs` captures each 390 x 844 frame. The file was not opened in the Pencil app.

## Screens

Layout B, Choose From the Book, is the chosen routine. Layout A, The Day's Three Rules, was retired.

1. 01 My Prayer Rule, Choose From the Book (layout B)
2. 01c My Prayer Rule, Reorder
3. 01d My Prayer Rule, Reminder Time
4. 01e My Prayer Rule, Empty Rule
5. 02 Pray the Rule, Morning
6. 03 Pray the Rule, End of the Rule
7. 03b Pray the Rule, Marked as Prayed
8. 04 Things on My Mind, Private Notes
9. 04b Things on My Mind, Undo Delete
10. 04c Things on My Mind, No Notes
11. 05 A Private Note
12. 05b A Private Note, Keyboard Open
13. 06 Daily Readings, New Calendar
14. 06b Daily Readings, Could Not Be Loaded
15. 07 Daily Readings, Old Calendar
16. 08 Bible Reading, Version Button and History
17. 09 Bible Version Picker
18. 09b Bible Version Picker, No Translations
19. 10 History, Verses and Pages
20. 10b History, Undo Clear
21. 10c History, No History
22. 11 Settings, Not Signed In
23. 12 Settings, Signed In
24. 13 Delete Account, Confirm

The night page repeats all 24.

## The routine: layout B, Choose From the Book

**Layout B, Choose From the Book.** A single-rule editor. A Morning, Midday and Evening switch picks one rule. That rule is a numbered list that can be reordered or trimmed, and below it an Add from the Prayer Book list offers other prayers. The rule list scrolls between the fixed header and the Pray this rule button.

Back and Done both stay. The line "Changes save as you make them." says that edits save immediately, so either exit keeps them.

Reorder opens a reorder mode with Move up and Move down buttons on each row, beside the drag grip. The reminder time is a capsule button that opens a time sheet.

Layout B uses prayer titles and book pages from `lib/prayers.ts`. The morning rule starts with the book's own morning order: Trisagion Prayers, Morning Prayer of St. Macarius the Great, the second Morning Prayer, Prayer to the Most Holy Theotokos, and Prayer for a Peaceful Day. Reminder times are the app's existing defaults, 7:00 AM, 12:00 PM and 9:00 PM.

**Pray the rule** reads the chosen rule straight through in the reader's own order. Red rubrics and book pages stay in place. A progress line shows which prayer of the rule is being read. The rule ends with Mark the rule as prayed, which leads to a completed state with Done. Later today: Midday Prayer is a button.

## Private notes

Things on my mind is a plain notes page. It is kept only on this device and is not synced to an account. There is no guided confession, no absolution and no scoring. There is no Communion preparation screen.

## Daily readings

The same civil day, Sunday 27 December 2026, is shown under both calendars. All feasts, saints, fasts, tones and readings come from orthocal.info, the source the app already uses. The saved responses are in `_data/`.

Switching the calendar changes the church date, the feast, the fast, the feast marks on the week strip, and the list of readings. The readings are listed in the order orthocal.info gives them, as a sideways-scrolling strip of 44 pt capsules. Each capsule opens that reading. The other-calendar note and the reading strip sit above the passage, and the passage is the last scrolling content.

New Calendar:
- Church date 27 December
- Sunday after Nativity, Protomartyr Stephen
- Tone 5, No Fast
- 8th Matins Gospel John 20.11-18
- Epistle Galatians 1.11-19
- Epistle Acts 6.8-7.5, 47-60
- Gospel Matthew 2.13-23
- Gospel Matthew 21.33-42

Old Calendar:
- Church date 14 December
- Sunday of the Forefathers
- Tone 5, Nativity Fast, Fish, Wine and Oil are Allowed
- 8th Matins Gospel John 20.11-18
- Epistle Colossians 3.4-11
- Gospel Luke 14.16-24

The week strip for 21 to 27 December also moves. Under the New Calendar, feast dots fall on 24, 25, 26 and 27. Under the Old Calendar they fall on 22, 26 and 27. The Nativity of Christ is on civil 25 December under the New Calendar and is not on that civil day under the Old Calendar.

The passage text shown is the text orthocal.info supplies. Each screen ends with Return to the day's prayers.

## Bible version picker

The version button on Bible reading opens a bottom sheet. The same sheet is meant to open from the Bible translation row in Settings. Every translation row is a placeholder. No BibleScroll translation is offered.

## History

History lists the Bible verses and printed book pages that were opened, with All, Verses and Book pages filters. It is kept on this device. The entries are samples.

## Settings and account

Adapted from the grouped layout of BibleScroll Settings. Signing in stays optional, with Apple, Google and email. The signed-in state has the account, Sign out and Delete account. Delete account asks for confirmation. Privacy, Terms of use and Donation support are included. There is no subscription offer and no price.

## Squishy corners

BibleScroll's buttons and pills are full capsules. Its grouped cards measure about 16 to 18 pt, and its bottom sheet about 32 pt.

On these screens:
- Buttons, pills, toggles, segmented controls and the tab bar are full capsules, stored as corner radius 999.
- Cards use 24 pt.
- The version sheet uses 32 pt.
- The delete dialog uses 28 pt.
- Small inner badges use 16 pt.

Vellum colors and EB Garamond are unchanged.

## Placeholders

- Bible translations: [Version], [CODE], [Translation 1] to [Translation 4], [Source and license], [Translation credits will be shown here.]
- Notes: [Note title], [What you wrote appears here.], [Date], [Your own words go here. Nothing is suggested or scored.]
- History: [Time], [Date]. The entries themselves are samples.
- Account: [Account name], [Email], [sign-in method]
- Donation: [Donation status]
- Delete account: [What is deleted will be confirmed before launch.]

## Left out

Names of the living and the departed, and offline Scripture and calendar, were not selected. The mascot is not used.

## Notes for handoff

- Night liturgical green is #A9C2AE, chosen so the fast label stays readable on night Vellum. Light liturgical green is #3E5344.
- The Bible reading screen shows John 1 from the existing walkthrough as sample text.
- Pressed buttons should scale to 0.97 when this is built.
- Layout B is the chosen routine.
- Use `viewport-fit=cover` and `env(safe-area-inset-*)` in the build. These frames reserve 59 pt at the top for Dynamic Island phones and 34 pt at the bottom for the home indicator.

## Dynamic Type

- Tab labels are 10 pt uppercase. If Dynamic Type is supported, let these labels grow and keep the tab bar from clipping them.
- Let row heights grow with the text instead of fixing them, especially the rule rows, translation rows, settings rows and history rows.
- Keep the one-line truncation on the version pill and settings values, and give the full value an accessible label.
- At the largest sizes, keep primary buttons reachable above the home indicator.

## Parent screens

- Layout B's Back label "Prayers" returns to the Prayers tab root. That root is outside this set.
- Things on my mind and Settings both use Back "You". Both are reached from the You tab root, which is outside this set. Notes is not listed inside Settings.
- Screens pushed from You keep the same five-tab bar, with You selected: notes, history and Settings.
- Daily readings goes back to Calendar. The note editor goes back to Things on my mind. History goes back to Bible. Pray the rule goes back to My prayer rule.

## Motion recommendations for implementation

These are for the build. The Pencil file is static.

| Before | After | Why |
| --- | --- | --- |
| No press state on buttons, pills, tabs or rows | `:active` / pointer-down `transform: scale(0.97)` | Feedback starts when the finger lands |
| Unspecified press timing | `transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1)` | Press feedback stays in the 100 to 160 ms range |
| Animating width, height or padding | Animate only `transform` and `opacity` | Avoids layout and paint during motion |
| `ease-in` | `ease-out` for presses and entries | `ease-in` delays the first response |
| UI motion longer than 300 ms | Keep UI motion at or under 300 ms. Sheets and the dialog may use up to 300 ms as well | Keeps the interface feeling immediate |
| Sheet appearing in place | Sheet enters and leaves along the bottom edge with `translateY` | Same path in and out |
| Dialog scaling from a trigger | Dialog stays centered | Modals are not anchored to a trigger |
| Motion left on for reduced motion | When reduced motion is on, use no motion | Follows the review's handoff rule |
| Hover styles on touch | Gate hover with `@media (hover: hover) and (pointer: fine)` | Touch should not leave a stuck hover |
| Default browser tap flash | `-webkit-tap-highlight-color: transparent`, plus the scale press state | The designed press state replaces the flash |
| Reorder drag with no tracking rule | Track the grip 1:1 and settle with a spring on release | The row stays under the finger |

## Leftover review fixes

These were applied to both light and night.

- Rule rows and Add from the Prayer Book rows now grow with their text and have 6 pt of padding above and below. A one-line row is 56 pt tall, and the wrapped "Prayer to the Most Holy Theotokos" row grows to about 67 pt.
- The empty rule no longer shows Pray this rule.
- Bottom sheets run 32 pt below the screen edge and are clipped there, so only their top corners look rounded. The sheet content and its 34 pt bottom safe-area padding stay in the same visible place. The corner radius stays a single number so the preview renderer can draw it.
- The night scrim is black at 0.75. Night sheets and the night delete dialog also use a lighter edge, `overlayEdge` #857562, so they stand apart from the dimmed night paper. The light scrim stays at 0.45.
- Grabber hit areas are 304 by 44 pt. They stop 8 pt short of Close, so Close keeps its own full 44 pt hit and is drawn on top. The visible bar stays centered on the sheet.
- The keyboard on the note editor now shows a home indicator. In the build, shrink the note body by the real keyboard height, including any suggestion bar.
- Reorder Done is in the top bar, in the same place as on the other routine screens. There is only one Done.
- The stale layout A HTML files were deleted.
- The screen title style now uses a line height of 1.2, so "My prayer rule" is 36 pt tall.

## Grabber fix

On sel-09, sel-09b and sel-01d, in light and night, the grabber hit no longer covers Close. The hit is still 44 pt tall and the bar is in the same place. The partly cut-off first Add row on layout B stays as a scroll cue.
