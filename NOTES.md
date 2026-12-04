
[19:41] flow27: 35 majors in selector (official QOU list), each loads a full fictional AR+EN CV incl. achievements and website; achievements AI button ignores untouched examples (defaults and applied-major snapshot). Backups in /tmp/stage-flow27/bak.*. Production untouched.

## flow28-30 (19:4x-19:52)
flow28 catalog: official names, example.com links, stale-title fixes. flow29 assistant major knowledge digest (majorKnowledgeForPrompt). flow30 Word export now includes achievements section (was dropped). Backup pre-flow29 js in workspace only; flow27 backups /tmp/stage-flow27/bak.*
flow31-32: elementary/plant fixes, 2 wording fixes
flow33-35 (20:01-20:09): 5 photo templates (photo-arch/sidebar/banner/timeline/frame), photo-templates.css, optional photo upload (sessionStorage only), Word export for these = Modern structure + embedded photo (zipStored accepts bytes). Pre-photo backup in workspace only; older backups /tmp/stage-flow27/bak.*
flow36-40: picker thumbs, photo-arch rebuilt to match reference, example portraits (place.photo AI), draft banner hidden in print
flow41: print-hide fix for example portraits, square frame for photo-arch, tighter spacing
flow42-43: fifth template tagline + skill level fields, reference sizes restored
flow44-45: fifth template labels, bottom-pushed Skill/Contact, persistence + mobile check
flow46-47: Arabic date separator fix, label fix, server draft path verified on isolated instance
flow48-50: direct preview PDF route (/api/cv/preview-pdf, headless chromium in ~/chromelibs), compact photo-arch (no rf-push spreading), customization vars for photo templates
flow51: hid redundant PDF-from-Word button; customization css vars (--pb-b/--pb-h/--accent/user-font) for photo templates. OPEN: faithful editable Word for 5 photo templates (currently generic Modern), body-size on leaflet/rr-lapras/json-stack/jisr-compact, example-portrait preview-vs-export decision, per-template Word render comparison for the 45. Chromium for PDF: ~/chromelibs, ~/.cache/ms-playwright, ~/.fonts/NotoColorEmoji.ttf; route in scripts/local-dev.mjs (backup /tmp/stage-flow27/bak.local-dev.mjs)
flow55: editable designed Word for 5 photo templates (tables, shaded cells, picture), academic badge line in Word, sidebar edu gpa/courses, leaflet-family body-size fix, empty labelled photo placeholder in preview+PDF. Verified 50 templates PDF+Word via live UI (/tmp/pp on agent side).
flow56-59: arch Word skills as list + visible photo label; compact templates follow body size in Word; selected font overrides imported Word template font; all-50 live-UI field-edit + color/size customization checks (PDF+Word); screen|PDF|Word contact sheets. Known: academic/json-paper/rr-scizor/word-resumk-arabic previews do not show job title field (Word does); Word is approximate (no skill bars/shapes), not 90% proven.

## flow60-61 (staging only)
- json-tech: name was white on no dark band (invisible in preview/PDF); CSS override for extra-json-tech.
- academic layout (academic, json-paper, json-timeline, rr-scizor, word-resumk-arabic) now renders the job title.
- fit-tight class (MutationObserver in resume-studio.js): template-extra papers 1124-1330px tall get tighter card spacing so they stay on one A4 page (rr-scizor, rr-smeargle).
- PDF export: if paper height <=1126px, clone gets max-height:1122px/overflow hidden to avoid a blank trailing page (photo-frame/timeline/sidebar).
- photo-banner: tighter body padding, 1 page. photo-arch is a reference-matched 2-page layout (unchanged).
- orig-docx.js (orig6): original-design mode for imported docx (docx-preview + patched original XML), IndexedDB persistence (browser-local). Importer: scripts/canon.py + parse_resume_file.py patches. PDF import still weak (no canonical rebuild yet).
- Rebuilt CV_Complex_Test fixture is NOT the original bytes.

## flow62-64 + PDF import (staging only)
- hdr-dark class (MutationObserver): dark header band detected from computed colour; header contact lines and crest badge go white (preview and PDF).
- Word: skill chips use non-breaking spaces; sidebar column 3800 twips (tech family).
- scripts/parse_resume_file.py: rebuild_pdf_page_lines (word boxes, stray punctuation rejoin, column split, lam-alef fix, table header drop) + canon.py, only when a PDF shows detached punctuation. Backup /tmp/parse_resume_file.pre-pdffix.py. Known gaps: summary bidi scramble, major/2nd project mapping, no photo extraction, design not reproduced.

## 2026-11-24 late (staging only)
- flow65-67: 45 to 50 text; closest-template pool now all 50 (deduped); contact marks are inline SVG (ci()).
- orig9-13: docx import photo picker (explicit selection, no auto portrait); add/delete entries blocked in original mode (position binding would corrupt); auto line spacing scaled x1.35 in docx-preview render.
- pdf1-2: limited PDF line editing (orig-pdf.js, scripts/pdf_pages.py, scripts/pdf_edit.py, routes /api/cv/pdf-pages and /api/cv/pdf-edit in scripts/local-dev.mjs; backup /tmp/local-dev.mjs.pre-pdfpages). Not a full editable reconstruction.

## 2026-11-24 late
- orig14-17: leaf-table keep-together in docx original mode; LibreOffice ignores keepNext so a heading can still be orphaned at a page end.
- flow68: fonts-ready re-measure of fit.
- Importer generalised (parse_resume_file.py): no invented roles/projects, header lookahead, date|city lines, international phones, more section synonyms, heading must be most of the line. Backups: /tmp/parse_resume_file.pre-general.py. Still hard-coded github special case. Sidebar PDFs and Arabic ligature order in Chrome PDFs remain weak.

## 2026-11-25 early (orig18-28, flow69-70)
- docx import auto-opens original-design mode; direction from w:bidi; Symbol bullets redrawn; print hides import banners.
- Blank-base imports (no sample data leak); populateForm clears absent sections; Arabic comma in education; year range not a phone; skills lines all read.
- Original mode: gate now BLOCKS export for unbound edits; skills/tools bound as list lines; whole-entry add/delete (row / header+bullets / card-table / project cells) via S.map; spacer collapse on growth.
- /api/cv/docx-pages (soffice + scripts/pdf_fill.py) exists but is not used as a guard (renderer-dependent). Backup /tmp/local-dev.mjs.pre-docxpages.
- Open: PDF structured original edit/add, held-out fixtures, large growth overflow.

## orig29 / pdf8 (Nov 25 00:45)
- orig-docx orig29: whole-entry add/delete in docx original mode, spacer collapse on add (verified only for the Complex+project case), PDF export keeps headings with tables.
- orig-pdf pdf8: right-side form fields bind to PDF lines (exact or substring after whitespace/diacritic/tatweel normalisation; bilingual "A | B" per piece). Unbound or count-changed fields block export. NO same-letters fallback (can edit the wrong item). PDF add/delete is blocked, not built.
- scripts/pdf_edit.py: redaction only over the central band of the line (backup /tmp/pdf_edit.py.pre-band). Edited lines use DejaVu and may shrink: known defect.
- Open: importer text order differs from the PDF text layer for RTL ligatures (form says Alharm vs layer), sidebar PDF field misassignment (company holds city), glyph-fragment tests, held-out fixtures.
