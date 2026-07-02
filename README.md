# Follow the Light λ

**Optical network engineering, playable.** An interactive, open-source field guide to how the internet's long-haul light gets lit — from "we need capacity between these two data centers" to the 2 a.m. pager.

**▶ Live app:** https://vijay-sachdeva.github.io/optical-network-lab/

You play the engineer running **Operation Lightpath**: light a 400 Gb/s coherent wavelength across 480 km of leased dark fiber from Ashburn, VA to Columbus, OH — then keep it alive.

## What's inside

| Module | What it teaches |
| --- | --- |
| 🚀 **The Journey** | The 14-stage optical pipeline (demand → design → fiber → characterize → budget → install → turn-up/balance → accept → light λ → validate → cutover → handoff → operate → troubleshoot). Each stage: purpose, components, data in, decisions, data out, and a pass/fail gate — with one interactive "make the call" moment. |
| 🧰 **Parts Bin** | The component encyclopedia: routers, coherent ZR pluggables, transponders, ROADMs, EDFAs, Raman amps, OTDRs, OSAs and friends — what each does and the data it emits. |
| 🌳 **Decision Lab** | Six walkable decision trees: optic/modulation choice, amplification, the link-health ladder, go/no-go cutover, troubleshooting, and protection strategy. |
| 📟 **Make the Call** | A telemetry-reading game: ten live panels — healthy, degrading, or failed? Then pick the next move. |
| 🚨 **War Room** | Fault-isolation scenarios: dirty connector, amplifier tilt, config mismatch, backhoe vs fiber, eroding margin, nonlinearity. Walk the ladder, find root cause. |
| 🏗️ **Ecosystem** | Cable anatomy (strand → pair → cable → trench), an interactive Tbps capacity calculator, and the industry value chain — hyperscalers, carriers (Lumen, Zayo), construction firms, glassmakers (Corning), line-system vendors (Ciena, Nokia), optics makers, router vendors (Arista, Juniper), test & measurement, standards bodies, and subsea specialists. |
| 🎓 **Study Hall** | The 11 metrics that matter (OSNR, pre-/post-FEC BER, Q-factor…) as a reference table, flashcards, and a quiz. |

## ⚠️ The one big caveat

All numeric ranges (required OSNR, FEC thresholds, span losses, launch powers) are **typical / illustrative**, synthesized from public standards (OIF 400ZR, OpenZR+, OpenROADM) and vendor educational material. Real thresholds are vendor- and system-specific. **Validate against actual equipment specs before using any of this to make production decisions.**

## Architecture

No build step, no framework, no backend — a static site you can fork and open.

```
index.html          app shell
css/styles.css      design system (the DWDM C-band spectrum is the brand)
js/app.js           hash-router + story engine + games (vanilla JS)
js/data/*.js        ALL content as plain structured data:
                    stages, components, trees, metrics+quiz, scenarios
tools/validate.js   contract validator (node tools/validate.js)
docs/               knowledge base + data contract the content is built from
```

Content is deliberately data-driven — `Stage`, `Component`, `Metric`, `DecisionTree`, `Scenario` objects — so corrections and extensions are one-file PRs. Run `node tools/validate.js` before submitting.

## Contributing

Spotted a wrong number or a better war story? PRs and issues welcome. Keep the voice: second person, playful, technically precise.

## License

MIT
