# Red Prayer Book redesign: stage 1 plan (prototypes only)

**Status:** waiting for Andy's pick. The app's real code isn't touched: nothing was committed, pushed or published.
**Workflow:** emil-build-workflow stage 1, using animation-vocabulary (names below), pick-ui-library and prototype (3 variants behind the standard picker).
**Scope this round:** Home, Prayer Book list, Prayer reading and Calendar at 390, 768 and 1440. Bible and You open a labelled "outside this round" stub.

## Where things are
| | Path |
| --- | --- |
| Picker (flip with 1/2/3, ←/→; R replays) | `prototype/index.html`. Serve the folder (`python3 -m http.server` in `prototype/`) and open `/index.html` |
| Variants (standalone) | `prototype/vellum.html`, `prototype/iconostasis.html`, `prototype/rule.html` (use `#home`, `#prayers`, `#prayer/<slug>`, `#calendar`) |
| Real app content | `prototype/data.js`, generated read-only from `lib/prayers.ts` (70 prayers, 12 sections, full text) and `lib/canonicalHours.ts` on `boilerplate/expo-app` |
| Shared logic | `prototype/common.js` (fasting rules from `lib/fasting.ts`, Julian −13 shift, routing) |
| Screenshots | `shots/<variant>/NN-screen-{390,768,1440}.png`, plus `01b-home-bottom` (proves the tab-bar fix), `02b-prayers-search` and `04b-calendar-day` |
| Comparison boards | `shots/compare-{home,prayers,prayer,calendar,calendar-day,home-bottom}.jpg` |
| Current state | `CURRENT-STATE.md` |

"Now" is fixed at Wed 18 Nov 2026, 10:46 PM (Vespers, Nativity Fast day 4 of 40), so the shots can be reproduced. Add `?live` to use the real clock.
**Data honesty:** prayer text, hours and fasting are the app's own. The app's calendar saints and readings are generated placeholders, so they're labelled **[sample]**. The only feasts shown are the Presentation of the Theotokos (21 Nov), from the app's own Great Feasts list, and St Nicholas (6 Dec), from its saint page. The St Nicholas icon is a low-res crop from a screenshot; the real build would use `assets/images/saint-nicholas.png`.

## The three directions
| # | Variant | Axis | When it's the right choice | Its cost |
| --- | --- | --- | --- | --- |
| A | **Vellum**, liturgical manuscript | Typography over chrome: no cards, a single text column, rubrics in red | The app should feel like the printed red book: reading first, reverent, timeless | Bright at night unless we add a "night vellum"; small caps and drop caps take extra RN work; least "app-like" |
| B | **Iconostasis**, modern dark iconographic | Imagery and panels on dark: cards with real spacing, a two-pane layout on desktop | Keep today's onyx/crimson/gold identity but calm it down; good for night prayer | Still card chrome; gold and crimson need policing to stay restrained; closest to today, so the least fresh |
| C | **Daily Rule**, quiet hours-first focus | Interaction model: home is a timeline of the hours with a check-off rule; calendar becomes an agenda | Andy wants the app to help keep a daily rule of prayer, not just hold texts | Adds a new feature (rule state, which prayer belongs to each hour); "3 of 7 kept" can feel like gamification; least iconographic |

### A · Vellum
- **Idea:** the page is the interface. Warm vellum, black ink, red rubrics (the real liturgical convention), and ✠ ornaments as section breaks. Prayer lists read like a book's table of contents, with dotted leaders and page numbers. Calendar day details appear inline under the grid, with no sheet.
- **Type:** EB Garamond throughout: 20.5px/1.62 reading, small caps for labels, old-style figures, red drop cap. (Cardo is the fallback for Greek-heavy texts.)
- **Palette:** paper `#F5EFE3`, ink `#1F1A16` (15:1), secondary `#574C42` (7.3:1), rubric `#9B1C1C` (7.1:1), rules `#D8CAB2`.
- **Desktop:** 260px contents sidebar, a 640px text column, and a 280px "marginalia" column that holds the hour and the fast.
- **Motion:** row *press feedback* as a tint (no scale on full-width rows), *press/tap feedback* scale(.97) at 160ms ease-out on icon buttons; sections use an *accordion/collapse* (240ms ease-out); the day entry *fades in* (200ms) when a day is tapped; hour names switch the verse instantly (high *frequency of use*). Page transitions stay native (*direction-aware transition*). No *idle animation*. *Reduced motion* removes everything.

### B · Iconostasis
- **Idea:** today's brand, done with restraint. Onyx surfaces, crimson only as fills for the selected state or the primary button, gold only for small accents and rubrics. The icon leads the home page. Reading uses a calm dark mode (Literata, warm ivory on onyx, 1.75 leading, 34em measure).
- **Type:** Cormorant Garamond for display (24px and up only), Literata for reading, Hanken Grotesk for UI labels (12.5px or more, sentence case, which fixes the 10px uppercase).
- **Palette:** bg `#111013`, surfaces `#19161B`/`#221E24`, text `#EDE4D5` (15:1), secondary `#B4A998` (7.7:1), gold `#CDAA57` (8.6:1), crimson `#8B0E1A` with `#F6ECDD` on it (8.3:1). This fixes the current black-on-crimson label (2.0:1).
- **Desktop:** a top nav, then a 7/5 two-column home. Prayers and Prayer are one *master-detail* view (list left, reading right). The calendar grid sits beside a persistent day panel.
- **Motion:** the *hour strip* has a sliding crimson pill (*layout animation*, 260ms ease-out; in RN an *interruptible* critically damped *spring* with no *bounce*) and a *crossfade* of the hour body. The day opens in a **bottom sheet** (*slide in*, 420ms `cubic-bezier(.32,.72,0,1)`, scrim *fade*, *swipe to dismiss* with *velocity*, *rubber-banding* at the top); the segmented control's pill slides (240ms); *press feedback* scale(.97); the desktop pane *crossfades* (220ms).

### C · Daily Rule
- **Idea:** the app as a companion through the day. Home leads with the current hour; the seven canonical hours form a vertical timeline, each paired with one prayer from the book, and each can be checked as kept. Prayer Book is a flat, searchable index with jump chips and sticky section headers (no accordions). The calendar is a mini-month plus an agenda list.
- **Type:** Newsreader (optical sizes) for text, IBM Plex Sans for UI.
- **Palette:** stone `#F6F5F1`, white cards, ink `#1C1B19`, secondary `#5E5C57` (6.1:1), one accent `#A3172A` (7.1:1).
- **Desktop:** a 370px rail that always shows today's timeline next to a 720px column.
- **Motion:** the checkbox tick is a *line drawing* (220ms ease-out, plus a light haptic in RN); the progress bar *scales* on X (300ms ease-out); agenda rows use an *accordion* (240ms); the reading screen has a thin *scroll-driven animation* progress line; the segmented pill slides. The "now" node stays still (no *pulse*).

All three fix the **tab-bar overlap**: the bar is solid, and scroll content gets bottom padding of bar height + `safe-area-inset-bottom` + 24–40px (see each `01b-home-bottom-390.png`). On desktop the bar becomes a sidebar (A), a top nav (B) or a rail (C), with max widths. Measured: no horizontal overflow at 390/768/1440, no console errors, and every text pair is AA or better (most 7:1+).

## Recommendation
**A · Vellum**, with a "night vellum" (dark sepia) variant for Vespers and the Midnight Office. The reason is the product, not taste. It's a *prayer book* opened every day, often to read long texts, and Vellum gives the reading the most comfort and the least chrome. Red rubrics on vellum are what the app's name refers to. It also fixes the "everything is a crimson card" problem at the root. If Andy wants to keep today's dark identity, B is the safe evolution. C's rule check-off could come later as a feature inside either one.

## Library pick (React Native / Expo)
The curated list is web-first (motion, Vaul, Sonner, Virtuoso), so here's how it maps to RN:
| Need | Pick | Note |
| --- | --- | --- |
| Motion, springs, layout animations | **react-native-reanimated** (already installed) | The RN counterpart of *motion*; use `LinearTransition`/`FadeIn` layout animations and `useReducedMotion()` |
| Gestures | **react-native-gesture-handler** | For sheet swipe and the hour strip |
| Bottom sheet (B only) | **@gorhom/bottom-sheet** | Outside the curated list: Vaul is web-only. Keep velocity-based dismiss |
| Fonts | **expo-font** + `@expo-google-fonts/eb-garamond` (A) / `cormorant-garamond`, `literata`, `hanken-grotesk` (B) / `newsreader`, `ibm-plex-sans` (C) | Remove the unused Inter |
| State | **zustand** (already installed, and on the list) | Rule check-offs and reading size persist through the existing AsyncStorage store |
| Safe areas and the tab bar | react-native-safe-area-context + `useBottomTabBarHeight()` | The overlap fix |
| Haptics (C) | expo-haptics | |
| Long lists | Built-in `SectionList` | 70 prayers doesn't need virtualization |

RN caveats: there's no `::first-letter`, so the drop cap is a separate `Text`. Small caps use `fontVariant: ['small-caps']`; verify on Android, with uppercase at 0.06em tracking as the fallback. Tabular figures use `fontVariant: ['tabular-nums']`.

## How the chosen variant reaches the app (only after Andy approves a plan and a variant)
A cloud agent PR against `boilerplate/expo-app`, on a new branch (e.g. `design/<variant>`), never pushed to main or merged by us:
1. `theme/`: new color, type and spacing tokens (plus night tokens for A); load fonts in `app/_layout.tsx`; drop Inter.
2. Tab bar: a solid `tabBarStyle` in `app/(tabs)/_layout.tsx`, with every tab's ScrollView padding = `useBottomTabBarHeight() + 24`.
3. A `<Page>` container with breakpoints from `useWindowDimensions` (phone / 700 / 1100), giving the web build its max-width and sidebar or two-pane layout.
4. Rebuild Home, Prayers, `prayers/[slug]` and Calendar (incl. DaySheet/MonthGrid) on the new components. `lib/` data stays untouched, and placeholder calendar data is visibly labelled.
5. Motion per the variant spec above in Reanimated, with reduced motion respected.
6. Checks: `tsc`, a web export, screenshots at 390/768/1440 against these prototypes, then stage 3 (UI Auditor: animation-performance, break-ui, review-animations, mobile-native). Andy reviews and merges the PR himself.
Bible, You, Settings, Hours, Fasting, Saint and Onboarding follow in round 2 on the same tokens.

## Questions for Andy
1. Which direction: A, B, C, or a riff around one?
2. Light or dark by default? Do you pray mostly at night (would A need its night-vellum mode from day one)?
3. Should the calendar get real saints and readings (from an external Orthodox calendar source) in a later round, and should New or Old Calendar be the default?
4. Do you want C's "rule of prayer" check-off as a feature regardless of the look? If so, which prayer belongs to each hour?
5. Should Home keep St Nicholas every day, or show the saint or feast of the day once real calendar data exists?
6. Keep the page-curl BookView, or drop it?
