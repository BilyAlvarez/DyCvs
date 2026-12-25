# Changelog

## 2.1.0

- Codebase, documentation, metadata and tests in English.
- Data model, settings and template ids renamed to English (`personal`, `experience`, `modern`, `classic`…).
- Palette names in English.
- Automatic migration of drafts, preferences, imported JSON and API payloads that use the Spanish keys and ids of 2.0.
- API error messages in English.
- The interface opens in the browser language (English or Spanish).
- URLs updated to the DyCvs repository and Pages site.

## 2.0.0

### Interface

- Complete responsive redesign for mobile, tablet and desktop.
- Bottom bar on mobile with Edit, Design and Preview.
- Section index with completeness percentage on large screens.
- Sticky A4 preview with zoom and automatic fit.
- Dark mode (system, light or dark).
- Export menu and options menu instead of a row of buttons.
- Notifications and confirmations in toasts and modal dialogs, without `alert` or `confirm`.
- Home screen with welcome, search, drafts and templates.
- Step-by-step wizard and tabbed editing, with scroll arrows.
- Bootstrap Icons and solid colors.
- App logo and icons.

### Features

- Nine templates with descriptive names: Modern, Elegant, Classic, Minimal, Executive, Compact, Creative, Technical and Chronological.
- Sample data with standard placeholders instead of realistic data.
- Import a CV by uploading the JSON file or pasting its content.
- Named drafts: search, rename, duplicate and delete; five visible and "Show more".
- Saved language and theme preferences.
- Required fields per step and masks for phone, ID number, years, email and web.
- Button to swap the primary and accent colors.
- LinkedIn field.
- Undo and redo, with keyboard shortcuts.
- Autosave indicator.
- JSON import and export.
- Sample CV and option to start from scratch.
- Reorder and remove items in every list.
- Email, phone and web address validation.
- Character counter on the summary.
- Comma-separated core skills.

### Export

- The server PDF uses the same stylesheet as the preview.
- PDF and Word follow the chosen language and template and include every section.
- Word uses real bullets and right-aligned dates.
- The file name is built from the person's name.
- Fixed the corrupt PDF with Puppeteer 25.

### Publishing

- Metadata for search engines and social networks, web manifest, robots.txt and sitemap.
- Automatic static deployment to GitHub Pages.

### Quality

- Stable ids in lists, removing React's duplicate key warning.
- Automatic migration of data saved by the previous version.
- Backend URL configured with `VITE_API_URL` and a Vite proxy in development.
- Server-side validation and sanitizing, PDF without JavaScript or network access, reused browser and JSON error responses.
- More tests: 26 in the frontend and 9 in the backend.
- Continuous integration with GitHub Actions.

## 1.0.0

- Form with preview, two templates, palettes, i18n and PDF and Word export.
