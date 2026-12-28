# Red Prayer Book: Proposed Benefits Screen Adaptation

Status: Separate proposal for Andy Acevedo to review (ask id `ask-ku644e`). Not added to `red-prayer-book-onboarding.pen` or `design\previews-onboarding`. No app code or existing design files changed.

Reference reviewed: `/workspace/appllama-bible-scroll/subscription-benefit/onb_wemd4-subscription-benefits.png` (identical to `/workspace/appllama-bible-scroll/full/09-subscription-benefits.png`).

## Suggested Placement

Place this screen **between Step 10 (Donation Social Proof) and Step 11 (Donation Plan Selection)**, keeping all four approved donation walkthrough screens intact:
- Step 8: Onboarding success
- Step 9: Generosity message
- Step 10: Donation social proof (placeholder)
- **Proposed Step 11: Benefits overview** (this proposal)
- Step 12: Donation plan selection
- Landing: First-launch Home tip

This order moves cleanly from mission (Generosity) -> trust (Social Proof) -> clear summary of features and what support enables (Benefits) -> gift selection (Donation Plan).

## Adapted Copy & Verified App Features

- **Mark:** Red Prayer Book Vellum cross (`✛`) instead of the reference crown of thorns.
- **Headline:** Everything you need for daily prayer
- **Subtitle (placeholder):** `[Placeholder: donation or subscription subtitle]`
- **Card 1: PRAYER & THE HOURS** (verified in `app/hours.tsx`, `app/book.tsx`, `app/intention.tsx`, `app/bookmarks.tsx`):
  - All seven canonical hours, tracked daily
  - Complete prayers of the book and printed pages
  - Personal prayer intentions and saved bookmarks
- **Card 2: CALENDAR & SCRIPTURE** (verified in `app/(tabs)/calendar.tsx`, `app/fasting.tsx`, `app/(tabs)/bible.tsx`, `lib/notifications.ts`):
  - Orthodox calendar, daily saints, and fasting guide
  - Daily Scripture readings and full Bible reader
  - Gentle reminders for morning, midday, and evening
- **Card 3: YOUR SUPPORT (PLACEHOLDER):**
  - `[Placeholder: what a donation unlocks or supports]`
  - `[Placeholder: cloud sync or supporter perk, if gated]`
  - `[Placeholder: or keep all prayers open to everyone]`
- **Billing line (placeholder):** `[Placeholder: billing or trial terms]` (does not claim "No payment due now" because donation/trial terms are undecided).
- **Primary button:** Continue (Vellum red `#9B1C1C`, night `#E08A7E`).
- **Footer links (placeholders):** `Terms [placeholder] | Privacy [placeholder] | Restore [placeholder]`.

## Questions for Andy

1. **Donation vs subscription wording:** The approved walkthrough calls this a donation gift, while the reference calls it a subscription ("Already Subscribed?", "Unlock the full experience"). Should this screen use donation/supporter language to match the approved flow, or subscription language?
2. **What donations unlock:** Should all core prayers, calendar, and Scripture stay free for everyone (with donations supporting the app and optional perks like cloud sync), or will certain features be gated behind a supporter tier?
3. **Billing / trial line:** Do you want a line above the button (such as "Cancel anytime" or a free trial note), or should we omit it until donation terms are finalized?
4. **Footer links:** Do you have Terms of Use and Privacy Policy URLs ready, and do you want "Restore Purchases" included (required by Apple if using App Store in-app purchases/subscriptions)?
5. **Placement:** Do you approve inserting this screen between Social Proof and Donation Plan Selection, and adding it to `red-prayer-book-onboarding.pen` once approved?
