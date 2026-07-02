# Changelog

All notable changes to the course content and app. Versioning: MAJOR.MINOR.PATCH — MINOR bumps for new modules or assessment changes, PATCH for content corrections.

## [0.2.0] — 2026-07-01

### Added
- **Certify tab**: pre-test baseline (10 Qs), randomized 25-question final exam stratified across 5 skills, 80% pass bar, per-skill breakdown with review links, score lift vs baseline, printable certificate, JSON results export for pilots.
- **Assessment pool**: 30 tagged questions across link budget, optic choice, telemetry, troubleshooting, cutover judgment (`js/data/assessment.js`).
- **LMS layer** (`js/lms.js`): SCORM 1.2 API discovery + completion/score reporting; optional xAPI statement emission (opt-in via config, no network calls otherwise); local event log for pilot exports.
- **SCORM 1.2 package build**: `tools/build-scorm.ps1` + manifest (mastery 80).
- **Ecosystem tab**: cable anatomy (strand → pair → cable → conduit), interactive Tbps capacity calculator, 10 value-chain player cards.
- **Docs**: curriculum spec (`docs/curriculum.md`), LMS integration guide (`docs/lms-integration.md`), outreach drafts (`docs/outreach/`).
- **Trust layer**: privacy note (no PII, localStorage-only), sources/citations and review-status sections in About, skip link, `aria-current` nav, keyboard-accessible flashcards, `:focus-visible` outlines, print stylesheet for certificates.

### Known limitations
- Content not yet SME-reviewed; all numeric ranges typical/illustrative.
- Certificate is an unproctored, client-side record.
- LTI not implemented (by design — see lms-integration.md Tier 3).

## [0.1.0] — 2026-07-01

Initial release: 14-stage Journey with gate challenges, Parts Bin (18 components), Decision Lab (D1–D6), Make the Call (10 rounds), War Room (6 fault scenarios), Study Hall (11 metrics, flashcards, 16-question quiz), Operation Lightpath narrative, content validation harness.
