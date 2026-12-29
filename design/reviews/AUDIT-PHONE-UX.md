# Red Prayer Book selected screens: phone UI/UX review

- **Proposal:** `/workspace/redprayerbook-selected-screens-proposal/red-prayer-book-selected-screens.pen`
- **Pencil md5 at start and end:** `e8925cc438445e93806b5478540bf125`. The file is unchanged.
- **Chosen routine:** layout B, `sel-01b-routine-choose` "Choose From the Book".
- **Lens:** Emil design engineering, Apple design, and mobile-native phone behavior.
- **Mode:** read-only. The earlier `AUDIT-SELECTED-SCREENS.md` was left unchanged.

**Verdict: PASS**

No MUST defects. The chosen routine connects into pray-the-rule, the main controls are reachable, and account deletion is confirmed. The issues below are real phone-app gaps, but none makes a primary flow unusable or unsafe.

Light and night geometry match. Night node ids are the light ids' counterparts in `raw/phone-night-ids.json`.

## Ranked punch list

### MUST

None.

### SHOULD

**1. Screen chrome sits inside the status bar and home-indicator zones.**
- Screen/frame: all chosen screens, light and night.
- Node: `f-l209` "Top Bar" and `f-l207` "Back" on sel-01b; `f-l232` "Button Pray this rule"; `f-l437` "Top Bar" and `f-l502` "Button Return to the day's prayers" on sel-06; `f-l289` "Continue Bar" on sel-02; tab bars `f-l392`, `f-l645`, `f-l833`; `f-l413` "Button Delete note"; `f-l690` "Version Sheet"; `t-l1017` on sel-12.
- Measured problem: on a 390 × 844 iPhone the content band is about y = 47 to 810. Dynamic Island models need about 59 pt at the top. Top bars start at y = 25, and at y = 17 on sel-06 and sel-07. That puts 22 to 30 pt of each top bar in the status-bar zone. "Pray this rule" runs y = 775 to 827, 17 pt into the home-indicator zone. "Return to the day's prayers" is the same. The sel-02 continue bar ends at 831.6. Tab bars end at 829. Delete note ends at 819. The version sheet ends at 836. The sel-12 footer ends at 827.4.
- Fix: pad every screen body by the device safe-area insets. Start top bars at or below 47 pt, and 59 pt on Dynamic Island phones. Keep primary buttons and the tab bar above y = 810. On sel-01b, the 48 pt spacer `f-l230` can absorb the Face ID inset; on Dynamic Island phones, let the rule list scroll. In the build, use `viewport-fit=cover` and `env(safe-area-inset-*)`.
- Evidence: `images/phone-safe-area-01b.png`, `images/phone-safe-area-06.png`

**2. The version sheet and the delete dialog have no scrim.**
- Screen/frame: `sel-09-bible-version-picker`, `sel-13-delete-account`
- Node: `f-l690` "Version Sheet" over `f-l745` "Underlying Screen"; `f-l1130` "Delete Account Dialog" over `f-l1131` "Underlying Screen"
- Measured problem: both overlays are `$paper2` on a fully lit background of the same color. The dialog's lower edge cuts through "[Donation status]". The background still looks tappable. The delete choice itself is clear: outlined "Delete account" `f-l1127` (310 × 50) and filled "Keep my account" `f-l1129` (310 × 50), 10 pt apart.
- Fix: add a full-frame dimming scrim between the underlying screen and the overlay. Keep the sheet radius 32 and the dialog radius 28.
- Evidence: `images/sel-13-delete-account-night.png`

**3. The reorder grip on layout B is 18 × 18 pt.**
- Screen/frame: `sel-01b-routine-choose`
- Node: `p-l119`, `p-l129`, `p-l139`, `p-l149`, `p-l159` "Grip"
- Measured problem: each grip is an 18 × 18 path with no hit wrapper. The remove controls are fine at 44 × 44 (`f-l126` and siblings).
- Fix: wrap each grip in a 44 × 44 hit frame, using the row's 48 pt height, and keep the 18 pt icon centered in it.

**4. "All sections ›" on layout B is 18 pt tall.**
- Screen/frame: `sel-01b-routine-choose`
- Node: `t-l227` "All" in `f-l228` "Add Head"
- Measured problem: the link is 73.8 × 18 pt.
- Fix: wrap it in a 44 pt hit frame, the same pattern as `f-l174` "Hit Add".

**5. Segmented controls are 40 pt tall.**
- Screen/frame: `sel-01b-routine-choose`, `sel-06-readings-new`, `sel-07-readings-old`, `sel-10-bible-history`
- Node: `f-l214`, `f-l216`, `f-l218` in `f-l219` "Rule Switch"; `f-l442`, `f-l444`; `f-l525`, `f-l527`; `f-l759`, `f-l761`, `f-l763`
- Measured problem: each segment is 40 pt tall. The parent switch is 48 pt with 4 pt padding. Adjacent segments are 4 pt apart.
- Fix: extend each segment's hit area through that padding so the tappable height is 48 pt, without changing the 40 pt visual capsule.

**6. The note editor has no keyboard plan, and its title field is short.**
- Screen/frame: `sel-05-note-editor`
- Node: `t-l405` "Note Title Field", `t-l408` "Hint", `f-l409` "Note Body Field", `f-l413` "Button Delete note"
- Measured problem: the title field is 348 × 32.2 pt. The body placeholder is 15 pt. The body field is 538 pt tall and Delete note sits at y = 771 to 819. No keyboard state is shown. An iPhone keyboard of about 300 pt would cover Delete note and most of the lower body field. A 15 pt editable field would also make iOS Safari zoom.
- Fix: give the title field a 44 pt hit height. Set editable body text to at least 16 pt. Show or specify a keyboard-open layout in which the body field shrinks, Done stays in the top bar, and Delete note is hidden or moved above the keyboard.

**7. Off-state toggles are below 3:1.**
- Screen/frame: `sel-11-settings-signed-out`, `sel-12-settings-signed-in`, `sel-13-delete-account`
- Node: `f-l887`, `f-l967`, `f-l1069` "Night Vellum Toggle"
- Measured problem: the off track `$rule2` on `$paper2` is 1.66:1 light and 1.91:1 night. The knob is 1.81:1 and 2.20:1. The hit wrappers are 50 × 44.
- Fix: give the off track a boundary of at least 3:1 against the card.

**8. Daily readings say the passage continues below, then show other content.**
- Screen/frame: `sel-06-readings-new`, `sel-07-readings-old`
- Node: `t-l496` and `t-l579` "The reading continues in full below."; `f-l500` and `f-l583` "Other Calendar"
- Measured problem: after that line there is a 27 pt spacer on sel-06 and a 53 pt spacer on sel-07, then the other-calendar card and the return button. Nothing shows that the passage itself continues.
- Fix: either let the passage run to the bottom edge so it is visibly cut by the screen, or move the other-calendar card above the passage and keep the passage as the last scrolling content.

**9. Pray-the-rule still says the rule follows the book's order.**
- Screen/frame: `sel-02-pray-the-rule`
- Node: `t-l283` "The rule continues in the book's order"
- Measured problem: layout B lets the reader reorder and trim the rule. This line tells them the reading follows the book instead.
- Fix: change the line to "The rule continues in your order."

**10. The end of the rule has no way forward.**
- Screen/frame: `sel-03-pray-the-rule-end`
- Node: `f-l330` "Button Mark the rule as prayed", `t-l327` "Mark it as prayed, as on Home.", `f-l333` "Next Rule"
- Measured problem: the only exit is Back to "My prayer rule". Marking the rule as prayed has no shown result. "as on Home" refers to a Home screen that is not in this set. "Later today: Midday Prayer · p. 9" is a 310 × 18 text row, not a control.
- Fix: after marking, return to layout B or show a completed state with a Done button. Drop the Home reference, or name the destination that exists. If midday should be offered, make `f-l333` a 44 pt button.

**11. Empty and error states are missing.**
- Screen/frame: `sel-01b-routine-choose`, `sel-04-notes`, `sel-10-bible-history`, `sel-06-readings-new`, `sel-07-readings-old`, `sel-09-bible-version-picker`
- Node: `f-l224` "In This Rule", `f-l361` and the other note cards, `f-l789` "History Group", `f-l493` "Readings in Order", `f-l686` "Translations"
- Measured problem: every list is shown filled. There is no state for an empty rule, no notes, no history, readings that fail to load, or no translations yet.
- Fix: add one empty-state frame or a handoff note for each list, with one sentence and the next action. Keep notes private and keep translations as placeholders.

**12. Long filled-in values overflow.**
- Screen/frame: `sel-08-bible-reader`, `sel-09-bible-version-picker`, `sel-12-settings-signed-in`
- Node: `t-l614` and `t-l712` "Version"; `f-l653` "Translation 1" rows fixed at 56 pt; `f-l648` "Code" 58 × 32; `t-l930` "Email"; `t-l958` in `f-l960` "Value"
- Measured problem: the version pill has no width limit. Wrapped translation names overflow the 56 pt rows. An unbroken email is clipped. A long settings value collides with its label. Current placeholders fit.
- Fix: cap and truncate the version pill and the settings value, let translation rows grow, and allow the email to break or truncate.
- Evidence: `images/break-sel-09-version-picker.png`, `images/break-sel-12-settings.png`

### OPTIONAL

**13. The sheet grabber is faint.**
- Screen/frame: `sel-09-bible-version-picker`
- Node: `r-l678` "Grab"
- Measured problem: 40 × 5 pt, `$rule2` on `$paper2`, 1.66:1 light and 1.91:1 night. Close `f-l683` is 44 × 44 and Done `f-l689` is 340 × 52, so dismissal is still available.
- Fix: darken the grabber to at least 3:1 and give its grab area a taller hit region.

**14. The Add control on layout B does not read as a capsule.**
- Screen/frame: `sel-01b-routine-choose`
- Node: `f-l173`, `f-l182`, `f-l191` "Pill Add"
- Measured problem: radius 999, but the fill is `$paper2` with no stroke, the same as the card. The hit wrapper is 75.5 × 44.
- Fix: add a `$rule` stroke so the capsule is visible, or leave it as a text action and say so in the handoff.

**15. Reading-list rows are 24 pt tall.**
- Screen/frame: `sel-06-readings-new`, `sel-07-readings-old`
- Node: `f-l417` "Reading John 20.11-18" and the other reading rows
- Measured problem: each row is 318 × 24 pt.
- Fix: if a row opens that reading, make it 44 pt tall. If the list is only an index, say so in the handoff.

**16. Layout B offers both Back and Done.**
- Screen/frame: `sel-01b-routine-choose`, and settings `sel-11-settings-signed-out`, `sel-12-settings-signed-in`
- Node: `f-l207` "Back" and `f-l204` "Hit Done"; `f-l837` and `f-l841`; `f-l921` and `f-l925`
- Measured problem: both exits are 44 pt tall. It is not shown whether Back keeps edits.
- Fix: state that edits save immediately, or keep only Back.

**17. Parent screens for several back labels are not drawn.**
- Screen/frame: `sel-01b-routine-choose`, `sel-04-notes`, `sel-11-settings-signed-out`
- Node: `f-l207` Back "Prayers"; `f-l340` and `f-l837` Back "You"
- Measured problem: the labels are consistent with a Prayers tab and a You tab, but those parent screens are outside this set. Notes is not listed in settings.
- Fix: in the handoff, name the Prayers root and the You root, and confirm notes is reached from You.

**18. Pushed screens do not all keep the same chrome.**
- Screen/frame: `sel-04-notes`, `sel-10-bible-history`, `sel-11-settings-signed-out`
- Node: tab bars `f-l392` and `f-l833`
- Measured problem: notes and history keep the tab bar. Settings, also reached from You, does not.
- Fix: choose one rule for screens pushed from You.

**19. Delete note and Clear history are single taps.**
- Screen/frame: `sel-05-note-editor`, `sel-10-bible-history`
- Node: `f-l413` "Button Delete note", `f-l747` "Pill Clear"
- Measured problem: both are at least 44 pt. Neither has a confirmation or undo.
- Fix: offer undo after the action.

**20. The delete dialog's privacy line omits history.**
- Screen/frame: `sel-13-delete-account`
- Node: `t-l1125` "Dialog Note"
- Measured problem: it says notes stay on this device. `t-l1017` says notes and history stay on this device.
- Fix: add history to `t-l1125`.

**21. Signed-out settings has no Terms of use row.**
- Screen/frame: `sel-11-settings-signed-out`
- Node: `f-l914` "Settings Group"
- Measured problem: signed-in settings has `t-l995` "Terms of use".
- Fix: add the same row.

**22. Tab labels are 10 pt.**
- Screen/frame: `sel-04-notes`, `sel-08-bible-reader`, `sel-10-bible-history`
- Node: `t-l378` "HOME" and the other tab labels
- Measured problem: 10 pt uppercase. The tab targets themselves are 67.6 × 52.
- Fix: if Dynamic Type is supported, let these labels grow and keep the tab bar from clipping them.

**23. Unfilled prayer progress is faint.**
- Screen/frame: `sel-02-pray-the-rule`
- Node: `r-l247` to `r-l250`
- Measured problem: `$rule` on `$paper` is 1.41:1 light and 1.72:1 night.
- Fix: strengthen the unfilled track, or rely on "Prayer 1 of 5".

**24. Reorder has only a drag gesture, and the reminder time has no edit affordance.**
- Screen/frame: `sel-01b-routine-choose`
- Node: `p-l119` "Grip", `f-l201` "Reminder Row"
- Measured problem: reorder is drag only. The reminder row is 348 × 50 and shows 7:00 AM with a toggle, but no way to change the time.
- Fix: add a non-drag reorder action for accessibility, and either make the time tappable or point to Settings › Prayer reminders.

**25. Layout A is still in the file.**
- Screen/frame: `sel-01a-routine-day` and `sel-01a-routine-day-night`
- Node: canvas label `t-l1134` "1. PRAYER RULE: two layouts to choose from"; arrow label `t-l1137` "or"; Back `f-l6` "Home"
- Measured problem: layout A remains beside layout B. Its Back label is "Home", while layout B's is "Prayers".
- Fix: retire sel-01a and its night copy when the builder is ready, and update the canvas label.

## Touch-target measurements

Measured from the Pencil JSON. Wrappers are counted as the hit area.

| Control | Node | Hit area |
| --- | --- | --- |
| Back, layout B | `f-l207` | 86.6 × 44 |
| Done, layout B | `f-l204` | 61.4 × 44 |
| Rule segments | `f-l214`–`f-l218` | 110 × 40 inside 48 pt switch |
| Reminder toggle | `f-l200` | 50 × 44 |
| Reorder grip | `p-l119` | 18 × 18 |
| Remove | `f-l126` | 44 × 44 |
| Add | `f-l174` | 75.5 × 44 |
| All sections | `t-l227` | 73.8 × 18 |
| Pray this rule | `f-l232` | 348 × 52 |
| Next prayer | `f-l288` | 121.3 × 44 |
| Mark the rule as prayed | `f-l330` | 310 × 52 |
| Search notes | `f-l337` | 44 × 44 |
| Note rows | `f-l361` | 348 × 71 |
| New note | `f-l375` | 348 × 52 |
| Note title field | `t-l405` | 348 × 32 |
| Delete note | `f-l413` | 348 × 48 |
| Week days | `f-l449` | 46.6 × 58 |
| Reading rows | `f-l417` | 318 × 24 |
| Bible history icon | `f-l613` | 44 × 44 |
| Version pill | `f-l617` | 102 × 44 |
| Books / John 2 | `f-l620`, `f-l625` | 45 × 44, 48 × 44 |
| Sheet close | `f-l683` | 44 × 44 |
| Translation rows | `f-l653` | 310 × 56 |
| Sheet Done | `f-l689` | 340 × 52 |
| History rows | `f-l772` | 320 × 60 to 76 |
| History Clear | `f-l748` | 61 × 44 |
| Tabs | `f-l379` | 67.6 × 52 |
| Settings rows | `f-l862` | 320 × 52 |
| Sign-in buttons | `f-l848` | 318 × 46 |
| Delete dialog buttons | `f-l1127`, `f-l1129` | 310 × 50 |

Spacing: list rows meet at 1 pt dividers, which is normal for grouped lists. Tabs and week days are 2 pt apart. Segments are 4 pt apart. Remove and Add controls on layout B are 5 pt apart vertically. Dialog buttons are 10 pt apart. No adjacent targets overlap.

## Implementation-only motion recommendations

These are for the build. The static Pencil file is not marked down for lacking motion.

| Before | After | Why |
| --- | --- | --- |
| No press state on buttons, pills, tabs or rows | `:active` / pointer-down `transform: scale(0.97)` | Feedback starts when the finger lands |
| Unspecified press timing | `transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1)` | Press feedback stays in the 100–160 ms range |
| Animating width, height or padding | Animate only `transform` and `opacity` | Avoids layout and paint during motion |
| `ease-in` | `ease-out` for presses and entries | `ease-in` delays the first response |
| UI motion longer than 300 ms | Keep UI motion at or under 300 ms. Sheets and the dialog may use up to 300 ms as well | Keeps the interface feeling immediate |
| Sheet appearing in place | Sheet enters and leaves along the bottom edge with `translateY` | Same path in and out |
| Dialog scaling from a trigger | Dialog stays centered | Modals are not anchored to a trigger |
| Motion left on for reduced motion | When reduced motion is on, use no motion | Follows this review's handoff rule |
| Hover styles on touch | Gate hover with `@media (hover: hover) and (pointer: fine)` | Touch should not leave a stuck hover |
| Default browser tap flash | `-webkit-tap-highlight-color: transparent`, plus the scale press state | The designed press state replaces the flash |
| Reorder drag with no tracking rule | Track the grip 1:1 and settle with a spring on release | The row stays under the finger |

## What was verified

- The Pencil md5 was `e8925cc438445e93806b5478540bf125` at the start and at the end.
- Layout B is the chosen routine. "Pray this rule" leads to sel-02, and sel-02 and sel-03 return to "My prayer rule". The morning order matches across 01b, 02 and 03.
- Tab bars on notes, Bible, the version picker and history use the same five tabs. You is selected on notes. Bible is selected on the Bible screens.
- Back labels: Prayers, My prayer rule, You, Things on my mind, Calendar, Bible.
- The version sheet has a grabber, a 44 pt close, and a 52 pt Done. The delete dialog confirms the destructive action and makes Keep my account the filled button.
- Most hit areas meet 44 pt once wrappers are counted.
- Light and night layouts match.
- The preview images for the chosen flow were viewed in light and night.
- Safe-area judgment uses the usual 390 × 844 iPhone insets. It was not checked on a physical phone.

## Evidence

- `raw/phone-targets.json`
- `raw/phone-safe-areas.txt`
- `raw/phone-spacing.txt`
- `images/phone-safe-area-01b.png`
- `images/phone-safe-area-06.png`
- `images/sel-13-delete-account-night.png`
