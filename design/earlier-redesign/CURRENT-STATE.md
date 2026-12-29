# Red Prayer Book: current state (read-only review, 18 Nov 2026)

Source: cloud agent run of `ispadesl1/redprayerbook`, branch `boilerplate/expo-app` (main holds only docs and mockups), plus a read of the app's source through the GitHub connector. Nothing in the repo was changed.

## Stack
- Expo SDK 54, expo-router 6, React Native 0.81, TypeScript. Portrait phone app with a web target.
- App code lives in `artifacts/red-prayer-book/` (screens in `app/`, data in `lib/`, tokens in `theme/`).
- State: Zustand + AsyncStorage. Motion: Reanimated (there's a `CurlingPage` / `BookView` page-curl component).
- Bible: bible-api.com (KJV), fetched live.
- Compose and Companion need the Express/Postgres/Anthropic API server in `artifacts/api-server/`.

## Content (what's real vs placeholder)
| Data | File | Status |
| --- | --- | --- |
| Prayers: 12 sections, 72 prayers, with book page numbers and rubrics (Trisagion, Creed, Psalm 50, Confession, Communion...) | `lib/prayers.ts` | **Real** text from the printed book |
| Canonical hours: 7 hours (Midnight Office → Vespers) with Greek names, verse, short and full prayer, intention | `lib/canonicalHours.ts` | Real app content |
| Fasting: Pascha computation, fast periods (Nativity Fast 15 Nov – 24 Dec etc.) and rules | `lib/fasting.ts` | Real logic |
| Calendar saints and readings | `lib/calendar.ts` | **Placeholder**: `buildSampleYear()` cycles 8 generic titles ("Holy Prophet of the Church") and 5 epistle/gospel refs; today is always "Feast of the Holy Cross" |
| Saint page | `app/saints/[id].tsx` | Only St Nicholas (feast 6/19 Dec) |
| Profile | `app/(tabs)/you.tsx` | Hard-coded ("Andy Acevedo", Friends 1, Following 1) |

## Current look
- Onyx `#0E0E10` page, crimson cards `#8B0E1A` / `#2A0A0E`, gold `#D4AF37` rules and headings, ivory `#F5EBDD` text.
- Headings use the generic `serif` (renders as Times/Liberation Serif), UI text uses system sans. Inter is loaded but never used.
- Labels are 10–11px bold uppercase with letter-spacing (tab bar, card headers).
- Every block is a bordered rounded card; most cards are crimson with gold borders, so nothing has priority.

## What the screenshots show (`current-shots/`)
- **01 Home (390):** Today's Prayer card with the St Nicholas icon, a purple "Current Hour" card, a gold "Fasting Today" card, then a 3×2 grid of crimson tiles. Four saturated colours (crimson, purple, gold, onyx) compete on one screen. The tile grid's second row is cut off by the tab bar. Lower down: prayer links, "Share", and badges.
- **01 Home (1440):** content stretches edge to edge; the tiles grow into 300px-tall crimson slabs with tiny 10px labels; the prayer card's text runs ~1000px wide.
- **02 Prayer Book:** search field, then 12 accordion cards. Inside, rows carry "Prayer"/"Responsive" pills that add noise; section icons are emoji-like glyphs in boxes. The tab bar covers the last card.
- **05 Prayer detail:** a decent start (serif body, rubric box), but body text is justified at 390 (rivers), the rubric is grey-on-crimson at low contrast, and at 1440 lines run ~1000px (≈180 characters), which is hard to read.
- **06 Calendar:** a 7-column month grid with 8px saint names that are unreadable at 390 and at 1440. The weekday header is a solid crimson bar. Fish glyphs mark fast days. The Old Calendar selected state is black text on crimson (fails contrast).
- **07 Day sheet:** a bottom sheet with placeholder saint ("Venerable Martyr of 2026"), readings and tone.
- **11 Bible reading:** a clean verse list, but the tab bar sits over verse 9 with no bottom padding.
- **13 You:** a hard-coded profile, compose and companion banners, a streak block and badges; many buttons go nowhere (QR, menu, Giving).
- **21 Hours:** the horizontal hour strip at the top is cut off at the right with no affordance; the full prayer is set entirely in italics, which tires the eye over long text.

## Problems to fix in any redesign
1. **Tab bar covers content** on phones (Home tiles, Prayer Book's last card, Bible verses). Needs bottom padding = tab bar height + safe-area inset.
2. **No max width on desktop**: everything stretches to 1440.
3. **Contrast**: the selected testament / Old Calendar label is black on crimson; the rubric is grey on dark crimson; 10px uppercase labels.
4. **No hierarchy**: every element is a crimson card with a gold border.
5. **Calendar** text is too small to read, and the data is placeholder.
6. **Dead buttons** (QR, menu, Giving, several tiles), placeholder saint names, hard-coded profile.
7. **Type**: generic serif; Inter loaded and unused; long prayers set in italics.
8. Dates/times at the moment come from the device clock (the cloud run was in UTC, so its shots say Thursday 19 Nov; Andy's local date is Wednesday 18 Nov).
