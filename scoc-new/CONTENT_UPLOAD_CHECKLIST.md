# SCOC Bahri — Content upload checklist

This file lists media/content to prepare for the future administration panel. It does not mean an admin panel or server upload pipeline is already implemented.

## Required content packages

1. **Bible**
   - Arabic Bible text in UTF-8, approved/licensed for redistribution by the church.
   - English Bible text in UTF-8, approved/licensed for redistribution.
   - Structured by book, chapter, verse; include translation name, publisher/source, and license.
   - Do not upload scanned page images as a substitute for searchable text.

2. **Hymns**
   - MP3 audio files (prefer 128–192 kbps).
   - Optional lyrics as UTF-8 TXT or PDF.
   - Cover image JPG/WebP (recommended 1200×1200).
   - Metadata: Arabic/English title, hymn number, language, performer/choir, category, source, rights/permission.

3. **Sermons and teachings**
   - Audio: MP3; video: MP4 (H.264/AAC, 720p preferred for bandwidth).
   - Optional transcript/subtitles as UTF-8 TXT or SRT.
   - Cover image JPG/WebP (1280×720).
   - Metadata: title, speaker, date, language, scripture references, duration, description, rights/permission.

4. **Digital library / Bible stories**
   - Story text as UTF-8 TXT or DOCX (not image-only PDFs).
   - Optional PDF version.
   - One cover illustration per story (JPG/WebP, 1200×1600 or 1200×1200).
   - Metadata: title, Bible references, age group, language, author/source, license.

5. **Seasonal media**
   - Nativity / Christmas: images and MP4 videos with explicit reuse permission.
   - Easter, Good Friday, Resurrection, Pentecost and church occasions: same format.
   - Record creator/source/license for every asset.

6. **Church announcements**
   - Banner JPG/WebP (1600×900).
   - Announcement text, start/end dates, language, priority, and optional attachment.

## File naming and quality

- Use simple names: `category_language_title_YYYY.ext`.
- Keep Arabic text UTF-8.
- Avoid watermarked images, copied social-media videos, copyrighted commercial recordings, and unknown-source files.
- Keep original files; do not compress the only copy.
- Suggested upload metadata for every item: title, category, language, description, source, license/permission, publish status, publish date.

## Current implementation status

- The current Android build is a local WebView shell with local notes/reading state and a few sample text entries.
- It does **not** yet include a connected administration panel, authenticated upload API, cloud media storage, remote sync, or complete Bible text/audio library.
- Content uploaded to an unrelated/older panel will not automatically appear in this new app until its backend and API are connected.
