# Red Prayer Book benefits onboarding audit

- **Audited:** Sunday Dec 27, 2026, 7:37 PM to 7:38 PM ET.
- **File:** `/workspace/redprayerbook-mascot-onboarding-proposal/red-prayer-book-onboarding-mascot.pen` (md5 `34b973ca8b8e18cd212a944ef39db978`).
- **Backup:** `red-prayer-book-onboarding-mascot.before-benefits.pen` (md5 `648533839e9e30ef8d63c067122a1366`).
- **Approved reference:** `/workspace/redprayerbook-benefits-proposal-v2/`.
- **Evidence:** `/workspace/redprayerbook-benefits-audit-evidence/`.
- **Mode:** read-only. Nothing in the proposal folder or any other design folder was edited.

**Verdict: PASS**

The benefits screen is in the requested place on both pages, every progress bar now has 12 segments with the right filled count, and the benefits screen matches the approved reference in light and night. Existing screens were not altered beyond the progress update and the renumbering. The remaining items are latent or archival.

## Punch list

### MUST

None.

### SHOULD

**S1. A longer billing line will run off the screen.**
- Screen/frame: `onb-11-benefits` and `onb-11-benefits-night`.
- Nodes: `f-ben77` / `f-ben159` "Billing Terms Placeholder" and `t-ben76` / `t-ben158` "[Placeholder: cancel anytime / billing terms]".
- Problem: the text node has no width, so it stays on one line. The current placeholder is 217 pt wide and fits. A realistic filled line, "Annual donation renews automatically until cancelled in your store account settings", measures 414 pt and extends from x = -4 to x = 411 on the 390 pt frame. The frame clips it. Evidence: `images/worst-billing-long.png`.
- Fix: keep the placeholder text. Set `f-ben77` width to `fill_container` with `justifyContent: center`, and set `t-ben76` width to `fill_container`, `textAlign: center`, and a wrapping text growth mode. Do the same on the night frame. With wrapping, the same test line takes two lines and leaves 68 pt between the groups and the footer.

**S2. Back, Not now, and the footer links are smaller than 44 pt.**
- Screen/frame: `onb-11-benefits` and `onb-11-benefits-night`.
- Nodes: `t-ben14` "‹ Back" (36 × 19 pt), `t-ben15` "Not now" (51 × 19 pt), `t-ben80` footer links (one 303 × 15 pt line). Night: `t-ben96`, `t-ben97`, `t-ben162`.
- Problem: these are bare text nodes. The Vellum house rule from the earlier audits is a 44 pt minimum target. Continue is fine at 344 × 48 pt (`f-ben79`).
- Fix: wrap Back and Not now in frames with `height: 44` and `min` width 44, centered vertically, and keep the text where it is by reducing the frame's top padding by the same amount. Split `t-ben80` into three link frames, Terms, Privacy, and Restore, each 44 pt tall. This adds hit area without changing the approved look. The neighboring donation screens use the same 19 pt Back, so apply the same pattern there if the flow is built out.

### OPTIONAL

**O1. The benefits header sits slightly higher and wider than its neighbors.**
- Screen/frame: `onb-11-benefits`, `onb-11-benefits-night`.
- Nodes: the frame itself, `padding: [20, 22, 18, 22]`, and `f-ben17` "Progress Segments".
- Problem: the progress bar is at y = 48 and spans x = 23 to 367. On 10 Donation Social Proof it is at y = 56 and spans x = 25 to 365. On 12 Donation Plan Selection it is at y = 54. Continue is 48 pt tall here and 50 pt on the neighbors. This is the approved benefits layout, so it is not a fidelity error.
- Fix: only if the sequence should feel uniform, set the frame padding to `[24, 24, 22, 24]`, change the row text width from 289 to 285, and set `f-ben79` height to 50. Leave it as is if the approved reference should stay exact.

**O2. Safe-area clearance is tight.**
- Screen/frame: `onb-11-benefits`, `onb-11-benefits-night`.
- Nodes: `f-ben18` "Progress Header" starts at y = 21. `t-ben80` ends at y = 825 of 844.
- Problem: the mockup draws no status bar or home indicator. An iPhone status bar or Dynamic Island needs about 47 to 59 pt at the top, and the home indicator needs about 34 pt at the bottom. The other onboarding frames have the same omission.
- Fix: when this is handed to development, add the top and bottom safe-area insets to the frame padding. On the Pencil frame, mark the insets with a guide layer so the 74 pt gaps above and below the benefit groups are known to absorb them.

**O3. The unfilled progress segment is faint.**
- Screen/frame: every frame with "Progress Segments". On benefits, `r-ben13` "Seg 12".
- Problem: the unfilled fill is `$rule`, which is 1.41:1 against light paper and 1.72:1 against night paper. The UI contrast target is 3:1. The filled segments pass at 7.12:1 light and 6.81:1 night.
- Fix: if the track should be visible as a control, give unfilled segments a darker value such as `#8C7A60` on light and `#7A6A58` on night, in one shared variable. This is the existing house treatment on all screens, so it is optional.

**O4. Older previews and notes still show the 11-step sequence.**
- Screen/frame: `mascot-onboarding-contact-sheet.png` (Dec 20), `screens/01-opening-mascot*.png`, `screens/05-*`, `screens/07-*`, `screens/08-*`, `screens/09-*`, and `PROPOSAL.md`.
- Problem: the contact sheet and the Dec 20 mascot previews still show 11 segments and "STEP 1 OF 11", "STEP 7 OF 11", "STEP 8 OF 11". The contact sheet notes still say "dense donor cards (Steps 10–11)" and "First-Launch Home (Step 12)". `PROPOSAL.md` still says the benefits screen is excluded. These files are dated Dec 20 and describe the mascot placement work, so they read as archival.
- Fix: add one line to `PROPOSAL.md` saying these images predate the benefits insertion, or re-export the mascot previews from the current Pencil file.

**O5. Internal ids and one asset filename keep the old numbers.**
- Screen/frame: `onb-11-donation-plan`, `onb-11-donation-plan-night`, `onb-12-first-launch-home`.
- Problem: the visible names are correct ("12 · Donation Plan Selection", "13 · Landing: First-Launch Home Tip"), but the ids still say 11 and 12. The landing image path is `./previews-onboarding/12-first-launch-home.png`. The file exists and is unchanged.
- Fix: leave the ids, since stable ids are useful. If a cleanup is wanted, rename the asset to `13-first-launch-home.png` and update the fill url on `onb-12-first-launch-home`.

**O6. Benefit rows use a fixed 289 pt text width.**
- Screen/frame: `onb-11-benefits`, `onb-11-benefits-night`.
- Nodes: the nine row texts, for example `t-ben27`.
- Problem: at the designed 390 pt width they fit. If the same frame is narrowed to 320 pt, the rows extend to x = 352 and the footer falls below the 568 pt height.
- Fix: set the row text width to `fill_container` so rows shrink with the frame. Only needed if a smaller device layout is added.

## Senior's claims

| # | Claim | Result |
|---|---|---|
| 1 | Light order is 10 Donation Social Proof, 11 Benefits, 12 Donation Plan Selection, 13 Landing. | Confirmed. Frames sit at x = 1386, 1848, 2310, 2772 on row 2, with arrows `p-a3`, `p-ben82`, `p-a5` between them. |
| 2 | Night page has 11 Benefits (Night) before 12 Donation Plan Selection (Night). | Confirmed. `onb-11-benefits-night` at x = 1386, `onb-11-donation-plan-night` at x = 1848. The night page still has no social-proof variant, as before. |
| 3 | Progress segments went from 11 to 12. | Confirmed on all 18 frames that have a progress bar. |
| 4 | The benefits screen keeps the small cross and has no mascot. | Confirmed. `t-ben19` is the ✠ cross at 22 pt. Neither benefits frame contains an image. |
| 5 | Billing and footer stay placeholders. | Confirmed. |

## Structural diff

Both files parse as valid JSON. Node count went from 557 to 738. No nodes were removed. There are no duplicate ids. All 13 image references resolve. All color variables resolve. No phone frames overlap on either page.

Added:
- Light: label `t-ben1` "STEP 11 · BENEFITS", frame `onb-11-benefits` (81 nodes), arrow `p-ben82` "Arrow R2-5".
- Night: label `t-ben83` "NIGHT · STEP 11 · BENEFITS", frame `onb-11-benefits-night` (81 nodes).
- One "Seg 12" rectangle on each of the 16 existing progress bars (`r-ben164` through `r-ben179`).

Changed on existing nodes:
- Step counters "OF 11" became "OF 12" on `t-f`, `t-62`, `t-6t`, `t-am`, `t-bf`.
- `t-5p` row label now ends "(STEPS 7 TO 13)".
- Light plan selection moved right by 462 pt and was renamed to step 12. Landing moved right by 462 pt and was renamed to step 13. Arrow `p-a5` moved with them and became "Arrow R2-6".
- Night plan selection moved right by 462 pt and was renamed to step 12. The night page name became "Night Vellum Variants (5)".

Unintended changes to existing screens: none. After removing the new Seg 12 and reverting the counters, every existing screen interior is identical to the backup. Mascot placements on 1, 5, 7, 7b, 8, and 9, including the night variants, keep the same image paths and sizes. Copy, layout, and colors on those screens are unchanged.

The Pencil file has no prototype or navigation links. Visible frame names, canvas labels, and step counters are consistent with the new order. The only stale numbering is in internal ids and the landing asset filename (O5).

## Progress

| Frame | Segments | Filled |
|---|---|---|
| 01 Opening, light and night | 12 | 1 |
| 02 Hours | 12 | 2 |
| 03 Prayers | 12 | 3 |
| 04 Calendar | 12 | 4 |
| 05 Reminders, light and night | 12 | 5 |
| 06 Connect Account | 12 | 6 |
| 07 Name and 07b empty | 12 | 7 |
| 08 Success | 12 | 8 |
| 09 Generosity, light and night | 12 | 9 |
| 10 Donation Social Proof | 12 | 10 |
| 11 Benefits, light and night | 12 | 11 |
| 12 Donation Plan Selection, light and night | 12 | 12 |

06b Create Account Sheet and 13 Landing have no progress bar, as before.

All segments are `fill_container` wide, 2 pt tall, with a 4 pt gap. Measured width is 24.7 pt on the existing frames and 25 pt on benefits. Every bar ends inside its frame's content width. No overflow was measured on any of the 20 frames.

## Benefits fidelity

Light and night match the approved reference:
- Headline "Everything you need for / daily prayer".
- Subtitle "Donations support the Red Prayer Book".
- PRAYER & THE HOURS: All seven canonical hours, tracked daily. Complete prayers of the book and printed pages. Personal prayer intentions and saved bookmarks.
- CALENDAR & SCRIPTURE: Orthodox calendar, daily saints, and fasting guide. Daily Scripture readings and full Bible reader. Gentle reminders for morning, midday, and evening.
- YOUR SUPPORT: All prayers stay available to everyone. Calendar and Scripture stay available to everyone. Donations support the app.
- Continue: `#9B1C1C` light, `#E08A7E` night, sampled from the supplied PNGs.
- Billing: "[Placeholder: cancel anytime / billing terms]".
- Footer: "Terms [placeholder] | Privacy [placeholder] | Restore [placeholder]".

The Pencil layout repeats the approved HTML values: padding 20 22 18 22, the same type sizes, group padding 11 14, 16 pt check badges, and a 48 pt Continue. Pixel comparison of the supplied benefits PNGs against the approved PNGs differs on 0.33% of pixels, limited to small check-glyph rasterization and the footer line. The night benefits frame is the same structure as light, with night colors.

## Preview correspondence

I copied `_render_pen.py` into the evidence folder and changed only its output directory. The five HTML files it produced are byte-identical to `_html/pen-*.html`.

Rendered at 1x, `donation-sequence-light.png`, `donation-sequence-night.png`, and `row2-light.png` are pixel-identical to my re-render. The 2x benefits PNGs differ from my 2x re-render only in font rasterization. The same difference appears when I re-render the approved reference HTML, so it comes from this machine's renderer. The supplied benefits PNGs also match the approved reference at 99.7%.

I viewed `11-benefits.png`, `11-benefits-night.png`, both approved references, `donation-sequence-contact-sheet.png`, `donation-sequence-light.png`, `donation-sequence-night.png`, `row2-light.png`, and `mascot-onboarding-contact-sheet.png`.

## Design QC

- Clipping and collisions: none on the benefits screen or the donation sequence in either theme. The gaps above and below the benefit groups are both 74 pt.
- Alignment: the header, groups, and Continue share the same left edge at x = 23. The heading is centered. Night and light benefits geometry is identical.
- Contrast: body ink on paper 15.06:1 light and 14.35:1 night. Secondary ink 7.28:1 and 7.71:1. Rubric labels on the group fill 6.52:1 and 5.93:1. Continue label 7.51:1 and 6.81:1. All text passes WCAG AA. The unfilled progress track is O3.
- Touch targets: Continue is 344 × 48 pt. Back, Not now, and footer links are under 44 pt (S2).
- Safe area: O2.
- Night consistency: the night benefits frame uses the same night palette as the other night frames. Like those frames, it stores hex values rather than variables.
- Spacing rhythm: O1.
- break-ui: the filled billing line overflows (S1). Filled footer labels such as "Terms of Service | Privacy Policy | Restore Previous Purchases" fit at 280 pt. A 320 pt frame would overflow the fixed-width rows (O6).
- mobile-native: the relevant points are the 44 pt targets and safe-area insets above. Press feedback, hover gating, and viewport meta tags cannot be judged in a static Pencil file.
- improve-ui: no supported finding. The only layout difference from neighbors is the approved benefits reference itself.
- review-animations and animation-performance do not apply. This is a static Pencil design with no motion.

## Integrity

The start and end md5 snapshots of the whole proposal folder (54 files) are identical. The current Pencil file is `34b973ca8b8e18cd212a944ef39db978` and the backup is `648533839e9e30ef8d63c067122a1366`.

## Not verified

- The file was not opened in the Pencil app. Layout was measured from an HTML rendering of the JSON.
- No device was used for safe-area or touch behavior.
