# Red Prayer Book: selected screens

A separate Vellum Pencil proposal. Existing Pencil files, app code, and Andy's computer were not changed.

The prayer book stays the main focus. This is an Orthodox app. Light Vellum is the default, and every screen also has a night Vellum version.

## Files

- Pencil file: `red-prayer-book-selected-screens.pen`
- Previews: `screens/` for light and `screens/night/` for night
- Contact sheet: `selected-screens-contact-sheet.png`
- Routine picker: `routine-picker.html` (keys 1 and 2, or the arrow keys)

The previews were rendered from the Pencil JSON. `_render_pen.py` reads the layers in the `.pen` file and writes HTML, and `_shoot.cjs` captures each 390 x 844 frame. The file was not opened in the Pencil app.

## Screens

1. 01a My Prayer Rule, Variant A, The Day's Three Rules
2. 01b My Prayer Rule, Variant B, Choose From the Book
3. 02 Pray the Rule, Morning
4. 03 Pray the Rule, End of the Rule
5. 04 Things on My Mind, Private Notes
6. 05 A Private Note
7. 06 Daily Readings, New Calendar
8. 07 Daily Readings, Old Calendar
9. 08 Bible Reading, Version Button and History
10. 09 Bible Version Picker
11. 10 History, Verses and Pages
12. 11 Settings, Not Signed In
13. 12 Settings, Signed In
14. 13 Delete Account, Confirm

The night page repeats all 14.

## The two routine layouts

**Variant A, The Day's Three Rules.** A whole-day overview. Morning, midday and evening are three stacked cards. Each card shows the first prayers of that rule with book pages, its reminder time and switch, and a Pray button. This suits someone who wants to see the whole day at once.

**Variant B, Choose From the Book.** A single-rule editor. A Morning, Midday and Evening switch picks one rule. That rule is a numbered list that can be reordered or trimmed, and below it an Add from the Prayer Book list offers other prayers. This suits someone who is setting up their rule.

Both use prayer titles and book pages from `lib/prayers.ts`. The morning rule starts with the book's own morning order: Trisagion Prayers, Morning Prayer of St. Macarius the Great, the second Morning Prayer, Prayer to the Most Holy Theotokos, and Prayer for a Peaceful Day. Reminder times are the app's existing defaults, 7:00 AM, 12:00 PM and 9:00 PM.

**Pray the rule** reads the chosen rule straight through. Red rubrics and book pages stay in place. A quiet progress line shows which prayer of the rule is being read. The rule ends with one button, Mark the rule as prayed.

## Private notes

Things on my mind is a plain notes page. It is kept only on this device and is not synced to an account. There is no guided confession, no absolution and no scoring. There is no Communion preparation screen.

## Daily readings

The same civil day, Sunday 27 December 2026, is shown under both calendars. All feasts, saints, fasts, tones and readings come from orthocal.info, the source the app already uses. The saved responses are in `_data/`.

Switching the calendar changes the church date, the feast, the fast, the feast marks on the week strip, and the list of readings. The readings are listed in the order orthocal.info gives them.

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
- Stage 1 of the build workflow was followed. The routine layouts wait for Andy to pick one. Animation vocabulary and library picking were skipped because this is a static Pencil proposal.
