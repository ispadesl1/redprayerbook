# Red Prayer Book: Revised Onboarding Proposal (v2)

Status: Proposal for Andy Acevedo to review. No app code, existing design files, .pen files, or files in Andy's project folder on DESKTOP-D657Q8B have been modified.

References reviewed:
- Scroll The Bible onboarding (`/workspace/appllama-bible-scroll/full/`)
- BibleScroll: Christian Focus donation walkthrough (`/workspace/appllama-biblescroll-christian-focus/`, including 74-second `onboarding-video.mp4`)
- BibleScroll: Christian Focus account screens (`/workspace/appllama-biblescroll-christian-focus/account/`)

Design system: Approved Vellum system (light default, optional Night Vellum), EB Garamond, tabular numerals, Vellum red primary button (`#9B1C1C`, night `#E08A7E`).
- Light Vellum: paper `#F5EFE3`, paper2 `#EEE5D4`, ink `#1F1A16`, muted `#574C42`, rubric `#9B1C1C`, rules `#D8CAB2`.
- Night Vellum: paper `#1C1814`, paper2 `#2A241C`, ink `#F3E6D4`, muted `#B9A995`, rubric `#E08A7E`, rules `#4A3F34`.

---

## Placement Reasoning

1. **Steps 1 to 5 stay in their approved order.** Keeping the opening statement and app previews first preserves Andy's approved choice to keep Calendar and Scripture together in Step 4, and introduces the app's value before asking for an account or a gift.
2. **Account (Step 6 + Sheet 6b) sits after Reminders and before Name.** After choosing prayer reminder times, connecting an account makes immediate sense as a way to back up bookmarks, reminders, and settings across devices. Tapping "Continue with Email" opens the "Create your account" modal sheet (Sheet 6b), matching the reference interaction. "Continue without an account" keeps offline use possible.
3. **Approved Name step (Step 7) stays intact.** Andy's approved wording ("Optional. Your name stays on this device and appears on the You page.") and buttons ("Begin" and "Continue without a name") are preserved so nothing approved is dropped. See Question 2 below about how Step 6b's Name field and Step 7 should work together.
4. **Donation walkthrough (Steps 8 to 11) sits right after setup, matching the reference video.** In `onboarding-video.mp4`, the four donation screens appear immediately after personal setup in exact order: Onboarding Success, Generosity Message, Donation Social Proof, and Donation Plan Selection.
5. **Landing (Step 12) opens Home C with the approved first-launch tip ("Begin with today's hour").**
6. **Progress indicator:** All 11 onboarding steps share a consistent 11-segment Vellum rule bar.

---

## Full Revised Sequence (11 Steps + Email Sheet + Home Handoff)

1. **Step 1: Opening statement** (`screens/01-opening.png`, Night: `screens/01-opening-night.png`)
   - Approved screen reused unchanged (progress bar updated to 11 segments).
   - Headline: Keep the *hours of prayer*, wherever the day leads.
   - Body: Morning and evening prayers, the Orthodox calendar, and Scripture on one quiet page.
   - Primary button: Continue (Vellum red). Secondary: Skip.

2. **Step 2: Daily hours preview** (`screens/02-hours-preview.png`)
   - Approved screen reused unchanged (Home C inside phone frame).
   - Headline: Pray the hours as the day unfolds
   - Body: Open the current hour, read slowly, and mark each one kept.
   - Primary button: Continue.

3. **Step 3: Prayers of the book preview** (`screens/03-prayers-preview.png`)
   - Approved screen reused unchanged.
   - Headline: Every prayer of the book, page by page
   - Body: Read the Trisagion, Psalms, and Creed, or turn the printed pages.
   - Primary button: Continue.

4. **Step 4: Calendar and Scripture preview** (`screens/04-calendar-bible-preview.png`)
   - Approved screen reused unchanged (Calendar B; Calendar and Scripture kept together in Step 4).
   - Headline: Today's saint, fast, and daily readings
   - Body: Follow the Orthodox calendar, fasting guide, and Bible in one place.
   - Primary button: Continue.

5. **Step 5: Prayer reminders** (`screens/05-reminders.png`, Night: `screens/05-reminders-night.png`)
   - Approved screen reused unchanged.
   - Headline: Gentle reminders for the hours
   - Body: Optional. Each reminder opens the prayer directly. Permission is asked only if you turn one on.
   - Rows: Morning prayers (7:00 AM), Midday prayer (12:00 PM), Evening prayers (9:00 PM).
   - Primary button: Continue. Secondary: Skip for now.

6. **Step 6: Connect your account** (`screens/06-account-connect.png`) [NEW]
   - Adapted from BibleScroll `02-how-it-works.png` + `05-sign-in-loading.png`, adding Google alongside Apple and Email per Andy's request.
   - Headline: Save your prayer rule
   - Body: Connect an account to keep your bookmarks, reminders, and settings across devices.
   - Sync card: Bookmarks and favorite prayers; Prayer reminder times and reading progress; Optional: the app still works offline on this device.
   - Visible placeholder: `[Placeholder: accounts and cloud sync are not yet built in the app]`
   - Actions: Continue with Apple (Vellum red primary with Apple mark), Continue with Google (Vellum paper2 button with Google mark), Continue with Email (rubric text link opening Sheet 6b), Continue without an account (muted italic link).

   **Sheet 6b: Create your account (Email modal sheet)** (`screens/06b-create-account-sheet.png`) [NEW]
   - Adapted from BibleScroll `04-create-account.png`.
   - Top-left circular close button (x).
   - Headline: Create your account
   - Subtitle: Enter your details to get started
   - Inputs: NAME (`Your name`), EMAIL (`name@example.com`).
   - Visible placeholder: `[Placeholder: email sign-up and password or magic-link auth are not yet built in the app]`
   - Primary button: Continue -> (Vellum red).

7. **Step 7: Your name** (`screens/07-name.png`)
   - Approved screen reused unchanged (progress bar updated to 7 of 11).
   - Headline: What should we call you?
   - Body: Optional. Your name stays on this device and appears on the You page.
   - Input: YOUR NAME (sample: Andy Acevedo).
   - Primary button: Begin (Vellum red). Secondary: Continue without a name.

8. **Step 8: Onboarding success** (`screens/08-onboarding-success.png`) [NEW]
   - Adapted from BibleScroll `onb-17-onboarding-success.png` (first screen of the donation sequence in `onboarding-video.mp4`).
   - Graphic: Vellum cross seal with subtle rubric, warm gold, and parchment celebration flecks.
   - Headline: Congrats, you just took the first step.
   - Subtitle: Your daily rule of prayer is set up and ready on this device.
   - Primary button: Continue (Vellum red), with note that the reference auto-advances.

9. **Step 9: Generosity message** (`screens/09-generosity-message.png`, Night: `screens/09-generosity-message-night.png`) [NEW]
   - Adapted from BibleScroll `onb-18-generosity-message.png`.
   - Headline: The Red Prayer Book runs on *Generosity*
   - Supporting block (placeholder): `[Placeholder: funding statement from Andy, e.g. reader-supported or donor-funded]`
   - Primary button: Continue (Vellum red).

10. **Step 10: Donation social proof** (`screens/10-donation-social-proof.png`) [NEW]
    - Adapted from BibleScroll `onb-19-donation-social-proof.png`.
    - Headline (placeholder): `[Placeholder: donor community headline]`
    - Peeking review cards (placeholders): `[Placeholder: review title]`, `[Placeholder: verified reader review quote. Do not invent reviews or borrow quotes from other apps.]`, `[Placeholder: reader name]`, and peeking second card.
    - Rating emblem with Vellum laurels (placeholder): `[Placeholder: rating]` / `App Store rating (once published)`.
    - Primary button: Continue (Vellum red).

11. **Step 11: Donation plan selection** (`screens/11-donation-plan.png`, Night: `screens/11-donation-plan-night.png`) [NEW]
    - Adapted from BibleScroll `paywall-01-donation-plan-selection.png`.
    - Header right action: Not now.
    - Headline: Choose your donation gift
    - Plan 1 (selected, rubric border, `MOST POPULAR` banner): Annual donation, `[Placeholder: $XX.XX billed yearly]`, `[Placeholder]` per day.
    - Plan 2: Weekly or monthly gift, `[Placeholder: $X.XX billed weekly/monthly]`, `[Placeholder]` per day.
    - Card: *A Note from the Creator* with `[Placeholder: personal note from Andy explaining how gifts support the Red Prayer Book and keep daily prayer accessible.]` and Scripture quotation: *"He which soweth sparingly shall reap also sparingly; and he which soweth bountifully shall reap also bountifully."* (2 Corinthians 9:6, KJV).
    - Sticky footer: Checkmark `[Placeholder: cancel anytime / billing terms]` + Vellum red `Continue` button.

12. **Landing: First-launch Home tip** (`screens/12-first-launch-home.png`)
    - Approved screen reused unchanged (Home C with dismissible callout "Begin with today's hour").

---

## Omissions from the Reference

- **App-blocking / Screen Time setup** ("Connect BibleScroll to Screen Time", "Choose Apps to Block", iOS Screen Time permission modal): Omitted because the Red Prayer Book has no app-blocking or Screen Time feature in its source code.
- **BibleScroll branding, third-party names, and Appllama watermarks:** Omitted.
- **BibleScroll prices, ratings, donor counts, reviews, founder note, and "100% donor-funded" claim:** Never carried over as facts; replaced with visibly marked placeholders.

---

## App Source Findings

Checked `/workspace/redprayerbook-cursor/main/redprayerbook-cb889c26548f641ef76550830eb5e91ea1683c81/artifacts/red-prayer-book/` (`package.json`, `app.json`, and all source files):
- **Donations, subscriptions, and payments:** None found. There are no StoreKit, Google Play Billing, RevenueCat, Stripe, or `expo-in-app-purchases` dependencies or payment screens. Only liturgical uses of the word "gifts" appear in `lib/prayers.ts` and `lib/canonicalHours.ts`.
- **Accounts and sign-in:** None found. There are no Apple Sign-In (`expo-apple-authentication`), Google Sign-In, OAuth, Firebase, Supabase, Clerk, or backend account endpoints. All user preferences, bookmarks, and prayer progress are stored locally on-device (`AsyncStorage` and `expo-sqlite`).
- **App blocking / Screen Time:** None found.
- **Bible translation in app:** `app/settings.tsx` currently displays `King James Version (KJV), from bible-api.com`.

---

## Placeholders Requiring Andy's Input

1. **Account sync and backend (Step 6 and Sheet 6b):** Accounts and cloud sync do not exist yet in the app.
2. **Funding statement (Step 9):** What accurate statement describes how the Red Prayer Book is funded (for example, reader-supported, donor-supported, or independent)?
3. **Donor community headline, reader reviews, and App Store rating (Step 10):** The app has no published App Store rating or verified reader reviews yet.
4. **Donation plan structure and prices (Step 11):** Annual amount, second plan cadence (weekly vs monthly, or one-time gift), exact prices, and per-day calculation.
5. **A Note from the Creator (Step 11):** Andy's own short note explaining what donations support.
6. **Cancellation and billing terms (Step 11):** Exact App Store / Google Play subscription or donation wording (for example, "Cancel anytime in App Store settings").

---

## Questions for Andy

1. **Account backend scope:** Do you want to build real Apple, Google, and email accounts with cloud sync (requiring a backend such as Supabase or Firebase), or keep accounts as prototype-only for now?
2. **Account Name vs approved Name step overlap:** Sheet 6b ("Create your account") asks for a Name, and Apple/Google may also return a name. Should Step 7 ("What should we call you?") be skipped automatically when an account provides a name, pre-filled for confirmation, or shown only to guests who choose "Continue without an account"?
3. **Sign in with Apple button style:** Apple Human Interface Guidelines normally require a black or white "Sign in with Apple" button for App Store review. Should we keep the Vellum red button in the prototype and switch to Apple's required style when building for iOS, or preview Apple's standard style now?
4. **Step 10 (Social Proof):** Since the app is not yet published with real ratings or reviews, should we keep Step 10 as a placeholder for post-launch, or omit Step 10 from the v1 launch build?
5. **Donation plans and hard vs soft paywall:** What prices and billing intervals do you want for the two donation tiers (annual + weekly, or annual + monthly)? And should users be able to tap "Not now" to enter the app without donating?
6. **Funding statement and Creator Note:** What wording do you want for the Step 9 funding statement and the Step 11 "A Note from the Creator"?
7. **Scripture translation on Step 11:** 2 Corinthians 9:6 is shown in KJV to match the app's current Bible (`app/settings.tsx`). Would you like to keep KJV or switch to another translation (such as NKJV or RSV)?
8. **Step 8 (Onboarding Success) transition:** Should Step 8 auto-advance after about 2 seconds like the reference, or wait for the user to tap Continue?
