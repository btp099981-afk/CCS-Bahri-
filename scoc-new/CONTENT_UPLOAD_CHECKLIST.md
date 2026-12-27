# SCOC Bahri — Content to upload from the existing admin panel

The Android app now reads the church's existing Supabase content tables. Use the existing CCS Bahri website's **Admin → Content Manager**; do not upload into GitHub or the Android APK.

## What is already in the database — do not download again

- Full Arabic Van Dyck Bible: 66 books, 1,189 chapters, 93,304 verses.
- English World English Bible (WEB) translation is active.
- 18 published Bible stories.
- 5 published hymns (lyrics exist, but no audio files are attached).
- 11 published sermons (no media files are attached).
- The public media bucket currently has no uploaded files.

The app supports Arabic/English Bible translation switching and caches chapters/stories/hymns already opened for later offline reading. The first content load needs internet.

## Upload these missing media files

1. **Hymns** — Admin content type: `ترنيمة`
   - Upload MP3 (recommended), AAC, WAV or OGG audio.
   - Put the lyrics in the details/body field and enter the hymn title.
   - The app shows lyrics and an audio player when an audio file is attached.

2. **Sermons** — Admin content type: `عظة`
   - Upload MP3 audio or MP4 video (H.264/AAC recommended).
   - Enter title and description. Published items appear in the Sermons screen.

3. **Bible stories** — Admin content type: `قصة كتابية` (added to the admin panel)
   - Enter the complete story text in the details field.
   - Enter the Bible reference in the field that changes to **المرجع الكتابي**.
   - Publish only after review. Published stories appear in the Digital Library.

4. **Digital library / Nativity / Christmas / Easter / church events** — Admin content type: `ملف للمكتبة`
   - Upload PDF, JPG, PNG, WebP, MP3 or MP4.
   - Add a clear title and description; the file appears in the Digital Library after publishing.
   - Use this for Nativity illustrations/videos and other seasonal media.

## File limits and permissions

- Existing `ccs-public-files` bucket accepts media up to **20 MB per file**.
- Accepted types include PDF, JPEG, PNG, WebP, MP3/MPEG, AAC, WAV, OGG and MP4.
- Admin can publish directly. Approved publishers can submit only in their assigned categories; their content may remain a draft until approved.
- Upload only material that the church has permission to distribute. Record source and license in the description when relevant.

## App/database connection status

- Public read access was enabled only for Bible text and published church content; private prayer requests remain private.
- Android reads published hymns, sermons, Bible stories and library files from the existing database.
- Private prayer submission is wired to the database, but the anonymous insert permission test did not pass in the database check; do not rely on prayer submission until that path is verified and fixed.
- Member login remains available in the app. Published content can be browsed without login, consistent with the existing website's public-content policy.
