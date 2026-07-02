window.OPTICAL = window.OPTICAL || {};

/* Decision trees D1-D6 — interactive encodings of knowledge-base Part D.
   Shapes per data-contract File 3: tree { id, title, emoji, intro, root, nodes },
   question node { type, text, detail?, options[{label, next}] },
   outcome node { type, tone: good|warn|info, text, detail }. */

OPTICAL.trees = {

  /* ---------------------------------------------------------------- D1 */
  D1: {
    id: "D1",
    title: "Choose the Optic & Modulation",
    emoji: "🎛️",
    intro: "Distance and capacity walk into a bar; only one leaves with the reach it wanted. Pick the pluggable and modulation that actually close the link — this is the Stage-2 design call that everything downstream inherits.",
    root: "distance",
    nodes: {
      distance: {
        type: "question",
        text: "How far apart are the two endpoints?",
        detail: "Distance is the first filter. It decides whether you can stay grey (simple, cheap, no wavelength plan) or must go coherent DWDM and start caring about OSNR.",
        options: [
          { label: "≤ ~3 km — same campus or building", next: "fr" },
          { label: "≤ ~10 km — across the metro", next: "lr" },
          { label: "> 10 km — a genuine haul", next: "profile" }
        ]
      },
      fr: {
        type: "outcome",
        tone: "good",
        text: "FR pluggable — grey, short-reach, done.",
        detail: "Under ~3 km you don't need a DWDM wavelength at all; a grey FR optic closes the link with budget to spare. No amplifiers, no channel plan, no OSNR anxiety. The fanciest optic is the one you didn't have to buy — save the coherent money for links that earn it."
      },
      lr: {
        type: "outcome",
        tone: "good",
        text: "LR pluggable — about 10 km of grey reach.",
        detail: "LR optics are built for roughly 10 km of single-mode fiber, still grey, still simple. One thing to note in the design package: if this route might ever stretch past ~10 km, the jump from LR to coherent DWDM is a redesign, not a hot-swap. Future-you will read your notes."
      },
      profile: {
        type: "question",
        text: "You're in coherent country: a ZR/ZR+ pluggable on DWDM. What's the route profile?",
        detail: "The rule of thumb that runs the whole industry: lower-order modulation = more reach, less capacity; higher-order = more capacity, less reach — and every step up the QAM ladder demands higher OSNR at the receiver.",
        options: [
          { label: "Long-haul — reach is king", next: "qpsk" },
          { label: "Regional / metro — balance reach and capacity", next: "regionalLength" },
          { label: "Short DCI — maximum capacity per λ", next: "dci" }
        ]
      },
      qpsk: {
        type: "outcome",
        tone: "good",
        text: "DP-QPSK — the marathon runner.",
        detail: "QPSK carries fewer bits per symbol, so it tolerates the lowest OSNR of the bunch and goes the distance. You trade capacity per wavelength for reach — the classic long-haul bargain. And remember: beyond ~150 km total you'll be planning intermediate amplification (ILA huts every ~80–100 km) no matter how humble your modulation is."
      },
      regionalLength: {
        type: "question",
        text: "Regional it is — DP-8QAM or DP-16QAM territory. How long is the total route?",
        detail: "Modulation picks your OSNR requirement; total distance picks your amplifier count. Both have to agree before the link budget closes.",
        options: [
          { label: "Under ~150 km end to end", next: "regionalShort" },
          { label: "Beyond ~150 km (Lightpath's 480 km, say)", next: "regionalIla" }
        ]
      },
      regionalShort: {
        type: "outcome",
        tone: "good",
        text: "DP-8QAM / DP-16QAM, no in-line amps needed.",
        detail: "Under ~150 km a booster and preamp at the ends usually close the budget on their own. 16QAM doubles QPSK's bits per symbol, so you get serious capacity per λ — the price is a stiffer OSNR requirement (~26 dB for 400G DP-16QAM), which a short amp chain leaves you plenty of room to meet."
      },
      regionalIla: {
        type: "outcome",
        tone: "good",
        text: "DP-8QAM / DP-16QAM plus ILA huts along the route.",
        detail: "Beyond ~150 km total, booster + preamp alone won't carry you — plan in-line amplifier (ILA) sites every ~80–100 km. This is exactly Operation Lightpath: 480 km, 6 spans of 78–88 km, 5 ILA huts, OpenZR+ DP-16QAM at ~60 Gbaud. Each EDFA adds noise, so verify predicted OSNR still clears ~26 dB with margin — 29.5 dB commissioned gives you 3.5 dB to live on."
      },
      dci: {
        type: "outcome",
        tone: "good",
        text: "DP-16QAM / 64QAM — maximum bits per symbol.",
        detail: "Short data-center interconnect is where high-order modulation shines: the distance is short, so OSNR stays high, so you can afford the greediest constellation. 64QAM needs the highest OSNR of all — it's the modulation equivalent of whispering a novel; it only works when the room is very, very quiet."
      }
    }
  },

  /* ---------------------------------------------------------------- D2 */
  D2: {
    id: "D2",
    title: "Amplification Decision",
    emoji: "📢",
    intro: "Photons fade about 0.2 dB for every km of glass, plus a toll at every connector and splice. Your job: decide how much amplification the span needs — and not a decibel more, because every amp you add also adds noise.",
    root: "span",
    nodes: {
      span: {
        type: "question",
        text: "Look at the measured span loss against the link budget. What's the picture?",
        detail: "Rough math: ~0.2 dB/km of fiber, ~0.3–0.5 dB per connector, ~0.1 dB per splice. A Lightpath-style 80 km span lands around 17–19 dB.",
        options: [
          { label: "Short span — the budget closes with no amplifier", next: "noamp" },
          { label: "Moderate loss — it doesn't close bare", next: "edfaLaunch" },
          { label: "Long, high-loss, or OSNR-limited", next: "long" }
        ]
      },
      noamp: {
        type: "outcome",
        tone: "good",
        text: "No amplifier. Let the photons free-range.",
        detail: "If the budget closes unamplified, stop there. EDFAs amplify the signal AND their own spontaneous emission (ASE), so OSNR only ever goes down as amps go in. Every amplifier you don't install is noise you don't add, power you don't burn, and a 2 AM alarm you never receive."
      },
      edfaLaunch: {
        type: "question",
        text: "EDFA time: a booster at the transmit end, a preamp at the receive end — each good for ~15–25 dB of gain. Now, where do you set per-channel launch power?",
        detail: "This is the sweet-spot game from Stage 7. Launch power is a Goldilocks problem, and the fiber is a very picky bear.",
        options: [
          { label: "Crank it — more power means more OSNR, right?", next: "hot" },
          { label: "Keep it whisper-quiet to stay safely linear", next: "cold" },
          { label: "The sweet spot: ~0 to +1 dBm per channel", next: "sweet" }
        ]
      },
      hot: {
        type: "outcome",
        tone: "warn",
        text: "Too hot — hello, nonlinearity.",
        detail: "Past the sweet spot, the fiber itself starts misbehaving: at high intensity the glass distorts the channels riding through it, and every extra dB of launch buys you a growing nonlinear penalty instead of cleaner signal. More shouting doesn't help if the room itself starts echoing. Back off toward ~0 to +1 dBm/ch."
      },
      cold: {
        type: "outcome",
        tone: "warn",
        text: "Too quiet — the noise floor eats you.",
        detail: "Launch too low and the signal arrives at each amplifier barely above the ASE noise, so OSNR starves span by span. You avoided nonlinearity by whispering into a hurricane. Bring launch back up toward the target — high enough for OSNR, low enough to dodge the nonlinear cliff."
      },
      sweet: {
        type: "outcome",
        tone: "good",
        text: "The sweet spot — ~0 to +1 dBm per channel.",
        detail: "Exactly right (system-dependent, but this is the neighborhood — Lightpath launches at +1 dBm/ch). High enough that OSNR survives the amp chain, low enough that fiber nonlinearity stays asleep. Finding and holding this point per channel is the heart of Stage-7 power balancing."
      },
      long: {
        type: "question",
        text: "Long haul. Two tools left in the bag — which problem is biting hardest?",
        detail: "Distance and noise are different enemies: distance you fix with more gain along the way; noise you fix with quieter gain.",
        options: [
          { label: "Sheer distance — total route beyond ~150 km", next: "ila" },
          { label: "Noise — OSNR-limited even with EDFAs in place", next: "raman" }
        ]
      },
      ila: {
        type: "outcome",
        tone: "good",
        text: "Add ILA huts — in-line EDFAs every ~80–100 km.",
        detail: "Beyond ~150 km total, end amplifiers can't carry the load alone: plant in-line amplifier sites roughly every 80–100 km. Operation Lightpath runs 480 km as 6 spans of 78–88 km with 5 ILA huts, each span losing ~17–19 dB. Budget note: every ILA adds ASE, so re-check that predicted OSNR still clears the modulation's requirement with margin."
      },
      raman: {
        type: "outcome",
        tone: "good",
        text: "Add Raman — distributed, low-noise gain.",
        detail: "Raman amplification pumps light into the transmission fiber itself, turning the span into its own gentle amplifier — much lower noise than another EDFA, which is why it's the move when you're OSNR-limited on long spans. Often deployed alongside EDFAs. Respect the safety interlocks: Raman pump power is genuinely dangerous to eyes and connectors."
      }
    }
  },

  /* ---------------------------------------------------------------- D3 */
  D3: {
    id: "D3",
    title: "Is the Link Healthy?",
    emoji: "🩺",
    intro: "The five-rung assessment ladder — checked in order, because each rung explains the next. Power explains OSNR, OSNR explains pre-FEC BER, pre-FEC explains post-FEC, and the trend tells you whether today's answer holds tomorrow. This is the 60-second link physical.",
    root: "rx",
    nodes: {
      rx: {
        type: "question",
        text: "Rung 1 — Rx optical power. The window is -12 to -5 dBm and you commissioned at -8.2 dBm. What does it read?",
        detail: "Always start here: if the power is wrong, every measurement above it in the stack is just describing the same problem in fancier units.",
        options: [
          { label: "-8.3 dBm — right on baseline", next: "osnr" },
          { label: "-14 dBm — below the window", next: "rxLow" },
          { label: "-3 dBm — above the window", next: "rxHigh" }
        ]
      },
      rxLow: {
        type: "outcome",
        tone: "warn",
        text: "Too low — loss or a bend has crept in.",
        detail: "Low Rx power means light is dying somewhere en route: a dirty or damaged connector, a pinched or bent patch cord, a degraded splice, or a new event out on the span. Inspect and clean connectors first (the #1 real cause), then OTDR the span to find and range any new event. Don't bother judging OSNR or BER yet — they're downstream symptoms of this one number."
      },
      rxHigh: {
        type: "outcome",
        tone: "warn",
        text: "Too high — receiver overload.",
        detail: "Yes, too much light is also a problem: near saturation the receiver distorts the signal before it damages anything, and BER suffers in a way that looks mysterious until you check power. Look for a mis-set VOA or an amplifier gain someone 'helpfully' cranked. Trim per-channel power back into the -12 to -5 dBm window."
      },
      osnr: {
        type: "question",
        text: "Rung 2 — OSNR. 400G DP-16QAM needs ~26 dB (in 0.1 nm), and you commissioned at 29.5 dB. What do you see?",
        detail: "Power was fine, so now ask about signal quality: how far does the signal stand above the amplifier noise it collected along the way?",
        options: [
          { label: "29.4 dB — margin intact", next: "prefec" },
          { label: "26.2 dB — barely above required", next: "osnrLow" }
        ]
      },
      osnrLow: {
        type: "outcome",
        tone: "warn",
        text: "OSNR at the cliff edge.",
        detail: "You're 0.2 dB from the modulation's requirement — that's not margin, that's a rounding error with a pager. OSNR degrades a little at every amplifier (ASE noise), so walk the amp chain: which ILA's gain or tilt moved? 16QAM has zero patience for OSNR erosion. Find the noisy stage and fix it before pre-FEC BER starts telling the same story louder."
      },
      prefec: {
        type: "question",
        text: "Rung 3 — pre-FEC BER. The C-FEC correction limit is ~1.25×10⁻²; a healthy operating point is around 3×10⁻⁴. Where are you?",
        detail: "Pre-FEC BER is supposed to look 'bad' — FEC exists to clean it up. What matters is the gap between where you operate and the limit where FEC gives up. That gap IS your margin.",
        options: [
          { label: "3×10⁻⁴ — orders of magnitude of headroom", next: "postfec" },
          { label: "9×10⁻³ — closing in on the limit", next: "prefecHigh" }
        ]
      },
      prefecHigh: {
        type: "outcome",
        tone: "warn",
        text: "Margin nearly spent — act while post-FEC is still zero.",
        detail: "At 9×10⁻³ you're within shouting distance of the ~1.25×10⁻² limit where FEC stops saving you. Remember: the gap between operating pre-FEC BER and that limit IS your margin — the single most important operational number on the link. Post-FEC is still clean, which is exactly why now is the time to hunt the cause (power? OSNR? a drifting amp?) — fix it as maintenance, not as an outage."
      },
      postfec: {
        type: "question",
        text: "Rung 4 — post-FEC BER. Target: zero errors (~10⁻¹⁵). What's the counter say?",
        detail: "This is the rung customers can feel. Pre-FEC errors are FEC's problem; post-FEC errors are YOUR problem.",
        options: [
          { label: "Zero. FEC is earning its paycheck", next: "trend" },
          { label: "Errors are counting up", next: "postfecBad" }
        ]
      },
      postfecBad: {
        type: "outcome",
        tone: "warn",
        text: "Post-FEC errors — traffic-affecting, act now.",
        detail: "Any post-FEC errors mean FEC has been overwhelmed and corrupted frames are reaching the packet layer — anything above ~10⁻¹² is traffic-affecting, and you're way past 'trend and watch.' Escalate, reroute traffic if you can, and go find the cause with the D5 tree. Skip the pleasantries; this is the urgent rung."
      },
      trend: {
        type: "question",
        text: "Rung 5 — the trend. Everything looks good right now. What do the last 30 days say?",
        detail: "A snapshot can lie; a trend can't. The whole point of Stage-13 telemetry is catching rung 1–4 numbers drifting while they're still comfortably in spec.",
        options: [
          { label: "Flat lines everywhere", next: "healthy" },
          { label: "Pre-FEC BER slowly climbing", next: "eroding" }
        ]
      },
      healthy: {
        type: "outcome",
        tone: "good",
        text: "Certified healthy. Go get coffee.",
        detail: "Power on baseline, OSNR at 29-ish against a 26 dB requirement, pre-FEC parked at 3×10⁻⁴ under a 1.25×10⁻² limit, zero post-FEC errors, and 30 flat days of history. You checked the rungs in order because each explains the next — that habit is what makes your 2 AM diagnosis take five minutes instead of fifty."
      },
      eroding: {
        type: "outcome",
        tone: "warn",
        text: "Margin is eroding — fix it before it fixes you.",
        detail: "A slow pre-FEC climb toward the FEC limit is THE early-warning signal in optical operations: nothing is broken today, but the gap that keeps post-FEC at zero is shrinking. Aging fiber, a slowly drifting amp, a connector getting dirtier. Trend it, find it, fix it proactively — the whole point of watching pre-FEC BER is never meeting its post-FEC cousin."
      }
    }
  },

  /* ---------------------------------------------------------------- D4 */
  D4: {
    id: "D4",
    title: "Go / No-Go for Cutover",
    emoji: "🚦",
    intro: "Cutover night. Live traffic, a change window, and a rule: each circuit moves at most once. This checklist is the difference between a quiet migration and a resume-generating event.",
    root: "acceptance",
    nodes: {
      acceptance: {
        type: "question",
        text: "Did the new path pass optical acceptance — power, OSNR, and BER all within spec, WITH margin?",
        detail: "Acceptance data is your only evidence the new path can carry real traffic. 'It came up fine' is an anecdote; a soak test is evidence.",
        options: [
          { label: "Clean pass, margin confirmed, soak was error-free", next: "rollback" },
          { label: "Mostly — one metric is marginal", next: "nogoMarginal" }
        ]
      },
      nogoMarginal: {
        type: "outcome",
        tone: "warn",
        text: "NO-GO. Marginal today is failing tomorrow.",
        detail: "A metric sitting at the edge of spec under test conditions will cross it under real traffic, temperature swings, and aging — you'd just be scheduling the failure for the new path's convenience instead of yours. Fix the marginal metric, re-run acceptance, come back with margin. The window can be rebooked; credibility is harder."
      },
      rollback: {
        type: "question",
        text: "Is the rollback path tested — actually tested, not just written down?",
        detail: "Rollback is your parachute. The time to discover it doesn't open is not mid-jump.",
        options: [
          { label: "Tested and standing by", next: "window" },
          { label: "We have a plan; we haven't tried it", next: "nogoRollback" }
        ]
      },
      nogoRollback: {
        type: "outcome",
        tone: "warn",
        text: "NO-GO. An untested rollback is a hypothesis.",
        detail: "The moment you need rollback is, by definition, a moment when something has already gone wrong — the worst possible time to learn your escape route has a locked door. Test the revert path end to end (yes, actually fail over to it), then reschedule. No verified parachute, no jump."
      },
      window: {
        type: "question",
        text: "Stakeholders notified, dependencies verified, change window valid?",
        detail: "The circuit doesn't live alone. Downstream services, on-call rosters, and other changes in flight all share your blast radius.",
        options: [
          { label: "All green — everyone knows, window is open", next: "during" },
          { label: "Window expired, or a dependency is unverified", next: "nogoWindow" }
        ]
      },
      nogoWindow: {
        type: "outcome",
        tone: "warn",
        text: "NO-GO. Paperwork is armor.",
        detail: "An unverified dependency is the classic way a 'simple' cutover takes out something three teams away, and an expired window means nobody downstream is braced for impact. These checks feel bureaucratic right up until they save you. Re-verify, re-book, then go."
      },
      during: {
        type: "question",
        text: "GO. Circuits are moving. Mid-cutover, a moved circuit's health crosses your pre-defined rollback threshold. Call it.",
        detail: "You set that threshold before the window opened, with a calm head and full coffee. That was the whole point.",
        options: [
          { label: "Revert to the old path — that's what the threshold is for", next: "revert" },
          { label: "Push on — it'll probably settle", next: "push" },
          { label: "(It never crosses — everything stays green)", next: "clean" }
        ]
      },
      revert: {
        type: "outcome",
        tone: "good",
        text: "Revert. The threshold made the call so you didn't have to.",
        detail: "Correct — pre-defined rollback triggers exist precisely so that 2 AM you doesn't renegotiate with the plan daylight-you wrote. The old path is still warm, traffic flows, and you get to debug the new path without customers riding on the experiment. Reverting on threshold isn't failure; it's the system working."
      },
      push: {
        type: "outcome",
        tone: "warn",
        text: "You just turned a controlled change into a gamble.",
        detail: "'It'll probably settle' is hope wearing a hard hat. The threshold was chosen deliberately, in advance, to be the line where risk outweighs progress — crossing it and continuing means you're now improvising with live traffic, and every circuit you keep moving deepens the hole. Honor the trigger: revert, diagnose, return."
      },
      clean: {
        type: "outcome",
        tone: "good",
        text: "Textbook cutover.",
        detail: "Each circuit moved exactly once, optical and IP health monitored throughout, old path reclaimed at the end. That 'at most once' rule matters more than it looks: every extra move is another chance to fat-finger a live circuit, and a migration that ping-pongs traffic is a migration nobody trusts. Log the post-cutover metrics — they're the new baseline."
      }
    }
  },

  /* ---------------------------------------------------------------- D5 */
  D5: {
    id: "D5",
    title: "Troubleshoot the Flapping Link",
    emoji: "🕵️",
    intro: "The link is 'up' but flapping, and pre-FEC BER looks ugly. Work the ladder in order — every rung you skip now is a rung you'll re-climb at 3 AM. First rule of optical forensics: the trend is your witness.",
    root: "symptom",
    nodes: {
      symptom: {
        type: "question",
        text: "Confirm the symptom and pull the telemetry trend. What shape is it?",
        detail: "The shape is your first clue. Sudden step = an event — something moved, broke, or got dirty at a specific moment. Gradual climb = something drifting or aging. Either way, next you walk the ladder.",
        options: [
          { label: "Sudden step-change toward the FEC limit", next: "rx" },
          { label: "Gradual climb over weeks", next: "rx" },
          { label: "No light at all — LOS", next: "los" }
        ]
      },
      los: {
        type: "outcome",
        tone: "warn",
        text: "Loss of signal — suspect a fiber cut.",
        detail: "Total darkness isn't a degradation, it's an interruption — and the OTDR is your ranging weapon: shoot the span and the trace shows the break as a huge event at an exact distance. Dispatch the splice crew with a km marker, not a guess. Classic cause: a backhoe that never read your LOA. Meanwhile, if protection exists, confirm traffic actually switched."
      },
      rx: {
        type: "question",
        text: "Rung 1 — Rx power against the -8.2 dBm baseline (window -12 to -5 dBm). Is it off?",
        detail: "Power problems masquerade as everything else. Rule this rung out before you touch anything smarter.",
        options: [
          { label: "Low — down several dB from baseline", next: "rxLow" },
          { label: "High — hotter than the window", next: "rxHigh" },
          { label: "On baseline — power is fine", next: "osnr" }
        ]
      },
      rxLow: {
        type: "outcome",
        tone: "warn",
        text: "Loss or bend. Clean the connectors — yes, really.",
        detail: "The #1 real-world cause of optical faults is a dirty connector — not exotic physics, a speck of dust on a fiber endface. Inspect and CLEAN every connector in the path (even ones that 'look fine' — a speck you can't see is a wall a photon can't pass), reseat the pluggable, then OTDR the span for a new event. A good connector costs 0.3–0.5 dB; a contaminated one can cost far more, plus reflections."
      },
      rxHigh: {
        type: "outcome",
        tone: "warn",
        text: "Overload — someone gave the photons too much espresso.",
        detail: "Above the window the receiver runs near saturation and distorts the signal, which shows up as errors that look mysterious until you glance at power. Check for a mis-set VOA or an upstream amplifier gain change, and trim per-channel power back into the -12 to -5 dBm window. Too much light is just as unhealthy as too little — the window has two edges for a reason."
      },
      osnr: {
        type: "question",
        text: "Rung 2 — OSNR. You commissioned at 29.5 dB and the modulation needs ~26 dB. Is it low?",
        detail: "Power arrives fine but quality doesn't: that's the amplifier chain's signature. Each EDFA adds ASE noise; OSNR only ever ratchets down along the path.",
        options: [
          { label: "Yes — it's sagged toward the requirement", next: "osnrBad" },
          { label: "No — 29-and-change and steady", next: "config" }
        ]
      },
      osnrBad: {
        type: "outcome",
        tone: "warn",
        text: "Amplifier trouble or a too-ambitious modulation.",
        detail: "Low OSNR with healthy Rx power points at the amp chain: walk the five ILAs and check each one's gain and tilt — a tilted band starves some channels of OSNR while overdriving others, and ASE buildup compounds span by span. If the path simply can't deliver the OSNR your modulation demands, change the deal: drop to lower-order modulation (more reach, less capacity) or add quieter amplification — Raman's low noise exists for exactly this."
      },
      config: {
        type: "question",
        text: "Rung 3 — configuration. Do modulation, FEC, and baud rate match on BOTH ends?",
        detail: "Coherent optics are a duet: if the two ends disagree on modulation, FEC type, or baud, the light arrives beautifully and means nothing.",
        options: [
          { label: "Mismatch — one end is set differently", next: "configBad" },
          { label: "Matched — both ends agree on everything", next: "isolate" }
        ]
      },
      configBad: {
        type: "outcome",
        tone: "warn",
        text: "Config mismatch — fix the settings, not the fiber.",
        detail: "This is the fault with the sneakiest signature: perfect Rx power, plausible OSNR, and no lock — because a receiver expecting DP-16QAM with one FEC can't decode a transmitter speaking anything else. Align modulation, FEC, and baud on both ends (Lightpath's answer: DP-16QAM, ~60 Gbaud, matched FEC) and the link snaps into lock. Nothing was broken; the two ends just weren't speaking the same dialect of light."
      },
      isolate: {
        type: "question",
        text: "Rung 4 — isolate the hardware. Run loopbacks and swap in a known-good pluggable. Where do the errors go?",
        detail: "While you work: apply hysteresis / hold-down timers so the link stops flapping and hammering the IP layer with reconvergence. Stabilize the patient, then cure the disease.",
        options: [
          { label: "Errors follow the pluggable when you move it", next: "pluggable" },
          { label: "Errors stay with the fiber path", next: "fiber" },
          { label: "Local loopback is clean; the far end still errors", next: "farend" }
        ]
      },
      pluggable: {
        type: "outcome",
        tone: "good",
        text: "It's the optic. Swap it.",
        detail: "Errors that travel with the pluggable convict the pluggable — a failing laser, receiver, or DSP inside the module. Swap in the known-good spare, watch pre-FEC BER fall back toward 3×10⁻⁴, and RMA the guilty party. Perspective break: the fiber took 12+ months to build; the replacement optic ships in a padded envelope. Isolation done right means you replace the cheap thing with confidence."
      },
      fiber: {
        type: "outcome",
        tone: "good",
        text: "It's the plant. OTDR finds the scene of the crime.",
        detail: "Clean electronics on both ends puts the fault out in the glass: shoot an OTDR trace and compare it against the Stage-4 baseline — a new splice event, a degraded connector, or fresh loss at a specific distance will stand out like a cliff on the backscatter. Per-event loss and distance-to-fault turn 'somewhere in 480 km' into 'kilometer 213, third splice case.' Dispatch with coordinates."
      },
      farend: {
        type: "outcome",
        tone: "good",
        text: "The far end is the suspect.",
        detail: "A clean local loopback exonerates your Tx and the near fiber up to the loop point — so the problem lives at the far end: its receiver, its pluggable seating, its patch cords and connectors. Same ladder, other end: inspect and clean their connectors, reseat or swap their optic. Loopbacks are how you cut a 480 km haystack in half with one test."
      }
    }
  },

  /* ---------------------------------------------------------------- D6 */
  D6: {
    id: "D6",
    title: "Protection: Optical vs IP Layer",
    emoji: "🛡️",
    intro: "Every wavelength deserves a plan B. The question is which layer holds the spare: the photons (ROADM switches the λ, fast and port-frugal, but opaque) or the packets (routers reroute, visible and clean, but capacity-hungry).",
    root: "lens",
    nodes: {
      lens: {
        type: "question",
        text: "Protection design time. What do you optimize first?",
        detail: "The trade in one line: optical-layer protection saves router ports and switches fast, but you need external tooling to even know whether a path is currently protected. IP-layer protection is visible in routing state you already watch, but it consumes router capacity. Decide by port scarcity vs capacity cost vs operational visibility.",
        options: [
          { label: "Cost — router ports and capacity are precious", next: "cost" },
          { label: "Operations — visibility and control above all", next: "ops" }
        ]
      },
      cost: {
        type: "question",
        text: "IP-layer protection means standby paths riding on router capacity you paid real money for. Can you afford that?",
        detail: "Router ports are among the most expensive real estate in the network. Protection at the IP layer effectively parks traffic-worthy capacity as a spare tire.",
        options: [
          { label: "No — every port on this route is gold", next: "optical" },
          { label: "Yes — we have headroom to burn", next: "ipCost" }
        ]
      },
      optical: {
        type: "outcome",
        tone: "good",
        text: "Optical-layer protection — let the ROADM do the switching.",
        detail: "The line system fails the wavelength over to the protect path fast, and your precious router ports stay free for revenue traffic. The tax is opacity: without external tooling you genuinely cannot tell a protected λ from an unprotected one by looking at the router. Stand up that tooling on day one and alarm it — unmonitored protection is Schrödinger's protection, simultaneously working and broken until an outage opens the box."
      },
      ipCost: {
        type: "outcome",
        tone: "info",
        text: "IP-layer protection, paid for in capacity.",
        detail: "With headroom to spare, letting the routers protect is a clean choice: failures and failovers show up in adjacency and routing state your NOC already watches, no side-tooling required. Just account honestly for the cost — the standby capacity is real capacity, and growth will eventually come asking for it. Revisit the math when the route fills up."
      },
      ops: {
        type: "question",
        text: "Optical protection is opaque: without external tooling, protected and unprotected wavelengths look identical. Can you live with that?",
        detail: "This is the operational catch that surprises teams: the switchover works beautifully, but knowing your current protection state requires asking the line system, not the router.",
        options: [
          { label: "No — flying blind is a nonstarter", next: "ip" },
          { label: "Yes — our OLS controller surfaces the state", next: "opticalTooled" }
        ]
      },
      ip: {
        type: "outcome",
        tone: "good",
        text: "IP-layer protection — visible, clean, honest.",
        detail: "Routers see everything and steer everything: a failure shows up as an adjacency change, the reroute is explicit, and your existing monitoring tells the whole story with no extra tooling. The cost is capacity — standby paths burn router ports and bandwidth that optical protection would have left free. You're paying for visibility, and for many operations that's the right purchase."
      },
      opticalTooled: {
        type: "outcome",
        tone: "info",
        text: "Optical protection with the blindfold removed.",
        detail: "Port-frugal, fast-switching optical protection PLUS a controller that actually surfaces protected-vs-unprotected state — the best of both, provided the tooling is real: alarmed, tested, and part of the on-call runbook, not a dashboard nobody opens. Audit it the way you'd test a rollback path; a protection scheme you can't observe is one you can't trust."
      }
    }
  }
};
