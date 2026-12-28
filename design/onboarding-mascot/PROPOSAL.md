# Red Prayer Book: Censer Mascot Onboarding Proposal

Status: Separate proposal for Andy Acevedo to review. Based on his 5:21 PM ET message sharing the censer mascot artwork to incorporate in the design, especially in onboarding.

No approved design files, `red-prayer-book-onboarding.pen`, project files on Andy's computer, benefits proposals, or app code were modified. The mascot is not given a name, and the supplied artwork is used as provided without redrawing or recoloring.

## Output Files

- Contact sheet (all proposed Light + Night screens): `mascot-onboarding-contact-sheet.png`
- Expression-to-screen map (all 9 supplied poses): `mascot-expression-map.png`
- Proposed screen previews (`screens/`):
  - `screens/01-opening-mascot.png` (Light) and `screens/01-opening-mascot-night.png` (Night)
  - `screens/05-reminders-mascot.png` (Light) and `screens/05-reminders-mascot-night.png` (Night)
  - `screens/07-name-prefilled-mascot.png` (Light; same placement applies to `07b-name-empty`)
  - `screens/08-onboarding-success-mascot.png` (Light)
  - `screens/09-generosity-message-mascot.png` (Light) and `screens/09-generosity-message-mascot-night.png` (Night)
- Transparent preview sprites extracted from Andy's files (`sprites/`):
  - `sprites/mascot-main.png`
  - `sprites/r1c1-book-waving.png` through `sprites/r2c4-resting.png`

## Proposed Onboarding Placements (5 of 12 Steps)

The mascot appears on 5 milestone/conversational screens so it feels warm and intentional without crowding every step. On each proposed screen, it replaces the small decorative cross emblem above the headline (since the mascot itself wears the red cross finial), leaving all approved copy, controls, and buttons untouched and unobstructed.

| Step | Screen | Supplied Artwork & Sheet Position | Expression | Variants Previewed | Why It Fits |
|---|---|---|---|---|---|
| Step 01 | Opening Statement ("Keep the hours of prayer, wherever the day leads.") | `mascot-main.png` (standalone hero) | Happy closed curved eyes, gentle smile, rosy cheeks, right hand waving, rising smoke | Light + Night | Warm first greeting with generous open Vellum space above the headline. |
| Step 05 | Prayer Reminders ("Gentle reminders for the hours") | `mascot-expressions.png` — **Row 2, Col 4 (R2C4, bottom-right)** | Tilted reclining/asleep pose, peaceful closed eyes, gentle smile, resting head on right hand | Light + Night | Ties directly to the morning (7:00 AM) and evening (9:00 PM) prayer rhythm without feeling loud. |
| Step 07 | Your Name ("What should we call you?") | `mascot-expressions.png` — **Row 2, Col 1 (R2C1, bottom-left)** | Half-lidded side-glancing eyes, warm knowing smile, left hand on hip, right hand presenting outward | Light (applies to 07 prefilled & 07b empty) | Conversational, welcoming gesture for the one personal-introduction step. |
| Step 08 | Onboarding Success ("Congrats, you just took the first step.") | `mascot-expressions.png` — **Row 2, Col 3 (R2C3, bottom-middle-right)** | Big starry eyes with white sparkles, wide happy open mouth, hands at cheeks, four warm sparkles | Light | Direct emotional match for the setup-complete celebration moment. |
| Step 09 | Generosity Message ("The Red Prayer Book runs on Generosity") | `mascot-expressions.png` — **Row 1, Col 1 (R1C1, top-left)** | Happy closed curved eyes, gentle smile, holding a small red prayer book with a gold cross, right hand waving | Light + Night | Visually connects the mascot to the Red Prayer Book itself while keeping the generosity ask warm and dignified. |

### Onboarding Screens Kept Clean (No Mascot)

- **Steps 02, 03, 04 (Daily Hours, Prayers, Calendar & Scripture Previews):** Already anchored by full phone mockups of the real app UI; adding the mascot would compete with the product previews.
- **Step 06 & Sheet 06b (Connect Account / Create Account):** Functional authentication steps; best kept calm and uncluttered.
- **Step 10 (Donation Social Proof) & Step 11 (Donation Plan Selection):** Already card- and text-dense; adding a mascot would crowd the plan tiers and creator note.
- **Step 12 (Landing: First-Launch Home Tip):** Live liturgical home screen; keeping it quiet respects the reading/prayer focus.

### Remaining 4 Expressions on the Sheet (Not Used in Onboarding)

- **Row 1, Col 2 (R1C2) — Angry / steaming** (furrowed brows, gritted teeth, hands on hips, 4 steam puffs): Held out of onboarding; clashes with a quiet prayer app tone. Best reserved for stickers/reactions or skipped.
- **Row 1, Col 3 (R1C3) — Sad with tear** (drooping closed eyes, frown, single blue tear, drooping smoke): Held out of onboarding; optional later for an empty bookmarks or offline state if Andy wants it.
- **Row 1, Col 4 (R1C4) — Surprised / startled** (wide round eyes, open "O" mouth, hands on cheeks): Held out of onboarding; optional later for an unexpected sync/error notice, or skip.
- **Row 2, Col 2 (R2C2) — Unimpressed / flat** (flat half-lidded eyes, straight mouth, arms down): Held out of onboarding; better suited to stickers/reactions than prayer UI.

## White Background Handling (Light & Night Vellum)

Both supplied files (`mascot-main.png` and `mascot-expressions.png`) are opaque images on a pure white (`#FFFFFF`) background.

- **How these previews were made:** Because the character has solid dark ink outlines (`#1F1A16`) and warm cream interior tones (`#F5EFE3` / `#EEE5D4`), we removed **only** the exterior pure-white background via border flood-fill, plus the small enclosed pure-white gaps inside the left scrolled red handle loop, with a gentle 1px anti-aliased outer edge soften. Zero interior pixels (eyes, cheeks, cream body, red ornament, gold cross, or smoke) were recolored or redrawn.
- **Light Vellum (`#F5EFE3`):** Transparent cutouts blend cleanly onto Vellum paper with no white box or halo.
- **Night Vellum (`#1C1814`):**
  - `mascot-main.png` already has a built-in thin warm cream sticker border (`#FBF5EA`) in Andy's file. Keeping that rim while removing the outer `#FFFFFF` makes the character read cleanly on dark `#1C1814` paper because the cream rim separates the dark `#1F1A16` ink outline from the dark background.
  - The 8 poses in `mascot-expressions.png` do **not** have a built-in `#FBF5EA` sticker border. On Night Vellum (`05-reminders-mascot-night.png` and `09-generosity-message-mascot-night.png`), the cream body and red cross stay legible, though the dark ink outline sits directly against `#1C1814`.
- **Production recommendation:** Export true transparent PNGs (or vector SVGs) directly from the original artwork source, and decide whether to give the expression-sheet poses the same thin `#FBF5EA` sticker border as `mascot-main.png` (or place Night Vellum poses on a subtle warm Vellum medallion) so Light and Night look uniform.

## Open Questions for Andy

1. **Screen selection:** Do you approve placing the mascot on these 5 onboarding screens (Steps 1, 5, 7, 8, and 9) while keeping Steps 2–4, 6/6b, 10–11, and 12 clean?
2. **Expression swaps:** Are you happy with R2C4 (resting) on Step 5 Reminders, R2C1 (guiding) on Step 7 Name, R2C3 (excited) on Step 8 Success, and R1C1 (holding the red book) on Step 9 Generosity? (For example, Step 7 could instead use R1C1 or `mascot-main` if you find R2C1's side-glance too playful.)
3. **Replacing the small cross emblem:** On the 5 mascot screens, the mascot replaces the small decorative cross above the headline (since the mascot wears the red cross on its lid). Would you like to keep that clean swap, or keep the small cross alongside the mascot?
4. **Night Vellum outline consistency:** For production, should the expression-sheet poses get a thin `#FBF5EA` sticker rim on Night Vellum to match `mascot-main.png`, or stay rimless?
5. **Outside onboarding:** Would you like to use any poses inside the main app later (for example, R1C3 sad or R1C4 surprised on empty/offline states, or `mascot-main` on the You/Settings page), or keep the mascot mainly in onboarding?
6. **Unrelated open item (Benefits screen placement):** Your revised benefits screen (`/workspace/redprayerbook-benefits-proposal-v2/`) is ready with the donation wording you approved, and is still waiting on confirmation of whether to place it between Step 10 (Donation Social Proof) and Step 11 (Donation Plan Selection).

## Revision Update (5:30 PM ET Approvals)

Based on Andy's 5:30 PM ET review:
- Approved mascot placements on onboarding steps 1, 5, 7 (plus 7b empty fallback), 8, and 9 as shown.
- Approved replacing the small decorative cross above the headline on those steps.
- Added a thin `#FBF5EA` cream outline (visually matched to `mascot-main.png`) to the expression-sheet poses on Night Vellum screens:
  - Updated `screens/05-reminders-mascot-night.png` (R2C4 resting/asleep) using `sprites/r2c4-resting-night.png`.
  - Updated `screens/09-generosity-message-mascot-night.png` (R1C1 holding red book and waving) using `sprites/r1c1-book-waving-night.png`.
  - Archived earlier un-outlined night previews in `previous/`.
  - Added close-up before-and-after comparison at `night-outline-comparison.png` (with Step 1 Night as the reference) and updated `mascot-onboarding-contact-sheet.png`.
  - Light Vellum screens remain unchanged.
- Created combined Pencil file `red-prayer-book-onboarding-mascot.pen` (UTF-8 JSON, schema version 2.28) combining the approved onboarding frames with the approved mascot placements and outlined night poses. Relative image assets are placed beside the `.pen` in `mascot-assets/` (7 mascot PNGs) and `previews-onboarding/` (4 existing device/home preview PNGs). Original `red-prayer-book-onboarding.pen` is untouched, and the benefits screen is excluded.
