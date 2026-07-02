window.OPTICAL = window.OPTICAL || {};
var OPTICAL = window.OPTICAL; // browser: no-op alias; Node vm (tools/validate.js): binds the bare name

/* ============================================================
   File 7 — Assessment engine data
   30-question pool tagged across 5 skills. Pre-test samples 2
   per skill; final exam samples 5 per skill (stratified).
   All numbers consistent with the Operation Lightpath mission
   facts. Illustrative — see curriculum.md caveats.
   ============================================================ */

OPTICAL.assessment = {
  config: {
    preCount: 2,   // questions per skill in the pre-test  (5 skills → 10 Qs)
    examCount: 5,  // questions per skill in the final exam (5 skills → 25 Qs)
    passPct: 80,   // overall pass bar
    skillFlagPct: 60, // per-skill review flag
    courseName: "Optical Network Engineering Foundations",
    version: "0.2.0"
  },
  skills: {
    "link-budget":    { name: "Link budget & power",              emoji: "⚖️", review: "#/stage/5" },
    "optic-choice":   { name: "Optic & modulation choice",        emoji: "🎛️", review: "#/trees/D1" },
    "telemetry":      { name: "Telemetry interpretation",         emoji: "📟", review: "#/trees/D3" },
    "troubleshooting":{ name: "Troubleshooting & fault isolation", emoji: "🕵️", review: "#/trees/D5" },
    "cutover":        { name: "Cutover & operational judgment",   emoji: "🔀", review: "#/trees/D4" }
  },
  pool: [

    /* ── link-budget (6) ─────────────────────────────────── */
    {
      skill: "link-budget",
      q: "An 80 km span of G.652.D with 2 connectors (~0.4 dB each) and 6 splices (~0.1 dB each). Roughly what loss should you budget?",
      choices: ["~8 dB", "~17.4 dB", "~25 dB", "~3.5 dB"],
      answer: 1,
      explain: "80 km × 0.2 dB/km = 16 dB fiber, + 0.8 dB connectors + 0.6 dB splices ≈ 17.4 dB — right in the 17–19 dB range Lightpath budgets per span."
    },
    {
      skill: "link-budget",
      q: "Predicted OSNR is 29.5 dB and the modulation requires 26 dB. Why NOT hand the full 3.5 dB back as extra capacity headroom on day one?",
      choices: [
        "Because OSNR predictions are always pessimistic",
        "That margin is budgeted for aging, repair splices, and temperature swings over the link's lifetime",
        "Because regulators require 3 dB of margin",
        "No reason — unused margin is wasted margin"
      ],
      answer: 1,
      explain: "Margin is a lifetime budget, not day-one surplus: every future repair splice, connector aging event, and seasonal swing spends from it. Spend it at design time and the first winter takes the link below requirement."
    },
    {
      skill: "link-budget",
      q: "Stage-4 characterization: span budget 19 dB, OLTS measures 21.4 dB. The correct gate decision is:",
      choices: [
        "Fail the span — find and fix the loss event before acceptance",
        "Pass it — amplifiers can cover 2.4 dB",
        "Pass it but note the overage",
        "Switch the span to Raman amplification"
      ],
      answer: 0,
      explain: "The gate is measured ≤ budgeted (with margin). Covering plant defects with amplifier gain adds noise, erodes OSNR, and leaves a physical defect in the ground — fix-before-accept is what characterization exists for."
    },
    {
      skill: "link-budget",
      q: "Why does OSNR only ever decrease along the amplifier chain, even though each EDFA restores power?",
      choices: [
        "Because fiber attenuation increases with distance",
        "Because each amplifier adds ASE noise along with gain — amps restore power, never purity",
        "Because the receiver sensitivity degrades",
        "It doesn't — a good EDFA improves OSNR"
      ],
      answer: 1,
      explain: "Every EDFA amplifies the signal AND emits ASE noise of its own. Gain can't buy the noise back, so OSNR ratchets down at each of the 7 amp sites between Ashburn and Columbus."
    },
    {
      skill: "link-budget",
      q: "Launch power on Lightpath targets +1 dBm/ch. Raising it to +5 dBm/ch would:",
      choices: [
        "Improve OSNR and margin proportionally",
        "Push the fiber into nonlinearity — the distortion penalty outgrows the OSNR gain",
        "Have no effect as long as the receiver stays in its window",
        "Double the reach"
      ],
      answer: 1,
      explain: "BER vs launch power is a U-curve: below the sweet spot noise wins, above it the fiber's nonlinear effects distort the constellation faster than OSNR improves. The design value is the computed bottom of the U."
    },
    {
      skill: "link-budget",
      q: "A 480 km route needs amplification roughly every 80–100 km. The main reason you can't just use one giant amplifier at the receive end is:",
      choices: [
        "Connector standards limit amplifier size",
        "By then the signal would be at or below the noise floor — amplifying it also amplifies noise you can never remove",
        "Fiber can only carry amplified light for 100 km",
        "Regulatory power limits at the receiver"
      ],
      answer: 1,
      explain: "After ~24 dB of loss the signal approaches the noise floor; amplify a buried signal and you amplify the noise with it. Periodic in-line amplification keeps the signal comfortably above the floor at every point — that's why the 5 ILA huts exist."
    },

    /* ── optic-choice (6) ────────────────────────────────── */
    {
      skill: "optic-choice",
      q: "Two data centers 8 km apart need 400G. Cheapest correct optic?",
      choices: ["400G-FR", "400G-LR", "OpenZR+ coherent over DWDM", "DP-64QAM coherent"],
      answer: 1,
      explain: "LR is built for ~10 km of single-mode fiber — grey, simple, no DWDM machinery. FR taps out around 3 km; coherent ZR would work but you'd be paying for reach you don't need."
    },
    {
      skill: "optic-choice",
      q: "The iron rule of modulation order is:",
      choices: [
        "Higher order = more reach and more capacity",
        "Lower order = more capacity, less reach",
        "Higher order = more capacity per λ, but higher required OSNR and less reach",
        "Modulation order only affects latency"
      ],
      answer: 2,
      explain: "More bits per symbol packs constellation points tighter, demanding more OSNR to tell them apart — so capacity rises and reach falls. QPSK is the long-haul mule, 64QAM the short-DCI sprinter."
    },
    {
      skill: "optic-choice",
      q: "A 2,000 km long-haul route where reach is everything. Which modulation?",
      choices: ["DP-QPSK", "DP-16QAM", "DP-64QAM", "Whichever has the highest baud rate"],
      answer: 0,
      explain: "QPSK tolerates the lowest OSNR of the coherent formats, which is exactly what a 2,000 km amp chain (with ASE accumulating at every site) leaves you. You trade capacity per wavelength for the distance."
    },
    {
      skill: "optic-choice",
      q: "Lightpath is 480 km at 400G. Why is DP-16QAM the right call rather than DP-64QAM at higher throughput?",
      choices: [
        "64QAM isn't manufactured in pluggable form",
        "64QAM's required OSNR is far above what a 480 km amplified route delivers — 16QAM's ~26 dB requirement closes with margin",
        "16QAM is cheaper to license",
        "The 75 GHz grid can't fit 64QAM"
      ],
      answer: 1,
      explain: "The route's predicted 29.5 dB OSNR clears 16QAM's ~26 dB with 3.5 dB of margin. 64QAM's requirement is dramatically higher — the amp chain can't feed it, so the 'extra capacity' would never lock error-free."
    },
    {
      skill: "optic-choice",
      q: "Total route length crosses ~150 km. What does the D1/D2 tree say becomes necessary?",
      choices: [
        "Switching from C-band to L-band",
        "Intermediate amplification — ILA sites roughly every 80–100 km",
        "Dropping to 100G",
        "Dispersion-compensating fiber spools"
      ],
      answer: 1,
      explain: "Booster + preamp alone generally carry you to ~150 km; beyond that, in-line amplifier huts every 80–100 km keep the signal above the noise floor. Lightpath's 480 km uses 5 of them."
    },
    {
      skill: "optic-choice",
      q: "Why does a ~60 Gbaud 400G signal get a 75 GHz channel slot instead of the classic 50 GHz?",
      choices: [
        "Marketing — wider slots sell better",
        "The higher-baud signal is spectrally wider and needs the elbow room; squeeze it into 50 GHz and the filters clip it",
        "75 GHz reduces fiber attenuation",
        "The OSC requires the extra 25 GHz"
      ],
      answer: 1,
      explain: "Symbol rate sets spectral width: ~60 Gbaud doesn't fit cleanly in 50 GHz, so flexgrid systems allocate 75 GHz per channel. Capacity planning is spectrum real-estate management."
    },

    /* ── telemetry (6) ───────────────────────────────────── */
    {
      skill: "telemetry",
      q: "The D3 health ladder must be walked in a specific order. Which is correct, and why?",
      choices: [
        "OSNR → power → BER, because OSNR is most important",
        "Rx power → OSNR → pre-FEC → post-FEC → trend, because each rung explains the next",
        "Post-FEC first, because customers feel it",
        "Any order — the metrics are independent"
      ],
      answer: 1,
      explain: "Power problems drag OSNR down; OSNR problems raise pre-FEC; pre-FEC past the limit creates post-FEC errors. Checking in order means each abnormal reading is diagnosed at its cause, not its symptom."
    },
    {
      skill: "telemetry",
      q: "Rx: -8.3 dBm (baseline -8.2). OSNR: 29.4 (baseline 29.5). Pre-FEC: 3.1e-4 (baseline 3e-4). Post-FEC: 0. Trend: flat 45 days. Verdict?",
      choices: [
        "Degrading — pre-FEC is above baseline",
        "Healthy — every metric within a whisker of baseline with a flat trend",
        "Failed — pre-FEC should be zero",
        "Indeterminate without an OTDR trace"
      ],
      answer: 1,
      explain: "All values sit essentially at commissioning baseline and the trend is flat — this is what healthy looks like. Pre-FEC is SUPPOSED to be nonzero; 3.1e-4 vs 3.0e-4 is noise, not signal."
    },
    {
      skill: "telemetry",
      q: "Pre-FEC BER is 3×10⁻⁴ and the FEC limit is 1.25×10⁻². The gap between them is best described as:",
      choices: [
        "The post-FEC error rate",
        "A calibration artifact",
        "The link's operating margin — the single most important operational number",
        "The Q-factor"
      ],
      answer: 2,
      explain: "FEC corrects everything below its limit. How far your operating pre-FEC sits below that limit is exactly how much the link can degrade before customers feel it — that gap IS the margin, and its trend is the health of the link."
    },
    {
      skill: "telemetry",
      q: "Post-FEC errors just went from 0 to a climbing count. The correct severity classification is:",
      choices: [
        "Informational — FEC is working",
        "Watch item for the weekly review",
        "Traffic-affecting and urgent — corrupted frames are reaching the service right now",
        "Only urgent if Rx power is also out of window"
      ],
      answer: 2,
      explain: "Post-FEC errors mean FEC has been overwhelmed — every one is corrupted data delivered. Target is ~10⁻¹⁵; anything above ~10⁻¹² is customer-visible. This is the drop-everything rung of the ladder."
    },
    {
      skill: "telemetry",
      q: "Where should a pre-FEC BER alert threshold go, given healthy = 3×10⁻⁴ and FEC limit = 1.25×10⁻²?",
      choices: [
        "At the FEC limit — that's the line that matters",
        "At baseline — flag any deviation instantly",
        "About an order of magnitude above healthy (~1×10⁻³): clearly abnormal, but with plenty of runway left",
        "On post-FEC instead — alert on actual impact"
      ],
      answer: 2,
      explain: "Alert at the limit and you're notified of failure, not warned of it; alert at baseline and thermal wobble pages someone daily until alarms get ignored. ~1e-3 separates weather from trend while leaving days-to-weeks of runway."
    },
    {
      skill: "telemetry",
      q: "All absolute values are within spec, but pre-FEC has tripled over three weeks on a smooth curve. The D3 verdict is:",
      choices: [
        "Healthy — every gate passes",
        "Degrading — rung 5 (trend) failed; margin is eroding and you have time to fix it well",
        "Failed — trend violations are outages",
        "Unknowable without more data"
      ],
      answer: 1,
      explain: "The fifth rung exists precisely for this: values can pass every gate while their direction says the link is dying. A smooth multiplying trend = something eroding. Degrading, caught early, is the monitoring system succeeding."
    },

    /* ── troubleshooting (6) ─────────────────────────────── */
    {
      skill: "troubleshooting",
      q: "First question the D5 ladder asks about any degradation:",
      choices: [
        "Which vendor made the optic?",
        "Was the change sudden (an event) or gradual (aging/drift)?",
        "Is the router configuration correct?",
        "When was the fiber installed?"
      ],
      answer: 1,
      explain: "The shape of the trend is the first clue: a step means something happened (work, damage, config push) at a findable moment; a drift means something is wearing out. It reframes the entire hunt before you touch anything."
    },
    {
      skill: "troubleshooting",
      q: "Rx power perfect, OSNR perfect, zero lock and no frames after an optic swap. Diagnosis?",
      choices: [
        "Fiber cut",
        "Dirty connector",
        "Configuration mismatch — modulation/FEC/baud/frequency don't match between ends",
        "Receiver overload"
      ],
      answer: 2,
      explain: "The sneakiest signature in optics: flawless physics, no communication. Two coherent DSPs must share the exact waveform recipe; a factory-default optic (400ZR C-FEC) facing an OpenZR+ oFEC transmitter receives a beautiful signal it cannot parse."
    },
    {
      skill: "troubleshooting",
      q: "Eight channels degrade at once, red end of the band worse than blue. This pattern points at:",
      choices: [
        "Eight simultaneous pluggable failures",
        "Amplifier gain tilt — a shared amp is treating wavelengths unevenly",
        "A dirty connector",
        "MTU mismatch"
      ],
      answer: 1,
      explain: "Many channels = shared element; a wavelength-SLOPED penalty = tilted gain profile. A point loss (dirty connector) taxes all channels roughly equally — the slope is the amplifier's fingerprint. Confirm with an OSA, fix the tilt setpoint at the offending amp."
    },
    {
      skill: "troubleshooting",
      q: "Rx power HIGH (+3 dB over baseline), OSNR actually improved, pre-FEC 30× worse — all starting right after a 'preventive' booster increase. Root cause?",
      choices: [
        "The OSA needs recalibration",
        "FEC engine failure",
        "Fiber nonlinearity — the raised launch power pushed the glass past its sweet spot; the distortion never shows on an OSNR readout",
        "Chromatic dispersion"
      ],
      answer: 2,
      explain: "OSNR measures signal against ASE noise — nonlinear distortion is the signal corrupting itself, invisible to that ratio. High power + good OSNR + terrible BER is the classic nonlinear signature. Revert to design launch power."
    },
    {
      skill: "troubleshooting",
      q: "LOS in both directions, and the OSC is dead on exactly one span while all other spans report healthy. Conclusion?",
      choices: [
        "Both pluggables failed simultaneously",
        "The fiber is physically broken on that span — OTDR it for distance-to-fault",
        "NMS misconfiguration",
        "Receiver overload at both ends"
      ],
      answer: 1,
      explain: "The OSC is an independent out-of-band channel per span; only the shared glass can silence payload AND supervisory on one span while the rest stay green. The OTDR's distance-to-fault turns 84 km of suspicion into a dig site."
    },
    {
      skill: "troubleshooting",
      q: "Rx power is several dB low after physical work at a site. The statistically-best first action is:",
      choices: [
        "Swap the pluggable",
        "Inspect and CLEAN the connectors that were touched — the #1 real-world cause — then OTDR if loss persists",
        "Raise downstream amplifier gain to compensate",
        "Reboot the router"
      ],
      answer: 1,
      explain: "Contamination is the #1 real cause of optical faults, and 'work just happened here' makes it the overwhelming favorite. Inspect-clean-inspect is fast, free, and usually the fix; amplifying around dirt just hides a defect and adds noise."
    },

    /* ── cutover (6) ─────────────────────────────────────── */
    {
      skill: "cutover",
      q: "Cutover night: acceptance passed with margin, stakeholders notified, window valid — but the rollback plan was never actually tested. D4 says:",
      choices: [
        "GO — three of four criteria met",
        "GO but move fast to shrink the window",
        "NO-GO — an untested rollback is a hypothesis, and it's a hard criterion",
        "GO for low-priority circuits only"
      ],
      answer: 2,
      explain: "Rollback exists for the failure your margin didn't predict, and the moment you need it is the worst time to discover it doesn't work. Untested rollback = NO-GO, full stop — reschedule after a real reverse-path drill."
    },
    {
      skill: "cutover",
      q: "The 'move each circuit at most once' rule exists because:",
      choices: [
        "Optical switches wear out",
        "Every extra move is another chance to fat-finger a live circuit, and ping-ponging traffic destroys trust in the migration",
        "Licensing counts circuit moves",
        "BGP can only reconverge once per hour"
      ],
      answer: 1,
      explain: "Each move of live traffic is risk. Migrations are designed so every circuit moves exactly once, with health checks between moves — a migration that bounces traffic back and forth is a migration nobody signs off on again."
    },
    {
      skill: "cutover",
      q: "Mid-cutover, a moved circuit's health crosses the rollback threshold you defined before the window. You:",
      choices: [
        "Revert to the old path — the threshold was set with a calm head precisely so 2 a.m. you doesn't renegotiate it",
        "Push on — it will probably settle",
        "Pause and debate with the team for 30 minutes",
        "Lower the threshold to match observed values"
      ],
      answer: 0,
      explain: "Pre-defined triggers exist so the decision is already made when adrenaline arrives. Crossing the line and continuing converts a controlled change into a live gamble. Reverting on threshold isn't failure — it's the system working."
    },
    {
      skill: "cutover",
      q: "When is a hitless migration (no maintenance window) legitimate?",
      choices: [
        "Whenever the new path passed acceptance",
        "When spare capacity exists to shift traffic via IP reroute or optical protection (~sub-50 ms switch)",
        "Only on weekends",
        "When post-FEC BER is zero on the old path"
      ],
      answer: 1,
      explain: "Hitless requires somewhere for traffic to be during the move: spare capacity reachable by IP reroute or optical protection switching. Without it, you schedule a window and warn stakeholders — hope is not a migration strategy."
    },
    {
      skill: "cutover",
      q: "Two clean hours into a planned 72-hour acceptance soak, the PM asks to sign early and hit the milestone. Best response:",
      choices: [
        "Sign — two clean hours with margin is statistically sufficient",
        "Run the full soak and protection-switch test; offer the 2-hour data as an interim readout",
        "Sign but keep testing informally",
        "Extend the soak to 7 days to be safe"
      ],
      answer: 1,
      explain: "The soak exists to catch time-dependent effects — diurnal temperature, shared-conduit maintenance, once-a-day intermittents — that no snapshot can. After acceptance, every anomaly becomes a production incident and your leverage with the provider is gone."
    },
    {
      skill: "cutover",
      q: "After cutover, the old path is reclaimed only after:",
      choices: [
        "The change window closes",
        "The new path proves stable and health is confirmed — the old path is your warm rollback until then",
        "Finance approves the decommission",
        "30 days, per industry regulation"
      ],
      answer: 1,
      explain: "The old path is the parachute you already know works. It gets returned to inventory once post-cutover metrics confirm the new path is stable — reclaiming it early converts every new-path surprise into a hard outage."
    }
  ]
};
