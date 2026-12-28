# Red Prayer Book

An Orthodox Christian prayer mobile app built with Expo SDK 54, expo-router v6, React Native 0.81.5, TypeScript.

## Stack

- **Framework**: Expo SDK 54, expo-router v6, React Native 0.81.5, React 19.1.0
- **State**: Zustand (book state, settings, prayer rules, notes, history, reminders), AsyncStorage (everything that is kept, on the device only)
- **Animation**: react-native-reanimated v4 (page-flip curl), react-native-gesture-handler v2
- **Navigation**: expo-router file-based routing with 5-tab layout
- **Icons**: `components/ui/Icon.tsx`, line icons drawn with `react-native-svg` (tab dock and the capsule screens), and `@expo/vector-icons` → MaterialCommunityIcons (badges, companion, fasting)
- **SVG**: `react-native-svg` → ProgressRing component for badge progress arcs
- **Notifications**: `expo-notifications` ~0.32.17 (dynamic import, native-only, lazy)

## Brand

| Token | Value |
|-------|-------|
| `byzantineCrimson` | `#8B0E1A` |
| `sacredGold` | `#D4AF37` |
| `ivoryVellum` | `#F5EBDD` |
| `deepOnyx` | `#0E0E10` |
| `vesperPurple` | `#4A2C4E` |

Brand tokens live in `artifacts/red-prayer-book/theme/colors.ts`.

## Architecture

```
artifacts/red-prayer-book/
├── app/
│   ├── _layout.tsx                  # Root layout — GestureHandler, SafeArea, QueryClient, notifications init
│   ├── (tabs)/
│   │   ├── _layout.tsx              # 5-tab nav (Home, Prayers, Calendar, Bible, You): capsule dock on phones, contents rail when wide
│   │   ├── index.tsx                # Home: Today's Prayer card, hours, My prayer rule and Daily readings, badges
│   │   ├── prayers.tsx              # Prayer Book — My prayer rule, section-based TOC with expandable accordions, search
│   │   ├── calendar.tsx             # Orthodox liturgical calendar (New/Old style), opens Daily readings
│   │   ├── (bible)/                 # Bible tab stack
│   │   │   ├── bible/index.tsx      # The books of the chosen Bible, Old/New Testament switch, search
│   │   │   ├── bible/[book]/[chapter].tsx  # One chapter, ?verse= to land on a verse, version and chapter sheets
│   │   │   └── history.tsx          # Verses and book pages opened on this device, with filters and undo clear
│   │   └── (you)/                   # You tab stack
│   │       ├── you.tsx              # Profile: streak, 8 badges + progress rings, activity feed
│   │       ├── notes.tsx            # Things on my mind: private notes, search, undo delete
│   │       └── settings.tsx         # Settings, and the account screens (screens only, nothing is connected)
│   ├── rule/index.tsx               # My prayer rule: morning, midday and evening rules, reorder, reminder time
│   ├── rule/add.tsx                 # Every section of the Prayer Book, to add to a rule
│   ├── pray.tsx                     # Pray a rule as one reading, then mark it as prayed
│   ├── notes/[id].tsx               # One private note
│   ├── readings.tsx                 # Daily readings for the chosen calendar, ?date=YYYY-MM-DD
│   ├── fasting.tsx                  # Fasting Calendar screen — Pascha countdown, all periods, one-day fasts, today's status
│   ├── hours.tsx                    # Canonical Hours prayer screen — full Divine Office with hour selector, prev/next nav, share
│   ├── companion.tsx                # AI Spiritual Companion chat (Seraphim, SSE streaming)
│   ├── bookmarks.tsx                # Saved bookmarks & Bible highlights
│   ├── onboarding/[step].tsx        # 3-step onboarding
│   ├── prayers/[slug].tsx           # Prayer detail — title card, rubric, paragraph/list/responsive renderers, in-section nav
│   ├── intention.tsx                # Compose a Prayer: intention input → streamed Orthodox prayer → save/share
│   └── saints/[id].tsx              # Saint detail modal
├── components/
│   ├── rule/                        # RuleList (drag, Move up, Move down), AddCard, ReminderRow, TimeSheet
│   ├── bible/                       # BibleHeader, ChapterText, ChapterSheet, VerseSheet, VersionSheet, Scripture (text in the letters of its script), VerseQuote
│   ├── readings/                    # WeekStrip, DayReadings
│   ├── settings/                    # SettingsSheets (reminders, calendar, placeholder pages), NameSheet
│   ├── book/
│   │   ├── BookView.tsx             # Full page-flip reader (Gesture + Reanimated)
│   │   ├── CurlingPage.tsx          # Animated 3D perspective page curl
│   │   ├── StaticPage.tsx           # Static page content renderer
│   │   └── PageJumpSheet.tsx        # Modal sheet to jump to any page
│   ├── calendar/
│   │   ├── MonthGrid.tsx            # Monthly calendar grid
│   │   └── DaySheet.tsx             # Day detail sheet (feast, readings, tone)
│   ├── home/
│   │   ├── TodaysPrayerCard.tsx     # (legacy) Home hero card
│   │   └── QuickTile.tsx            # (legacy) Quick-action tile
│   └── ui/
│       ├── VellumScreen.tsx         # Reading column, safe areas, top bar and title of the capsule screens
│       ├── capsule.tsx              # CapsuleButton, Pill, CircleButton, Segmented, Switch
│       ├── cards.tsx                # Card, CardRule, Eyebrow, SavedNote, Notice, EmptyCard
│       ├── Sheet.tsx                # Bottom sheet and centered dialog over a dimmed page
│       ├── IconRow.tsx, ChoiceRow.tsx  # Rows inside cards
│       ├── TabDock.tsx, UndoToast.tsx, SearchField.tsx, TextSizeSheet.tsx, Icon.tsx
│       ├── PressableScale.tsx       # Press feedback: 0.97 over 120 ms, none with reduced motion
│       ├── CrossDivider.tsx         # ✧ ✟ ✧ decorative divider
│       ├── FiligreeFrame.tsx        # Byzantine filigree border frame
│       ├── ProgressRing.tsx         # SVG circular progress arc (react-native-svg)
│       └── BadgeItem.tsx            # Badge with ProgressRing, locked/earned/progress states
├── lib/
│   ├── store.ts                     # Zustand book state (currentIndex, totalPages)
│   ├── db.ts                        # AsyncStorage persistence (bookmarks, highlights, streak)
│   ├── badges.ts                    # 8 badge definitions + AsyncStorage progress tracking
│   ├── prefs.ts                     # Settings kept on the device: theme, calendar, rules, rules prayed, Bible version, name
│   ├── rules.ts                     # The three rules, the book's own order, suggestions
│   ├── notes.ts, history.ts         # Private notes and history, both built on device-list.ts
│   ├── readings.ts                  # Church date, week, which readings a day has, and their text in the chosen Bible
│   ├── bible-versions.ts            # The seven Bibles of the picker
│   ├── account.ts                   # Stand-in for an account, in memory only
│   ├── reminders.ts                 # One copy of the reminder settings for the rule page and Settings
│   ├── notifications.ts             # Morning/midday/evening notification scheduling (lazy expo-notifications)
│   ├── pages.ts                     # Legacy prayer book page data (BookView)
│   ├── prayers.ts                   # Full prayer data library — 12 sections, 70+ prayers, all real PDF content
│   ├── audio.ts                     # Audio SFX stubs (expo-audio ready)
│   ├── calendar.ts                  # Orthodox calendar data + Julian/Gregorian shift
│   ├── bible-structure.ts           # Every book that one of the Bibles has, in 9 sections (BIBLE_SECTIONS), helpers
│   ├── bible-text.ts                # Books, chapters and search of the Bibles kept in the app
│   ├── bible-pack.ts                # The format of the files in assets/bibles
│   ├── passages.ts                  # Finds "Gen 17.15-17, 19; 18.11-14" in a Bible, also where its verses have other numbers
│   └── bible-fetch.ts               # fetchChapter() → bible-api.com KJV, AsyncStorage cache (rpb:bible:*)
├── assets/
│   ├── bibles/                      # Six Bibles, about 2 MB each. SOURCES.md records where they are from and which books they lack
│   └── fonts/                       # EBGaramondCivil, for the stress marks of civil Church Slavonic
├── scripts/
│   ├── build-bibles.mjs             # Makes assets/bibles from the original files and checks every verse
│   └── build-civil-font.py          # Makes EBGaramondCivil from EB Garamond
└── theme/
    ├── colors.ts                    # Brand color tokens
    ├── typography.ts                # Font scale, and face() for the capsule screens
    ├── motion.ts                    # Durations (300 ms at most) and the ease-out curve
    └── spacing.ts                   # Spacing/radius/shadow tokens
```

## Key Features

- **Home Screen**: Today's Prayer hero card (Saint Nicholas icon + quote), 2×3 quick-action tiles with MaterialCommunityIcons, Prayer Categories list, badge progress preview
- **Page-flip Prayer Book**: Swipe-to-turn pages with 3D perspective curl animation
- **Orthodox Calendar**: Monthly grid, feast days, Old/New style toggle, tone of week, Sunday readings
- **My prayer rule** (`app/rule`, `lib/rules.ts`): Morning, midday and evening rules made from the book's prayers. They start in the book's own order. Edits save at once. A rule is reordered by dragging a grip or with Move up and Move down. Each rule has a reminder with its own time.
- **Pray the rule** (`app/pray.tsx`): One continuous reading in the reader's own order, ending with Mark the rule as prayed.
- **Things on my mind** (`app/(tabs)/(you)/notes.tsx`, `app/notes/[id].tsx`): Private notes to bring to a priest. They are kept only on the device. `android.allowBackup` is off in `app.json`, so Android does not copy them to a Google account.
- **Daily readings** (`app/readings.tsx`): The day's church date, feast, fast and readings from orthocal.info, for the New or Old Calendar. The text is from the chosen Bible. A few readings name only whole chapters, and those keep the calendar's English text.
- **Bible Reader** (`app/(tabs)/(bible)`): Books of the chosen Bible → chapter sheet → reading. Hold a verse to highlight, copy or share it. Highlights and history belong to the Bible they were made in.
- **Bible versions** (`lib/bible-versions.ts`): KJV comes from bible-api.com and is kept once opened. The other six are inside the app and need no connection: International Orthodox Version, LXX2012 (with the New Testament of the Majority Standard Bible), Greek Orthodox Bible, the Church Slavonic Elizabeth Bible in traditional and in civil script, and the Romanian Orthodox Synodal Bible 1914. All six are in the public domain, have a Septuagint Old Testament and keep their own chapter and verse numbers. The chosen Bible is used for the reader, the daily readings and the quoted verses. To add one, record it in `assets/bibles/SOURCES.md`, add it to `scripts/build-bibles.mjs` and run that, then list it in `lib/bible-versions.ts` and `lib/bible-text.ts`, and give `lib/passages.ts` the verses it numbers in another way.
- **Scripture fonts**: EB Garamond draws English, Greek and Romanian. Ponomar is only for traditional Church Slavonic, and EBGaramondCivil only for civil Church Slavonic.
- **History** (`lib/history.ts`): Verses, prayers and printed pages that stayed open for a moment, kept on the device, with filters and undo clear.
- **Fasting Calendar** (`lib/fasting.ts`, `app/fasting.tsx`): Full Orthodox fasting year computed dynamically from Julian Pascha (algorithm covers any year). Covers all major fasting periods (Publican & Pharisee fast-free, Cheese Week, Great Lent, Holy Week, Bright Week, Pentecost Week, Apostles' Fast, Dormition Fast, Nativity Fast, Christmas Season), three annual one-day fasts (Theophany Eve, Beheading of St. John, Elevation of the Cross), and weekly Wednesday/Friday fasts. `getTodayFastStatus()` returns the current fast label, strictness, rules, and progress. Home screen widget (below Canonical Hours) shows the current fast with a progress bar and taps through to the full screen. The full `/fasting` screen shows: today's hero card with rules + progress bar, Pascha date with countdown, annual one-day fasts list, and all yearly fasting periods as expandable accordion cards with strictness bars and date ranges. Calendar tab also shows a fasting banner below the month grid.
- **Canonical Hours** (`lib/canonicalHours.ts`, `app/hours.tsx`): Full Orthodox Divine Office — 7 canonical hours (Midnight Office, Matins, First, Third, Sixth, Ninth Hour, Vespers) each with name, Greek name, time range, accent color, scripture verse, full liturgical prayer text in elevated English. Live home screen widget auto-detects the current hour (updates every 60s), shows the hour name, subtitle, Greek name, live clock, and short prayer snippet. Taps through to `app/hours.tsx` — a full-screen prayer reader with a horizontal hour selector strip, hero card with scripture + intention, full prayer text, prev/next navigation, share button.
- **AI Spiritual Companion** (`app/companion.tsx`): Full-screen chat with Seraphim, an Orthodox spiritual guide powered by Claude via Anthropic API. SSE streaming responses, conversation history persisted to PostgreSQL, 6 suggestion prompts on welcome screen. Entry banner on "You" tab.
- **Compose a Prayer** (`app/intention.tsx`): User types a personal prayer intention → Claude composes a formal Orthodox prayer in liturgical English (SSE streamed). Prayer can be saved to AsyncStorage bookmarks and shared via native Share. 6 example intentions for inspiration. Saved prayers appear in Bookmarks screen under the "Prayers" tab (expandable cards with delete). Entry banner on "You" tab.
- **Profile (You)**: Streak counter, 8 badge progress rings, "Add Your Church" modal, activity feed with tab filters
- **Settings** (`app/(tabs)/(you)/settings.tsx`): Reminders, calendar, Bible version, night vellum, text size and name. Sign-in with Apple, Google or email, sign out, delete account, donations, privacy and terms are screens only. No account, payment or request is behind them.
- **Bookmarks**: Saved prayer pages + Bible verse highlights
- **Badge System** (`lib/badges.ts`): 8 badges (Share Verses, Whole Bible, Notes, Days Fasted, Daily Prayers, App Streak, Calendar, Vespers). Each has a max threshold, color, icon, and progress tracking via AsyncStorage. Badges are earned — not auto-shown. `BadgeItem` renders a ProgressRing (SVG arc), locked/earned/progress visual states.
- **Notifications** (`lib/notifications.ts`): Morning, midday and evening local notifications, scheduled via `expo-notifications` using lazy dynamic import (Platform.OS !== 'web' guard). A tapped reminder opens its rule, also when the tap starts the app (`hooks/useReminderTaps.ts`). Settings persist to AsyncStorage.

## Tab Bar Icons (`components/ui/Icon.tsx`)
| Tab | Icon |
|-----|------|
| Home | `home` |
| Prayers | `cross` |
| Calendar | `calendar` |
| Bible | `book` |
| You | `person` |

## API Server (`artifacts/api-server`)

Express + Drizzle ORM + PostgreSQL. Routes:
- `GET /api/healthz` — health check
- `GET /api/anthropic/conversations` — list conversations
- `POST /api/anthropic/conversations` — create conversation
- `DELETE /api/anthropic/conversations/:id` — delete conversation
- `GET /api/anthropic/conversations/:id/messages` — list messages
- `POST /api/anthropic/conversations/:id/messages` — send user message + stream AI response (SSE)
- `POST /api/anthropic/compose-prayer` — takes `{ intention }`, streams back a composed Orthodox prayer

DB tables: `conversations`, `messages` (in `lib/db/src/schema/`).

Anthropic integration via `@workspace/integrations-anthropic-ai` (uses `AI_INTEGRATIONS_ANTHROPIC_BASE_URL` + `AI_INTEGRATIONS_ANTHROPIC_API_KEY` env vars set by Replit).

## Packages Added Beyond Scaffold

| Package | Purpose |
|---------|---------|
| `zustand` | Lightweight book state store |
| `expo-audio` | SFX stubs (page flip, riffle) |
| `@gorhom/bottom-sheet` | Installed (sheets use native Modal in Expo Go) |
| `react-native-svg` | ProgressRing SVG arcs for badge system |
| `expo-notifications` ~0.32.17 | Morning, midday and evening prayer local notifications |
| `fflate` | Unpacks the Bibles kept in the app |
| `@expo-google-fonts/ponomar` | Traditional Church Slavonic letters |
| `@anthropic-ai/sdk` ^0.78.0 | Claude AI via Replit AI Integrations proxy |
| `p-limit` ^7.3.0 | Concurrency limiting for batch processing |
| `p-retry` ^7.1.1 | Retry logic for batch processing |

## Design References
UI-UX reference images saved at `attached_assets/uiux/`:
- `home.png` — Home screen layout
- `settings.png` — You/profile screen
- `bible.png` — Bible reader
- `calander.png` — Calendar grid
- `guidelines.png` / `guidelines_2.png` — Brand system (colors, typography, iconography)
- `banner.png` — Marketing banner with app preview
