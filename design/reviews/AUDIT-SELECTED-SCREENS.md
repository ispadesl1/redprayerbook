# Red Prayer Book selected screens: audit

- **Proposal:** `/workspace/redprayerbook-selected-screens-proposal/red-prayer-book-selected-screens.pen` (md5 `e8925cc438445e93806b5478540bf125`)
- **Status of the proposal:** a separate Pencil proposal for Andy to review. This audit does not approve it.
- **Brief used:** prayer routine; private notes for things to bring to confession, not an in-app confession feature; daily readings that follow the chosen calendar; a Bible version picker; BibleScroll-style settings and account support; Bible history; squishy Apple-like rounded buttons; buttons are capsules; Bible translations, notes, history times and account details stay placeholders.
- **Mode:** read-only. Nothing in the proposal folder or any other design/source folder was edited, moved or added.

**Verdict: PASS**

No MUST defects. Every requested screen exists in light and night. The notes page stays a private notes page. Daily readings match the saved orthocal responses. Placeholders remain placeholders. The supplied layout is intact, and the PNG previews match the Pencil JSON exactly.

## MUST

None.

## SHOULD

**S1. The routine picker preview does not run, so keys 1, 2 and the arrows do nothing.**
- Screen/frame: `routine-picker.html`
- Node: line 122, the closing tag written as `<\/script>`
- Problem: HTML does not treat `<\/script>` as the end of a script. The browser never runs the picker. `#stage` stays empty, and pressing 1, 2, ArrowLeft and ArrowRight leaves the page unchanged. The key logic itself is correct: an evidence-only copy with the tag repaired switched 2 to sel-01b, 1 to sel-01a, and both arrows between the two variants.
- Fix: replace `<\/script>` on line 122 with `</script>`.
- Evidence: `raw/routine-picker-keys.json`, `images/routine-picker-as-supplied.png`, `images/routine-picker-repaired-copy.png`

**S2. The delete-account dialog and the version sheet have no scrim.**
- Screen/frame: `sel-13-delete-account`, `sel-09-bible-version-picker`, and their night copies
- Node: `f-l1130` "Delete Account Dialog" over `f-l1131` "Underlying Screen"; `f-l690` "Version Sheet" over `f-l745` "Underlying Screen"
- Problem: both overlays sit directly on a fully lit copy of the screen behind them. The dialog and the cards behind it share `$paper2`. The dialog's lower edge cuts through the "[Donation status]" line. The confirmation itself is clear: "Delete this account?", an outlined rubric "Delete account" (`f-l1127`), and a filled "Keep my account" (`f-l1129`). The missing scrim weakens the sense that the background is inactive.
- Fix: insert a full-frame scrim between the underlying screen and the overlay, using a translucent ink layer, and keep the dialog radius at 28 and the sheet radius at 32.
- Evidence: `images/sel-13-delete-account-night.png`

**S3. Off-state toggles are below 3:1 UI contrast.**
- Screen/frame: `sel-01a-routine-day`, `sel-11-settings-signed-out`, `sel-12-settings-signed-in`, `sel-13-delete-account`, light and night
- Node: `f-l50` "Midday Reminder Toggle"; `f-l887`, `f-l967`, `f-l1069` "Night Vellum Toggle"
- Problem: the off track is `$rule2` on a `$paper2` card, 1.66:1 in light and 1.91:1 in night. The off knob is `$paper` on `$rule2`, 1.81:1 light and 2.20:1 night. On-state toggles use `$rubric` and pass.
- Fix: give the off track a stronger boundary, at least 3:1 against `$paper2`, for example an `$ink2` outline or a darker off-track token, and keep the capsule radius 999.

**S4. "All sections ›" is an 18 pt text target.**
- Screen/frame: `sel-01b-routine-choose`
- Node: `t-l227` "All" inside `f-l228` "Add Head"
- Problem: the link is 73.8 × 18 pt, under the 44 pt house minimum.
- Fix: wrap `t-l227` in a 44 pt tall hit frame, as the other pills already do with "Hit …" wrappers.

**S5. Long translation names overflow the version pill.**
- Screen/frame: `sel-08-bible-reader`, `sel-09-bible-version-picker`
- Node: `t-l614` "Version" in `f-l616` "Version Pill" / `f-l617` "Version Pill Hit"; `t-l712` in `f-l714` / `f-l715`
- Problem: the version label has no width, so it does not wrap or truncate. A long name grows the pill past the right edge of the 390 pt frame. The current `[Version]` placeholder fits.
- Fix: cap the pill width, for example about 160 pt, set the label to a fixed width, and truncate with an ellipsis. Keep the full name in the version sheet.
- Evidence: `break/sel-08-bible-reader-worst.png`

**S6. Long translation names collide inside the version sheet.**
- Screen/frame: `sel-09-bible-version-picker`
- Node: `f-l653` "Translation 1" and the other translation rows, height fixed at 56; `f-l648` "Code", fixed 58 × 32
- Problem: a wrapped translation name and license line overflow the 56 pt row and overlap the next row. A longer code badge is clipped by the 58 pt badge. The current `[Translation n]`, `[CODE]` and `[Source and license]` placeholders fit.
- Fix: change the translation rows to `height: fit_content` with a minimum of 56, and let the Code badge hug its text or truncate inside a wider badge. If the sheet grows, let the translations list scroll inside `f-l690`.
- Evidence: `images/break-sel-09-version-picker.png`

**S7. Long emails and long translation values break the signed-in settings rows.**
- Screen/frame: `sel-12-settings-signed-in`
- Node: `t-l930` "Email" in `f-l934` "Account Card"; `t-l958` "V" in `f-l960` "Value" of `f-l965` "Setting Bible translation"
- Problem: an unbroken long email does not wrap and is clipped at the card edge beside the chevron. A long translation value pushes `f-l960` off the row and collides with the "Bible translation" label. The taller account card also pushes the footer `t-l1017` below the 844 pt frame. The current placeholders fit.
- Fix: allow the email to break anywhere, or truncate it to one line with an ellipsis. Give the settings value a maximum width and ellipsis, or move a long value onto a second line under the label. Let the settings body scroll rather than clipping the footer.
- Evidence: `images/break-sel-12-settings.png`

## OPTIONAL

**O1. Safe-area clearance is not reserved.**
- Screen/frame: all 14 screens
- Node: `f-l435` "Back" on `sel-06-readings-new` starts at y = 17. Tab bar `f-l117` ends at y = 829. Footer `t-l1017` on `sel-12-settings-signed-in` ends at y = 827.4.
- Problem: the frames have no status bar or home indicator. Content starts 17 to 36 pt from the top and ends as low as 16 pt from the bottom, inside the usual 54 pt top and 34 pt bottom insets.
- Fix: in the handoff, add the device safe-area insets to the screen padding, and keep the tab bar above the home indicator.

**O2. Signed-out settings has no Terms of use row.**
- Screen/frame: `sel-11-settings-signed-out`
- Node: `f-l914` "Settings Group" under `t-l899` "SUPPORT"
- Problem: signed-in settings includes "Terms of use" (`t-l995`). Signed-out support lists only Donation support and Privacy.
- Fix: add the same Terms of use row to `f-l914`.

**O3. The history sample for John 1:1 drops a clause.**
- Screen/frame: `sel-10-bible-history`
- Node: `t-l785`
- Problem: the snippet reads "In the beginning was the Word, and the Word was God." The reader on `sel-08-bible-reader` includes "and the Word was with God".
- Fix: copy the opening of the same sample verse from the reader, or mark the omission with an ellipsis.

**O4. Secondary saints from the orthocal response are not shown.**
- Screen/frame: `sel-06-readings-new`, `sel-07-readings-old`
- Node: `t-l483` "Also", `t-l566` "Also"
- Problem: the shown saints are in the JSON. The second saint on each day is omitted: "Our Righteous Father Theodore the Branded, brother of St Theophanes the Hymnographer" on New Calendar, and "Holy Martyrs Philemon, Apollonius, Arian and those with them (3rd c.)" on Old Calendar. This is a condensation, not a wrong day.
- Fix: if the full commemorations should appear, append the remaining `saints` entries to these lines.

**O5. Reminder on/off states are mixed.**
- Screen/frame: `sel-01a-routine-day`
- Node: `f-l21` morning on, `f-l50` midday off, `f-l79` evening on
- Problem: the times are the expected defaults, 7:00 AM, 12:00 PM and 9:00 PM. The existing app default in `lib/notifications.ts` leaves all three reminders off. The screen shows two on and one off.
- Fix: choose one illustrated default state for all three toggles and note it in the handoff.

**O6. The delete dialog's privacy note leaves out history.**
- Screen/frame: `sel-13-delete-account`
- Node: `t-l1125` "Dialog Note"
- Problem: it says the prayer book and private notes stay on this device. `t-l1017` on the signed-in screen says notes and history stay on this device.
- Fix: add history to `t-l1125` so the two lines match.

**O7. Unfilled prayer-progress segments are faint.**
- Screen/frame: `sel-02-pray-the-rule`
- Node: `r-l247` to `r-l250` "Seg 2" to "Seg 5"
- Problem: `$rule` on `$paper` is 1.41:1 light and 1.72:1 night. The filled segment `r-l246` passes.
- Fix: darken the unfilled track toward 3:1, or keep it decorative and rely on the "Prayer 1 of 5" label.

**O8. Segmented-control segments are 40 pt tall.**
- Screen/frame: `sel-01b-routine-choose`, `sel-06-readings-new`, `sel-07-readings-old`, `sel-10-bible-history`
- Node: `f-l214`, `f-l216`, `f-l218`; `f-l442`, `f-l444`; `f-l525`, `f-l527`; `f-l759`, `f-l761`, `f-l763`
- Problem: each segment is 40 pt inside a 48 pt switch. The outer control meets 44 pt only if the whole switch height is tappable.
- Fix: in the handoff, extend each segment's hit area through the 4 pt padding of its parent switch.

**O9. Delete note and Clear history have no confirmation.**
- Screen/frame: `sel-05-note-editor`, `sel-10-bible-history`
- Node: `f-l413` "Button Delete note", `f-l747` "Pill Clear"
- Problem: account deletion is confirmed. These smaller destructive actions are single taps.
- Fix: add a short confirmation, or an undo, for deleting a note and clearing history.

**O10. Night tokens differ slightly from the onboarding Pencil.**
- Screen/frame: variables
- Node: `ink2`, `rule2`
- Problem: night `ink2` is `#CDBBA4` here and `#B9A995` in the onboarding file. Night `rule2` is `#5C4E40` here and `#3A3127` there. Both values here pass text contrast. Light values match.
- Fix: decide which night values are the house tokens and align the two files.

**O11. Tight heading line-heights leave little room for descenders.**
- Screen/frame: several, including `sel-01a-routine-day`, `sel-04-notes`, `sel-06-readings-new`
- Node: `t-l10`, `t-l344`, `t-l439`, `t-l482` and the matching headings
- Problem: line-height 1.1 to 1.15 makes the glyph box 2 to 3 pt taller than the text frame. Nothing is clipped in the previews.
- Fix: raise these heading line-heights slightly if a later layout clips their parent.

## What was verified

**Integrity.** The start and end md5 snapshots of the proposal folder, 72 files, are identical (`raw/proposal-start.md5`, `raw/proposal-end.md5`). `_data/existing-before.sha256` matches all three earlier Pencil files: the two walkthrough files and the mascot onboarding file.

**Coverage.** Fourteen 390 × 844 frames exist on both the light page and the night page:
- Prayer routine: `sel-01a-routine-day`, `sel-01b-routine-choose`, `sel-02-pray-the-rule`, `sel-03-pray-the-rule-end`
- Private notes: `sel-04-notes`, `sel-05-note-editor`
- Daily readings: `sel-06-readings-new`, `sel-07-readings-old`
- Bible version picker: `sel-08-bible-reader`, `sel-09-bible-version-picker`
- Bible history: `sel-10-bible-history`
- Settings and account: `sel-11-settings-signed-out`, `sel-12-settings-signed-in`, `sel-13-delete-account`

**Notes.** The copy tells the reader to bring the note to Confession and speak with their priest. It says notes are kept only on this device and are not synced. The editor says nothing is suggested or scored. There is no guided confession, absolution, scoring, or in-app confession flow, and no copy that implies the app hears confession.

**Placeholders.** Notes use `[Note title]`, `[Date]` and bracketed body text. Translations use `[Version]`, `[CODE]`, `[Translation 1]` to `[Translation 4]`, `[Source and license]` and `[Translation credits will be shown here.]`. History times use `[Time]` and `[Date]`. Account details use `[Account name]`, `[Email]`, `[sign-in method]` and `[Donation status]`. No real translation names, real account details, prices or subscription offers appear. The John 1 reader text is sample scripture carried from the existing walkthrough, not a named translation.

**Daily readings.** Compared with `_data/orthocal-gregorian-2026-12-27.json` and `_data/orthocal-julian-2026-12-27.json`. Both files share julian day 2461402.
- New Calendar: civil and church date 27 December 2026, Tone 5, feast "Sunday after Nativity", "No Fast". Readings in JSON order: 8th Matins Gospel John 20.11-18; Epistle Galatians 1.11-19; Epistle Acts 6.8-7.5, 47-60; Gospel Matthew 2.13-23; Gospel Matthew 21.33-42. The Galatians 1:11-12 passage matches the JSON.
- Old Calendar: church date 14 December, which is the Julian date for civil 27 December. Tone 5, feast "Sunday of the Forefathers", "Nativity Fast · Fish, Wine and Oil are Allowed". Readings in JSON order: 8th Matins Gospel John 20.11-18; Epistle Colossians 3.4-11; Gospel Luke 14.16-24. The Colossians 3:4-5 passage matches the JSON.
- Week strip, civil 21-27: New Calendar dots on 24, 25, 26 and 27. Old Calendar dots on 22, 26 and 27. These are exactly the days whose `feasts` list is non-empty.
- Source notes: both day files also carry `summary_title` "30th Sunday after Pentecost" beside the `feasts` entries. The screens follow `feasts`, which matches the earlier house preference for the feast. On the Old Calendar, civil 25 December has `feast_level` 2 and a summary naming St Spyridon, but `feasts` is null, so `f-l548` "Day 25" has no dot. The month files agree with the day files.

**Prayer routine.** Titles, subtitles and book pages match `lib/prayers.ts`. Morning is Trisagion Prayers p. 5, Morning Prayer of St. Macarius p. 5, Second Morning Prayer p. 6, Prayer to the Most Holy Theotokos p. 6, and Prayer for a Peaceful Day p. 6. Midday is Midday Prayer p. 9 and The Jesus Prayer p. 13. Evening begins Trisagion Prayers p. 10 and Evening Prayer p. 10. The add list matches The Nicene Creed p. 7, Psalm 50 p. 27 and To Your Patron Saint p. 14. The prayer bodies on 02 and 03 match the source. 02 starts at prayer 1 of 5 and 03 ends at prayer 5 of 5, in the same order as 01a and 01b. Reminders read 7:00 AM, 12:00 PM and 9:00 PM on 01a and in settings.

**Bible, history, settings.** The version picker is a sheet with four placeholder rows. History has All, Verses and Book pages filters. Settings has signed-out and signed-in states, optional Apple, Google and email sign-in, donation support and privacy. Delete account opens a confirmation dialog. Notes and history privacy wording consistently says they stay on this device.

**Capsules.** All 167 control-shaped nodes on the light page use radius 999: buttons, pills, toggles, segmented controls, tab bar and tabs. The Code badges are 58 × 32 with radius 16, so they are capsules. Cards are 24. `f-l690` "Version Sheet" is 32. `f-l1130` "Delete Account Dialog" is 28. No non-capsule button was found. Squishiness on a static file can only be judged by radius. The 0.97 press scale is a handoff note in `PROPOSAL.md` and is not treated as a block.

**Design QC.** All 28 previews were viewed. No clipping, collision or overflow appears in the supplied screens. Every text node passes WCAG AA: ink on paper 15.06:1 light and 14.35:1 night; the lowest text pair is night rubric on paper2 at 5.93:1. Pills, toggles, Back, search, close and tab items sit in targets of at least 44 pt. Fonts are EB Garamond only. Fills are Vellum variables only, with no gradients, shadows or glass. Light and night nodes are identical apart from ids, frame names and theme.

**Structure.** The `.pen` is valid JSON. 2,364 nodes, no duplicate ids, no image assets, no unknown variables. Frames on each page do not overlap.

**Previews.** HTML regenerated from the Pencil JSON is byte-identical to the supplied `_html`. All 28 re-rendered PNGs are pixel-identical to `screens/` and `screens/night/`. The rebuilt contact sheet is pixel-identical to `selected-screens-contact-sheet.png`.

**Skills.** emil-design-eng, break-ui, mobile-native and improve-ui informed the radius, target, safe-area and worst-case checks. review-animations and animation-performance do not apply to a static Pencil design.

## Evidence

- `raw/proposal-start.md5`, `raw/proposal-end.md5`, `raw/existing-sha256-check.txt`
- `raw/structure.txt`, `raw/measure.json`, `raw/text-contrast.txt`, `raw/readings-compare.txt`
- `raw/preview-compare.json`, `raw/break-ui.json`, `raw/routine-picker-keys.json`
- `images/sel-13-delete-account-night.png`
- `images/break-sel-09-version-picker.png`
- `images/break-sel-12-settings.png`
- `images/routine-picker-as-supplied.png`
