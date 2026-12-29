# Red Prayer Book: essential screens still needed

Recommendation only. No app code, Pencil files, or files on Andy's computer were changed.

## Which apps were studied

Appllama has no app named Hollow. Searching for "Hollow" returned **Hallow: Prayer & Meditation** by Hallow, Inc., app_id **1405323394**. That is the Catholic prayer and meditation app, so Hallow was studied in its place.

**BibleScroll: Christian Focus** by Screen Detox Inc., app_id **6755406222**, was studied as given.

All 86 Appllama entries for the two apps were downloaded to `/workspace/redprayerbook-screen-gaps/refs/` (45 from BibleScroll, 41 from Hallow). Every still image was viewed. The four video entries were downloaded but not used. Screen references below use the form app_id/screen_id.

Reference contact sheet: `/workspace/redprayerbook-screen-gaps/reference-contact-sheet.png`

## 1. What the Red Prayer Book already has

The app source on the shared computer matches Andy's local project file for file. All 61 TypeScript source files under `artifacts/red-prayer-book` have the same checksums. The local design folder holds the same Pencil walkthroughs and the mascot onboarding file.

The main tabs are Home, Prayers, Calendar, Bible, and You.

| Area | Existing screen | What it already does |
| --- | --- | --- |
| Home | Home, breviary first (`app/(tabs)/index.tsx`, v2-05) | Current canonical hour with Pray and Mark kept, today's rule of seven hours, saint of the day, today's fast, and a Rule of Prayer list. |
| Hours | Canonical hour prayer (`app/hours.tsx`, v2-06) | Seven hours from Midnight Office to Vespers, the hour's prayer, mark this hour as prayed, and share. |
| Prayer book | The Prayer Book (`app/(tabs)/prayers.tsx`, v2-07) | Search and 12 sections. The code holds 72 prayers from the printed book, including Morning Prayers, Evening Prayers, The Creed, Holy Confession, Holy Communion, Psalm 50, and prayers for needs and occasions. |
| Prayer book | Prayer reading page (`app/prayers/[slug].tsx`, v2-08) | One prayer with its rubric and book page, text size, bookmark, and links to the previous and next prayer. |
| Prayer book | The printed book (`app/book.tsx`, v2-10) | Page-curl view of the printed book with a page jump sheet. |
| Prayer book | Bookmarks (`app/bookmarks.tsx`, v2-09) | Saved prayers, highlighted verses, and composed prayers. |
| Calendar | Orthodox calendar (`app/(tabs)/calendar.tsx`, v2-11) | New and Old Calendar, week strip and full day, saints, fast, tone, and the day's readings from orthocal.info. The v2 design ends with "Continue Epistle & Gospel", but no screen exists for that link. |
| Calendar | Saint of the day life (`app/saints/[id].tsx`, v2-12) | The life of the commemorated saint. |
| Calendar | Fasting guide (`app/fasting.tsx`, v2-13) | Fast levels and fast periods, with Pascha computed in the app. |
| Bible | Holy Scripture book list (`app/(tabs)/bible.tsx`, v2-14) | Old and New Testament books, a KJV label, and search limited to verses already cached. |
| Bible | Bible reading (v2-15) | Chapter picker, verse bar with Highlight, Bookmark, and Share, and a KJV label. The code fetches the King James Version from bible-api.com. |
| You | You (`app/(tabs)/you.tsx`, v2-16) | Name, activity, badges, bookmarks, and links to compose and companion. |
| You | Settings (`app/settings.tsx`, v2-17) | Night vellum, name, morning, midday, and evening reminders, calendar style, prayer text size, and a Bible translation row that only shows King James Version (KJV). |
| You | Compose a prayer (`app/intention.tsx`, v2-18, v2-19) | "What is on your heart?" form, with an offline state. |
| You | Spiritual companion (`app/companion.tsx`, v2-20, v2-21) | Chat with suggested prompts, with an offline state. |
| Other | Not found (`app/+not-found.tsx`, v2-22) | Fallback screen. |
| Onboarding | Mascot onboarding Pencil file | Opening, daily hours, prayers, calendar and scripture, reminders, connect account, create account, name, success, generosity, donation social proof, benefits, donation plan, and the first-launch home tip. Night versions exist for several of these. |

The core prayer book is already in place. The gaps are the ways an Orthodox Christian actually uses that book through the day, and a few supporting pieces that the current screens point to but do not open.

## 2. Essential missing screens, ranked

All of these should be built in Vellum, light by default with night vellum available, and with the Vellum red main button. None of them should lock prayers, the calendar, or Scripture.

### 1. Pray the rule

- **Type:** New screen.
- **Why it is essential:** Orthodox morning and evening prayers are prayed as one order. Today the reader opens one prayer at a time and has to tap a next-prayer link at the bottom of each. The main use of the prayer book should be praying the whole order without interruption.
- **Draws from:** Hallow Edit Your Routine, 1405323394/oth_h7nfm. It shows a timed block made of several sessions in order. BibleScroll Bible Chapter End, 6755406222/oth_3nn9u, shows a clear way to move on at the end of a passage.
- **How to adapt it:** Open the chosen order, such as Morning Prayers, as one continuous Vellum reading in the book's own sequence. Keep the red rubrics and the book page numbers. A quiet line at the top can show which prayer of the order is being read. The order ends with a single action to mark the rule as prayed, which joins the existing check-off on Home. Do not borrow Hallow's audio sessions, rosary, or trivia.

### 2. My prayer rule

- **Type:** New screen.
- **Why it is essential:** An Orthodox Christian keeps a personal rule of prayer, often arranged with a priest. Home already lists a fixed Rule of Prayer, but there is no way to choose which prayers from the book belong to one's own morning, midday, and evening.
- **Draws from:** Hallow Your Routine, 1405323394/oth_c5den, and Hallow Edit Your Routine, 1405323394/oth_h7nfm. These let a person build a routine from suggested sessions and attach a time and a reminder.
- **How to adapt it:** Let the user pick prayers that are already in the Red Prayer Book for morning, midday, and evening. Start from the book's own order so nothing has to be set up. Connect the existing reminders to these rules. Use plain Vellum rows, not picture cards. The chosen rule is what "Pray the rule" opens.

### 3. Preparation for Confession and Holy Communion

- **Type:** New screen.
- **Why it is essential:** Preparing for Confession and Holy Communion is one of the main reasons people reach for an Orthodox prayer book. The texts are already in the book, under Holy Confession and Holy Communion, but they appear only as ordinary items in a list.
- **Draws from:** Hallow Morning Routines, 1405323394/oth_tl67i. It presents a short ordered list of practices. Neither app has a sacramental preparation screen, so only that ordered-list pattern is borrowed.
- **How to adapt it:** Two paths inside the prayer book. One is before Confession, using Preparation for Confession, Self-Examination, The Order of Confession, and Prayers After Confession. The other is before and after Holy Communion, using the existing communion prayers. Each path opens in the continuous "Pray the rule" reading. Keep it private. Add no scores, streaks, or commentary. A short note can say that Confession itself is made before a priest.

### 4. Names of the living and the departed

- **Type:** New screen.
- **Why it is essential:** Orthodox prayer includes remembering people by name. The book has For Relatives and Friends, For the Departed, and Trisagion for the Dead, but there is nowhere to keep a personal list of names.
- **Draws from:** Hallow Library, 1405323394/oth_e4qf7. Its Intentions section has an Add Intentions action.
- **How to adapt it:** A private list in two parts, the living and the departed. When the user reaches an intercession prayer in the book, the names appear in place so they can be read. Keep the list on the device. Do not turn it into a shared or social feed.

### 5. The day's Epistle and Gospel

- **Type:** New screen. It completes the existing Calendar link.
- **Why it is essential:** The Orthodox day is read through the appointed Epistle and Gospel. The v2 Calendar already offers "Continue Epistle & Gospel", and the code's day sheet can show passage text inline, but there is no dedicated place to read the day's Scriptures in full.
- **Draws from:** Hallow Today's Readings, 1405323394/oth_jcipt, and Hallow Gospel Article, 1405323394/oth_7icno. They show the feast of the day, labeled readings with references, the full text, and previous and next day. BibleScroll Verse of the Day, 6755406222/oth_j1rnx, shows a calm reading layout.
- **How to adapt it:** Use the Orthodox readings already supplied by orthocal.info for the chosen New or Old Calendar. Put the feast, tone, and fast at the top, then the Epistle and the Gospel in full. End with a return to the day's prayers, so Scripture supports the prayer book. Do not copy Hallow's Catholic lectionary number or its listening suggestions. Do not add a random verse of the day or a takeaway paragraph.

### 6. Bible version picker

- **Type:** Upgrade to the existing Bible book list, Bible reading, and Settings screens.
- **Why it is essential:** Andy will provide open source Bibles. The app already shows a KJV label on the Bible book list and on Bible reading, and Settings has a Bible translation row, but none of these opens a choice. The code is fixed to the King James Version.
- **Draws from:** BibleScroll Bible Version Picker, 6755406222/oth_9oe0e, and BibleScroll Bible Reader, 6755406222/oth_kd723. The reader has a short version pill at the top right. Tapping it opens a bottom sheet of versions, each with a code badge, a full name, and a check on the current one.
- **How to adapt it:** Make the existing KJV labels and the Settings row open one Vellum sheet. List only the translations Andy provides. Each row shows a short code, the full name, and a check for the current choice. Add the source and license credit once Andy supplies it. The chosen version should also be used for the day's Epistle and Gospel when that text comes from the Bible. Keep the picker out of onboarding so the prayer book stays the focus.

### 7. Offline Scripture and calendar

- **Type:** Upgrade to Settings, Bible, and Calendar.
- **Why it is essential:** The prayers are stored in the app, but Bible chapters are fetched when opened and the calendar comes from orthocal.info. A prayer book should still work in church or while traveling without a connection.
- **Draws from:** Hallow Library, 1405323394/oth_e4qf7. It has a Downloads section for content kept on the device.
- **How to adapt it:** Keep the prayer book fully available offline. Store the chosen Bible and the calendar on the device, and show a simple availability status in Settings. Bible search can then cover the whole chosen Bible instead of only cached verses. This should be a quiet status, not a media download library.

### 8. Account and support

- **Type:** Upgrade to Settings.
- **Why it is essential:** Onboarding plans accounts with Apple, Google, and email, and it plans donations. After onboarding there is no place to manage an account, sign out, delete an account, read privacy terms, or manage a donation.
- **Draws from:** BibleScroll Settings, 6755406222/oth_47tjb, which groups Account, App Settings, and Support, and includes Sign Out and Delete Account. Hallow Settings, 1405323394/oth_xuk4f, has a profile row, Contact & Support, Legal, and Log Out.
- **How to adapt it:** Add an account section to the existing Settings rows. Signing in stays optional. A donation entry can lead back to the approved donation screens. Use the word support or donation, not Subscribe. Do not copy Hallow's Subscribe or Gift Hallow rows, and do not copy BibleScroll's Manage Blocking row.

## 3. Nice-to-have screens

These would help, but the app can work without them.

- **Prayer rope.** A quiet way to pray the Jesus Prayer with a count of knots. The Jesus Prayer text is already in the book. The nearest reference is Hallow Prayer Style Selection, 1405323394/onb_q0w3e, which includes a Rosary card. Borrow only the idea of a counted prayer. Use an Orthodox prayer rope, not a rosary. New screen.
- **Seasonal prayers for Great Lent, Holy Week, and Pascha.** A seasonal entry from Home or Calendar that gathers the prayers of the season. The fasting guide already knows these periods. The nearest reference is the Easter tile on Hallow Discover, 1405323394/oth_gaoyu. Use only prayers the book contains or that Andy supplies. New screen, or an upgrade to Home and Calendar.
- **Recent prayers.** A short list of prayers and chapters opened recently, with prayers first. Draws from BibleScroll Reading History, 6755406222/oth_ryjp0. Upgrade to Bookmarks or the Prayer Book.
- **One search across the book.** Search prayers first, then saints and Scripture. Draws from the search field on Hallow Discover, 1405323394/oth_gaoyu. Upgrade to the existing prayer search.
- **My parish.** A private note of the user's parish, priest, and service times, with the existing prayers for entering and leaving church. Draws from Hallow Church Detail, 1405323394/oth_zp1sd. Keep it personal. Do not copy member counts, invites, or partner benefits. New screen.

## 4. Screens that should not be copied

- **App blocking and screen-time surveys.** BibleScroll Screen Time Survey, 6755406222/onb_o5az6, Choose Apps To Block, 6755406222/onb_3poh2, and Home App Blocked, 6755406222/oth_tjts5. Blocking other apps is BibleScroll's purpose. It would pull attention away from the prayer book.
- **Streak celebration.** BibleScroll Day Streak, 6755406222/oth_tjtp1, and the streak on Hallow Profile, 1405323394/oth_z0s99. A celebration screen turns prayer into a score. The Red Prayer Book already has badges on You, so this recommendation leaves those as they are and does not add another.
- **Subscription offers and locked content.** Hallow Subscription Offer, 1405323394/pay_0f6nj, and the locked items on Hallow Daily Prayers, 1405323394/oth_zco2g. All prayers, the calendar, and Scripture stay available to everyone. Donations support the app.
- **Rating and review prompts.** BibleScroll Mission Rating, 6755406222/onb_ai4jv, and Onboarding Welcome, 6755406222/spl_reaui. These carry other apps' ratings and reviews. The approved onboarding already keeps social proof as a placeholder.
- **Rosary, challenges, and trivia.** Hallow Daily Prayers, 1405323394/oth_zco2g, Hallow Challenge Join, 1405323394/oth_wttv2, and Hallow Trivia Game, 1405323394/oth_4bvol. The rosary and these challenges are Catholic programs, and trivia is a game.
- **Takeaway commentary after Scripture.** BibleScroll Daily Reading Takeaway, 6755406222/oth_2j3rq. An added commentary would sit beside Scripture without an Orthodox source.
- **Friends, messages, and church networks.** Hallow Friends Empty, 1405323394/oth_ila1q, Messages Empty, 1405323394/oth_czinu, and Pray Together, 1405323394/oth_jbd4h. A social network is not needed for a prayer book.
- **Another AI assistant.** Hallow AI Chat, 1405323394/oth_ivdte. The Red Prayer Book already has a Spiritual companion.
- **Amen counts and public prayer totals.** Hallow Bible Verse Detail, 1405323394/oth_0cikm. Public counts do not fit private prayer.
- **Discovery carousels and sleep or music catalogs.** Hallow Home, 1405323394/oth_y9ok5, and Trending Browse, 1405323394/oth_d52tr. These make the app a content catalog instead of a prayer book.

## 5. Bible translations visible in BibleScroll

On the Bible Version Picker, 6755406222/oth_9oe0e, these five translations are readable:

1. BSB, Berean Standard Bible, shown as selected.
2. WEB, World English Bible.
3. KJV, King James Version.
4. ASV, American Standard Version.
5. WEBC, World English Bible Catholic Edition.

A sixth row is cut off at the bottom of that sheet, so its name cannot be read from the image. The Bible reader screens 6755406222/oth_kd723, 6755406222/oth_3nn9u, and 6755406222/oth_rlr4n show the BSB pill.

Separately, the Appllama listing text for BibleScroll also names Reina-Valera 1909 and Biblia de Jerusalén for Spanish, and Bíblia Livre for Portuguese. Those three were not visible on any screen image.

These are observations only. Andy will provide the open source Bibles for the Red Prayer Book, and no translation is chosen here.

**Where the picker fits:** open it from the KJV label already on the Bible book list, from the KJV label already on Bible reading, and from the Bible translation row already in Settings. Leave it out of onboarding.

## Files

- Report: `/workspace/redprayerbook-screen-gaps/RECOMMENDATION.md`
- Contact sheet: `/workspace/redprayerbook-screen-gaps/reference-contact-sheet.png`
- Downloaded references: `/workspace/redprayerbook-screen-gaps/refs/biblescroll/` and `/workspace/redprayerbook-screen-gaps/refs/hallow/`
