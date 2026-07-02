window.OPTICAL = window.OPTICAL || {};
var OPTICAL = window.OPTICAL; // browser: no-op alias; Node vm (tools/validate.js): binds the bare name

// ─────────────────────────────────────────────────────────────────────────────
// Operation Lightpath — canonical mission facts (see docs/data-contract.md)
// ─────────────────────────────────────────────────────────────────────────────
OPTICAL.mission = {
  name: "Operation Lightpath",
  from: "AURA-1 · Ashburn, VA", to: "COLM-2 · Columbus, OH",
  km: 480, spans: 6, ilaSites: 5,
  capacity: "400 Gb/s", optic: "OpenZR+ DP-16QAM", grid: "75 GHz C-band",
  channel: "Ch 21 · 193.7 THz · 1547.7 nm",
  requiredOsnr: 26, baselineOsnr: 29.5, launchDbm: 1,
  rxWindow: [-12, -5], rxBaseline: -8.2,
  fecLimit: "1.25e-2", healthyPreFec: "3e-4"
};

// ─────────────────────────────────────────────────────────────────────────────
// The 14 stages of the optical pipeline (knowledge-base Part A/C)
// ─────────────────────────────────────────────────────────────────────────────
OPTICAL.stages = [

  // ── Stage 1 ────────────────────────────────────────────────────────────────
  {
    id: 1,
    slug: "demand-planning",
    name: "Demand & capacity planning",
    short: "Demand",
    emoji: "📈",
    phase: "PLAN",
    tagline: "Before you can follow the light, someone has to order it.",
    story: "Welcome to Operation Lightpath. The capacity model just flagged Ashburn ↔ Columbus: traffic between AURA-1 and COLM-2 is on a collision course with the existing pipes, and the forecast says you need 400 Gb/s of new capacity before it saturates. Your job over the next 13 stages: get a wavelength lit across 480 km and keep it alive. First, you have to turn a squiggly forecast line into an approved requirement — with a date.",
    purpose: "Decide how much capacity is needed between which sites, by when.",
    components: ["nms", "router"],
    inputs: [
      "Projected traffic (Tbps) between AURA-1 and COLM-2",
      "Latency budget for the service",
      "Growth trajectory from the capacity model",
      "Availability / SLA target",
      "Budget"
    ],
    decisions: [
      {
        question: "How much capacity, and by when?",
        criteria: "Forecast growth vs. lead times — fiber builds can take 12+ months, so you plan against the demand curve, not today's utilization.",
        treeId: null
      },
      {
        question: "Build ahead of demand?",
        criteria: "If lead time exceeds the runway on the forecast, you pre-build: reserve spectrum and secure routes before you strictly need them.",
        treeId: null
      }
    ],
    dataOut: [
      { name: "Target capacity", detail: "400 Gb/s between AURA-1 and COLM-2" },
      { name: "Latency budget", detail: "Round-trip latency ceiling the service must meet" },
      { name: "In-service date", detail: "The date the wavelength must be carrying traffic" }
    ],
    gate: {
      name: "Approved capacity requirement",
      criteria: "Target Tbps, latency budget, and in-service date signed off — the mission is officially funded."
    },
    reference: null,
    challenge: {
      setup: "The model says AURA-1 ↔ COLM-2 traffic hits the wall in about 9 months and keeps climbing ~40%/yr after that. There is no spare fiber on the route today, and a new fiber build on this corridor takes 12+ months.",
      question: "What do you put in the capacity plan?",
      choices: [
        {
          text: "Wait until utilization actually crosses 80%, then order — no point spending early.",
          correct: false,
          feedback: "By the time utilization crosses 80%, your 12+ month fiber lead time means you'll congest for months before relief arrives. Optical planning is a race between the demand curve and the lead time, and waiting forfeits it."
        },
        {
          text: "Secure the fiber and 400G capacity now, ahead of demand — the lead time is longer than the runway.",
          correct: true,
          feedback: "Exactly. Lead time (12+ months) exceeds the runway (~9 months), so you build ahead of demand: lock the route, reserve spectrum, and start Operation Lightpath today. Pre-building looks expensive until the alternative is congestion."
        },
        {
          text: "Order a quick 100G lit service to buy time; revisit 400G later.",
          correct: false,
          feedback: "A 100G band-aid on a curve heading past 400G just means doing this project twice — and lit-service stopgaps rarely get decommissioned cleanly. Size the build to the forecast, not to this quarter."
        },
        {
          text: "Solve it in software: tune routing metrics to push traffic onto other paths.",
          correct: false,
          feedback: "Traffic engineering shifts load, it doesn't create capacity — and it spends the margin on every OTHER path. When the forecast says the region needs photons, the answer is photons."
        }
      ]
    },
    funFact: "Hyperscaler capacity planners live 12–24 months in the future: by the time a fiber route is actually lit, the forecast that justified it is ancient history — which is why the model, not the current traffic graph, makes the call."
  },

  // ── Stage 2 ────────────────────────────────────────────────────────────────
  {
    id: 2,
    slug: "design-package",
    name: "Design / engineering package",
    short: "Design",
    emoji: "📐",
    phase: "PLAN",
    tagline: "Turn a requirement into a buildable plan — on paper, the link already works.",
    story: "The requirement is approved: 400 Gb/s, AURA-1 to COLM-2, roughly 480 km. Now you engineer it before anyone touches a fiber. You run the route through the planning tool, pick the optic and modulation, decide where amplifiers live, and carve up the spectrum. When you're done, the link exists completely — in a PDF. Physics will grade your homework later.",
    purpose: "Turn the requirement into an engineered, buildable plan.",
    components: ["nms", "coherent-pluggable", "edfa", "roadm"],
    inputs: [
      "Route and distance (~480 km, Ashburn to Columbus)",
      "Fiber availability along the corridor",
      "Target capacity (400 Gb/s)",
      "Equipment catalog (optics, amps, line system)"
    ],
    decisions: [
      {
        question: "Which optic and modulation?",
        criteria: "Distance + capacity drive it: >10 km means coherent ZR/ZR+ over DWDM; then trade reach vs capacity — QPSK for reach, 16QAM for regional capacity, 64QAM only where OSNR is plentiful.",
        treeId: "D1"
      },
      {
        question: "What's the amplification plan?",
        criteria: "480 km is far beyond the ~150 km unamplified ceiling — you need booster + preamp at the ends and ILA huts roughly every 80–100 km along the route.",
        treeId: "D2"
      },
      {
        question: "Which grid and channel plan?",
        criteria: "A ~60 Gbaud 400G signal needs elbow room: 75 GHz spacing on the flexgrid, C-band. Reserve neighboring slots for growth.",
        treeId: null
      },
      {
        question: "Optical-layer or IP-layer protection?",
        criteria: "Optical protection saves router ports but is operationally opaque; IP protection is visible but burns capacity. Decide by port scarcity vs capacity cost vs visibility needs.",
        treeId: "D6"
      }
    ],
    dataOut: [
      { name: "Engineering package", detail: "Route, optics, amp plan, channel plan, patch plan, test plan — the build bible" },
      { name: "Power / loss budget", detail: "Expected per-span loss (~17–19 dB) and end-to-end budget the plant must beat" },
      { name: "Predicted OSNR", detail: "Planning-tool estimate; must clear DP-16QAM's ~26 dB requirement with margin" }
    ],
    gate: {
      name: "Design review approved",
      criteria: "Package reviewed and signed; predicted OSNR clears the modulation's requirement with margin to spare."
    },
    reference: null,
    challenge: {
      setup: "480 km, 400 Gb/s required, 6 spans with 5 ILA huts planned. The catalog offers: 400G-FR (reach ~3 km), 400G-LR (~10 km), OpenZR+ coherent 400G DP-16QAM over amplified DWDM, or pushing DP-64QAM for 600G+ on the same optic.",
      question: "Which optic goes in the design?",
      choices: [
        {
          text: "400G-FR — cheapest 400G optic in the catalog.",
          correct: false,
          feedback: "FR is a grey short-reach optic good to roughly 3 km — it's for inside the building, not across two states. At 480 km it would deliver exactly zero photons to Columbus."
        },
        {
          text: "400G-LR — it says 'long reach' right in the name.",
          correct: false,
          feedback: "'Long reach' in pluggable-speak means about 10 km. Marketing names are not link budgets: 480 km needs coherent detection, DWDM, and a chain of amplifiers."
        },
        {
          text: "OpenZR+ coherent 400G DP-16QAM over the amplified DWDM line.",
          correct: true,
          feedback: "Right call. Past 10 km you go coherent + DWDM, and at 480 km with 5 ILAs, DP-16QAM buys 400G of capacity at an OSNR requirement (~26 dB) your amplified design can clear with margin. This is the regional sweet spot on the D1 tree."
        },
        {
          text: "DP-64QAM — more bits per symbol, more capacity, same pluggable.",
          correct: false,
          feedback: "Higher-order modulation trades reach for capacity: 64QAM demands the highest OSNR and is a short-DCI trick, not a 480 km play. Your amplifier chain can't feed it the OSNR it needs — keep 16QAM."
        }
      ]
    },
    funFact: "Planning tools like GNPy simulate the whole photonic chain — every amp's noise, every span's loss — so accurately that big operators now let the math approve links no human has ever tested. Trust, but OTDR."
  },

  // ── Stage 3 ────────────────────────────────────────────────────────────────
  {
    id: 3,
    slug: "fiber-sourcing",
    name: "Fiber sourcing & delivery",
    short: "Sourcing",
    emoji: "🤝",
    phase: "PLAN",
    tagline: "Somebody has to buy the glass — this is where deals become dark fiber.",
    story: "Your design needs 480 km of fiber that you don't own yet. Enter the sourcing team: they negotiate with providers, weigh dark fiber against lit services, and hammer out the IRU. Months later, what arrives isn't a cable on your desk — it's a fiber delivery package: pair IDs, LOA/CFA paperwork, demarc locations, and the provider's test results. The glass is in the ground; now it's yours to light.",
    purpose: "Get the physical fiber commercialized and delivered.",
    components: ["fiber", "patch-panel"],
    inputs: [
      "Route strategy from the engineering package",
      "Diversity requirements (no shared conduit with existing paths)",
      "Latency requirements for the route"
    ],
    decisions: [
      {
        question: "Which provider, and dark fiber or lit service?",
        criteria: "Dark fiber gives you control of the whole photonic layer and scales with your own optics; lit services are faster but you rent someone else's margins. Weigh cost, availability, and delivery date.",
        treeId: null
      },
      {
        question: "IRU or lease? Which diversity path?",
        criteria: "An IRU is a long-term right to the glass itself — capex-like, decades-long. Diversity means physically separate conduit, not just a different provider logo on the same trench.",
        treeId: null
      }
    ],
    dataOut: [
      { name: "Fiber delivery package", detail: "Fiber pair IDs, route documentation, provider test results" },
      { name: "LOA / CFA", detail: "Letter of Authorization / Connecting Facility Assignment — the paperwork that lets you touch the demarc" },
      { name: "Demarcation points", detail: "Exact panel and port where the provider's responsibility ends and yours begins" }
    ],
    gate: {
      name: "Fiber accepted",
      criteria: "Delivery package complete and fiber handed off to deployment — pairs identified, demarcs documented, paperwork filed."
    },
    reference: null,
    challenge: {
      setup: "Three offers land for the Ashburn–Columbus corridor: (A) a 20-year dark-fiber IRU on a physically diverse route, delivering in 10 months; (B) a managed 400G lit wave, live in 60 days; (C) a cheaper dark-fiber lease that shares conduit with a route you already use, delivering in 6 months.",
      question: "The in-service date is ~12 months out and this link anchors the region's growth. Which do you take?",
      choices: [
        {
          text: "Offer B — live in 60 days, why wait?",
          correct: false,
          feedback: "A lit wave gets you 400G fast, but you're renting a single wavelength on someone else's line system — no spectrum to grow into, no control of the photonic layer, and their maintenance windows become your outages. Fine as a bridge, wrong as the anchor."
        },
        {
          text: "Offer C — dark fiber, cheapest, and 6 months is comfortably inside the window.",
          correct: false,
          feedback: "Shared conduit with your existing route means one backhoe takes out both paths at once. Diversity that isn't physical isn't diversity — it's two invoices for one failure domain."
        },
        {
          text: "Offer A — the diverse dark-fiber IRU, delivering in 10 months.",
          correct: true,
          feedback: "Right. It fits the 12-month window, the IRU gives you the glass for decades (light one wave today, dozens later on the same pair), and true physical diversity is what makes the availability math work. This is why sourcing locked the deal early in Stage 1."
        },
        {
          text: "Take B now AND A later — belt and suspenders.",
          correct: false,
          feedback: "Tempting, but you'd pay premium lit-service rates for months you don't need them — the 10-month IRU delivery beats the 12-month deadline. Buy the bridge only when the schedule actually demands it."
        }
      ]
    },
    funFact: "The great asymmetry of optical networking: the fiber takes 12+ months of trenching, permits, and negotiation to deliver — and the 400G pluggable that lights it ships to your desk in a padded envelope."
  },

  // ── Stage 4 ────────────────────────────────────────────────────────────────
  {
    id: 4,
    slug: "fiber-characterization",
    name: "Site survey & fiber characterization",
    short: "Fiber Char",
    emoji: "🔦",
    phase: "BUILD",
    tagline: "Trust, but verify — with a laser and 480 km of backscatter.",
    story: "The fiber delivery package says you have six clean spans. Time to find out if the glass agrees. You roll to the demarc with an OTDR and an OLTS and interrogate every kilometer: shoot traces, log every splice and connector event, and measure true end-to-end loss. This is the last cheap moment to find problems — every defect you catch now is one you won't be chasing at 02:00 after turn-up.",
    purpose: "Confirm the physical path is what you think it is before lighting anything.",
    components: ["otdr", "olts", "power-meter", "inspection-scope", "fiber"],
    inputs: [
      "Delivered fiber pairs and demarc info",
      "Engineering package with the per-span loss budget (~17–19 dB/span)",
      "Provider test results to verify against"
    ],
    decisions: [
      {
        question: "Is the fiber good enough to light?",
        criteria: "Compare measured span loss to the link-budget allowance. Under budget with margin: proceed. Over: something in the span is broken or dirty.",
        treeId: null
      },
      {
        question: "Tier-1 or Tier-2 testing?",
        criteria: "OLTS gives the certified end-to-end insertion loss number (Tier-1); the OTDR diagnoses WHERE the loss lives, event by event (Tier-2). You want both: one for the record, one for the map.",
        treeId: null
      },
      {
        question: "Any event to fix before proceeding?",
        criteria: "A fat splice or a reflective, dirty connector found now is a provider ticket. Found after turn-up, it's your outage.",
        treeId: null
      }
    ],
    dataOut: [
      { name: "OTDR trace", detail: "Per-event splice/connector loss, reflectance, distance-to-fault, total length — the fiber map" },
      { name: "OLTS insertion loss", detail: "Certified end-to-end loss at 1550 nm per span" },
      { name: "CD / PMD estimate", detail: "Dispersion characteristics — coherent DSP will handle them, but you record the baseline" }
    ],
    gate: {
      name: "Span loss within budget",
      criteria: "Measured loss ≤ budgeted loss (with margin) on every span; no out-of-spec splice or connector events."
    },
    reference: "SMF attenuation ~0.2 dB/km @ 1550 nm; connector loss ~0.3–0.5 dB; splice ~0.1 dB; good APC connector reflectance < ~-60 dB.",
    challenge: {
      setup: "Span 3's budget is 19 dB. Your OLTS measures 21.4 dB end-to-end, and the OTDR trace explains why: a splice event at km 212 losing 2.8 dB (a good splice is ~0.1 dB) and a connector at the far demarc reflecting at -28 dB (good APC is < -60 dB).",
      question: "What's the call?",
      choices: [
        {
          text: "Light it anyway — the amplifiers have gain to spare and the design has margin.",
          correct: false,
          feedback: "Your margin exists to absorb aging, repairs, and temperature over the link's lifetime — not to subsidize a bad splice on day one. Spend it now and the first winter cold snap or repair splice takes the link below the line."
        },
        {
          text: "Open a ticket: provider re-splices km 212 and cleans/re-terminates the reflective connector before you accept the span.",
          correct: true,
          feedback: "Correct. The Stage-4 gate is measured ≤ budgeted, and 21.4 dB > 19 dB fails it. A 2.8 dB splice is ~28× worse than spec and that -28 dB reflection screams dirty or damaged endface. Fix-before-accept is exactly what this stage exists for — right now it's the provider's problem, and paperwork keeps it that way."
        },
        {
          text: "Plan extra EDFA gain on span 3 to compensate for the 2.4 dB overage.",
          correct: false,
          feedback: "Gain isn't free — every dB of extra amplification adds noise and eats OSNR, and it does nothing about the reflection, which can destabilize transmitters. You'd be papering over a physical defect with a noise penalty."
        },
        {
          text: "Drop the design to DP-QPSK so the link tolerates the extra loss.",
          correct: false,
          feedback: "That would halve your capacity to work around one bad splice — a permanent tax to avoid a one-day fix. Redesign is the answer when the ROUTE can't meet spec, not when one repairable event fails it."
        }
      ]
    },
    funFact: "An OTDR is basically radar for glass: it fires a pulse and times the backscatter, pinpointing a bad splice to within a few meters — from 200+ km away, through a strand thinner than a human hair."
  },

  // ── Stage 5 ────────────────────────────────────────────────────────────────
  {
    id: 5,
    slug: "link-budget",
    name: "Link budget & optics/amplification finalization",
    short: "Link Budget",
    emoji: "⚖️",
    phase: "BUILD",
    tagline: "The design met the plant. Now make the math close — with real numbers.",
    story: "Stage 4 handed you the truth: six spans of 78–88 km, each measuring 17–19 dB of loss. You feed the measured numbers back into the planning tool and re-run the link budget with reality instead of estimates. The question is simple and unforgiving: does the OpenZR+ at DP-16QAM still close this link with margin? On this route, the model says yes — predicted OSNR 29.5 dB against a 26 dB requirement. Lock the design.",
    purpose: "Confirm the chosen optics close the link with the measured plant.",
    components: ["nms", "coherent-pluggable", "edfa", "raman"],
    inputs: [
      "Measured span losses from Stage 4 (17–19 dB per span)",
      "Route length (480 km, 6 spans)",
      "Target capacity (400 Gb/s DP-16QAM)"
    ],
    decisions: [
      {
        question: "Does the chosen optic close the link with margin?",
        criteria: "Predicted OSNR must beat the modulation's requirement plus margin. If it doesn't: drop to a lower-order modulation (more reach, less capacity) or add amplification.",
        treeId: "D1"
      },
      {
        question: "Amplifier siting and gain?",
        criteria: "Booster at AURA-1, preamp at COLM-2, ILAs at the 5 huts between. Set each amp's gain to roughly match its upstream span loss.",
        treeId: "D2"
      }
    ],
    dataOut: [
      { name: "Finalized power/loss budget", detail: "Per-span budget with margin held back for aging, repairs, and temperature swings" },
      { name: "Predicted receive OSNR", detail: "29.5 dB at COLM-2 — 3.5 dB clear of the 26 dB DP-16QAM requirement" }
    ],
    gate: {
      name: "OSNR closes with margin",
      criteria: "Predicted OSNR ≥ required OSNR + margin (29.5 dB predicted vs 26 dB required — 3.5 dB in hand)."
    },
    reference: "Terrestrial spans typically ~80–100 km between amp sites; beyond ~150 km total you generally need intermediate amplification.",
    challenge: {
      setup: "With measured losses loaded, the tool predicts 29.5 dB OSNR at COLM-2. DP-16QAM at 400G requires ~26 dB. That's 3.5 dB of margin for a link that must survive aging, repair splices, and Ohio winters.",
      question: "Do you lock the design?",
      choices: [
        {
          text: "Lock it — 3.5 dB over requirement is healthy margin for a link this length.",
          correct: true,
          feedback: "Yes. The gate is predicted ≥ required + margin, and 3.5 dB is a solid cushion: enough to absorb a repair splice, connector aging, and seasonal swings without dropping traffic. Margin is a budget you spend over years — 3.5 dB funds a long, quiet life."
        },
        {
          text: "Not enough — add Raman amplification on every span to push margin toward 6+ dB.",
          correct: false,
          feedback: "Raman is the right tool when a link is OSNR-limited — this one isn't. You'd add pumps, cost, and safety-interlock complexity at 5 huts to solve a problem you don't have. Engineering means knowing when the math already closes."
        },
        {
          text: "Margin to burn — step up to DP-64QAM and squeeze more capacity from the channel.",
          correct: false,
          feedback: "Higher-order modulation raises the required OSNR steeply — 64QAM's requirement would blow far past 29.5 dB, turning your +3.5 dB margin deeply negative. The reach/capacity trade only goes one direction at 480 km."
        },
        {
          text: "Raise launch power from +1 to +4 dBm/ch — free OSNR, no new hardware.",
          correct: false,
          feedback: "There's a sweet spot: below it OSNR suffers, above it fiber nonlinearity mangles the signal faster than the OSNR improves. +4 dBm/ch is well into the nonlinear penalty zone — you'd buy OSNR on paper and lose more to distortion."
        }
      ]
    },
    funFact: "Every amplifier in the chain adds a little noise, so OSNR only ever goes DOWN as light travels — amplifiers restore power, never purity. Your 29.5 dB at COLM-2 is what survives after 7 amps have each taken their cut."
  },

  // ── Stage 6 ────────────────────────────────────────────────────────────────
  {
    id: 6,
    slug: "install-commissioning",
    name: "Equipment install & commissioning",
    short: "Install",
    emoji: "🔧",
    phase: "BUILD",
    tagline: "Seven sites, a thousand fibers, and exactly one correct way to plug them in.",
    story: "Time to make the design physical. Crews rack ROADMs and mux/demux at AURA-1 and COLM-2, EDFAs at the 5 ILA huts, and cable everything to the patch plan. Every jumper has a right port and a wrong port; Tx must meet Rx across 480 km of plant. When the last node answers the NMS over the supervisory channel, you have a line system — dark, but alive and listening.",
    purpose: "Rack, cable, power, and bring the OLS to a known-good baseline.",
    components: ["roadm", "edfa", "mux-demux", "voa", "osc", "patch-panel", "nms"],
    inputs: [
      "Engineering package and patch plan",
      "Site readiness (power, cooling, security access) at 7 sites",
      "Delivered equipment: ROADMs, EDFAs, mux/demux, pluggables"
    ],
    decisions: [
      {
        question: "What's the install order?",
        criteria: "Sequence the sites so management connectivity comes up progressively — you want the OSC chain lighting node by node so each new site is verifiable as it's built.",
        treeId: null
      },
      {
        question: "Are the cross-connects and patches correct?",
        criteria: "Tx/Rx polarity right, correct fiber pair, per the patch plan. A swapped pair looks like a dead link and burns hours — verify with a power meter before declaring victory.",
        treeId: null
      },
      {
        question: "Is each site actually ready?",
        criteria: "Power, cooling, grounding, and management access confirmed before the truck leaves. An ILA hut you can't reach remotely is a 3-hour drive per config change.",
        treeId: null
      }
    ],
    dataOut: [
      { name: "As-built patch records", detail: "Every jumper documented — future-you at 02:00 will kiss this spreadsheet" },
      { name: "Device inventory", detail: "Serials, ports, and software versions in the source-of-truth system" },
      { name: "Management / OSC reachability", detail: "All 7 nodes answering the NMS over the supervisory channel" }
    ],
    gate: {
      name: "All nodes green",
      criteria: "Every node visible to the NMS; power-on self-tests pass; cabling verified against the patch plan."
    },
    reference: null,
    challenge: {
      setup: "Commissioning day at ILA-3. The amp powers up and self-tests clean, but the OSC link toward ILA-4 won't come up and the NMS can't see anything past ILA-3. A tech puts a power meter on what the patch plan says is the RECEIVE fiber from ILA-4 — and reads no light — while the transmit-side patch shows light coming IN from the field.",
      question: "What's your prime suspect?",
      choices: [
        {
          text: "Fiber cut between ILA-3 and ILA-4 — dispatch OTDR to shoot the span.",
          correct: false,
          feedback: "A cut would explain no light on receive — but not light arriving on the TRANSMIT patch. Light showing up where you should be sending is the tell: the fibers are crossed, not cut. Read all the evidence before rolling a truck."
        },
        {
          text: "Tx/Rx polarity swap at the ILA-3 patch panel — flip the pair and re-check.",
          correct: true,
          feedback: "That's the one. Light appearing on your transmit fiber means the pair is swapped somewhere — both directions are landing on the wrong ports. It's the classic commissioning bug: two connectors, thirty seconds to fix, and hours to find if nobody checks polarity methodically."
        },
        {
          text: "Failed EDFA at ILA-4 — RMA the amplifier.",
          correct: false,
          feedback: "The OSC runs out-of-band precisely so it works independent of amplifier health — and you have no evidence ILA-4's amp is dead, only that light is arriving on the wrong fiber at ILA-3. Never RMA hardware before you've checked the patches."
        },
        {
          text: "NMS misconfiguration — nodes are probably fine, fix the management config.",
          correct: false,
          feedback: "The power meter already contradicts this: physical light is on the wrong fiber, which no management config can cause. When physics and software disagree about a layer-0 problem, believe the photons."
        }
      ]
    },
    funFact: "The OSC (optical supervisory channel) rides its own out-of-band wavelength between nodes, so the line system can gossip about its health even when zero traffic channels are lit — the network's nervous system boots before its muscles."
  },

  // ── Stage 7 ── ⭐ the core skill ───────────────────────────────────────────
  {
    id: 7,
    slug: "line-system-turn-up",
    name: "Line-system turn-up & optical power balancing",
    short: "Turn-Up",
    emoji: "💡",
    phase: "LIGHT",
    tagline: "⭐ Let there be light — at exactly the right power, everywhere, for every λ.",
    story: "This is the stage the whole mission is named for. You bring the amplifier chain to life — booster at AURA-1, five ILAs, preamp at COLM-2 — and sculpt the light: gain set to match each span's 17–19 dB loss, tilt trimmed so the band arrives flat, VOAs dialed so every channel lands on target. Launch power is a knife-edge: +1 dBm/ch is the sweet spot on this system. Too timid and noise wins; too hot and the fiber itself turns against you, smearing channels into each other through nonlinearity. When the OSA at COLM-2 shows a flat comb of channels, each with OSNR to spare — that's not luck. That's balancing. It's the difference between a line system that works and one that works for years.",
    purpose: "Light the line system and get every wavelength to the right power and OSNR.",
    components: ["edfa", "raman", "roadm", "voa", "osa", "power-meter", "osc", "nms"],
    inputs: [
      "Commissioned OLS (all 7 nodes green from Stage 6)",
      "Channel plan (75 GHz grid, C-band, Ch 21 first)",
      "Per-span measured losses (17–19 dB) to set initial gains"
    ],
    decisions: [
      {
        question: "How do you set amplifier gain and tilt?",
        criteria: "Gain ≈ upstream span loss so each amp restores what the span took; tilt compensation so red and blue channels get equal treatment — a tilted band means some λs starve for OSNR while others run hot.",
        treeId: null
      },
      {
        question: "How do you set per-channel power?",
        criteria: "Trim VOAs so every λ arrives at target level — uniform arrival power means uniform OSNR across the band, so no channel is the weak link.",
        treeId: null
      },
      {
        question: "What launch power?",
        criteria: "The sweet spot: high enough to keep OSNR above requirement, low enough to dodge fiber nonlinearity. On this system, +1 dBm/ch. This trade-off IS the art of line-system engineering.",
        treeId: "D2"
      }
    ],
    dataOut: [
      { name: "Per-channel power", detail: "Every λ within its target window at every monitoring point (dBm)" },
      { name: "Amplifier gain & tilt", detail: "Each EDFA's gain (~17–19 dB here, well inside the 15–25 dB range) and tilt setting recorded as baseline" },
      { name: "Per-channel OSNR", detail: "Measured on the OSA at COLM-2 — 29.5 dB on Ch 21, your commissioned baseline" }
    ],
    gate: {
      name: "Flat band, OSNR everywhere",
      criteria: "All channels within power target; OSNR ≥ requirement (26 dB) across the band — Ch 21 baselines at 29.5 dB."
    },
    reference: "EDFA gain ~15–25 dB; per-channel launch often around 0 to +1 dBm/ch (system-dependent); nonlinear penalties climb if launch is too high.",
    challenge: {
      setup: "First full-band sweep on the COLM-2 OSA after all 6 spans: the band is tilted — long wavelengths arrive ~4 dB hotter than short ones, and the coolest channels are scraping 26.5 dB OSNR while the hottest sit at 30+. A colleague suggests just raising the AURA-1 booster output 4 dB so 'even the weak ones have plenty.'",
      question: "How do you flatten this band?",
      choices: [
        {
          text: "Take the suggestion: raise booster output +4 dB across the board.",
          correct: false,
          feedback: "Raising everything preserves the tilt — the hot channels get hotter too, straight into the nonlinear regime where they distort themselves AND their neighbors via cross-channel effects. You'd trade a tilt problem for a nonlinearity problem and keep the tilt."
        },
        {
          text: "Adjust tilt compensation on the EDFA chain so gain is flat across the band, then trim stragglers with per-channel VOAs.",
          correct: true,
          feedback: "Exactly the Stage-7 craft. Fix tilt at the source — EDFAs have a gain slope you compensate per-amp so the error doesn't compound span over span — then use VOAs for fine per-channel trim. Result: uniform arrival power, uniform OSNR, and no channel elected as the sacrificial weakest link."
        },
        {
          text: "Attenuate the hot channels down at the COLM-2 preamp input and call it flat.",
          correct: false,
          feedback: "Attenuating at the receive end makes the OSA plot pretty but changes nothing upstream: those channels ran hot through all 480 km, accruing nonlinear distortion the whole way, while the cool ones stayed OSNR-poor. Balance the line, not the last screenshot."
        },
        {
          text: "The coolest channels still clear 26 dB required — ship it as-is.",
          correct: false,
          feedback: "26.5 dB against a 26 dB requirement is 0.5 dB of margin — one dirty connector or cold snap from FEC's edge. The gate isn't 'clears requirement today,' it's 'clears with margin for years.' A 4 dB tilt on day one is a debt with interest."
        }
      ]
    },
    funFact: "An EDFA amplifies the entire C-band at once with no electronics touching the data — a strand of erbium-doped fiber, pumped with a laser, that happens to glow at exactly the wavelengths where silica fiber is most transparent. This convenient miracle of physics is arguably why the modern internet exists."
  },

  // ── Stage 8 ────────────────────────────────────────────────────────────────
  {
    id: 8,
    slug: "optical-acceptance",
    name: "Optical acceptance testing",
    short: "Acceptance",
    emoji: "🧪",
    phase: "LIGHT",
    tagline: "Prove it. Then prove it again for 72 hours straight.",
    story: "The band is balanced and Ch 21 looks gorgeous on the OSA. But 'looks gorgeous' isn't a gate — proof is. You provision the test wavelength, hang a BERT on it, and let it soak: hours to days of continuous traffic while you watch pre-FEC BER hold steady and post-FEC stay at exactly zero. You yank the protection path to make sure failover actually fails over. The numbers you record now become the baseline every future troubleshooting session compares against.",
    purpose: "Prove the link meets engineered targets before it carries traffic.",
    components: ["osa", "coherent-pluggable", "bert", "nms"],
    inputs: [
      "Balanced line system (Stage 7 gate passed)",
      "Provisioned test wavelength on Ch 21",
      "Acceptance targets from the engineering package"
    ],
    decisions: [
      {
        question: "Does it pass?",
        criteria: "Walk the health ladder: Rx power in window, OSNR ≥ 26 dB + margin, pre-FEC BER comfortably under the 1.25×10⁻² limit, post-FEC zero. Every rung, with margin.",
        treeId: "D3"
      },
      {
        question: "Is the soak long enough?",
        criteria: "Long enough to catch time-dependent effects: temperature cycles, maintenance activity on shared infrastructure, that one flaky connector that only acts up after midnight.",
        treeId: null
      },
      {
        question: "Does protection switching work?",
        criteria: "Actually break the primary and time the switch. A protection path that's never been tested is a rumor, not a design.",
        treeId: "D6"
      }
    ],
    dataOut: [
      { name: "Acceptance record", detail: "Per-channel power, OSNR, pre-FEC BER, post-FEC BER, Q-factor — the numbers, signed" },
      { name: "Soak / BER test result", detail: "Error-free seconds over hours-to-days of continuous test traffic" },
      { name: "Protection-switch test", detail: "Proof the failover path carries traffic when the primary is broken on purpose" }
    ],
    gate: {
      name: "Accepted with margin",
      criteria: "All metrics meet targets with margin; error-free soak completed; protection switch verified."
    },
    reference: "Pre-FEC BER operates 'bad' (~10⁻² to 10⁻³) and is cleaned by FEC; post-FEC BER target ~10⁻¹⁵ (traffic-affecting above ~10⁻¹²). Required OSNR rises with modulation order.",
    challenge: {
      setup: "Two hours into the soak, everything is textbook: Rx -8.2 dBm, OSNR 29.5 dB, pre-FEC 3×10⁻⁴, post-FEC zero. The delivery manager pings you: 'Numbers look perfect — can we sign acceptance today and hit the milestone?' The test plan calls for a 72-hour soak plus a protection-switch test.",
      question: "What do you tell them?",
      choices: [
        {
          text: "Sign it — two clean hours with 3.5 dB of OSNR margin is statistically plenty.",
          correct: false,
          feedback: "Two hours can't catch what a soak exists to catch: diurnal temperature swings moving splice losses, maintenance-window activity on shared conduit, intermittents that surface daily rather than hourly. A snapshot proves the link works; a soak proves it keeps working."
        },
        {
          text: "Run the full 72-hour soak and the protection-switch test, then sign. Offer the 2-hour data as an interim readout.",
          correct: true,
          feedback: "Right. The gate is the test plan, not the milestone calendar — and these 72 hours are the cheapest insurance the link will ever get, because after acceptance every anomaly is a production incident. The interim readout keeps the PM happy without spending your rigor."
        },
        {
          text: "Compromise: sign now but keep the BERT running informally through the week.",
          correct: false,
          feedback: "An informal soak after signature has no teeth — if it finds a problem, you've already accepted the link and the provider's obligation is murkier. Acceptance is leverage; don't hand it over before the evidence is in."
        },
        {
          text: "Skip the protection-switch test at least — the optical numbers are what matter.",
          correct: false,
          feedback: "The first real fiber cut is the wrong moment to discover the protection path doesn't switch. Untested failover fails at the worst possible time by natural law — break it yourself, on purpose, while nobody's traffic is riding on it."
        }
      ]
    },
    funFact: "Acceptance numbers become the link's 'birth certificate': years later, troubleshooting still starts with 'compare against commissioning baseline.' Engineers have solved 02:00 mysteries by diffing against a PDF from three years earlier."
  },

  // ── Stage 9 ────────────────────────────────────────────────────────────────
  {
    id: 9,
    slug: "wavelength-turn-up",
    name: "Wavelength / service turn-up",
    short: "λ Turn-Up",
    emoji: "🔆",
    phase: "LIGHT",
    tagline: "Two lasers, 480 km apart, agreeing to the tenth of a gigahertz.",
    story: "The line system is accepted — now the real payload optic goes live. You provision the OpenZR+ pluggables at both ends: Ch 21, 193.7 THz, DP-16QAM at ~60 Gbaud, FEC matched. Turn-up is a duet: both ends must sing exactly the same tune or the receivers hear noise. When the DSPs lock and the alarms clear, Operation Lightpath has a working 400G wavelength — light leaves Ashburn and arrives in Columbus as data.",
    purpose: "Provision the actual λ/circuit and tune the coherent optic.",
    components: ["coherent-pluggable", "transponder", "roadm", "mux-demux", "nms"],
    inputs: [
      "Accepted line system (Stage 8 gate passed)",
      "Channel assignment: Ch 21 · 193.7 THz · 1547.7 nm",
      "Modulation/FEC/baud profile: DP-16QAM, ~60 Gbaud, matched both ends"
    ],
    decisions: [
      {
        question: "Correct frequency / λ?",
        criteria: "Both pluggables tuned to 193.7 THz on the 75 GHz grid, and the ROADM path provisioned to pass exactly that slot end to end.",
        treeId: null
      },
      {
        question: "Modulation, FEC, and baud matched at both ends?",
        criteria: "Coherent optics only lock when the far end speaks the identical dialect — one mismatched FEC setting and you get perfect power with zero communication.",
        treeId: "D5"
      }
    ],
    dataOut: [
      { name: "Rx power & OSNR", detail: "-8.2 dBm and 29.5 dB on the live optic — matching the acceptance baseline" },
      { name: "Pre-/post-FEC BER", detail: "~3×10⁻⁴ pre-FEC, zero post-FEC — healthy operating point" },
      { name: "Laser frequency & alarms", detail: "Locked at 193.7 THz; alarm log clean at both ends" }
    ],
    gate: {
      name: "Link up, error-free",
      criteria: "Wavelength up end-to-end, zero post-FEC errors, margin confirmed against baseline."
    },
    reference: null,
    challenge: {
      setup: "You provision both ends and… nothing. No lock, link down. But the telemetry is strange: Rx power at COLM-2 reads -8.3 dBm — dead center in the -12 to -5 window — and the OSA still shows Ch 21 with clean OSNR. The light is arriving perfectly. The link just won't come up.",
      question: "Where do you look first?",
      choices: [
        {
          text: "OTDR the route — there must be a new event on the fiber.",
          correct: false,
          feedback: "The fiber is exonerated by the evidence: -8.3 dBm on target and clean OSNR means the photons are arriving in excellent shape. OTDR finds problems in the glass, and this problem isn't in the glass."
        },
        {
          text: "Clean and inspect the connectors at both ends.",
          correct: false,
          feedback: "Cleaning is the right reflex when power is LOW — but power is perfect here. A dirty connector steals dB; it doesn't leave power pristine while blocking lock. Match the fix to the symptom."
        },
        {
          text: "Verify frequency, modulation, FEC, and baud match on both pluggables.",
          correct: true,
          feedback: "Classic signature: good power + good OSNR + no lock = configuration mismatch. One end on the wrong FEC variant (or 75 GHz slot, or baud rate) means the DSP receives a beautiful signal it simply can't parse — like tuning to the right station in the wrong language. This is the D5 'config match?' rung, and at turn-up it's the #1 culprit."
        },
        {
          text: "Swap the COLM-2 pluggable — it's probably dead on arrival.",
          correct: false,
          feedback: "A pluggable reporting accurate Rx power and OSNR is mostly proving it works. Hardware swap is the LAST isolation step in D5, after config is verified — swapping first often 'fixes' it only because the replacement gets provisioned correctly."
        }
      ]
    },
    funFact: "Your two pluggable lasers, 480 km apart, hold 193.7 THz so precisely that the receiver's DSP can track the leftover offset in real time — a frequency agreement finer than one part in a million, maintained continuously between two devices that have never met."
  },

  // ── Stage 10 ───────────────────────────────────────────────────────────────
  {
    id: 10,
    slug: "ip-validation",
    name: "IP / service validation",
    short: "IP Validate",
    emoji: "🌐",
    phase: "LIGHT",
    tagline: "The photons are happy. Now make the packets happy too.",
    story: "Layer 0 is lit; time to climb the stack. The routers at AURA-1 and COLM-2 see each other over your wavelength, adjacencies come up, and you hammer the circuit with test traffic: full-rate throughput, latency, loss, and every frame size in the book. The optical layer can be flawless and the service still broken — this stage catches the gap between 'link up' and 'link right.'",
    purpose: "Confirm the circuit works at the IP/service layer.",
    components: ["router", "bert", "nms"],
    inputs: [
      "Turned-up 400G wavelength (Stage 9 gate passed)",
      "Router interface configs at both ends",
      "Service acceptance criteria (throughput, latency, loss, MTU)"
    ],
    decisions: [
      {
        question: "Is the routing adjacency healthy?",
        criteria: "BGP/IS-IS up and stable — no flapping, correct metrics, the link advertised as designed.",
        treeId: null
      },
      {
        question: "Throughput, latency, MTU, and loss within spec?",
        criteria: "RFC 2544 / Y.1564 test at full rate across frame sizes; latency consistent with 480 km of glass; zero loss; jumbo frames clean end to end.",
        treeId: null
      }
    ],
    dataOut: [
      { name: "Adjacency state", detail: "BGP/IS-IS up, stable, correctly configured" },
      { name: "RFC 2544 / Y.1564 results", detail: "Throughput at line rate, loss, latency, jitter across frame sizes" },
      { name: "Latency & MTU verification", detail: "~2.4 ms one-way over 480 km; jumbo frames pass end to end" }
    ],
    gate: {
      name: "Service test passes",
      criteria: "Adjacency stable and full traffic test clean — throughput, latency, loss, and MTU all within spec."
    },
    reference: null,
    challenge: {
      setup: "IS-IS is up, and the RFC 2544 sweep runs 400G line-rate with zero loss at 64, 512, and 1500-byte frames. Then the 9000-byte jumbo test: 100% loss. The optical telemetry is spotless — pre-FEC steady at 3×10⁻⁴, post-FEC zero.",
      question: "What's going on, and what do you do?",
      choices: [
        {
          text: "Intermittent optical fault — re-run acceptance on the wavelength.",
          correct: false,
          feedback: "The optical layer has no idea what a frame size is — photons carry 9000-byte frames exactly like 64-byte ones. Perfect FEC telemetry plus size-dependent loss is a pattern that fully acquits layer 0."
        },
        {
          text: "MTU mismatch on the path — find the interface configured below 9000 bytes and fix it before handoff.",
          correct: true,
          feedback: "Exactly. Loss that begins precisely at a frame-size boundary is MTU every time — some interface in the path is silently dropping anything over its limit (likely a default 1500). It's a one-line fix now; after handoff it becomes a maddening 'some traffic works' ticket."
        },
        {
          text: "Jumbo frames are a niche case — note it as a known limitation and pass the service.",
          correct: false,
          feedback: "Between data centers, jumbo frames aren't niche — storage replication and east-west traffic lean on them hard. Handing off a known-broken MTU turns a 5-minute config fix into someone else's multi-day mystery. The gate says within spec, and it isn't."
        },
        {
          text: "Reduce the test to 100G — the frames probably can't be serialized at full rate.",
          correct: false,
          feedback: "Serialization doesn't work that way — a 400G interface handles jumbo frames at line rate by design, and the small-frame tests already passed at full throughput. Slowing the test would only hide the real defect."
        }
      ]
    },
    funFact: "Light in fiber travels at about two-thirds of c — the glass slows it down — so your 480 km wavelength delivers packets Ashburn-to-Columbus in roughly 2.4 milliseconds. The speed of light isn't just a physics constant here; it's a line item in the SLA."
  },

  // ── Stage 11 ───────────────────────────────────────────────────────────────
  {
    id: 11,
    slug: "cutover",
    name: "Migration / cutover",
    short: "Cutover",
    emoji: "🔀",
    phase: "LIGHT",
    tagline: "Moving live traffic is like changing planes mid-flight — plan the jump.",
    story: "The new path is validated; now real production traffic has to move onto it. This is the highest-stakes moment of the mission: live circuits, real users, no appetite for surprises. You classify each circuit — hitless shift via IP reroute where spare capacity exists, maintenance window where it doesn't — pre-write the rollback triggers, and run the Go/No-Go. Then you move each circuit exactly once, watching both layers the whole way.",
    purpose: "Move live traffic onto the new path safely.",
    components: ["router", "roadm", "nms"],
    inputs: [
      "Validated new path (Stage 10 gate passed)",
      "Inventory of circuits and current traffic to migrate",
      "Change-management approval and window"
    ],
    decisions: [
      {
        question: "Hitless or maintenance window?",
        criteria: "Hitless if spare capacity exists — shift via IP reroute or optical protection, sub-50 ms. Otherwise a scheduled window with stakeholders warned.",
        treeId: null
      },
      {
        question: "Go or No-Go?",
        criteria: "GO only if: acceptance passed with margin, rollback tested, stakeholders notified, window valid. Any marginal metric, untested rollback, or unverified dependency = NO-GO.",
        treeId: "D4"
      },
      {
        question: "What triggers rollback?",
        criteria: "Pre-defined health thresholds, written down BEFORE the window. If metrics cross the line mid-cutover, you revert — no debating at 02:00 with traffic degrading.",
        treeId: "D4"
      }
    ],
    dataOut: [
      { name: "Pre/post-cutover metrics", detail: "Optical and IP health captured before and after each circuit moves" },
      { name: "Traffic continuity record", detail: "Proof each circuit moved cleanly — sub-50 ms for hitless shifts" },
      { name: "Old-path reclamation", detail: "Freed capacity returned to inventory once the new path proves stable" }
    ],
    gate: {
      name: "Traffic on new path",
      criteria: "All circuits moved (each at most once), health confirmed on the new path, old path reclaimed."
    },
    reference: null,
    challenge: {
      setup: "Cutover night, window opens in 30 minutes. Checklist: acceptance passed with margin ✅, stakeholders notified ✅, window valid ✅, rollback plan… written but never actually tested — the reverse-path drill got squeezed out of the schedule last week.",
      question: "Go or No-Go?",
      choices: [
        {
          text: "GO — three of four boxes checked, and the acceptance margin makes rollback unlikely to ever be needed.",
          correct: false,
          feedback: "Rollback exists precisely for the failure your margin didn't predict. D4 is explicit: no tested rollback = NO-GO. The plan you've never run is the plan that fails at 02:30 with production traffic stranded mid-migration."
        },
        {
          text: "NO-GO — reschedule after the rollback path is actually tested.",
          correct: true,
          feedback: "Correct, and it takes spine to make this call with everyone assembled. A slipped window costs a week of calendar; a failed cutover with no working rollback costs an outage, a post-mortem, and the trust you need for the next ten changes. Untested rollback is a hard No-Go criterion for good reason."
        },
        {
          text: "GO, but migrate one low-priority circuit first as a live test of the rollback.",
          correct: false,
          feedback: "Better instinct than a blind GO — but you'd still be validating your safety net with production traffic attached to it. Rollback gets tested BEFORE the window, with test circuits, when failure is free. 'Canary as rollback-test' quietly converts a No-Go into a gamble."
        },
        {
          text: "GO, and move everything fast to minimize the exposure window.",
          correct: false,
          feedback: "Speed compounds the risk instead of reducing it: more circuits in flight when something breaks, and no rollback to catch them. The discipline is one circuit at a time, health-check between moves, each moved at most once — never a sprint."
        }
      ]
    },
    funFact: "Well-executed optical protection switches traffic in under 50 milliseconds — faster than a human blink (~100 ms). Done right, a cutover moves gigabits of live traffic and the users' packets never notice they changed continents of glass."
  },

  // ── Stage 12 ───────────────────────────────────────────────────────────────
  {
    id: 12,
    slug: "operational-handoff",
    name: "Acceptance & operational handoff",
    short: "Handoff",
    emoji: "📋",
    phase: "RUN",
    tagline: "A link isn't done when it works — it's done when someone else can keep it working.",
    story: "Traffic is flowing on Operation Lightpath. But an undocumented link is a time bomb with excellent throughput. Before the ops team takes the pager, you finish the unglamorous masterpiece: as-builts filed, test records archived, inventory updated, monitoring thresholds armed, and a runbook that lets an on-call engineer who has never heard of this link fix it at 03:00. Handoff accepted — the mission has a permanent home.",
    purpose: "Hand a documented, monitored service to operations.",
    components: ["nms"],
    inputs: [
      "Cutover-complete circuit carrying production traffic",
      "All test records and baselines from Stages 4–11",
      "Ops team acceptance criteria"
    ],
    decisions: [
      {
        question: "Is the documentation complete?",
        criteria: "As-builts match reality, patch records current, acceptance baselines archived where troubleshooting will find them. If the runbook can't guide a stranger, it isn't done.",
        treeId: null
      },
      {
        question: "Are monitoring thresholds set?",
        criteria: "Alerts armed on the metrics that predict failure — thresholds placed to give early warning, well before traffic is at risk.",
        treeId: "D3"
      }
    ],
    dataOut: [
      { name: "As-builts & test records", detail: "The link's permanent paper trail, from OTDR traces to acceptance signatures" },
      { name: "Inventory update", detail: "Source-of-truth systems reflect the as-built link, ports, and spectrum" },
      { name: "Monitoring thresholds & runbook", detail: "Armed alerts plus the 03:00-proof guide to this specific link" }
    ],
    gate: {
      name: "Ops accepts",
      criteria: "Operations formally accepts the service: documentation complete, monitoring live, runbook approved."
    },
    reference: null,
    challenge: {
      setup: "You're arming the pre-FEC BER alert for Ch 21. Facts on the table: healthy operating point 3×10⁻⁴, FEC correction limit 1.25×10⁻², and post-FEC errors mean customers are already hurting.",
      question: "Where does the alert threshold go?",
      choices: [
        {
          text: "Alert at 1.25×10⁻² — the FEC limit is THE line that matters.",
          correct: false,
          feedback: "At the FEC limit, the cliff isn't approaching — you're airborne past its edge, and post-FEC errors are already hitting traffic. An alarm that fires at the limit is a notification of failure, not a warning of one."
        },
        {
          text: "Alert around 1×10⁻³ — an order of magnitude above healthy, still an order of magnitude below the limit.",
          correct: true,
          feedback: "That's the craft. At 1×10⁻³ something is clearly degrading (10× the healthy baseline of 3×10⁻⁴) yet FEC still corrects everything, so ops gets days or weeks to find the failing connector or drifting amp — with zero customer impact. Early warning is the entire point of watching pre-FEC."
        },
        {
          text: "Alert on any post-FEC error — that's what actually affects traffic.",
          correct: false,
          feedback: "Post-FEC errors ARE customer impact — alerting there means the pager and the complaint tickets arrive together. Pre-FEC exists precisely so you can see trouble while FEC is still absorbing it. Alert upstream of the pain."
        },
        {
          text: "Alert at 3×10⁻⁴ — flag any deviation from baseline instantly.",
          correct: false,
          feedback: "Alerting AT baseline pages ops for every routine wiggle — temperature swings alone will cross it daily. Alert fatigue is how real alarms get ignored; a threshold must separate 'weather' from 'trend.'"
        }
      ]
    },
    funFact: "Ops-handoff reviews reject links that carry traffic perfectly. 'It works' has never once satisfied the question 'and what happens when it doesn't?' — the runbook, not the wavelength, is what actually gets accepted at this gate."
  },

  // ── Stage 13 ───────────────────────────────────────────────────────────────
  {
    id: 13,
    slug: "operate-monitor",
    name: "Operate & monitor",
    short: "Monitor",
    emoji: "📡",
    phase: "RUN",
    tagline: "The best outage is the one that never got past a dashboard.",
    story: "Operation Lightpath is in production, and now the game changes from building to keeping. Streaming telemetry pours off the link — Rx power, OSNR, pre-FEC BER, amplifier health — and your job is to read its future in the trends. Links almost never die suddenly; they erode. A connector slowly fouling, an amp gently drifting: each shows up as a pre-FEC creep weeks before any packet is at risk. Catch the trend, and the outage becomes a maintenance ticket.",
    purpose: "Keep the link healthy; catch degradation early.",
    components: ["nms", "coherent-pluggable", "osc", "router"],
    inputs: [
      "Live streaming telemetry (gNMI) from the link",
      "Commissioning baselines: Rx -8.2 dBm, OSNR 29.5 dB, pre-FEC 3×10⁻⁴",
      "Armed alert thresholds from Stage 12"
    ],
    decisions: [
      {
        question: "Is margin eroding? Act on the trend before it drops traffic?",
        criteria: "Walk the health ladder on the trend, not the snapshot: values can sit inside every window while their direction says the link is dying. Slope beats position.",
        treeId: "D3"
      }
    ],
    dataOut: [
      { name: "Trended Rx power & OSNR", detail: "Plotted against the -8.2 dBm / 29.5 dB baselines, watching drift" },
      { name: "Pre-FEC BER trend", detail: "THE early-warning signal — a slow climb toward the FEC limit is margin visibly eroding" },
      { name: "Amplifier health & temperature", detail: "Gain, tilt, and environment at all 7 sites, streamed and trended" }
    ],
    gate: {
      name: "Continuous health",
      criteria: "No gate to pass — the gate is every day: metrics stable at baseline, trends flat, margin intact."
    },
    reference: "Watch the pre-FEC BER trend — a slow climb toward the FEC limit means margin is eroding; fix proactively before post-FEC errors appear.",
    challenge: {
      setup: "Three weeks of Ch 21 telemetry: pre-FEC BER 3×10⁻⁴ → 9×10⁻⁴ → 2.1×10⁻³, a steady climb. Rx power has drifted from -8.2 to -8.8 dBm. Post-FEC: still exactly zero. The FEC limit is 1.25×10⁻². No customer has noticed anything.",
      question: "What do you do with this?",
      choices: [
        {
          text: "Nothing — post-FEC is zero, so by definition no traffic is affected.",
          correct: false,
          feedback: "Post-FEC zero means FEC is winning TODAY — while the trend shows its margin being spent week over week. 'No errors yet' on a climbing pre-FEC curve is like 'no water in the cabin yet' on a leaking hull. The trend is the signal."
        },
        {
          text: "Open a proactive case now: correlate the Rx drift, inspect and clean the suspect connector, schedule the fix in a window.",
          correct: true,
          feedback: "This is monitoring done right. A 7× pre-FEC climb with a correlated 0.6 dB Rx sag points at slowly-degrading physical plant — classically a fouling connector. You have runway (2.1×10⁻³ vs the 1.25×10⁻² limit), so you can fix it calmly, in a window, before the first customer packet is ever at risk. Trend-reading turns outages into chores."
        },
        {
          text: "Watch and wait — set a reminder to re-check when pre-FEC crosses 1×10⁻².",
          correct: false,
          feedback: "Waiting until 1×10⁻² means acting with 20% of the ladder left, hoping degradation stays polite and linear. Fouling connectors often decay non-linearly — the last decade of BER can go in a day. You act when the trend is clear, not when the cliff is close."
        },
        {
          text: "Reroute all traffic off the link immediately — why gamble at all?",
          correct: false,
          feedback: "With post-FEC at zero and an order of magnitude of headroom, an emergency reroute is panic, not prudence — you'd congest other paths and burn a change window for a link that's still delivering perfectly. Match the urgency to the runway: this is a scheduled fix, not a fire."
        }
      ]
    },
    funFact: "Mature optical teams measure themselves on outages that never happened: 'saves' — degradations caught and fixed in maintenance windows — outnumber real outages many times over. The bar for a monitoring stack isn't spotting failure; it's making failure boring."
  },

  // ── Stage 14 ───────────────────────────────────────────────────────────────
  {
    id: 14,
    slug: "fault-isolation",
    name: "Troubleshoot / fault isolation",
    short: "Troubleshoot",
    emoji: "🕵️",
    phase: "RUN",
    tagline: "The light went weird at 02:00. Follow the ladder, not your gut.",
    story: "The pager finally fires: Operation Lightpath is degraded. This is where everything you built pays off — the baselines, the runbook, the discipline. You don't guess; you walk the ladder: power, then OSNR, then config, then isolate Tx vs fiber vs Rx. Every metric is a witness and the commissioning baseline is your lie detector. Somewhere in 480 km of glass and 7 sites of hardware, one thing changed. Find it.",
    purpose: "Find and fix a degraded or down link.",
    components: ["otdr", "osa", "power-meter", "inspection-scope", "bert", "coherent-pluggable", "nms"],
    inputs: [
      "Active alarm and current telemetry",
      "Commissioning baseline (Rx -8.2 dBm, OSNR 29.5 dB, pre-FEC 3×10⁻⁴)",
      "Telemetry trend history — sudden step or gradual drift?"
    ],
    decisions: [
      {
        question: "Where is the fault — Tx, fiber, or Rx? Optical or IP?",
        criteria: "Walk D5 in order: Rx power off → loss/bend/overload, so inspect and CLEAN connectors (the #1 real-world cause), reseat, OTDR the span. OSNR low → amps/ASE/modulation. Config mismatch → fix it. Then loopback/swap to isolate.",
        treeId: "D5"
      },
      {
        question: "How bad is it right now?",
        criteria: "Run the health ladder against baseline to grade severity: post-FEC errors = traffic-affecting and urgent; pre-FEC climbing with post-FEC clean = you have runway. Severity sets pace.",
        treeId: "D3"
      }
    ],
    dataOut: [
      { name: "Fault localization", detail: "Which element failed and where — down to the connector, splice, amp, or config line" },
      { name: "Baseline comparison", detail: "Current vs commissioning metrics — the delta IS the diagnosis" },
      { name: "Root cause & fix record", detail: "What broke, why, the fix, and the telemetry signature — fed back into the runbook" }
    ],
    gate: {
      name: "Restored to baseline",
      criteria: "Root cause found and fixed; metrics back to commissioning baseline — not just 'working,' but as good as day one."
    },
    reference: "Compare current metrics to the commissioning baseline; isolate optical vs IP, and Tx vs fiber vs Rx. Dirty connectors are the #1 real-world cause.",
    challenge: {
      setup: "02:14. Ch 21 degraded: Rx power -13.8 dBm (window: -12 to -5; baseline -8.2), OSNR 25.1 dB (baseline 29.5), pre-FEC 9×10⁻³ and climbing toward the 1.25×10⁻² limit. The trend shows a sharp step down 40 minutes ago, right after a scheduled maintenance touched patch panels at ILA-2.",
      question: "First move?",
      choices: [
        {
          text: "OSNR is low — go adjust amplifier gain at the ILAs to bring it back up.",
          correct: false,
          feedback: "You'd be treating rung 2 while rung 1 is on fire. The ladder goes power FIRST because low Rx power drags OSNR down with it — 5.6 dB of missing light explains the OSNR all by itself. Re-goosing amp gain would mask the real fault under a layer of extra noise."
        },
        {
          text: "Rx power is 5.6 dB below baseline with a step change after panel work — inspect and clean the connectors at ILA-2, reseat, and OTDR the span if that doesn't restore it.",
          correct: true,
          feedback: "Textbook D5. Rx power off is rung 1, the step-change timing hands you the location, and dirty or badly-reseated connectors after panel work are the #1 real-world cause of exactly this signature. Clean and inspect first — it's fast, free, and most often the fix — with the OTDR ready to shoot the span if the loss isn't at the panel."
        },
        {
          text: "Pre-FEC is nearly at the limit — swap the COLM-2 pluggable before FEC gives out.",
          correct: false,
          feedback: "The pluggable is the messenger, not the fault: it's accurately reporting that 5.6 dB of light went missing upstream. Hardware swap is D5's LAST step, after power, OSNR, and config are cleared — and a step change correlated with remote panel work points 300 km away from that receiver."
        },
        {
          text: "Post-FEC is still clean — log it and hand off to the day shift at 08:00.",
          correct: false,
          feedback: "At 9×10⁻³ against a 1.25×10⁻² limit you're one small insult — a temperature dip, one more dB — from post-FEC errors and customer impact. Rx power is already OUTSIDE its window, which makes this urgent now. Runway this thin is for acting, not for sleeping on."
        }
      ]
    },
    funFact: "Ask any veteran optical engineer for their #1 root cause across a career of outages and you'll get one word: contamination. A micron-scale speck on a connector endface can dump multiple dB — which is why the sacred rule is 'inspect before you connect,' and why the humble cleaning pen has saved more traffic than any protocol ever written."
  }
];
