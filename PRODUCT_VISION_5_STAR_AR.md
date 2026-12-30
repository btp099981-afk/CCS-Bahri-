# SCOC Bahri — Product Vision & Release Specification
Version: 1.0
Date: 2026-12-30
Package ID: com.scoc.bahri

## Product vision
SCOC Bahri is a welcoming, bilingual Christian life and Bible app for daily use. Public spiritual resources remain accessible to everyone. Private church/platform information is available only to authenticated members with server-enforced authorization. The app is a companion to the private member platform, not a replacement for it.

The goal is a polished, reliable, accessible, offline-capable product that can earn strong user ratings through real quality. A five-star rating cannot be promised; it must be earned through stability, usefulness, privacy, content quality and support.

## Product principles
- One clear primary action per screen; remove duplicate message actions.
- Every main section opens as a dedicated, complete screen with its own title, back navigation and relevant actions.
- No long, unattractive homepage made by stacking every section vertically.
- Arabic and English are complete interface locales, not partial text swaps.
- Offline-first for Bible text and downloaded resources; graceful online synchronization.
- No advertising. Support/donations may be offered separately and transparently.
- No public community feed or public display of private prayer requests.
- Admin-managed content should update without requiring an app release where technically possible.

## Navigation and screens
Primary navigation: Home, Bible, Library, Sermons, More. Use a consistent bottom navigation bar on phone layouts and a compact navigation pattern on larger screens. Each destination is a full-screen experience. Secondary destinations live in a structured More screen. About the app is nested inside Settings, not shown as a top-level section.

Home:
- Daily Bible verse with share action
- Daily devotional / reflection
- Continue reading
- Recently published sermons and library stories
- Member news card only for authenticated members
- Clear shortcuts; no duplicated message buttons

Bible:
- Fast local loading from bundled/indexed scripture data
- Book/chapter navigation and previous/next chapter
- Long-press verse selection; multi-verse range selection
- Highlight colors, bookmarks, notes, copy and share
- Search by word, phrase and reference
- Reading preferences: font family, font size, line spacing, page width, background, light/dark themes
- Preferences must visibly apply immediately and persist across restarts
- Offline reading and saved reading position

Digital library:
- Dedicated categories for complete Bible stories, children’s stories, character studies, Christian living, church history, Bible studies, books and illustrated learning resources
- Full reading detail screen, not summary-only cards
- Full story body, clear typography, paragraph spacing, illustrations where licensed/available, references and sharing
- Search, categories, bookmarks, recently read and download status
- Editorial completeness check before publishing; summaries must be labelled as summaries

Sermons:
- Dedicated sermon detail screen for every selected item
- Speaker, title, date, thumbnail, description, scripture references
- Audio/video playback when available; resume position and playback controls
- Text/transcript where supplied; download only when permitted
- Save and share

Hymns and worship:
- Searchable catalogue, audio player, lyrics, artwork and favorites
- Offline playback for downloaded items
- Admin-managed media with rights/attribution metadata

Prayer and daily spiritual life:
- Daily prayer and devotional
- Optional reminders controlled by the user
- Prayer requests sent privately to authorized church administrators/secretary
- Never expose private requests in public feeds or member news
- Reading and devotional progress stored locally unless account sync is explicitly enabled

Sharing the Word:
- Share verse as text or rendered image
- Multiple polished, readable templates; optional app/brand attribution
- Share stories, devotionals and sermon links
- Use Android Sharesheet for WhatsApp, Facebook, Telegram, Instagram and other installed apps
- Generated share images must preserve correct Arabic shaping and right-to-left layout

Member platform connection:
- Public users can use public app resources without signing in
- Member sign-in uses the existing platform identity; no separate duplicate account system
- Member news and notices are fetched only after authentication
- Server-side authorization / row-level security is mandatory; hiding UI is not security
- Show clear signed-out, loading, empty, offline and error states
- Cache only content explicitly approved for member caching; clear sensitive cache on logout
- Deep links open the matching member news item in the platform when authorized
- Notifications must not reveal private content on lock screens unless user opts in

Settings:
- Language (Arabic/English), reading appearance, downloads, notifications, account, privacy, help/support and About
- About screen is inside Settings
- Language switch updates all visible labels, navigation, dialogs, validation, dates and directionality; no mixed-language fragments

## Visual and interaction system
- Calm, modern church identity using the existing blue/white visual direction
- Consistent typography with verified Arabic glyph coverage and correct shaping
- Proper RTL/LTR layout, no clipped or disconnected Arabic letters
- Accessible contrast, scalable text, large touch targets and clear focus states
- Consistent iconography and spacing; avoid decorative clutter
- Loading skeletons or progress feedback for network content; never leave blank panels
- System back button returns to the previous screen predictably
- Remove duplicate message buttons and any dead/inert controls

## Performance and reliability targets
- Local Bible screen should render without network dependency.
- Cached screens should open promptly on low-end Android devices.
- Paginate long lists and lazy-load images/audio metadata.
- Compress images and use appropriate audio formats; avoid inflating the APK with unused media.
- Graceful offline mode with retry controls and clear sync status.
- No crash on startup, navigation, language change, rotation/resume or denied permissions.
- Preserve app data safely across upgrades; include database/schema migration tests.

## Security and privacy
- Keep service-role secrets out of the app.
- Enforce member-only access on the backend, not only in JavaScript/UI.
- Use secure session storage and refresh handling.
- Validate external links and uploaded content.
- Request only necessary Android permissions.
- Provide privacy policy, account/data deletion path where applicable, and accurate Play Console Data safety disclosures.
- Prayer requests and member-only news are private data and must be protected accordingly.

## Content governance
- Every published story, sermon, hymn and image must have source/rights/attribution recorded where required.
- Do not bundle copyrighted Bible translations, hymns, books or images without appropriate permission.
- Stories must be complete and proofread before being labelled complete.
- Arabic and English content should be reviewed independently; automatic translation alone is not publication-ready.
- Admin controls should support draft, preview, publish, unpublish and audience visibility.

## Google Play release gates
1. Build a signed release AAB (and APK for internal testing) using the correct production signing key.
2. Confirm application ID, versionCode/versionName, target SDK and app links.
3. Test clean install, upgrade install, offline behavior, account sign-in/out and data migration.
4. Test on multiple Android screen sizes and Android versions, including low-memory devices.
5. Verify all navigation, reading preferences, long-press selection, sharing, media playback and member-only authorization.
6. Verify Arabic/English RTL/LTR behavior and screen-reader labels.
7. Complete privacy policy, Data safety, content rating, app access instructions and store listing assets.
8. Run Play internal/closed testing and resolve crashes and high-priority defects before production.
9. Confirm production backend configuration and remove debug/test endpoints and logging.
10. Never claim Play Store readiness until the release build and tests have passed.

## Delivery phases
Phase 1 — Audit and stabilization: map existing screens, remove duplicate actions, fix navigation and language foundations, identify current Bible and content defects.
Phase 2 — Core experience: rebuild Home, Bible reading and settings interactions; optimize local scripture access.
Phase 3 — Content experience: complete library reader, sermon detail, hymns and sharing.
Phase 4 — Member connection: integrate secure member news and notifications with the existing platform.
Phase 5 — QA and release: accessibility, performance, security, regression testing, signed release AAB and Play Console preparation.

## Acceptance criteria for the reported defects
- Exactly one message action in the relevant interface.
- Every main section opens as an independent screen and can be exited using visible back navigation and Android system back.
- Library displays full stories with correct Arabic rendering; no placeholder-only or summary-only content presented as complete.
- Language switching updates the whole app consistently and correctly handles RTL/LTR.
- About is accessible only under Settings.
- Bible verses appear from local data promptly; long-press selects; selection actions work.
- Every reading appearance control demonstrably changes the reader and persists after restart.
- Each sermon opens a dedicated detail/player screen.
- Member news is invisible to signed-out users and protected by backend authorization.
- A signed production build is delivered only after build, installation, upgrade and regression checks pass.
