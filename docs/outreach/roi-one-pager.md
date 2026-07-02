# ROI one-pager — Optical Network Engineering Foundations

*Dual purpose: (a) the business case a training manager forwards internally; (b) a portfolio artifact demonstrating value-engineering of your own product. Fill the bracketed numbers with pilot data when you have it.*

---

## The problem, in dollars

Optical transport knowledge is scarce and concentrated. When a network engineer, SRE, or NOC tech who doesn't own the optical layer has to interact with it, the costs show up as:

- **Slow onboarding.** New DC-infra network engineers typically take [3–6] months to be trusted in link-acceptance and cutover reviews. At a loaded cost of [$X]/engineer/month, each month saved is direct value.
- **Escalation tax.** Tickets that a NOC tech could triage with the health ladder (power → OSNR → pre-FEC → trend) instead escalate to senior optical engineers — the scarcest people in the org. Every deflected escalation returns [1–3] hours of staff-engineer time.
- **Avoidable outages.** The #1 real-world optical fault is a dirty connector; the #1 process failure is an untested rollback at cutover. Both are training problems. A single avoided cutover-gone-wrong pays for years of training programs.
- **Vendor-meeting asymmetry.** Sourcing and TPM staff who can't speak OSNR/margin/IRU negotiate worse deals on dark fiber and line systems.

## The intervention

A 90–120 minute self-paced interactive course: the full 14-stage optical lifecycle as a playable mission, six decision frameworks, telemetry-reading and fault-isolation simulations, and a randomized pre/post assessment across five skills (link budget, optic choice, telemetry interpretation, troubleshooting, cutover judgment).

- **Cost:** $0 (MIT-licensed, self-hostable, no backend, works air-gapped)
- **LMS-ready:** SCORM 1.2 package, xAPI statements, JSON results export for pilots
- **Measurable:** pre/post score lift per skill is built into the product

## The pilot (what we measure)

20–50 learners, 2 weeks, zero infrastructure:

| Metric | Instrument | Target |
| --- | --- | --- |
| Completion rate | gates passed (exported JSON) | ≥ 70% |
| Score lift | pre-test vs final exam, per skill | ≥ +25 pts mean |
| Pass rate | final exam ≥ 80% | ≥ 60% of completers |
| Scenario accuracy | war-room first-try scores | trend up vs baseline cohort |
| Confidence lift | 5-question survey (before/after) | ≥ +2 on 10-pt scale |
| Manager signal | "would you assign this to your next hire?" | ≥ 8/10 |

## The math (fill with pilot data)

> [N] engineers × [M] months faster to competency × [$X] loaded monthly cost
> + [E] deflected escalations/month × [H] hours × [$Y] staff-engineer hourly cost
> = **[$Z]/year** against a training cost of ~2 engineer-hours per head.

## Risks & honesty

- Content is illustrative pending SME review ([status](https://github.com/vijay-sachdeva/optical-network-lab)); it teaches reasoning patterns, not production thresholds.
- Unproctored assessment — treat the certificate as a learning record, not a credential.
- MIT license: your org can fork and internalize it freely (that's a feature for adoption, a limitation for monetization).
