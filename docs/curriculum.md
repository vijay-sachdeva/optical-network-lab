# Curriculum Specification — Optical Network Engineering Foundations

**Course:** Follow the Light λ · Optical Network Engineering Foundations
**Version:** 0.2.0 (see [CHANGELOG.md](../CHANGELOG.md)) · **Format:** self-paced interactive web course · **Cost:** free, open source (MIT)
**Review status:** ⚠️ Not yet SME-reviewed. All numeric thresholds are typical/illustrative pending expert review — see [Caveats](#caveats).

## Target learner

Engineers who touch optical transport without owning it yet:

- Network engineers and SREs moving into data-center interconnect / backbone roles
- NOC technicians and optical field techs formalizing their mental model
- IP engineers encountering IPoDWDM (ZR pluggables in routers) for the first time
- Technical program managers, capacity planners, and sourcing/procurement staff who need to speak the language credibly

**Prerequisites:** basic IP networking (what a router does, BGP/IS-IS at the "it forms adjacencies" level), comfort with dB/dBm arithmetic or willingness to learn it in Study Hall. No prior optical experience required.

**Not the audience:** senior optical line-system engineers (they'll find it a review), and anyone seeking vendor-specific configuration training.

## Seat time

**90–120 minutes** for the core path; ~3 hours for completionists.

| Block | Module | Time |
| --- | --- | --- |
| 1 | Pre-test (baseline, 10 questions) | 10 min |
| 2 | The Journey — 14-stage pipeline with gate challenges | 45–60 min |
| 3 | Decision Lab — walk D1, D3, D5 minimum | 10–15 min |
| 4 | Make the Call — one full 10-round session | 10 min |
| 5 | War Room — minimum 2 scenarios (recommend: dirty connector + one difficulty-3) | 15–20 min |
| 6 | Final exam (25 questions, randomized) + certificate | 20 min |
| optional | Parts Bin, Ecosystem, Study Hall flashcards | +30–60 min |

## Learning objectives

After completing the course, the learner can:

1. **Pipeline literacy** — name the 14 stages from demand to troubleshooting, state each stage's gate, and explain what data enters and exits each stage.
2. **Link-budget reasoning** — estimate span loss from length and component counts (~0.2 dB/km + connectors/splices), compare measured vs budgeted loss, and explain why margin is held back for aging/repair/temperature.
3. **Optic & modulation choice** — select FR/LR/ZR by distance, trade modulation order against reach and OSNR requirement, and state when intermediate amplification is required (~beyond 150 km).
4. **Telemetry interpretation** — walk the D3 health ladder (Rx power → OSNR → pre-FEC → post-FEC → trend) in order, read a telemetry panel against baseline, and explain why the pre-FEC-to-FEC-limit gap IS the link's operating margin.
5. **Fault isolation** — classify sudden vs gradual degradation, recognize the four classic signatures (loss event, config mismatch, gain tilt, nonlinearity), and apply "inspect and clean connectors first."
6. **Cutover judgment** — apply Go/No-Go criteria (acceptance with margin, tested rollback, valid window), the move-each-circuit-once rule, and pre-defined rollback triggers.

## Assessment & pass criteria

- **Pre-test:** 10 randomized questions (2 per skill), no pass bar — establishes the baseline for score-lift measurement.
- **Final exam:** 25 randomized questions, stratified 5 per skill, drawn from a 30+ question pool. No feedback until submission.
- **Pass:** ≥ 80% overall. Per-skill breakdown is always shown; any skill below 60% is flagged for review with links back to the relevant modules.
- **Certificate:** issued on pass — course name, version, date, overall score, per-skill scores, and score lift vs pre-test. Printable / saveable. *Honesty note: this is a client-side self-assessment record, not a proctored credential.*
- **Skill dimensions:** link budget & power · optic/modulation choice · telemetry interpretation · troubleshooting & fault isolation · cutover & operational judgment.

## What a manager can expect afterward

An employee who passes can: read an optical telemetry dashboard and triage healthy/degrading/failed correctly; participate credibly in a link-acceptance or cutover review; walk a structured troubleshooting ladder instead of guessing; explain a link budget and why a marginal metric is a No-Go; and speak the vocabulary (OSNR, pre-FEC margin, ROADM, IRU, LOA/CFA) with vendors and providers.

They can **not** yet: configure production equipment, replace vendor-specific training, or make production threshold decisions (see Caveats).

## Pilot measurement plan

The app instruments everything needed for a 20–50 learner pilot with zero backend: pre/post score lift per skill, completion (gates passed), scenario accuracy, and time-on-task are all captured locally and exportable as JSON from the Certify tab (learner clicks "Export my results" and sends the file to the facilitator). Recommended pilot metrics: completion rate, mean score lift, per-skill lift, scenario first-try accuracy, and a 5-question confidence survey administered outside the app.

## Caveats

All numeric ranges (required OSNR, FEC limits, span losses, launch powers) are **typical/illustrative**, synthesized from public standards (OIF 400ZR, OpenZR+ MSA, OpenROADM, ITU-T G.694.1) and vendor educational material. The content awaits SME review; until then this course teaches *reasoning patterns and vocabulary*, and explicitly disclaims production decision-making. Sources are listed in the app's About page.
