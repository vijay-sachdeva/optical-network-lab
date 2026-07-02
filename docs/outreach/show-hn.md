# Show HN post — draft

*Post at a US-morning weekday time. Title under 80 chars. Be present in the comments for the first 3–4 hours — that's most of the outcome.*

---

**Title:** Show HN: Follow the Light – learn optical network engineering by playing it

**URL:** https://vijay-sachdeva.github.io/optical-network-lab/

**First comment (post immediately as author):**

I spent years on Meta's network investments team sourcing dark fiber, and the hardest part of onboarding anyone into optical was that the knowledge lives in fragments: a vendor deck here, a graybeard's war story there, an OTDR manual nobody reads.

So I built the course I wish I'd had: you play a network engineer lighting a 400G coherent wavelength from Ashburn to Columbus — 480 km of leased dark fiber — and then keeping it alive when the pager goes off.

- The full 14-stage lifecycle (capacity planning → fiber sourcing → characterization → turn-up → acceptance → cutover → operations), each with a pass/fail gate and a "make the call" decision
- Six walkable decision trees (optic/modulation choice, the link-health ladder, go/no-go for cutover, fault isolation)
- A telemetry-reading game and six troubleshooting scenarios with physically correct fault signatures (my favorite: the counterintuitive one where raising launch power made everything worse)
- A capacity calculator: strands → pairs → Tbps, and why the trench costs more than the glass
- Pre/post assessment with per-skill scoring, and optional SCORM/xAPI hooks for LMS use

Tech: zero-build static site, vanilla JS, all content as plain data files with a validation harness — so corrections are one-line PRs.

Honest caveat, stated in the app too: the numeric thresholds are typical/illustrative, synthesized from public standards (OIF 400ZR, OpenZR+) and vendor material. It's not yet SME-reviewed — that's partly why I'm posting. If you run optical networks and something makes you wince, I want the issue.

**Prep before posting:**
- [ ] Have 2–3 friends ready to try it and comment with genuine questions
- [ ] Watch the repo issues tab — HN will file bugs
- [ ] Check the site loads fast from a cold cache (it should — it's static)

**Cross-post after HN (staggered over a week):** r/networking, NANOG list (light touch, no marketing tone), LinkedIn (tag optical/DC-infra folks), Packet Pushers community.
