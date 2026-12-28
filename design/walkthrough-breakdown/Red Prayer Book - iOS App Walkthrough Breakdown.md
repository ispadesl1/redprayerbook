# Red Prayer Book - iOS App Walkthrough Breakdown

Source: ashen_one, "How to Make An Entire iOS App That Doesn't Look Like AI Slop (1 Hour Full Walkthrough)", https://x.com/ashen_one/status/2049894511145279801 (posted April 30, 2026). Length 1:01:51.

This breakdown covers all 21 chapters. On-screen text was checked on the 1080p video. Spoken steps come from the YouTube captions, which were spot-checked against the X video's own audio at 00:00, 12:40, 23:45, 33:30, 46:25, 58:40 and 61:20. The captions match that timeline. No API key values are recorded here. Nothing in the app or design files was changed.

How to read each chapter:
- **What the video shows** is the author's method.
- **Red Prayer Book now** is the current Red Prayer Book state, split into built and only designed.
- **Next action** is the one concrete step for the Red Prayer Book.
- **Conflict** marks a clash with Andy's decisions.

## Ordered starter checklist

Do these in order. Each item is small enough to finish on its own.

1. Open PR #5, `cursor/selected-screens-ecd8`, and confirm the 24 selected screens in light and night Vellum before anyone merges it.
2. Keep PR #5 unmerged until Andy decides to bring it into `main`.
3. Have the senior Pro UI Designer open `red-prayer-book-onboarding-mascot.pen` and list the approved onboarding steps 1, 5, 7, 8 and 9 with their censer poses.
4. Prepare a plan for building that approved onboarding in Expo, and wait for Andy's approval. The coded onboarding is still the older three welcome slides plus a name step.
5. After that approval, build onboarding step 1 in Expo with the approved waving censer in place of the small cross.
6. Build onboarding steps 5, 7, 8 and 9 with their approved censer poses, including the thin cream outline on night screens.
7. Build the remaining approved onboarding steps, including account, name, generosity, donation social proof and donation plan, as screens only.
8. Leave the approved benefits screen separate until Andy says where it goes.
9. If Andy wants the censer animated, propose one short loop for onboarding step 1 only, with the first frame identical to the approved still, and wait for approval.
10. Let the senior Pro UI Designer finish adding the five Orthodox-leaning Bibles already queued on PR #5. The King James Version stays.
11. Write the real privacy policy text to replace the bracketed Settings placeholder.
12. Write the real terms of use text to replace the bracketed Settings placeholder.
13. Walk the built prayer flow on a phone or Expo Go: Home, My prayer rule, Pray the rule, Daily readings, Bible, History, Settings.
14. Repeat that walk in night Vellum.
15. Check that every prayer, calendar day and Scripture chapter opens with no account.
16. Report each bug with a screenshot and the exact broken behavior.
17. Later, and only after Andy approves, connect real Apple, Google and email accounts, and keep a guest path.
18. Later, and only after Andy approves, connect real donations without locking prayers, calendar or Scripture.
19. Only if Andy asks, make a local Vellum landing page. Do not publish it.

## Standing Red Prayer Book decisions used here

- Expo SDK 54, expo-router, React Native, TypeScript. Repo ispadesl1/redprayerbook. App code in artifacts/red-prayer-book/.
- Vellum look: light paper #F5EFE3, ink #1F1A16, rubric #9B1C1C. Night paper #1C1814, ink #F3E6D4, rubric #E08A7E. Font EB Garamond. Light by default.
- Editorial layouts. No bento boxes or icon tiles.
- Mascot is the cartoon incense burner. Approved on onboarding steps 1, 5, 7, 8 and 9. It replaces the small cross above the headline. Thin cream outline on night screens.
- Onboarding follows Scroll The Bible. The donation walkthrough follows BibleScroll: Christian Focus. Account creation: Apple, Google and email. Real accounts and real donations come later.
- Prayers, calendar and Scripture stay free for everyone. Donations support the app. Benefits screen uses donation or supporter wording.
- Prototypes are Pencil (.pen) files. The senior Pro UI Designer leads. Andy approves the plan and variants before building.
- Work stays local. Nothing is published unless Andy asks.
- Grok Imagine is Andy's default asset generator for website builds.

## Red Prayer Book status at a glance

**Built in code on `main` (`cb889c26`):**
- The core prayer book: Home, Hours, Prayer Book, prayer reading, printed book with page curl, Bookmarks, Calendar, saint life, Fasting, Bible, You, Settings, Compose and Companion.
- Vellum colors and EB Garamond are already the theme.
- The onboarding in code is an older short flow: three welcome slides and "What should we call you?"

**Built in code on PR #5, not merged:**
- PR #5 is open. Branch `cursor/selected-screens-ecd8` is 45 commits ahead of `main` and 0 behind. Head is `11f8083a`.
- It adds My prayer rule, Reorder, Reminder time, Pray the rule, Things on my mind and private notes, Daily readings, Bible version picker, History, rebuilt Settings and Delete account.
- Prayer rules, private notes and history stay on the device.
- The bottom tab bar becomes the capsule dock on every page.
- An audit of commit `14b461f6` passed. Later commits on the branch fix the audit's follow-ups: missing-chapter version list, reorder fade, night sheet edge, You press states and FadeIn easing.
- The audit ran an Expo web build. A native iPhone run was not part of that audit.

**Only designed, not built:**
- The approved Scroll The Bible-style onboarding, in `red-prayer-book-onboarding.pen` and `red-prayer-book-onboarding-mascot.pen`.
- The censer mascot. Its artwork is still images only. No mascot asset is in the app code.
- The donation walkthrough and the benefits screen.
- The broader Pencil walkthroughs `red-prayer-book-walkthrough.pen` and `red-prayer-book-walkthrough-v2.pen`.

**Screens that exist but are not connected:**
- Apple, Google and email sign-in, account, delete account and donations are preview screens. `lib/account.ts` is an in-memory stand-in.
- Other Bible translations, privacy and terms are bracketed placeholders. The King James Version works.
- Five Orthodox-leaning Bibles are queued to be added on PR #5 by the senior Pro UI Designer: International Orthodox Version, Greek Orthodox Bible, Church Slavonic Elizabeth Bible in traditional script, the same Elizabeth Bible in civil Cyrillic, and the Romanian Orthodox Synodal Bible 1914. The King James Version stays.
- The only landing file in the repo is a template titled `APP_NAME_PLACEHOLDER`.

## 1. 00:00 Building an App Overview

**What the video shows.**
1. He opens on Merl, the app he says he built in one week.
2. He shows Merl's onboarding. A large mascot fills most of each screen. Headlines are short. One main button sits at the bottom.
3. Later Merl screens include a name prompt, "Continue with Apple," and a Merl Pro paywall.
4. He lays out the path: find an idea, find UI inspiration, make a mascot, animate it, design the screens, wire the backend and set up paywalls.
5. He jokes that the finished app is waiting for rejection rather than approval.

**Red Prayer Book now.** The Red Prayer Book already has the Vellum direction, the approved incense-burner mascot, Pencil onboarding prototypes and a working Expo prayer book.

**Next action.** Use PR #5 as the current quality check: open its light and night screens and note any screen that does not keep one clear focus.

**Conflict.** Copying Merl's dark, full-bleed mascot style would leave Vellum.

## 2. 01:19 How I Made Merl in One Week

**What the video shows.**
1. He tours the Merl landing page at merlai.app.
2. Merl is a "wrapper of wrappers." Google Gemini, Claude, fal.ai and OpenAI sit behind it.
3. The agents are Editor (resumes), Echo (writing in the user's voice), Shine (headshots), Cutter (video and image generation, including Seedance 2.0 and Kling 3.0) and Designer (room decorating).
4. The difference he claims is a hand-written skill file behind each agent. The skill file rewrites the user's request before it reaches the model. He spent about a day on it.
5. He says a wrapper is fine if the experience and the hidden instructions are specific, and cites Cal AI as a wrapper that succeeded.
6. The landing page is cream and editorial. The main headline is "We make AI better. And actually easy to use." A later section reads "Specialists. One crew. In your pocket."

**Red Prayer Book now.** The Red Prayer Book is a prayer and Scripture app. Compose and Companion are existing optional AI screens backed by an Express server. There is no finished landing page.

**Next action.** Leave the landing page until the app work above is done. If one is later requested, lead with one editorial Vellum headline and show the real prayer screens.

**Conflict.** Building the product around paid AI APIs does not match the Red Prayer Book.

## 3. 03:16 Market Research for Ideas

**What the video shows.**
1. He uses Sensor Tower and AppKittie to see which apps make money. He says none of the tools are sponsored.
2. Sensor Tower is on the iPhone top charts for the US, dated 2026-04-29.
3. He skips giants such as ChatGPT, YouTube and LinkedIn, and skips games.
4. He filters to Health and Fitness. Examples he cites: Olive holistic food scanner at about $700k to $800k a month, a sleep tracker at about $30k a month, and a habit tracker at about $8k a month.
5. He then searches AI. He cites an AI photo enhancer at about $90k a month with about 2 million downloads, and an AI photo editor at about $60k a month.
6. His rule is to copy a proven category and aim for a small share of it, about 2 percent of a large market.

**Red Prayer Book now.** The product idea is already chosen. Onboarding is modeled on Scroll The Bible, and the donation walkthrough on BibleScroll: Christian Focus.

**Next action.** Do not restart idea research. If any comparison is needed, note only what other Orthodox prayer apps hide behind a paywall, so the Red Prayer Book can stay free.

**Conflict.** Choosing an idea because it can be monetized conflicts with keeping prayers, calendar and Scripture free.

## 4. 07:04 Choosing the Wrapper Concept

**What the video shows.**
1. He turns the photo-enhancer idea into a one-job app: put your face onto a video.
2. He wants at least about $10k a month, roughly half a percent of a proven market.
3. He says an idea is only proven bad after a buy button exists and people refuse to pay.

**Red Prayer Book now.** The concept is settled. The built app already centers on praying the rule and reading Scripture.

**Next action.** Keep new work inside that one job. Do not add side features from this video.

**Conflict.** A paywall as the test of the idea conflicts with the donation model.

## 5. 08:51 Pinterest UI Inspiration

**What the video shows.**
1. He searches Pinterest for "iOS tech app" and then the broader "iOS app design."
2. For Merl he wanted a mascot that takes most of the screen, bright punchy colors and a snappy feel.
3. He collects several references, including ones he would not normally pick.
4. He decides the onboarding should show what the app does and then go straight in.
5. He says the vibe matters more than the feature, because the feature is just an API call.
6. His companion article says to pin about 5 to 10 designs.

**Red Prayer Book now.** Visual direction is already approved as Vellum. Reference material exists in the pencil and screen-gaps folders. The screen-gaps study used BibleScroll: Christian Focus and Hallow.

**Next action.** If the designer needs another reference, collect only editorial, liturgical or book-like examples and judge them against Vellum.

**Conflict.** Merl's bright, clay, full-bleed look conflicts with Vellum and with Andy's dislike of generic AI-looking layouts.

## 6. 11:16 Define Style + Mascot Plan

**What the video shows.**
1. He reviews four or five saved references:
   - ToDoDo, a clay character holding a giant yellow pencil.
   - Animal trading cards, with names such as Fox, Lion, Elephant, Giraffe, Leopard and Wolf.
   - A dark app whose soft blob shapes blend into the screens.
   - A doodle-style Monster Hunter game app.
   - Bold thank-you cards with large poster type.
2. The traits he wants are a big mascot, bright colors, a distinct art style, very large type, and a borderless design where areas blend together.
3. He points to layouts with one button and only a few words.
4. He returns to the Merl landing page, including "Specialists. One crew. In your pocket." On Merl, most of the screen is the mascot, and the large title says what the app does.
5. Before leaving this chapter he is briefly in a Claude project named "NEW BILLION DOLLAR APP IDEA," with Opus 4.7 selected.

**Red Prayer Book now.** Style and mascot are defined. The mascot sits in place of the small cross above the headline on approved onboarding steps 1, 5, 7, 8 and 9. Those placements exist only in Pencil.

**Next action.** Keep the approved placement. Have the designer confirm each of the five censer placements in the mascot Pencil file before any build starts.

**Conflict.** A full-screen mascot background would push against the book-like Vellum reading layout.

## 7. 12:00 Create Mascots in GPT Image 2.0

**What the video shows.**
1. He uses ChatGPT because image generation is inside the same chat. He calls the model GPT 2.0.
2. He creates a project named "wrapper app" so the references and memory stay together.
3. He uploads five references.
4. He dictates a voice-to-text brief. It says the app is an iOS wrapper of a video generation API, the only job is putting the user's face onto a video, and he wants each of the five styles named and help choosing a mascot.
5. ChatGPT names the ToDoDo style "Claymorphism / soft 3D illustration UI." It calls the animal cards a gamified collectible card UI and the thank-you cards bold typographic poster work.
6. Its best mascot direction is a "Shapeshifter Mascot": a simple base form whose face keeps changing. He likes the clay blob that can turn into other things, compares it to Ditto, and says they will not steal Ditto.
7. ChatGPT also suggests "Preview before generate," so users trust the result.
8. He attaches the Monster Hunter screenshot and asks for onboarding in that vibe: the clay mascot fills most of the page, one or two buttons sit at the bottom, and one text line sits at the top.
9. The result is three options:
   - Option 1, yellow: "You. Anywhere. Any scene." Button "Let's create!"
   - Option 2, purple: "One face. Infinite possibilities." Button "Get started."
   - Option 3, blue: "Step in. Steal the scene." Button "Start now."
10. He edits it to remove the phone mockups and put the characters on a plain white background, like a photo shoot.
11. He drops pink and purple, replaces the purple character with black, and expands to five characters.
12. The five are yellow with a paintbrush, blue with a clapperboard and sunglasses, black holding a framed face, green with a headset, and white holding a phone.
13. He then asks for five separate images, one character in each.

**Red Prayer Book now.** The incense-burner mascot is approved. The main artwork and an expression sheet are in `/workspace/redprayerbook-mascot/`. Transparent sprites are in the mascot onboarding proposal. None of these are in the app code.

**Next action.** Do not redesign the mascot. Export the five approved censer poses as transparent stills, ready for the onboarding build after Andy approves that build.

**Conflict.** Inventing a new mascot family would undo the approved censer.

## 8. 17:04 Animate Mascots with Seedance 2.0

**What the video shows.**
1. He uses Higgsfield only as a place that hosts Seedance 2.0. Any host with Seedance 2.0 would do.
2. He first shows Merl's existing clips: the same mascot with a wand, writing, checking a phone, crossing arms, tipping a hat, holding a scroll and reading a spell book. He says Merl has about 20 of these.
3. He sets 1080p and 9:16 portrait. He first looks at 15 seconds, which showed "Generate 180," then 4 seconds, which showed "Generate 48," and settles on 5 seconds. At 5 seconds the button reads "Generate 60."
4. A group prompt asks all the characters to interact and use what they hold. He then switches to one character per clip.
5. He uploads each isolated character. Uploads are checked for eligibility. Famous people can be refused.
6. The single-character prompts:
   - Yellow: paint something on an easel.
   - Blue director: click the clapperboard and put the sunglasses on and off.
   - Black portrait: the held yellow face changes to blue, then teal, then white, then rainbow.
   - Teal: listen to music with a hand on the headset.
   - White: take a phone call, look disgusted, and turn the phone off.
7. He notes that if the prop is not used, the video model may drop it.
8. He downloads the MP4s into a folder named "ditto." Saved names include "yellow painting.mp4," "director.mp4," "portrait.mp4," "phone call.mp4," "dancing.mp4" and the group clip "all of htem.mp4." He counts six videos.
9. He says he usually has ChatGPT write the video prompt, though here he writes them himself.

**Red Prayer Book now.** Mascot assets are still images. No animated censer clips were found.

**Next action.** Ask Andy whether the censer should be animated on the approved onboarding steps. If yes, propose one 4 to 5 second loop for step 1, keep the first frame identical to the approved still, and give the censer one small action such as a gentle swing of the chain or a slow rise of smoke. Grok Imagine is the default generator.

**Conflict.** Using Higgsfield as the default would go against Andy's Grok Imagine default. Adding mascot motion inside the main app is an open question Andy has not answered.

## 9. 23:41 Design Onboarding in Claude Design

**What the video shows.**
1. He opens claude.ai/design and creates a prototype named "ditto app," with the default design system and high fidelity.
2. He first feeds his favorite reference back into ChatGPT and asks for iOS app UI designs using the characters. That result copies the dense Monster Hunter layout, including another designer's character. He rejects the copied character.
3. Around 25:07, while still in that ChatGPT step, he says "let's turn this on to Opus 4.7." No Claude Design dropdown showing Claude 3.5 Sonnet was confirmed.
4. He asks ChatGPT for a three-step onboarding that uses his own characters: black on step 1, white on step 2 and teal on step 3. The character fills the screen, a little text sits on top, and a few buttons sit at the bottom.
5. The corrected screens are titled "Welcome to Monster Hunter," "Track Your Progress" and "Stay Connected." He likes the layout and plans to replace the pictures.
6. He saves that image as onboarding.png and attaches it in Claude Design with Add screenshot. The setup chips are Hi-fi design, Interactive prototype and Design System.
7. His Claude Design brief: the app puts a face onto a video; make a three-page onboarding that explains it; he will later swap the background for a video.
8. Claude Design asks questions. The recorded answers are:
   - App name: Transform AI - Video Swapping.
   - Device frame: No frame, just the screens.
   - Layout: Match the spirit but explore variations.
   - Background while waiting for the video: Placeholder rectangle that says "video goes here."
   - Hero visual: Mix, a different visual per screen.
   - Accent color: Black & white only (like reference). "Add a single bold accent" was offered, but it is not the recorded answer.
   - Typography: Bold display / editorial.
   - Interactivity: Both, show all three and make it interactive.
   - Variations: Yes, 2 to 3 different visual directions.
   - Tweaks: add whatever Claude thinks is best.
   - Logo: no logo.
9. Alongside the placeholder choice, he types that the eventual MP4 will take up the entire page rather than sit in a rectangle.
10. He says a generation can take 10 to 15 minutes and can stall, so watch it.
11. He then asks it to replace the page-2 background with one of his clips.

**Red Prayer Book now.** Onboarding prototypes are Pencil files. The sequence is modeled on Scroll The Bible. The mascot is approved on steps 1, 5, 7, 8 and 9. The coded onboarding is still the older short flow with a small cross above the headline.

**Next action.** Stay in Pencil. Ask Andy to approve a build plan for the approved onboarding, starting with step 1. The senior Pro UI Designer leads that plan.

**Conflict.** Moving the design process into Claude Design, and the full-bleed video background, conflict with the Pencil workflow and Vellum.

## 10. 29:01 Getting Some API Keys

**What the video shows.**
1. While Claude Design runs, he looks for the API that will power the feature.
2. He uses fal.ai and finds Kling video v3 motion control. The page he opens is `fal-ai/kling-video/v3/pro/motion-control`.
3. That model takes a prompt, an image URL for the face, and a video URL for the motion.
4. He says Higgsfield also has an API.
5. He collects the key to paste in later.

**Red Prayer Book now.** No video-generation feature is part of the Red Prayer Book.

**Next action.** Skip this key. Do not add a paid generation backend.

## 11. 30:35 Onboarding Video Choices

**What the video shows.**
1. He attaches dancing.mp4 and phone-call-man.mp4 and asks Claude Design to swap the backgrounds of onboarding 1 and 3.
2. Claude Design offers three directions:
   - A · Editorial, close to the reference.
   - B · Cinema, full-bleed video with copy in a dark scrim.
   - C · Type takeover, oversized italic numerals and one huge serif word.
3. Interactive prototypes sit beside those static directions.
4. The three steps are the same in each direction: your face goes here, this is the video you choose, and this is the result. On-screen lines include "Put your face in any video," "Upload any" and "Then it's all you."
5. He likes the simplest formatting and the text treatment. He rejects a variant where the video is too small.
6. He picks A and says to use those three screens exactly. He tells Claude to get rid of B, C and the interactive prototypes.

**Red Prayer Book now.** Onboarding is already designed in Pencil and partly approved. The built onboarding has not been updated to that design.

**Next action.** When the onboarding build is approved, compare the built screens side by side with the approved Pencil frames, in light and night, before moving on.

## 12. 32:30 Build Full App Screens on Claude Design

**What the video shows.**
1. He tells Claude Design to keep A exactly and build the rest of the app: home, history and settings.
2. The navigation bar should have only those three items.
3. He also asks for terms of service, privacy policy, delete account and the paywall.
4. He attaches more images and clips and lets it place them.
5. The finished screen copy:
   - Create or home: "Drop a clip, drop a face."
   - History: "Everything you've made."
   - Settings: "The boring important bits."
   - Paywall: "Unlimited face swaps." The plans on screen are Yearly $59.99/yr, marked best value and save 50%, and Monthly $9.99/mo.
   - Delete account: "We'll miss you, but okay."
6. Terms and privacy are labeled LEGAL 01 and LEGAL 02.

**Red Prayer Book now.** The selected main screens are built on PR #5. Settings already has Donation support, Privacy, Terms of use and Delete account. Privacy, terms and donations are placeholders. The main tabs are Home, Prayers, Calendar, Bible and You.

**Next action.** Draft the real privacy policy and terms of use for Andy to review, so the two bracketed Settings placeholders can be replaced.

**Conflict.** A subscription paywall conflicts with free prayers, calendar and Scripture. Cutting the app to three tabs would drop existing prayer-book sections.

## 13. 33:28 Setup Supabase + Railway

**What the video shows.**
1. Supabase is for stored user data, such as a name or credit usage.
2. He opens an existing Supabase project named "merl ai," on the free plan, in AWS us-east-2.
3. He goes to Project Settings to get an API key.
4. An MCP connection is optional. He warns that broad MCP access can damage the database.
5. Railway is for hosting the landing page. He opens a Railway project also named "merl ai," with a production environment, and collects a Railway API key.
6. RevenueCat is left for later.

**Red Prayer Book now.** Real accounts and real donations are planned for later. Prayer rules, notes and history are stored on the device.

**Next action.** Leave backend accounts until Andy is ready. When accounts are built, keep secrets on a server, never inside the app bundle.

**Conflict.** Publishing a Railway landing page conflicts with keeping work local.

## 14. 35:31 Claude Code GitHub Setup

**What the video shows.**
1. He uses the Claude desktop app first and says he pays for the $100 plan.
2. He creates a new private GitHub repo. The repo slug on screen is `tranformer-ios-app`, missing the s. He turns on a README.
3. He starts Claude Code on Opus 4.7 and keeps it in plan mode so nothing is changed yet.
4. He sets the transcript view to Verbose.
5. He reviews the finished Claude Design screens.
6. He hands the design over from Share. The handoff dialog offers Copy command and Download zip. The command says to read the attached ditto-app.zip and implement Onboarding.html. That limit is why the rest of the app is missing later.
7. He opens a second session and renames it "Ditto one." He waits for the first build to finish so the two sessions do not collide.
8. After about 17 minutes he pushes to main. The commit message is "Implement Transform AI onboarding (editorial variant)."

**Red Prayer Book now.** The repo already exists. Design lives in Pencil. The selected-screens build is on PR #5 and is not merged.

**Next action.** When handing a design to a builder, name every approved Pencil screen that should be built, not only the onboarding. Do not push to main without Andy's say-so.

## 15. 38:57 Multi Terminal + Simulator Workflow

**What the video shows.**
1. He moves to the terminal because it can control the computer, including the iOS Simulator.
2. He opens two terminal tabs and the Simulator beside them.
3. He asks Claude how to clone the repo, then clones it locally.
4. He launches Claude with `claude --dangerously-skip-permissions`.
5. He asks it to open the app on an iPhone 17 Pro Max simulator. The simulator that opens is iPhone 17 Pro Max.
6. He uses `/model` to switch one session to Sonnet 4.6 to save Opus usage and leaves the other on Opus 4.7.
7. The onboarding appears and matches the design. He notices an extra button. The last onboarding button, "Let's go," is broken. The home and settings screens do not appear.

**Red Prayer Book now.** The app is Expo, so it can be previewed with Expo tooling. The Apple iOS Simulator needs a Mac. Andy's Windows PCs cannot run it. PR #5 was audited in an Expo web build.

**Next action.** Preview PR #5 on a phone or Expo Go. Check that every approved screen is present before adding features.

**Conflict.** Always-on bypassed permissions conflicts with Andy's approval gate before building.

## 16. 43:17 Fixing Errors

**What the video shows.**
1. Only the onboarding came across in the handoff. Claude confirms the repo contains only the editorial onboarding.
2. He goes back to Claude Design and downloads the full zip.
3. He drops `ditto-app.zip` into the terminal session and tells it to build the rest of the app from that file.
4. Claude had already said the broken "Let's go" button came from being scoped to onboarding only.

**Red Prayer Book now.** PR #5 already contains the selected screens. The approved onboarding is still only in Pencil.

**Next action.** When a screen is missing, point the builder at the exact approved Pencil screen rather than letting it invent a replacement.

## 17. 44:00 Backend Keys Integration

**What the video shows.**
1. In the second terminal he switches to plan mode and supplies keys: fal.ai for Kling 3 motion control, Railway for the later landing page, and Supabase for user data.
2. He pastes those keys into the terminal chat. They are visible on screen. They are not copied here.
3. The fal.ai key he creates is named MERL and has admin scope.
4. Claude stores the three keys in a project-root `.env` and adds `.env` to `.gitignore`.
5. Claude's own guidance is that the fal.ai key needs a backend proxy and should not ship in the iOS app, the Railway token is for the CLI only, and the Supabase publishable key can be used by the client.
6. After the plan is ready, he turns bypassed permissions back on.
7. One session keeps building the UI while the other plans the backend.
8. He comments that the paywall looks good and the settings screen still looks ugly.

**Red Prayer Book now.** Real accounts and donations are later. Account screens are previews.

**Next action.** Split work only after the UI is stable. Store keys outside the repo and outside chat logs. Review settings and legal screens with the same care as onboarding.

## 18. 46:23 Landing Page Generation

**What the video shows.**
1. He asks the second session, on Sonnet, to make a landing page from the assets in the folder, avoid "iOS slop," make it pretty, and open it on localhost.
2. He walks the simulator: onboarding, home, history, settings, terms, privacy, open-source licenses, notifications, watermark, restore purchases, paywall, loading and result. Share does not work. New does. Delete account and sign out exist. Apple sign-in is not added yet.
3. To improve the app he suggests returning to Pinterest and Mobbin, and making about 10 more mascot clips. Merl cycles about 20 clips so a refresh shows something new.
4. The two sessions do not share memory. He tells one to read the secrets file the other created.
5. He wires fal.ai and leaves Railway for the landing-page session. He specifies Kling 3 motion control only, with both an image input and a video input. He postpones Supabase.
6. The landing page opens at `localhost:3000/landing/`. The hero headline is "Your face. Any video." A preset section reads "Pick a scene. Make it yours." and shows the dancer, director and portrait mascots. The page uses Fraunces and Inter.
7. He says it still looks somewhat generic and leaves it. He updates GitHub with a push to main.

**Red Prayer Book now.** No finished landing page. The repo only has a placeholder landing template.

**Next action.** A landing page can wait. If one is made, keep it local, use Vellum and EB Garamond, and follow the emil-build-workflow. Do not publish it.

**Conflict.** Hosting on Railway and cycling mascot videos through the whole app are outside current decisions.

## 19. 53:52 Test Generation

**What the video shows.**
1. He tests the real feature. He drags a video and a face image into the Simulator so they land in Photos.
2. The loading screen names the stage and shows a percentage, such as uploading video and rendering.
3. The first run fails because the image is below the provider's minimum size. He screenshots the error and asks Claude to fix it.
4. Claude says fal wants at least 340×340 images. It normalizes the picked image to at least 768 pixels on the shorter side and re-encodes it as JPEG.
5. He then asks for history to record both successes and failures with before and after.
6. The job stalls near 91 percent, so he asks for a way to continue in the background and find the result in history.
7. The render takes about 6 minutes.
8. A finished card cannot be tapped, so he reports that and it is fixed. Save to Photos then works.
9. He says output quality depends on the model and on the input.

**Red Prayer Book now.** Not applicable as an AI test. The testing habit is useful. PR #5 already has empty states, undo for deleted notes and cleared history, and a daily-readings load-failure state.

**Next action.** Test the prayer flow end to end on a phone or Expo Go. Report each bug with a screenshot and the exact broken behavior. Check empty states, night mode, and that every prayer and Scripture text opens without an account.

## 20. 57:40 RevenueCat + Pricing Strategy

**What the video shows.**
1. He opens RevenueCat and keeps Claude open to explain each screen. The configuration screen shows no public API keys yet.
2. Spoken cost: Kling v3 at about $0.126 per second, so a 5-second clip is about $0.63. He also says he would turn on the pro tier.
3. The written Claude table says Kling v3 Standard is $0.112 per second, about $0.45 for a 4-second output, and about $1.50 per generation on Pro.
4. Apple takes 30 percent in the first year and 15 percent after the user's 12th month.
5. Claude's recommended structure:
   - Free: 3 free transforms for life, 720p, watermark.
   - Pro Monthly: $9.99 a month, 30 transforms, 1080p, no watermark, faster queue.
   - Pro Yearly: $59.99 a year.
6. Claude advises no top-ups and no weekly tier at launch.
7. He says not to copy those numbers and to check competitors.
8. The same products must be created in App Store Connect and linked to RevenueCat.
9. He shows Merl's existing App Store Connect products, including mana and vault consumables. He says Merl has 3 subscriptions and about 9 credit packs.
10. Apple sign-in still needs to be added and configured in App Store Connect.
11. Earlier in this stretch Claude warns that Kling Motion Control generates a new video rather than swapping only the face. He answers to keep Kling 3 motion control only.

**Red Prayer Book now.** The donation walkthrough is designed. Real donations are later. Settings has a Donation support preview that says no payment can be made yet. Account creation is planned with Apple, Google and email.

**Next action.** When donations are real, RevenueCat or Apple in-app purchase can carry a supporter donation. Keep all content unlocked. Do not add a free-trial limit.

**Conflict.** A subscription paywall that gates use conflicts with Andy's free-content and donation decisions.

## 21. 01:00:54 Final Wrap

**What the video shows.**
1. The delayed test render finishes, and he says the output is basically identical to the input scene with the new face.
2. He closes by saying the viewer now has the path from idea to a branded, backend-connected app that can be submitted.
3. He says this is the longest video he has made.

**Red Prayer Book now.** Design and a large part of the build are ahead of the video's starting point. The approved onboarding, the censer in code, real accounts and real donations remain.

**Next action.** Follow the ordered starter checklist at the top rather than restarting from idea research.

## Extra notes from the author's thread and article

- The author posted a written companion article. It repeats the same pipeline and adds App Store rejection causes: forced sign-in with no guest option, no AI consent, no account deletion, a vague paywall, and using the app icon as the promo image.
- In replies, the author says he runs Claude Code with bypassed permissions, and later prefers Codex.
- A reply asks whether API keys are embedded in the app. That question was not answered in the replies seen. On screen, Claude itself says the fal.ai key should go through a backend proxy rather than ship in the iOS app.
- Most other replies are praise.

## Remaining uncertainty

- The Claude Design model dropdown was not confirmed. The Opus 4.7 remark at about 25:07 happens while he is still in ChatGPT.
- He says one onboarding variant has a video that is too small, but he does not name that variant aloud.
- PR #5 was checked on an Expo web build. It has not been confirmed here on a native iPhone.
- The benefits screen remains separate from the onboarding file. Whether the censer should be animated is still open.
