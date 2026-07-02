window.OPTICAL = window.OPTICAL || {};
var OPTICAL = window.OPTICAL; // browser: no-op alias; Node vm (tools/validate.js): binds the bare name

// ── File 4: metrics, quiz, and the FEC-margin concept ─────────────────────────
// Source of truth: docs/knowledge-base.md Part E + the Operation Lightpath
// mission facts in docs/data-contract.md. Ranges are typical/illustrative.

OPTICAL.metrics = [
  {
    id: "rx-power",
    name: "Rx optical power",
    unit: "dBm",
    typical: "System-specific window; on Lightpath: -12 to -5 dBm, baseline -8.2 dBm",
    goodBad: "Too low → something is eating light (bend, dirty connector, failing splice); too high → receiver overload and distortion",
    drives: "Health-check rung 1; the first branch of every fault isolation",
    stages: [7, 8, 9, 13, 14],
    concept: "The bluntest, most honest question you can ask a link: is light arriving, and how much? Everything else in the ladder assumes you checked this first.",
    flash: {
      front: "Your Rx window is -12 to -5 dBm. What do you suspect if power reads below the window? Above it?",
      back: "Below → a new loss event on the path (bend, dirty connector, bad splice) — inspect, clean, OTDR the span. Above → receiver overload — add attenuation. Lightpath baseline: -8.2 dBm."
    }
  },
  {
    id: "osnr",
    name: "OSNR",
    unit: "dB (0.1 nm)",
    typical: "Must exceed the modulation's required OSNR plus margin. Lightpath: 26 dB required for 400G DP-16QAM, 29.5 dB commissioned → 3.5 dB margin",
    goodBad: "Every EDFA in the chain adds ASE noise, so OSNR only degrades as spans stack up; fall below required-plus-margin and the receiver can no longer decode the constellation cleanly",
    drives: "Modulation feasibility at design time; link health rung 2 in operations",
    stages: [2, 5, 7, 8, 9, 13],
    concept: "Signal-to-noise for light: how far your wavelength stands above the amplifier noise floor. Higher-order modulation packs points tighter, so it demands more OSNR to tell them apart.",
    flash: {
      front: "Why does OSNR only get worse as you add amplifiers, and what does Lightpath require vs have?",
      back: "Each EDFA amplifies signal AND adds ASE noise — gain never buys the noise back. Lightpath needs ~26 dB for DP-16QAM and was commissioned at 29.5 dB: a 3.5 dB margin you defend."
    }
  },
  {
    id: "pre-fec-ber",
    name: "Pre-FEC BER",
    unit: "ratio",
    typical: "Deliberately 'bad' — 10⁻² to 10⁻³ territory is survivable. Lightpath's healthy operating point: ~3×10⁻⁴, against a C-FEC limit of ~1.25×10⁻²",
    goodBad: "Any value under the FEC limit gets corrected to error-free; a slow upward trend means your margin is eroding — the earliest warning the link gives you",
    drives: "The early-warning signal; the number troubleshooting starts from",
    stages: [8, 9, 13, 14],
    concept: "The raw error rate the receiver sees before FEC cleans it up. Its absolute value matters less than two things: distance to the FEC limit, and which direction it's trending.",
    flash: {
      front: "What does a rising pre-FEC BER trend tell you, even while post-FEC is still zero?",
      back: "Margin is eroding. Pre-FEC climbing toward the ~1.25×10⁻² FEC limit means the link is quietly getting sicker — fix the cause proactively, because once post-FEC errors appear you're already dropping traffic."
    }
  },
  {
    id: "post-fec-ber",
    name: "Post-FEC BER",
    unit: "ratio",
    typical: "~10⁻¹⁵ target — effectively zero; anything above ~10⁻¹² is customer-visible",
    goodBad: "Zero is the only acceptable steady state; ANY post-FEC errors mean FEC has run out of correcting power and corrupted bits are reaching the service",
    drives: "Urgent action, escalation, and cutover rollback triggers",
    stages: [8, 9, 11, 13, 14],
    concept: "The error rate after FEC has done everything it can. Pre-FEC errors are noise being handled; post-FEC errors are damage being delivered.",
    flash: {
      front: "Post-FEC errors just started counting up. How urgent is that, and why?",
      back: "Maximally urgent — traffic-affecting right now. The target is ~10⁻¹⁵ (effectively zero); above ~10⁻¹² users feel it. Post-FEC errors mean pre-FEC BER has crossed the correction limit."
    }
  },
  {
    id: "q-factor",
    name: "Q-factor",
    unit: "dB",
    typical: "Higher = more margin; derived from BER/OSNR",
    goodBad: "A healthy Q well above threshold means headroom; a sagging Q says the same thing as a rising pre-FEC BER, in different clothes",
    drives: "The at-a-glance link-margin view on dashboards",
    stages: [8, 13],
    concept: "A dB-scale summary of signal quality computed from the error statistics — one number that answers 'how much headroom does this link have?' without reading exponents.",
    flash: {
      front: "Your dashboard shows Q-factor instead of BER. What is it, and which way is good?",
      back: "A margin figure in dB derived from BER/OSNR — higher is better. Think of it as pre-FEC BER translated into 'headroom units': if Q drops, margin is eroding, same story, friendlier axis."
    }
  },
  {
    id: "cd",
    name: "Chromatic dispersion",
    unit: "ps/nm",
    typical: "Large accumulated CD is tolerated — coherent DSP compensates electronically",
    goodBad: "Rarely a limit on modern coherent links; in the direct-detect era it forced dispersion-compensating spools, now the receiver's math absorbs it",
    drives: "Route feasibility check at design time",
    stages: [2, 4, 5],
    concept: "Different wavelengths travel at slightly different speeds, so pulses smear out over distance. Coherent receivers undo the smear in DSP, which is why your 480 km route doesn't need a single compensation spool.",
    flash: {
      front: "480 km of G.652.D piles up serious chromatic dispersion. Why doesn't Operation Lightpath care?",
      back: "The OpenZR+ coherent receiver compensates CD electronically in its DSP — accumulated dispersion that would have killed a 10G direct-detect link is just arithmetic now. It's measured at characterization, but rarely the limit."
    }
  },
  {
    id: "pmd",
    name: "PMD",
    unit: "ps/√km",
    typical: "DSP-compensated on coherent links",
    goodBad: "Old, stressed, or badly-cabled fiber is worse; like CD, it's mostly the DSP's problem now",
    drives: "Route feasibility, especially on vintage fiber plant",
    stages: [2, 4, 5],
    concept: "Polarization mode dispersion: the two polarization states of light travel at slightly different speeds through imperfect fiber, and the difference wanders with temperature and stress. Coherent DSP tracks and corrects it.",
    flash: {
      front: "What is PMD, why is old fiber worse, and who fixes it on a coherent link?",
      back: "Polarization mode dispersion (ps/√km) — the two polarization states arrive at different times, worse on old or stressed fiber. On coherent links the receiver DSP compensates it dynamically; you check it at characterization but rarely lose sleep."
    }
  },
  {
    id: "span-loss",
    name: "Span / insertion loss",
    unit: "dB",
    typical: "~0.2 dB/km fiber + ~0.3-0.5 dB per connector + ~0.1 dB per splice. Lightpath's six 78-88 km spans run 17-19 dB each",
    goodBad: "Measured at or under budget (with margin) → light it; over budget → OTDR to find the event and fix it, or re-plan the amplification",
    drives: "The Stage-4 acceptance gate — the go/no-go on the physical plant",
    stages: [4, 5],
    concept: "The total toll the fiber plant charges your light, end to end. You budget it from length and component counts, then the OLTS tells you what the plant actually charges.",
    flash: {
      front: "Estimate the loss of an 85 km span with 2 connectors and 8 splices. What if the OLTS reads 4 dB higher?",
      back: "85 × 0.2 = 17 dB fiber + ~0.6-1.0 dB connectors + ~0.8 dB splices ≈ 18-19 dB. If measured is 4 dB over, don't light it — OTDR the span, find the bad event by distance, fix, re-test."
    }
  },
  {
    id: "reflectance",
    name: "Reflectance / ORL",
    unit: "dB",
    typical: "Very negative = good; a clean APC connector sits below ~-60 dB",
    goodBad: "High (less negative) reflectance = dirty, damaged, or poorly-mated connector bouncing light back toward the transmitter",
    drives: "Stage-4 plant acceptance; Stage-14 connector hunting",
    stages: [4, 14],
    concept: "How much light a connector or event bounces backward instead of passing forward. Counterintuitively scored: more negative is better, because it's measuring the echo.",
    flash: {
      front: "A connector measures -28 dB reflectance. Good APC is < -60 dB. How bad is that, really?",
      back: "Bad — the scale is 'more negative wins,' and -28 dB reflects over a thousand times more light than -60 dB. Classic dirty or damaged endface: inspect with a scope, clean, re-measure before anything else."
    }
  },
  {
    id: "launch-power",
    name: "Launch power / channel",
    unit: "dBm",
    typical: "~0 to +1 dBm per channel, system-dependent; Lightpath targets +1 dBm/ch",
    goodBad: "Too low → the signal starves and OSNR suffers; too high → fiber nonlinearity distorts the signal and the penalty outgrows the OSNR gain",
    drives: "Stage-7 power balancing — finding the sweet spot",
    stages: [7],
    concept: "How hard you push each wavelength into the fiber. It's a Goldilocks number: the fiber itself turns hostile above the sweet spot, so more power stops meaning more margin.",
    flash: {
      front: "Why is per-channel launch power a sweet spot (+1 dBm/ch on Lightpath) rather than 'as high as possible'?",
      back: "Below the sweet spot, OSNR starves. Above it, fiber nonlinearity kicks in — the glass distorts the signal, and the nonlinear penalty grows faster than the OSNR benefit. More photons ≠ more margin past that point."
    }
  },
  {
    id: "amp-gain-tilt",
    name: "Amplifier gain / tilt",
    unit: "dB",
    typical: "EDFA gain ~15-25 dB per site, set to offset span loss; tilt trimmed flat across the band",
    goodBad: "Correct flat gain → every channel arrives at target power; uneven tilt → some wavelengths run hot, others starve, and per-channel OSNR goes lumpy",
    drives: "Stage-7 line balancing; amplifier-health trending in operations",
    stages: [7, 13],
    concept: "Gain is how much each EDFA boosts the whole band; tilt is whether it boosts the red end and blue end equally. Tilt errors compound across Lightpath's 5 ILAs, so a small slope per site becomes a big OSNR spread by Columbus.",
    flash: {
      front: "An EDFA runs 20 dB gain with 3 dB of tilt across the C-band. Gain is in range (15-25 dB) — so what's the problem?",
      back: "The tilt. Channels on the weak end of the slope arrive underpowered with sagging OSNR, and the error compounds through every downstream amp. Stage-7 balancing exists precisely to trim gain AND tilt flat."
    }
  }
];

OPTICAL.quiz = [
  {
    q: "Rx power reads -21 dBm against Lightpath's -12 to -5 dBm window. First suspicion?",
    choices: [
      "The far-end laser has failed completely",
      "Receiver overload — add attenuation",
      "A new loss event on the path — a bend, dirty connector, or failing splice",
      "OSNR degradation — go check amplifier tilt"
    ],
    answer: 2,
    explain: "Low-but-present power means something is eating light in transit — and the #1 real-world culprit is a dirty connector. Inspect and clean, then OTDR the span to locate any new event by distance. A dead laser would give you LOS (no light), not -21 dBm, and overload is the opposite problem."
  },
  {
    q: "After a maintenance change, Rx power creeps up to -3.5 dBm. The window tops out at -5 dBm. What's the risk?",
    choices: [
      "None — more light is always better",
      "Receiver overload — too much power distorts the receiver; add attenuation",
      "The FEC limit will rise to compensate",
      "Chromatic dispersion increases with power"
    ],
    answer: 1,
    explain: "The Rx window has a ceiling for a reason: past it, the receiver saturates and distorts, which shows up as errors even with plenty of signal. Too-hot is a fault just like too-cold — trim it back with attenuation. The FEC limit is a property of the code, and CD doesn't care about power."
  },
  {
    q: "The D3 health-check ladder: which metric do you check FIRST, before anything else?",
    choices: [
      "Rx optical power",
      "OSNR",
      "Pre-FEC BER",
      "Post-FEC BER"
    ],
    answer: 0,
    explain: "The ladder runs Rx power → OSNR → pre-FEC BER → post-FEC BER → trend, and the order matters: each rung explains the next. No point interpreting a scary BER before you know whether light is even arriving at the right level — power problems masquerade as everything else."
  },
  {
    q: "Lightpath was commissioned at 29.5 dB OSNR and 400G DP-16QAM needs ~26 dB. Your OSNR margin is…",
    choices: [
      "0.5 dB",
      "26 dB",
      "29.5 dB",
      "3.5 dB"
    ],
    answer: 3,
    explain: "Margin = what you have minus what you need: 29.5 - 26 = 3.5 dB. That cushion absorbs aging, repairs, temperature swings, and the occasional less-than-perfect splice. Your job in operations is to notice when it's shrinking before it's gone."
  },
  {
    q: "You swap a link from DP-QPSK to DP-64QAM. What's the trade you just made?",
    choices: [
      "More reach AND more capacity — free lunch",
      "More capacity per channel, but it demands higher OSNR, so reach shrinks",
      "Less capacity but more reach",
      "No change — modulation doesn't affect reach"
    ],
    answer: 1,
    explain: "The iron rule: higher-order modulation = more bits per symbol = more capacity, but the constellation points crowd together, so you need more OSNR to tell them apart — which means less reach. QPSK is the long-haul mule; 64QAM is the short-hop sprinter. Lightpath's 16QAM sits in between, right for 480 km."
  },
  {
    q: "OSNR has drifted from 29.5 to 26.4 dB over two months and is still falling ~0.2 dB/week. Post-FEC is clean. Your move?",
    choices: [
      "Nothing is broken — post-FEC is zero, close the ticket",
      "Declare an outage and reroute traffic immediately",
      "Investigate now — amplifier health, gain/tilt, ASE buildup — because at this rate you cross the 26 dB requirement in about two weeks",
      "Crank launch power +5 dB to buy the OSNR back"
    ],
    answer: 2,
    explain: "The trend is the tell: 0.4 dB of margin left and shrinking is a countdown, not a status. Chase the cause (amps are the usual suspects for OSNR erosion) while the link still works. It's not yet an outage, so don't cause one — and blasting launch power trades an OSNR problem for a nonlinearity problem."
  },
  {
    q: "Pre-FEC BER on a healthy coherent link runs around 10⁻³ — millions of errored bits per second. Why is nobody panicking?",
    choices: [
      "FEC corrects it to error-free, as long as pre-FEC stays under the code's limit (~1.25×10⁻² for C-FEC)",
      "TCP retransmits those errors at the IP layer",
      "The BER counter is known to be inaccurate at that scale",
      "Errors only matter on the client side of the transponder"
    ],
    answer: 0,
    explain: "Coherent links are designed to run 'dirty' — the FEC overhead exists precisely to mop up a raw BER of 10⁻² to 10⁻³ into a perfect 10⁻¹⁵. The system isn't broken; it's working exactly as engineered. What WOULD be alarming is that number trending toward the 1.25×10⁻² limit."
  },
  {
    q: "Lightpath's pre-FEC BER sits at 3×10⁻⁴ against a C-FEC limit of ~1.25×10⁻². What IS the gap between those two numbers?",
    choices: [
      "Wasted capacity you should reclaim with higher-order modulation",
      "A measurement artifact of the 0.1 nm reference bandwidth",
      "The post-FEC error rate",
      "Your operating margin — the single most important number you watch"
    ],
    answer: 3,
    explain: "That gap is the whole game: how much the link can degrade before FEC stops keeping up. At 3×10⁻⁴ you're roughly 40× below the limit — comfortable. Watch the gap, not the absolute value; the day it starts closing is the day you start working."
  },
  {
    q: "Pre-FEC BER climbed from 3×10⁻⁴ to 4×10⁻³ over three weeks. Post-FEC is still zero. What do you do?",
    choices: [
      "Nothing — post-FEC is zero, so no traffic is affected",
      "Treat it as your early warning: find and fix the cause NOW, before pre-FEC reaches the 1.25×10⁻² limit",
      "Wait for post-FEC errors to confirm it's a real problem",
      "Reset the counters and re-baseline"
    ],
    answer: 1,
    explain: "A 13× climb in three weeks is the link telling you it's sick while it can still talk. Pre-FEC trend is THE early-warning signal — by the time post-FEC errors 'confirm' anything, you're already corrupting traffic. Waiting or re-baselining just deletes your warning."
  },
  {
    q: "The post-FEC error counter just ticked from 0 to 47 and is still counting. Severity?",
    choices: [
      "Informational — FEC is doing its job",
      "Low — add it to next month's maintenance window",
      "Urgent and traffic-affecting — every post-FEC error is corrupted data delivered to the service",
      "Only a problem if OSNR is also below requirement"
    ],
    answer: 2,
    explain: "Post-FEC errors mean FEC has run OUT of correcting power — these bits reached the service broken. The target is ~10⁻¹⁵ (effectively zero) and anything above ~10⁻¹² is customer-visible. This is drop-everything territory: isolate, and if a cutover caused it, that's your rollback trigger."
  },
  {
    q: "Q-factor in one sentence?",
    choices: [
      "A dB-scale margin view derived from BER/OSNR — higher means more headroom",
      "The queue depth on the router interface carrying the wavelength",
      "The charge accumulated in the receiver photodiode",
      "The count of wavelengths multiplexed on the fiber"
    ],
    answer: 0,
    explain: "Q-factor repackages the link's error statistics into a friendly dB number where up = good. It tells the same story as pre-FEC BER — how much margin you have — without making you compare exponents at 2 AM. Sagging Q and rising pre-FEC BER are the same alarm in different fonts."
  },
  {
    q: "Your 480 km route accumulates a big pile of chromatic dispersion. On a coherent OpenZR+ link, whose problem is that?",
    choices: [
      "Yours — order dispersion-compensating fiber spools for each ILA hut",
      "The amplifiers' — EDFAs strip dispersion as they amplify",
      "Nobody's — dispersion doesn't occur near 1547 nm",
      "The DSP's — the coherent receiver compensates CD electronically; it's rarely the limit anymore"
    ],
    answer: 3,
    explain: "Coherent receivers undo accumulated CD in math, not glass — the DSP handles a pile of ps/nm that would have flattened a legacy 10G direct-detect link. You still measure it during characterization, but you don't build for it. EDFAs, for the record, amplify everything including the smear."
  },
  {
    q: "An 84 km span should cost roughly 0.2 dB/km plus connectors — call it ~17-18 dB. The OLTS measures 23 dB. Next move?",
    choices: [
      "Accept it — the amplifiers can make up the difference",
      "OTDR the span to locate the loss event by distance (bad splice, dirty or damaged connector), fix it, re-test",
      "Raise launch power 5 dB to overcome it",
      "Drop to DP-QPSK so the loss matters less"
    ],
    answer: 1,
    explain: "You're ~5 dB over budget, and the Stage-4 gate says measured loss must be at or under budget with margin. The OLTS tells you HOW MUCH is lost; the OTDR tells you WHERE — a per-event map with distance-to-fault. Papering over bad plant with gain or slower modulation buries a problem you'll dig up at 02:00 later."
  },
  {
    q: "A connector on span 3 shows -28 dB reflectance. A good APC connector sits below about -60 dB. Diagnosis?",
    choices: [
      "Dirty or damaged endface — inspect with a scope, clean, re-measure",
      "Fine — closer to zero is better on the reflectance scale",
      "Wrong fiber type; G.654.E was required",
      "The OTDR is out of calibration"
    ],
    answer: 0,
    explain: "Reflectance is scored 'more negative wins' because it measures the echo — and -28 dB bounces over a thousand times more light backward than -60 dB. That's the signature of a dirty, damaged, or badly-mated connector. The universal first move in fiber work: inspect and clean before you touch anything else."
  },
  {
    q: "Why not crank per-channel launch power from +1 dBm to +6 dBm and enjoy the extra OSNR?",
    choices: [
      "The connector endfaces would burn",
      "It would violate the 75 GHz grid spacing",
      "Fiber nonlinearity — past the sweet spot, the glass itself distorts the signal, and that penalty outgrows the OSNR gain",
      "EDFAs can't accept input above +1 dBm"
    ],
    answer: 2,
    explain: "Launch power is a Goldilocks dial. Too low and OSNR starves; too high and the fiber turns nonlinear — the intense field distorts your own signal and its neighbors'. Past the sweet spot (~0 to +1 dBm/ch on systems like Lightpath), every extra dB of launch buys you LESS than a dB of usable margin, then starts costing you."
  },
  {
    q: "An ILA's EDFA runs 20 dB of gain — comfortably in the 15-25 dB typical range — but with 3 dB of gain tilt across the C-band. What suffers?",
    choices: [
      "Only channel 21, since it sits mid-band",
      "Nothing — tilt is cosmetic as long as gain is in range",
      "The OSC, which rides outside the amplified band",
      "Per-channel OSNR uniformity — channels on the weak end of the slope arrive starved, and the error compounds through every downstream amp"
    ],
    answer: 3,
    explain: "Gain being 'in range' isn't the whole story — tilt means the band isn't amplified evenly, so some wavelengths run hot (hello nonlinearity) while others starve (goodbye OSNR). Across Lightpath's 5 ILAs, 3 dB of uncorrected tilt per site snowballs into a badly lopsided band by Columbus. Stage-7 balancing trims gain AND tilt flat."
  }
];

OPTICAL.fecConcept = "Here's the one number to tattoo on your forearm: pre-FEC margin. Your coherent link runs a deliberately 'bad' raw error rate — pre-FEC BER around 3×10⁻⁴ on Lightpath, and even 10⁻² to 10⁻³ is fine — because FEC scrubs it to error-free (~10⁻¹⁵) as long as it stays under the code's correction limit, about 1.25×10⁻² for 400ZR C-FEC. The gap between where you're operating and that limit IS your margin: it's the cushion that absorbs aging fiber, temperature swings, a slightly lossy repair splice, a slowly tilting amplifier. When pre-FEC BER trends upward, that gap is closing — the link is telling you it's getting sick while it can still talk. Fix the cause then, proactively, because the day pre-FEC crosses the limit, post-FEC errors appear and you're no longer watching a metric — you're corrupting traffic.";
