# Red Prayer Book: Proposed Onboarding Adaptation

Status: Proposal for Andy Acevedo to review. No app code, existing design files, or project folder files have been modified.

Reference reviewed: Appllama "Scroll The Bible" onboarding screens and recordings (`/workspace/appllama-bible-scroll/full/`).

Design direction: Approved Vellum system (light by default, optional night vellum).
- Light Vellum: paper `#F5EFE3`, paper2 `#EEE5D4`, ink `#1F1A16`, muted ink `#574C42`, rubric `#9B1C1C`, rules `#D8CAB2`, EB Garamond.
- Night Vellum: paper `#1C1814`, paper2 `#2A241C`, ink `#F3E6D4`, muted ink `#B9A995`, rubric `#E08A7E`, rules `#4A3F34`, EB Garamond.

---

## Proposed Onboarding Sequence (6 steps + first-launch Home handoff)

### Step 1: Opening statement (`screens/01-opening.png`, Night: `screens/01-opening-night.png`)
- **Inspired by:** Welcome 1 (Splash) + Welcome 2 (Onboarding Intro)
- **Headline:** Keep the *hours of prayer*, wherever the day leads.
- **Supporting copy:** Morning and evening prayers, the Orthodox calendar, and Scripture on one quiet page.
- **Primary action:** Continue (plus Skip in top right)
- **What changed:** Keeps the calm, centered serif opening with one italic emphasis phrase and anchored bottom CTA. Drops the third-party "JCBSN" splash, drops the unverified "2+ hours scrolling social media" statistic, and drops the "I already signed up on the web" button (Red Prayer Book has no web accounts or sign-in).

### Step 2: Daily hours preview (`screens/02-hours-preview.png`)
- **Inspired by:** Onboarding 2 (Scroll Intro)
- **Headline:** Pray the hours as the day unfolds
- **Supporting copy:** Open the current hour, read slowly, and mark each one kept.
- **Visual:** Real Vellum v2 **Home C (Breviary First)** screen inside a clean ink device frame.
- **Primary action:** Continue
- **Purpose:** Replaces abstract text-only welcome copy with a clear preview of the app's daily hours rhythm and check-off flow.

### Step 3: Prayers of the book preview (`screens/03-prayers-preview.png`)
- **Inspired by:** Onboarding 3 (Reading Plans)
- **Headline:** Every prayer of the book, page by page
- **Supporting copy:** Read the Trisagion, Psalms, and Creed, or turn the printed pages.
- **Visual:** Real Vellum v2 **Prayer Reading** screen (Prayer of the Last Optina Elders) inside a device frame.
- **Primary action:** Continue
- **Purpose:** Shows the actual reading typography (rubric header, drop cap, calm margins, previous/next prayer links). Intentionally uses the prayer reading screen rather than the printed book title page while that page 1 decision remains open.

### Step 4: Calendar and Scripture preview (`screens/04-calendar-bible-preview.png`)
- **Inspired by:** Onboarding 4 (Verse Discovery) + Onboarding 5 (Verse Search), combined into one step
- **Headline:** Today's saint, fast, and daily readings
- **Supporting copy:** Follow the Orthodox calendar, fasting guide, and Bible in one place.
- **Visual:** Real Vellum v2 **Calendar B (Week Strip and Full Day)** screen showing Prophet Obadiah, Nativity Fast, Tone 7, and the daily Epistle reading.
- **Primary action:** Continue
- **Purpose:** Shows the Orthodox calendar (orthocal.info, New Calendar default), fasting rules, and daily Scripture without adding extra repetitive preview screens.

### Step 5: Prayer reminders (`screens/05-reminders.png`, Night: `screens/05-reminders-night.png`)
- **Inspired by:** Onboarding 9 (Trial Reminder Setup)
- **Headline:** Gentle reminders for the hours
- **Supporting copy:** Optional. Each reminder opens the prayer directly. Permission is asked only if you turn one on.
- **Controls:** Three Vellum parchment rows matching `lib/notifications.ts` and Settings:
  - Morning prayers (7:00 AM, Opens the Trisagion)
  - Midday prayer (12:00 PM, Pause for a moment of prayer)
  - Evening prayers (9:00 PM, Opens evening prayers)
- **Footer note:** Times can be adjusted any time in Settings.
- **Primary action:** Continue / Skip for now
- **Purpose:** Adapts the reference's reminder-setup layout to a real feature the app already supports (`expo-notifications` local daily schedule).

### Step 6: Your name (`screens/06-name.png`)
- **Preserved from:** Current Red Prayer Book `app/onboarding/[step].tsx` Step 4 (`v2-04-onboarding-name.png`)
- **Headline:** What should we call you?
- **Supporting copy:** Optional. Your name stays on this device and appears on the You page.
- **Primary action:** Begin / Continue without a name
- **Purpose:** Keeps the existing optional local personalization step intact while matching the updated header, progress bar, and spacing rhythm.

### Landing: First-launch Home handoff (`screens/07-first-launch-home.png`)
- **Inspired by:** Onboarding 10 (Bible Verse Reader with single dismissible tooltip)
- **Visual:** Full Home C (Breviary First) screen with one dismissible Vellum callout card above the tab bar:
  - Title: Begin with today's hour
  - Copy: Tap Pray Matins above, or mark an hour kept as the day goes on.
- **Purpose:** Gives a gentle, one-time orientation cue right inside the real app, dismissible with a single tap.

---

## Reference Screens Recommended to Omit

| Reference Screen | Recommendation | Reason |
| --- | --- | --- |
| Welcome 1: Splash video ("AN APP BY JCBSN") | Omit | Third-party studio branding. Folding the calm opening into Step 1 gets the reader into the prayer book faster. |
| Welcome 2: "I already signed up on the web" + "2+ hours scrolling social media" | Omit elements | Red Prayer Book has no accounts, sign-in, or web sync, and we do not use unverified statistics. |
| Onboarding 5: Verse Search | Combine into Step 4 | Keeps first launch concise (6 steps before Home) instead of repeating four similar device-frame screens. |
| Onboarding 6: Social Proof ("4.8", "10,166+ reviews", "578,222 believers", quotes) | Omit | Red Prayer Book has no verified ratings, review counts, or user testimonials. |
| Onboarding 7: Subscription Offer Intro ("Get Addicted to the Bible Instead") | Omit | No subscription or paywall exists in the app, and "addicted" framing does not fit an Orthodox prayer book. |
| Onboarding 8: Subscription Benefits ("Everything you need to go deeper") | Omit | All features are included without a paid tier. |
| Recording modal: "How your free trial works" ($29.99/yr, $4.99/mo, 7-day trial) | Omit | No free trial, pricing, or in-app purchases exist in the app. |

---

## Open Questions for Andy

1. **Length and Bible preview:** Do you like combining Calendar and Scripture into Step 4 (6 steps total before Home), or would you prefer a dedicated Step 5 previewing the Bible reader (Bible C) so there are 4 feature preview screens?
2. **Reminders during onboarding:** Do you want the optional Morning/Midday/Evening reminder toggles inside onboarding (Step 5), or would you rather keep reminder setup strictly inside Settings and shorten onboarding to 5 steps?
3. **Primary button color:** Do you prefer keeping Vellum's rubric red button (`#9B1C1C`, shown here) or testing a dark ink button (`#1F1A16`) closer to the reference's black button?
4. **First-launch tip on Home:** Should the dismissible "Begin with today's hour" callout appear on first launch, or should tapping "Begin" open a completely clean Home screen?
5. **Existing v2 prototype decisions:** Your approval on the v2 prototype (`red-prayer-book-walkthrough-v2.pen`) and whether to keep or change the printed book page 1 title page are still open before any app build begins.

---

## Files in This Proposal Folder

- `/workspace/redprayerbook-onboarding-proposal/PROPOSAL.md`
- `/workspace/redprayerbook-onboarding-proposal/onboarding-proposal-contact-sheet.png`
- `/workspace/redprayerbook-onboarding-proposal/reference-vs-proposal.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/01-opening.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/02-hours-preview.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/03-prayers-preview.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/04-calendar-bible-preview.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/05-reminders.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/06-name.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/07-first-launch-home.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/01-opening-night.png`
- `/workspace/redprayerbook-onboarding-proposal/screens/05-reminders-night.png`
