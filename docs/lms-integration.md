# LMS Integration Guide

Follow the Light supports three integration tiers. Pick the lightest one that satisfies your tracking requirements.

## Tier 0 — Just a link (no tracking)

Point learners at https://vijay-sachdeva.github.io/optical-network-lab/ (or self-host: it's a static site — clone the repo and serve the directory; no build step, no backend, works air-gapped). Progress persists per-browser in localStorage. For pilots, learners export their results as JSON from the **Certify** tab and send the file to the facilitator.

## Tier 1 — SCORM 1.2 (completion + score)

For Workday Learning, Cornerstone, SAP SuccessFactors, Moodle, and most enterprise LMSes.

```powershell
powershell -ExecutionPolicy Bypass -File tools/build-scorm.ps1
# → dist/optical-network-lab-scorm-0.2.0.zip
```

Import the zip as a SCORM 1.2 course. The app discovers the LMS-provided `window.API` at load (standard parent-frame walk in [js/lms.js](../js/lms.js)) and reports:

| Event | SCORM field |
| --- | --- |
| Final exam submitted | `cmi.core.score.raw` (0–100), `cmi.core.score.min/max` |
| Exam ≥ 80% | `cmi.core.lesson_status = "passed"` |
| Exam < 80% | `cmi.core.lesson_status = "failed"` |

Mastery score in the manifest is 80. No PII is written beyond what the LMS session already carries. If no SCORM API is found (normal browser use), the adapter is inert.

## Tier 2 — xAPI (rich learner telemetry)

For Degreed, Docebo, Learning Locker, or any LRS. xAPI is the right tier for simulation-style courses: it captures per-module events, not just a final score.

Configure the LRS in the browser (or have your launch page inject it):

```js
localStorage.setItem('ftl-lrs', JSON.stringify({
  endpoint: "https://your-lrs.example.com/xapi/",
  auth: "Basic <base64 credentials>",
  actor: { name: "Jane Learner", mbox: "mailto:jane@example.com" }  // omit for anonymous
}));
```

Statements emitted (verbs from the ADL registry):

| Verb | Object | Result payload |
| --- | --- | --- |
| `initialized` | `app` | — |
| `experienced` | `certify/pre`, `certify/exam` | — |
| `completed` | `stage/<1–14>` | `success: true` (gate passed) |
| `completed` | `call`, `warroom/<id>`, `study/quiz` | `score {raw, max, scaled}` |
| `completed` | `certify/pre` | baseline `score` |
| `passed` / `failed` | `certify/exam` | `score {scaled, raw, max}`, `success` |

**No config → no network calls.** The same events are always mirrored to a local, capped event log (localStorage) that ships inside the learner's JSON results export — that's how a pilot gets xAPI-grade data with zero infrastructure.

## Tier 3 — LTI

Not implemented. Per the feedback that shaped this roadmap: LTI only makes sense when a specific customer needs deep launch/gradebook integration — open an issue if that's you.

## Self-hosting checklist for enterprise review

- Static files only (`index.html`, `css/`, `js/`) — serve from any internal web server or S3 bucket.
- No external calls except Google Fonts (self-host the two font families to remove even that).
- No cookies, no analytics, no PII (see the About page privacy note).
- Content is versioned (`CHANGELOG.md`, git tags); pin your deployment to a tag.
- Validate content integrity after any local edits: `node tools/validate.js`.
