window.OPTICAL = window.OPTICAL || {};
var OPTICAL = window.OPTICAL;

/* ============================================================
   Operation Lightpath — Troubleshooting Scenarios (File 5)
   6 fault scenarios (D5 ladder walks) + 10 "read the data" rounds.
   All numbers consistent with the canonical mission facts:
   480 km AURA-1↔COLM-2, 6 spans, 5 ILAs, OpenZR+ DP-16QAM 400G,
   launch +1 dBm/ch, Rx window -12..-5 (baseline -8.2 dBm),
   OSNR required 26 / baseline 29.5, pre-FEC healthy 3e-4,
   FEC limit ~1.25e-2, post-FEC target 0.
   ============================================================ */

OPTICAL.scenarios = [

  /* ---------------------------------------------------------
     1. DIRTY CONNECTOR — the #1 real cause
     Signature: sudden Rx power step-down + high reflectance,
     OSNR follows the loss, pre-FEC up, post-FEC still clean.
     --------------------------------------------------------- */
  {
    id: "dirty-connector",
    title: "The Fingerprint of Doom",
    emoji: "🧤",
    difficulty: 1,
    briefing: "02:04, Tuesday. Your pager lights up like a badly terminated connector: \"LIGHTPATH-400G: PRE-FEC BER HIGH — AURA-1 ↔ COLM-2.\" You were dreaming about flat gain profiles. The NOC timeline shows a contractor closed out \"routine patch-panel tidy-up\" at COLM-2 at 01:52 — twelve minutes ago. The link is still carrying traffic; the FEC is sweating, but holding. Your move, sleepy lambda wrangler.",
    fault: "Contaminated connector at the COLM-2 patch panel. The contractor reseated your fiber pair without inspecting it; an endface smear added ~3.4 dB of loss and raised reflectance to -31 dB (an APC connector should sit below about -60 dB).",
    telemetry: {
      rxPower: { value: "-11.6 dBm", baseline: "-8.2 dBm", status: "bad" },
      osnr:    { value: "27.6 dB",   baseline: "29.5 dB",  status: "warn" },
      preFec:  { value: "1.1e-3",    baseline: "3.0e-4",   status: "warn" },
      postFec: { value: "0",         baseline: "0",        status: "ok" },
      trend:   "Rx power stepped down 3.4 dB at exactly 01:52 — a cliff, not a slope. Before that: flat for 212 days."
    },
    steps: [
      {
        prompt: "First move at 02:05, coffee still brewing. What do you do?",
        choices: [
          {
            text: "Pull the telemetry trend and check: was the change sudden or gradual?",
            verdict: "correct",
            feedback: "This is the top of the D5 ladder: confirm the symptom and characterize the change. A clean 3.4 dB step at 01:52 — the same minute the patch work closed — screams discrete physical event, not slow aging. You now know WHAT you're hunting before you touch anything."
          },
          {
            text: "Bounce the router interface to see if the alarm clears.",
            verdict: "wrong",
            feedback: "You'd take a degraded-but-working link hard down, destroy the evidence, and learn nothing. The photons are arriving errored, not confused about the interface state. Never reset first — read first."
          },
          {
            text: "Call the contractor back immediately and demand answers.",
            verdict: "plausible",
            feedback: "You will absolutely want them — but call armed with data. Two minutes of telemetry tells you it's a step change correlated with their work, and the port map tells you which connector to point at. Data first, phone second."
          },
          {
            text: "Silence the alarm until morning — post-FEC is still zero.",
            verdict: "wrong",
            feedback: "Post-FEC is zero because the FEC is spending your margin for you. Rx power is 0.4 dB above the window floor; one more insult (a cold night, a nudged cable) and this becomes a traffic-affecting outage at 04:00 instead of a fix at 02:30."
          }
        ]
      },
      {
        prompt: "The trend confirms a sharp step at 01:52. Rung one of the ladder: Rx power reads -11.6 dBm against a -12 to -5 dBm window. What does that tell you?",
        choices: [
          {
            text: "New loss has appeared in the path — and since a dirty or badly seated connector is the #1 real-world cause of optical faults, inspect and clean connectors before anything else.",
            verdict: "correct",
            feedback: "Exactly. Low Rx power means photons went missing between Tx and Rx: loss, bend, or bad mate. Combined with 'physical work just happened at COLM-2,' the connector hypothesis isn't just likely, it's the statistical favorite by a mile."
          },
          {
            text: "Could be a failing transmit laser — check Tx power at AURA-1 first.",
            verdict: "plausible",
            feedback: "Reasonable isolation instinct, and it costs one telemetry read: Tx shows a rock-steady +1 dBm launch. But a laser doesn't usually fail at the exact minute a contractor closes a patch-panel ticket 480 km away from coincidence."
          },
          {
            text: "Receiver overload — turn the booster amp down.",
            verdict: "wrong",
            feedback: "Overload is the OTHER end of the window: too much power (above -5 dBm here). You're at -11.6 dBm, hugging the floor. Turning the booster down would push you off the cliff you're currently dangling from."
          },
          {
            text: "It's an OSNR problem — go straight to the OSA.",
            verdict: "wrong",
            feedback: "OSNR did drop, but as a CONSEQUENCE of the new loss ahead of the preamp. That's why the D3/D5 ladder checks power before OSNR: the power rung explains the OSNR rung here, and fixing the loss fixes both."
          }
        ]
      },
      {
        prompt: "Remote hands are standing at the COLM-2 patch panel. How do you find the offending connector?",
        choices: [
          {
            text: "Inspect the endfaces with a scope on every port the contractor touched — inspect before you connect, always.",
            verdict: "correct",
            feedback: "The inspection scope is the truth-teller for connectors, and the work log tells you exactly which ports to look at. Ten seconds per endface beats hours of guessing. The pros' mantra: never mate a connector you haven't inspected."
          },
          {
            text: "Shoot an OTDR from COLM-2 toward the panel and look for a new high-loss, high-reflectance event.",
            verdict: "plausible",
            feedback: "Genuinely sound — the OTDR would show a new ~3.4 dB event with ugly reflectance right at the panel, confirming both location and mechanism. It's just slower than looking directly where the work happened. Save the OTDR for when you DON'T know where to look."
          },
          {
            text: "Have them reseat the connector in and out a few times until Rx power comes back.",
            verdict: "wrong",
            feedback: "Connector roulette. Each blind mate/demate grinds the contamination into both endfaces and can permanently scratch the ferrule — turning a 30-second cleaning job into a re-termination. Inspect, clean, inspect again, THEN connect."
          },
          {
            text: "Swap the coherent pluggable at COLM-2.",
            verdict: "wrong",
            feedback: "The receiver isn't broken — it's underfed. A brand-new pluggable will report the same -11.6 dBm, because the photons are being eaten at the patch panel, not misread at the receiver."
          }
        ]
      },
      {
        prompt: "The scope shows a fingerprint-sized smear on one endface; reflectance measures -31 dB where an APC connector should be below about -60 dB. After a clean-and-inspect cycle passes, what's your closeout?",
        choices: [
          {
            text: "Reconnect, confirm Rx returns to ~-8.2 dBm and pre-FEC settles back near 3e-4, then log the event, port, and root cause in the ticket.",
            verdict: "correct",
            feedback: "Verification closes the loop: power AND error rate back to baseline proves you fixed the actual fault, not just a symptom. The written record turns tonight's pain into tomorrow's pattern-matching — and gives the contractor's next visit a checklist."
          },
          {
            text: "Confirm Rx power recovered and close the ticket.",
            verdict: "plausible",
            feedback: "Half the verification. Power can recover while a scratched ferrule still reflects badly and quietly taxes your BER. Check pre-FEC and reflectance too — the full baseline comparison is the difference between 'fixed' and 'probably fixed.'"
          },
          {
            text: "Crank ILA-5's gain +3 dB to buy back the margin, and clean the connector at the next quarterly window.",
            verdict: "wrong",
            feedback: "Amplifying around dirt. The extra gain lifts noise along with signal, drags tilt into every other channel on the band, and leaves a reflective, lossy connector in your plant for three more months. Fix causes, not readings."
          }
        ]
      }
    ],
    resolution: "The contractor's \"tidy-up\" reseated your fiber pair with an assist from a bare thumb. One 30-second inspect-clean-inspect cycle later, Rx power steps right back to -8.2 dBm, reflectance drops below -60 dB, and pre-FEC settles at 3.0e-4 within minutes. Total photons harmed: temporarily.",
    lesson: "Dirty connectors are the #1 real-world cause of optical faults. A sudden Rx power step that correlates with physical work means: inspect and clean before you touch anything else. Never connect a fiber you haven't scoped — a single fingerprint can eat 3+ dB."
  },

  /* ---------------------------------------------------------
     2. FIBER CUT — the backhoe
     Signature: LOS, no Rx power at all, OSC dead on one span,
     nothing measurable downstream. OTDR gives distance-to-fault.
     --------------------------------------------------------- */
  {
    id: "fiber-cut",
    title: "Backhoe at 02:13",
    emoji: "🚜",
    difficulty: 1,
    briefing: "02:13, Thursday. The pager doesn't beep so much as scream: \"LOS — LOSS OF SIGNAL, BOTH DIRECTIONS, AURA-1 ↔ COLM-2.\" A burst of post-FEC errors, then nothing at all. The OSC — your out-of-band management channel — is dead between ILA-2 and ILA-3. Traffic has already failed over to the protection path (bless the IP layer), but you are now one more incident away from a genuinely terrible night. Somewhere in rural Ohio, you suspect, a piece of heavy machinery is feeling very accomplished.",
    fault: "Complete fiber break on span 3 (ILA-2 → ILA-3), 41.3 optical kilometers out from ILA-2. A directional-boring crew working before dawn drilled straight through the duct — the backhoe family's favorite pastime.",
    telemetry: {
      rxPower: { value: "LOS (< -40 dBm)",  baseline: "-8.2 dBm", status: "bad" },
      osnr:    { value: "unreadable — no signal", baseline: "29.5 dB", status: "bad" },
      preFec:  { value: "no lock — no light to count errors in", baseline: "3.0e-4", status: "bad" },
      postFec: { value: "no frames", baseline: "0", status: "bad" },
      trend:   "Flat and boring for 212 days, then a vertical cliff at 02:13:47. OSC dead between ILA-2 and ILA-3; every node beyond still reachable from the far side."
    },
    steps: [
      {
        prompt: "LOS on everything, but with a pattern. What's your read of the evidence?",
        choices: [
          {
            text: "Total loss of light PLUS a dead OSC on exactly one span means the fiber itself is broken between ILA-2 and ILA-3. This is not a cleaning job.",
            verdict: "correct",
            feedback: "The OSC is your localizer: it's an independent out-of-band channel per span, so when the payload AND the supervisory channel die on the same span while every other span stays healthy, the shared medium — the glass — is gone. You've narrowed 480 km to ~84 km without leaving your chair."
          },
          {
            text: "Reseat the pluggable at AURA-1 — maybe it walked out of its cage.",
            verdict: "wrong",
            feedback: "A loose pluggable in Ashburn cannot kill the supervisory channel on a span 160+ km away — the OSC doesn't even pass through your pluggable. When one span's OSC dies with the payload, the fault lives in that span."
          },
          {
            text: "Check whether ILA-3 has lost site power — a dark amp hut also blacks out a span.",
            verdict: "plausible",
            feedback: "Genuinely worth the 30-second check — a dead ILA looks a lot like a cut from one side. But ILA-3 answers from its COLM-2-facing OSC and reports healthy power, alarms blazing about its dark AURA-1-side input. The hut is fine; the glass feeding it is not."
          },
          {
            text: "Audit recent config pushes — maybe someone deployed something at 02:13.",
            verdict: "wrong",
            feedback: "No configuration change can extinguish physical light on a span, let alone take the out-of-band OSC with it. When the photons themselves stop arriving, stop suspecting software."
          }
        ]
      },
      {
        prompt: "You're confident it's a break on span 3. How do you find WHERE?",
        choices: [
          {
            text: "Fire an OTDR into the dead span from ILA-2 and read the distance-to-fault straight off the backscatter trace.",
            verdict: "correct",
            feedback: "The OTDR is built for exactly this: it launches pulses and times the reflections, mapping the fiber until the trace falls off a cliff at the break. In a cut, distance-to-fault is the single most valuable number you can produce — it's what turns 'somewhere in 84 km' into a dig site."
          },
          {
            text: "Call the fiber provider and ask if they have a known outage on the route.",
            verdict: "plausible",
            feedback: "Do this too — it's leased dark fiber, so they own the repair. But their first question will be 'do you have an OTDR reading?' Show up to that call with a distance and you skip a truck-roll's worth of delay. Measure, then dial."
          },
          {
            text: "Send a technician to drive the 84 km span looking for disturbed dirt.",
            verdict: "wrong",
            feedback: "An 84 km visual search at night for a buried duct is a scenic tour, not a strategy. The OTDR localizes the break to within tens of meters in about a minute, from indoors."
          },
          {
            text: "Raise launch power to punch through the damage.",
            verdict: "wrong",
            feedback: "You cannot amplify your way across severed glass — there's no continuous medium to carry the light. Also, blasting high power into a broken, possibly exposed fiber end is a safety hazard for whoever finds it. Hard no."
          }
        ]
      },
      {
        prompt: "The OTDR trace shows clean fiber, then a massive reflective event and total signal loss 41.3 km out from ILA-2 — where there should be 84 km of continuous glass. Next move?",
        choices: [
          {
            text: "Translate 41.3 optical km to a route-sheet location (slack coils mean fiber km ≠ road km), hand the splice crew GPS coordinates, and open the repair ticket with the provider.",
            verdict: "correct",
            feedback: "The pro move. Buried routes carry slack loops at vaults and handholes, so the cable is longer than the road — naive milepost math overshoots the dig site. The route documentation converts optical distance to a real location, and the crew digs once instead of thrice."
          },
          {
            text: "Dispatch the crew to milepost 41.3 on the route and let them work outward.",
            verdict: "plausible",
            feedback: "Close — and sometimes it works — but every slack coil between you and the break makes the optical distance read LONG. Crews burn hours hunting when the ticket skips the route-sheet conversion. Half credit for speed, half deducted for the shovel-hours."
          },
          {
            text: "Wait for whoever cut it to call and report it.",
            verdict: "wrong",
            feedback: "The boring crew's rig doesn't know it just ate a 400G wavelength, and if they noticed, dawn-shift excavators are not famous for self-reporting. The OTDR already told you where — act on it."
          }
        ]
      },
      {
        prompt: "Splice crew dispatched, ETA three hours. What do you do while they drive?",
        choices: [
          {
            text: "Verify the protection path's health and margin (it's carrying everything now), notify stakeholders, and prep acceptance tests — the repaired span must be OTDR-verified before you relight.",
            verdict: "correct",
            feedback: "Right on all three counts. Your protection path just became a single point of failure, so confirm ITS power/OSNR/pre-FEC margins now. And a fresh splice gets qualified — OTDR the event, confirm ~0.1 dB loss — before traffic ever rides it again. Cuts are a process, not just a splice."
          },
          {
            text: "Sit tight and watch the repair ticket.",
            verdict: "plausible",
            feedback: "Restful, but you're leaving risk on the table: if the protection path hiccups in the next three hours, you have a hard outage. Use the wait to verify the path that's actually carrying the traffic."
          },
          {
            text: "Pre-emptively move traffic back to the primary path so it's ready the moment the splice completes.",
            verdict: "wrong",
            feedback: "There is currently no light on the primary path — moving traffic onto severed glass is moving it into the void. Traffic returns only after the splice is in, OTDR-verified, and acceptance metrics check out."
          }
        ]
      }
    ],
    resolution: "The splice crew finds exactly what you'd expect at the converted route location: a directional-boring rig parked beside a freshly severed duct, operator apologetic. Six hours after the page, the new splice OTDRs at a tidy 0.08 dB, acceptance numbers come back at baseline, and traffic swings home. Span 3 is now 0.08 dB lossier and one story richer.",
    lesson: "LOS plus a dead OSC on one span = broken glass, and the OTDR's distance-to-fault is the most valuable number in a fiber cut. Locate → convert to route distance → dispatch → splice → re-test → relight. And yes, the apex predator of buried fiber really is construction equipment."
  },

  /* ---------------------------------------------------------
     3. CONFIG MISMATCH — perfect physics, zero lock
     Signature: Rx power at baseline, OSNR at baseline,
     but no DSP lock / unmeasurable BER / no frames.
     --------------------------------------------------------- */
  {
    id: "config-mismatch",
    title: "Two Optics, No Handshake",
    emoji: "🤝",
    difficulty: 2,
    briefing: "02:41, Wednesday. Tonight's window was routine: swap a failing coherent pluggable at COLM-2, ten-minute job. The new optic went in at 01:40. It is now 02:41 and the wavelength has never locked. The on-site tech has reseated it twice and is starting to use words like \"cursed.\" Meanwhile the telemetry is taunting you: the light is arriving at textbook power with beautiful OSNR. The photons made the 480 km trip flawlessly — and the receiver is responding with the DSP equivalent of a blank stare.",
    fault: "Modulation/FEC configuration mismatch: the replacement pluggable at COLM-2 booted with 400ZR + C-FEC factory defaults, while AURA-1 is transmitting OpenZR+ with oFEC at DP-16QAM. Two coherent optics speaking different dialects will never lock, no matter how pristine the light.",
    telemetry: {
      rxPower: { value: "-8.4 dBm", baseline: "-8.2 dBm", status: "ok" },
      osnr:    { value: "29.3 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "no lock — BER unmeasurable", baseline: "3.0e-4", status: "bad" },
      postFec: { value: "no frames", baseline: "0", status: "bad" },
      trend:   "Rx power and OSNR rock-steady since the optic swap at 01:40. The link has never locked since. Physics: flawless. Traffic: zero."
    },
    steps: [
      {
        prompt: "Walk the D5 ladder. Rx power -8.4 dBm (baseline -8.2), OSNR 29.3 dB against a 26 dB requirement — both green — and yet: no lock. What does that combination tell you?",
        choices: [
          {
            text: "The physics is fine — light arrives strong and clean. When power and OSNR both pass but the DSP won't lock, the ladder says: check the configuration match between the two ends.",
            verdict: "correct",
            feedback: "This is D5's third rung, and it's the whole point of checking in order. Good power rules out loss; good OSNR rules out noise; what's left is agreement — two modems that must share the exact same waveform recipe before a single bit can flow. The fault isn't in the glass, it's in the provisioning."
          },
          {
            text: "The replacement pluggable is dead on arrival — start the RMA.",
            verdict: "plausible",
            feedback: "It happens, and after two reseats it's tempting. But a config check is free, takes ninety seconds, and is far more likely: a DOA optic usually announces itself with laser or module alarms, not a polite refusal to lock while reporting perfect Rx power. Exhaust the free hypothesis first."
          },
          {
            text: "Clean the connectors at COLM-2 — the tech touched them during the swap.",
            verdict: "wrong",
            feedback: "Always a fair instinct — but the telemetry has already acquitted the connectors. Rx power is within 0.2 dB of baseline, which means essentially zero new loss. There is no dirt here to clean away; the photons are arriving fine and being misunderstood."
          },
          {
            text: "OTDR the spans for a new event.",
            verdict: "wrong",
            feedback: "You'd spend an hour certifying 480 km of perfectly healthy glass. Rx power at baseline already IS your fiber test — the plant is delivering every dB it's supposed to. The problem starts after the photodiode."
          }
        ]
      },
      {
        prompt: "You pull provisioning from both endpoints. What exactly are you comparing?",
        choices: [
          {
            text: "Modulation format, FEC type, baud rate, and channel frequency — all four must match end-to-end.",
            verdict: "correct",
            feedback: "That's the full handshake. A coherent link is two DSPs agreeing on one waveform: how the constellation is drawn (modulation), how errors are coded away (FEC), how fast symbols come (baud), and which 75 GHz parking spot on the grid (frequency). Any single mismatch = no lock, and the light itself looks perfect the whole time."
          },
          {
            text: "Just the channel frequency — maybe the new optic is tuned off-grid.",
            verdict: "plausible",
            feedback: "Frequency IS on the checklist, but the telemetry has mostly cleared it already: Rx power at baseline means the signal sailed through the mux/demux filters on channel 21 — park even one slot off and the filters would have eaten most of that power. Check all four fields, not just one."
          },
          {
            text: "The interface descriptions and cable labels.",
            verdict: "wrong",
            feedback: "Documentation hygiene matters, but no DSP has ever failed to lock because of a stale port description. You're debugging the waveform contract between two modems — compare the parameters that shape the light itself."
          }
        ]
      },
      {
        prompt: "There it is. AURA-1: OpenZR+, oFEC, DP-16QAM, ~60 Gbaud, channel 21. The fresh optic at COLM-2: factory-default 400ZR with C-FEC. Your move?",
        choices: [
          {
            text: "Provision COLM-2's optic to match the design of record — OpenZR+, oFEC, DP-16QAM, channel 21 — and watch for lock.",
            verdict: "correct",
            feedback: "Converge on the engineered design, always. The link budget for 480 km was planned around OpenZR+ with oFEC's stronger coding gain; that mode is the reason this route closes with 3.5 dB of margin. Match the new part to the design, never the design to the new part."
          },
          {
            text: "Reconfigure AURA-1 down to 400ZR C-FEC to match the new optic — it's one change either way.",
            verdict: "plausible",
            feedback: "Symmetric-looking, but sneaky-wrong: 400ZR is a metro/DCI mode built for short unamplified hops, with less coding gain than oFEC. Downgrade both ends and your 480 km link budget likely stops closing — you'd trade a no-lock for a barely-locks-then-rains-errors. The design of record exists for a reason; 02:41 is not the hour to rewrite it."
          },
          {
            text: "Reboot both routers to force a fresh negotiation.",
            verdict: "wrong",
            feedback: "Coherent line optics don't auto-negotiate their waveform — there's no handshake protocol down there to refresh. The modulation, FEC, and baud are provisioned values; they'll come back from a reboot exactly as wrong as before, just slower."
          },
          {
            text: "RMA the pluggable — defaults this wrong mean it's faulty.",
            verdict: "wrong",
            feedback: "Booting with factory defaults isn't a defect, it's a Tuesday. Fresh optics don't know your network's design; the swap runbook is supposed to tell them. The hardware is fine — provision it."
          }
        ]
      },
      {
        prompt: "COLM-2 reprovisioned. Thirty seconds later: lock. Pre-FEC 3.1e-4, post-FEC clean, traffic flowing. What goes in the closeout so this never pages anyone again?",
        choices: [
          {
            text: "Root cause: replacement optic left at factory defaults. Fix the swap runbook — add a provisioning verification step (modulation/FEC/baud/frequency, both ends) before any optic-replacement ticket can close.",
            verdict: "correct",
            feedback: "The fix that outlives the incident. Tonight cost an hour because a runbook assumed new optics arrive pre-configured; they never do. One added checklist line converts this entire fault class into a non-event, forever. That's what closeouts are for."
          },
          {
            text: "Note \"config mismatch, corrected\" and close the ticket.",
            verdict: "plausible",
            feedback: "Accurate but inert. The next optic swap — there will be many — hits the identical trap, because the process that produced the mismatch is untouched. A closeout that doesn't change anything upstream is just a diary entry."
          },
          {
            text: "Recommend switching optic vendors — these defaults are a liability.",
            verdict: "wrong",
            feedback: "Every vendor's optic ships with some default; none of them ship knowing your channel plan. The gap was in your process, not their firmware — and vendor churn would just introduce a new set of defaults to be surprised by."
          }
        ]
      }
    ],
    resolution: "One provisioning push: OpenZR+, oFEC, DP-16QAM, channel 21. The DSP locks in seconds, pre-FEC settles at 3.1e-4, and the on-site tech retracts the word \"cursed.\" Elapsed time from 'compare the configs' to traffic: about four minutes. Elapsed time before that: an hour of reseating a perfectly healthy optic.",
    lesson: "Perfect power + perfect OSNR + zero lock = configuration, not physics. Coherent endpoints must agree on modulation, FEC, baud, and frequency — check the free stuff before dispatching trucks or RMAs. And never let an optic swap close without verifying provisioning on both ends."
  },

  /* ---------------------------------------------------------
     4. AMPLIFIER GAIN TILT — OSNR skewed across the band
     Signature: many channels degraded UNEVENLY, OSNR slope
     across wavelength, our channel's power near-ok but OSNR low.
     --------------------------------------------------------- */
  {
    id: "gain-tilt",
    title: "The Leaning Tower of C-Band",
    emoji: "📉",
    difficulty: 2,
    briefing: "03:02, Friday. The pager delivers a riddle instead of an alarm: EIGHT channels on the AURA-1 ↔ COLM-2 line system are showing elevated pre-FEC BER — but not equally. The red end of the band is suffering; the blue end barely notices. Your channel 21 sits mid-band, taking a moderate beating. The NOC timeline offers one clue: an EDFA controller card at ILA-3 was replaced at 22:15 and \"auto-restored from backup.\" Narrator voice: it did not fully restore from backup.",
    fault: "EDFA gain tilt at ILA-3: the replaced controller card came back with a default flat-gain profile instead of the commissioned tilt setpoint, skewing power — and therefore OSNR — progressively across the C-band. One knob, every wavelength.",
    telemetry: {
      rxPower: { value: "-9.4 dBm", baseline: "-8.2 dBm", status: "warn" },
      osnr:    { value: "26.9 dB",  baseline: "29.5 dB",  status: "warn" },
      preFec:  { value: "2.6e-3",   baseline: "3.0e-4",   status: "warn" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "Degrading since the 22:15 card swap at ILA-3. Across the band: OSNR falls almost linearly with wavelength — red-end neighbors are worse off than blue-end ones. Ch 21, mid-band, is somewhere in the middle of the misery."
    },
    steps: [
      {
        prompt: "Eight channels degraded at once — but unevenly, with a slope across wavelength. What does the pattern tell you before you touch anything?",
        choices: [
          {
            text: "One shared element is mistreating the whole band — and a SLOPED penalty across wavelength points at amplifier gain tilt, since a point loss like a dirty connector hits every channel roughly equally.",
            verdict: "correct",
            feedback: "Pattern recognition is half of optical troubleshooting. Many channels = shared element (amp, fiber, ROADM), not eight coincidental transceiver failures. And the SHAPE is the fingerprint: flat penalty says loss; a wavelength-dependent ramp says an amplifier's gain profile is crooked. The 22:15 card swap gives you your prime suspect."
          },
          {
            text: "Eight dirty connectors from a sloppy maintenance visit.",
            verdict: "plausible",
            feedback: "Shared-cause thinking, good — but the shape betrays it. All eight channels ride the SAME fiber through the SAME connectors, so connector loss would tax them all about equally. It can't explain why red channels hurt more than blue ones. Loss is flat; tilt has a slope."
          },
          {
            text: "Eight pluggables failing simultaneously.",
            verdict: "wrong",
            feedback: "The odds of eight independent transceivers, on different routers, failing in the same hour with a neat wavelength-ordered severity gradient are approximately lottery-shaped. Correlated symptoms mean a correlated cause — look at what the channels share."
          },
          {
            text: "Treat each channel as its own ticket and divide them among the on-call rotation.",
            verdict: "wrong",
            feedback: "You'd have eight engineers independently rediscovering the same broken amplifier around 05:00. Correlated alarms get triaged as one incident with one root cause — that's the entire point of looking at the band, not the channel."
          }
        ]
      },
      {
        prompt: "You suspect tilt. Which instrument or view confirms it?",
        choices: [
          {
            text: "An OSA capture — power versus wavelength across the band — at the line-system monitor points. A healthy band is flat; a tilted amplifier paints a ramp.",
            verdict: "correct",
            feedback: "The OSA is the only tool that shows the spectral SHAPE, which is exactly what's in question. Sweep the monitor points hop by hop and the tilt will appear at one specific amp's output like a smoking gun — flat going in, ramped coming out."
          },
          {
            text: "Pull pre-FEC BER from every transponder on the route.",
            verdict: "plausible",
            feedback: "Useful corroboration — the BER-vs-wavelength ordering will echo the tilt — but it's symptoms, not shape. BER can't tell you WHICH amp is leaning or by how many dB. The OSA answers both in one capture. Use transponder data to confirm, OSA to locate."
          },
          {
            text: "OTDR the spans.",
            verdict: "wrong",
            feedback: "The OTDR maps loss along DISTANCE at one test wavelength — the wrong axis entirely. Tilt is a distortion across WAVELENGTH, invisible to backscatter. Instrument choice matters: OTDR for where-along-the-fiber, OSA for what-across-the-band."
          }
        ]
      },
      {
        prompt: "OSA sweep: the band enters ILA-3 flat and leaves with roughly 3 dB of tilt across it. The replaced controller restored the gain setpoint but left tilt at factory default. The fix?",
        choices: [
          {
            text: "Restore ILA-3's tilt setpoint to the commissioned value, then re-sweep the OSA to confirm a flat band and watch per-channel OSNR recover.",
            verdict: "correct",
            feedback: "Fix the knob that moved, at the node where it moved, back to the value commissioning proved correct — then VERIFY with the same instrument that caught it. Every channel recovers together because you repaired the cause, not eight symptoms."
          },
          {
            text: "Compensate downstream — trim the per-channel VOAs at the ROADM to re-flatten the arriving powers.",
            verdict: "plausible",
            feedback: "You can flatten POWER that way, but not the damage already done: the tilted amp starved the red channels of signal relative to noise, and no downstream attenuator can give OSNR back. You'd also be hiding a misconfigured amp behind a layer of compensation — a trap for the next engineer. Half credit for understanding the knobs."
          },
          {
            text: "Raise total gain at ILA-4 to lift the sagging red channels.",
            verdict: "wrong",
            feedback: "ILA-4 amplifies whatever arrives — signal AND noise, so the red channels' OSNR stays poor — while shoving the already-healthy blue channels up toward the nonlinear regime. You'd convert one tilted amp into a band-wide balancing crisis."
          },
          {
            text: "Drop the affected channels to QPSK — it needs less OSNR.",
            verdict: "wrong",
            feedback: "That's capacity surgery to accommodate a misconfigured setpoint — you'd halve throughput on eight channels to avoid typing one correct number into ILA-3. Lower-order modulation is a legitimate lever when the OSNR is genuinely gone; here it's just surrender."
          }
        ]
      },
      {
        prompt: "Tilt restored; the OSA shows a flat band at every monitor point. How do you close this out properly?",
        choices: [
          {
            text: "Verify the full band end-to-end (not just ch 21) — OSNR back near 29.5 dB, pre-FEC near 3e-4 across all channels — then add a post-swap config audit to the amp-replacement runbook.",
            verdict: "correct",
            feedback: "The tilt hurt the whole band, so the whole band gets verified — a fix confirmed only on your own channel is a fix on faith. And the runbook change (diff restored config against commissioned baseline after ANY card swap) retires this fault class permanently. \"Auto-restored from backup\" is a claim, not a verification."
          },
          {
            text: "Confirm channel 21 is back at baseline and close.",
            verdict: "plausible",
            feedback: "Your channel is your responsibility, but seven other wavelengths took the same hit — and if one of them didn't fully recover, this pages someone again at 04:00. Band-wide fault, band-wide verification."
          },
          {
            text: "Schedule a weekly manual tilt check-and-tweak across all five ILAs.",
            verdict: "wrong",
            feedback: "Routine knob-fiddling on a healthy line system ADDS risk — commissioned setpoints plus alarming on deviation is the stable regime. The lesson isn't 'adjust more often'; it's 'verify after changes.' Don't let one bad card swap turn you into a chronic tilt-tweaker."
          }
        ]
      }
    ],
    resolution: "One setpoint restored at ILA-3 and the band snaps back to level: channel 21 returns to 29.4 dB OSNR and 3.1e-4 pre-FEC, and the red-end channels recover right along with it. The \"auto-restore\" turned out to have restored everything except the one parameter with a slope in it. The runbook now says: trust, but diff.",
    lesson: "When many channels degrade with a slope across wavelength, think amplifier gain tilt. The power rung looks nearly fine, the OSNR rung fails, and the OSA is the truth-teller — it shows the spectral shape no per-channel counter can. Flat band, happy band."
  },

  /* ---------------------------------------------------------
     5. TOO-HIGH LAUNCH POWER → NONLINEARITY
     Signature: HIGH Rx power, OSNR fine or better than baseline,
     yet pre-FEC badly degraded. The counterintuitive one.
     --------------------------------------------------------- */
  {
    id: "nonlinearity",
    title: "Too Much of a Bright Thing",
    emoji: "🔥",
    difficulty: 3,
    briefing: "02:27, Monday. Pre-FEC BER alarm on Lightpath — and here's the kicker: Rx power is STRONG. OSNR is BETTER than baseline. Every number your instincts trust is smiling at you while the error counter climbs toward the FEC cliff. Then you read the change log. 23:50, last night: \"Preventive: raised booster output +3 dB to add margin ahead of the holiday change freeze.\" Signed by an engineer who meant well. The pager does not grade on intentions.",
    fault: "Fiber nonlinearity from excess launch power: the booster was raised to +4 dBm/ch against a +1 dBm/ch design, pushing 480 km of G.652.D past the sweet spot. Self- and cross-phase modulation are scrambling the DP-16QAM constellation — a distortion that never shows up on an OSNR readout.",
    telemetry: {
      rxPower: { value: "-5.3 dBm", baseline: "-8.2 dBm", status: "warn" },
      osnr:    { value: "30.4 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "9.1e-3",   baseline: "3.0e-4",   status: "bad" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "Pre-FEC jumped from 3e-4 to 9e-3 within minutes of the 23:50 'add margin' change. Rx power up ~3 dB across the board. OSNR actually improved. The FEC limit is 1.25e-2 and you can see it from here."
    },
    steps: [
      {
        prompt: "Strong Rx power, better-than-baseline OSNR, and the worst pre-FEC you've seen all quarter. Reconcile that.",
        choices: [
          {
            text: "Fiber nonlinearity. Push too much power into 480 km of glass and the fiber itself distorts the waveform — self- and cross-phase modulation smear the constellation without registering as noise on an OSNR readout. High power, clean-looking spectrum, filthy BER.",
            verdict: "correct",
            feedback: "The classic counterintuitive signature, and you nailed it. OSNR only measures signal against ASE noise — nonlinear distortion is the signal mangling ITSELF, so OSNR can improve while the constellation turns to soup. When power is high, OSNR is fine, and BER is terrible, the fiber is telling you it's had too much to drink."
          },
          {
            text: "Receiver overload — -5.3 dBm is awfully close to the top of the window.",
            verdict: "plausible",
            feedback: "Worth a moment — you ARE 0.3 dB from the -5 dBm ceiling, and overload is a real high-power failure mode. But you're still inside the window, and the deeper tell is the mechanism: the pre-FEC step tracks a LAUNCH power change that hits all 480 km of fiber, and every channel on the band degraded together. That points at the glass, not one photodiode."
          },
          {
            text: "The OSNR reading must be wrong — recalibrate the OSA.",
            verdict: "wrong",
            feedback: "The OSNR isn't lying; it's answering a narrower question than you think. It reports signal-to-ASE-noise, and with +3 dB more signal against the same amplifier noise, OSNR SHOULD improve — which it did. The instrument is fine. The waveform is not."
          },
          {
            text: "FEC engine failure on the pluggable — the corrections just stopped keeping up.",
            verdict: "wrong",
            feedback: "The FEC is keeping up heroically — post-FEC is still zero at a pre-FEC of 9.1e-3, which is exactly what it's designed to do below the 1.25e-2 limit. The FEC isn't the fault; it's the only thing standing between this change and a customer-visible outage."
          }
        ]
      },
      {
        prompt: "How do you confirm nonlinearity is the culprit rather than argue about it in the incident channel?",
        choices: [
          {
            text: "Check per-channel launch power at the booster — it'll read ~+4 dBm/ch against the +1 dBm/ch design — and correlate the pre-FEC step exactly with the 23:50 change. Nonlinear penalty scales with launch power; the dose makes the poison.",
            verdict: "correct",
            feedback: "Direct evidence in two reads: the knob is 3 dB above design, and the symptom began the minute the knob moved. Nonlinearity is strongly power-dependent, so cause, mechanism, and timeline all line up. That's a confirmed diagnosis, not a hunch."
          },
          {
            text: "Run a loopback at COLM-2 to isolate Tx versus Rx versus fiber.",
            verdict: "plausible",
            feedback: "Loopback isolation is the right general-purpose move from the bottom of the D5 ladder — but it's the slow path when the change log has already fingerprinted the culprit. Isolation techniques are for when you DON'T know where the fault lives. Here, the timeline is the testimony."
          },
          {
            text: "OTDR the route for a new loss event.",
            verdict: "wrong",
            feedback: "Nothing was lost — power went UP. The OTDR hunts missing decibels, and tonight every decibel is present and causing trouble. You'd certify 480 km of glass as 'intact and currently being overdriven.'"
          }
        ]
      },
      {
        prompt: "Confirmed: +4 dBm/ch at the booster, design says +1. The well-meaning engineer asks: \"But more power means more OSNR means more margin... right?\" Your fix, and your answer?",
        choices: [
          {
            text: "Restore launch to +1 dBm/ch. Launch power is a sweet spot: too low and amplifier noise eats your OSNR; too high and nonlinearity eats your constellation. Past the optimum, every extra dB makes BER worse, not better.",
            verdict: "correct",
            feedback: "The most important curve in line-system engineering: BER versus launch power is a U-shape, and the +1 dBm design point came out of planning tools that computed the bottom of that U for this exact route. 'More margin' lives at the optimum — not to the right of it. Restore design, watch pre-FEC fall back to 3e-4."
          },
          {
            text: "Split the difference — bring it down to +2.5 dBm/ch and see how it looks.",
            verdict: "plausible",
            feedback: "It moves the right knob in the right direction, so BER will improve — but you're navigating a physics curve by vibes. The +1 dBm target isn't a guess to haggle with; it's the planned optimum. Restore the design value first; if the route genuinely needs re-optimization, that's a planning exercise with an OSA, not a 02:45 bisection search."
          },
          {
            text: "Keep the power and drop to QPSK — it's more robust against the distortion.",
            verdict: "wrong",
            feedback: "You'd cut a 400G service's capacity to accommodate a knob someone turned the wrong way twelve hours ago. QPSK is indeed more nonlinearity-tolerant, but the proportionate fix is restoring the setpoint — not re-architecting the wavelength around the mistake."
          },
          {
            text: "Keep the power and enable a stronger FEC to absorb the errors.",
            verdict: "wrong",
            feedback: "There's no stronger FEC to enable — oFEC is already doing heroic work, and the coding scheme is fixed by the OpenZR+ mode both ends agreed on. FEC spends margin; it doesn't mint it. The physics upstream has to be fixed at the source."
          }
        ]
      },
      {
        prompt: "Launch restored to +1 dBm/ch; pre-FEC glides back to 3.0e-4 within the hour. The closeout?",
        choices: [
          {
            text: "Write up the near-miss and get \"launch power changes require optical-planning review\" added to the change policy — this was one bad hour from the FEC cliff.",
            verdict: "correct",
            feedback: "Post-FEC stayed at zero, so nobody outside the team will ever know — which is exactly why the write-up matters. At 9.1e-3 you were a temperature swing away from 1.25e-2 and a real outage. Near-misses are the cheapest tuition there is: pay it by fixing the change policy, not by getting the full-price lesson later."
          },
          {
            text: "Revert confirmed, nothing customer-facing broke — close it quietly, no write-up.",
            verdict: "plausible",
            feedback: "Kind to a colleague, and the revert IS complete — but 'no harm' undersells how close 9.1e-3 was to the 1.25e-2 cliff. Blameless write-ups exist precisely so good engineers with wrong mental models ('more power = more margin') get corrected by documents instead of by outages."
          },
          {
            text: "Set a new alarm at pre-FEC 1.2e-2 so you'll know next time it gets close to the limit.",
            verdict: "wrong",
            feedback: "An alarm at 1.2e-2 fires a rounding error before the cliff edge — that's not early warning, that's a scream mid-fall. Threshold alarms belong well below the limit (you were paged tonight around 9e-3, which worked). The gap between operating pre-FEC and the FEC limit IS your margin; alarm while the gap is still wide."
          }
        ]
      }
    ],
    resolution: "One setpoint reverted: booster back to +1 dBm/ch launch. Pre-FEC descends the nonlinear slope in real time — 9.1e-3, 2e-3, 8e-4, and home at 3.0e-4 — while OSNR ticks down to its familiar 29.5 dB and nobody misses the 'extra.' The change policy gains a sentence, and the well-meaning engineer gains the best one-liner in optical: more light is not more better.",
    lesson: "Launch power lives on a sweet spot: below it, amplifier noise wins; above it, fiber nonlinearity wins. High Rx power + healthy OSNR + terrible pre-FEC is the classic nonlinear signature — the distortion hides from the OSA because the signal is corrupting itself. The design launch power isn't a starting bid; it's the computed bottom of the U."
  },

  /* ---------------------------------------------------------
     6. SLOW MARGIN EROSION / AGING
     Signature: no step change anywhere — smooth multi-week
     drift in pre-FEC and OSNR. The trend IS the diagnostic.
     --------------------------------------------------------- */
  {
    id: "margin-erosion",
    title: "The Slow Leak",
    emoji: "⏳",
    difficulty: 3,
    briefing: "02:00 exactly, Sunday — but for once the pager is polite: \"ADVISORY: LIGHTPATH pre-FEC 90-day trend threshold crossed. No traffic impact.\" You set this alarm yourself three quarters ago, and past-you chose 02:00 as a joke about optical on-call life. Present-you is not laughing, because the trend line is real: pre-FEC has been climbing smoothly for three months. No steps. No events. No maintenance windows to blame. Something out there is quietly wearing out, and it's spending your margin to do it.",
    fault: "Aging pump laser in ILA-4's EDFA: pump bias current has crept up ~40% over the year as the laser weakens, and the amplifier's noise figure has risen ~1.5 dB. Gain setpoint still met, no discrete alarm — just a slow, compounding erosion of OSNR and pre-FEC margin.",
    telemetry: {
      rxPower: { value: "-8.9 dBm", baseline: "-8.2 dBm", status: "ok" },
      osnr:    { value: "27.2 dB",  baseline: "29.5 dB",  status: "warn" },
      preFec:  { value: "5.2e-3",   baseline: "3.0e-4",   status: "warn" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "A smooth 90-day climb: pre-FEC 3e-4 → 5.2e-3, OSNR down 2.3 dB, Rx off just 0.7 dB. No step changes anywhere in the history. The rate is gently accelerating."
    },
    steps: [
      {
        prompt: "No step change, everything drifting slowly over months. What KIND of problem is this?",
        choices: [
          {
            text: "Aging — slow margin erosion. Sudden changes mean events (cuts, dirt, config pushes); gradual drift means something is wearing out or accumulating: an amp pump laser fading, connector creep, plant degradation. The trend itself is the diagnostic.",
            verdict: "correct",
            feedback: "The most important classification in operational optics: sudden versus gradual, straight off the top of the D5 ladder. Nothing 'happened' — something is HAPPENING, continuously. That reframes everything downstream: you're not hunting an event in a timeline, you're hunting a component whose health metrics have drifted from baseline."
          },
          {
            text: "Seasonal temperature effects — fiber loss genuinely does drift with temperature.",
            verdict: "plausible",
            feedback: "A real phenomenon and worth ruling out — buried plant breathes with the seasons. But thermal drift is cyclical and small, and it can't manufacture 2.3 dB of OSNR loss in a monotonic, gently ACCELERATING line through a whole season change. Temperature wobbles; this one marches."
          },
          {
            text: "A very slow fiber cut.",
            verdict: "wrong",
            feedback: "Backhoes are many things, but patient is not one of them. Physical plant events — cuts, crush damage, macro-bends from a shifted tray — announce themselves as steps in the telemetry, not ninety-day glissandos. Gradual means wear, not violence."
          },
          {
            text: "Nothing — post-FEC is zero, so by definition it's fine.",
            verdict: "wrong",
            feedback: "Post-FEC zero means the FEC is silently paying the bill, and the bill is growing. Pre-FEC has climbed 17x toward the 1.25e-2 limit; at the current accelerating rate you'll cross it in weeks — and FEC failure at the limit is abrupt, not graceful. 'Fine' is what margin looks like while it drains."
          }
        ]
      },
      {
        prompt: "Where is the margin going? The signal touches a booster, five ILAs, a preamp, and six spans of fiber. How do you localize it?",
        choices: [
          {
            text: "Walk the per-node telemetry against commissioning baselines: each amp's input/output power, gain, noise figure, and pump health, plus per-span loss from the OSC. Find the element whose numbers have walked away from THEIR baseline.",
            verdict: "correct",
            feedback: "This is why commissioning baselines exist — they turn 'somewhere in 480 km' into a differential diagnosis you can run from your desk. Every element carries its own health record; the aging one will confess in its own telemetry. Free, fast, and it narrows the search before anyone rolls a truck."
          },
          {
            text: "Schedule a maintenance window and OTDR all six spans end to end.",
            verdict: "plausible",
            feedback: "Thorough, and if the telemetry sweep pointed at fiber you'd do exactly this — but it's the expensive move done first. Rx power is only off 0.7 dB while OSNR is down 2.3 dB, which whispers 'noise source' (an amp) rather than 'loss source' (the plant). Read the free data before booking the window."
          },
          {
            text: "Swap the pluggables at both ends and see whether the trend resets.",
            verdict: "wrong",
            feedback: "Swap-and-hope, aimed at the least likely suspects. The transceivers report their own health and it's clean — and a 2.3 dB OSNR decline is a line-system phenomenon, accumulated along the amplifier chain, not something a fresh optic at either end can restore."
          }
        ]
      },
      {
        prompt: "Found it. ILA-4's EDFA still meets its gain setpoint, but its pump-laser bias current has crept up ~40% over the year and its noise figure is up ~1.5 dB. Diagnosis and plan?",
        choices: [
          {
            text: "A dying pump laser — the amp works ever harder for the same gain and gets noisier doing it. Schedule a proactive amp swap in a maintenance window, traffic on protection during the work.",
            verdict: "correct",
            feedback: "Textbook read: rising bias for constant output is a pump laser compensating for its own decline, and the rising noise figure is that decline taxing every wavelength through it. Swapping it on YOUR schedule — Sunday, 04:00, traffic safely elsewhere — is the entire payoff of catching drift early. This is what winning looks like in ops."
          },
          {
            text: "Keep monitoring weekly and swap the amp only when pre-FEC reaches 1e-2.",
            verdict: "plausible",
            feedback: "It respects the trend and avoids an 'unnecessary' window, but it plans to act at the cliff's edge — 1e-2 is a whisker from the 1.25e-2 limit, the drift is ACCELERATING, and end-of-life pump lasers are notorious for failing abruptly rather than fading politely. You'd be converting a planned Sunday swap into a probable 02:00 emergency."
          },
          {
            text: "Raise ILA-4's gain setpoint to buy the OSNR back.",
            verdict: "wrong",
            feedback: "The gain setpoint is already being met — gain was never the problem, noise is. More gain means the failing pump is flogged even harder AND more ASE lands on every channel: worse noise figure, faster death, negative progress on both fronts."
          },
          {
            text: "Drop the wavelength to 8QAM now — lower required OSNR, problem solved.",
            verdict: "wrong",
            feedback: "You'd permanently sacrifice capacity to live with a component you've already diagnosed as dying — and the pump will keep declining until even 8QAM's requirement is threatened. Modulation downshift is a lever for routes that genuinely lack OSNR, not a hospice plan for a replaceable amplifier."
          }
        ]
      },
      {
        prompt: "Amp swapped in Sunday's 04:00 window. OSNR: 29.4 dB. Pre-FEC: 3.1e-4. Nobody outside the team ever noticed anything. What made this a great catch rather than a war story?",
        choices: [
          {
            text: "The pre-FEC BER trend. The gap between operating pre-FEC and the FEC limit IS the link's margin — and you watched that gap shrink and acted while it was still wide. It's the single best early-warning signal in optical operations.",
            verdict: "correct",
            feedback: "Exactly. Pre-FEC BER is the one metric that feels the erosion FIRST, long before post-FEC errors, customer tickets, or hard alarms. Trend it against baseline, alarm on the slope, and you get to fix things on Sunday mornings instead of explaining them on Monday calls. Margin managed proactively is margin that never makes the news."
          },
          {
            text: "Honestly? A bit of luck with the timing.",
            verdict: "plausible",
            feedback: "Charming modesty, but inaccurate — and the inaccuracy matters. You set the 90-day trend alarm three quarters ago; the 'luck' was engineered by past-you. Call it luck in the retro and the org learns nothing; call it the trend-alarm system working as designed and every other link gets one."
          },
          {
            text: "The FEC — it kept correcting the whole time, so nothing was ever really wrong.",
            verdict: "wrong",
            feedback: "The FEC was masking the problem, not fixing it — a slowly failing pump behind a perfectly clean post-FEC counter. That silence is exactly why pre-FEC trend monitoring exists: FEC buys you time to act, and the trend line tells you how much time is left. Crediting the FEC is like crediting the smoke detector's battery for putting out the fire."
          }
        ]
      }
    ],
    resolution: "One aging EDFA swapped at ILA-4 in a quiet Sunday window: OSNR back to 29.4 dB, pre-FEC at 3.1e-4, and the 90-day trend line goes flat as commissioned. The failing pump laser gets a dignified retirement; the trend-threshold alarm gets a commendation in the retro; and the link's margin — the real product of all this work — is restored to a full 3.5 dB.",
    lesson: "Margin erodes quietly. Gradual drift means aging, and the pre-FEC BER trend against baseline is your early-warning gauge — the gap between where it operates and the FEC limit is the margin itself. Watch the slope, localize by comparing every element to ITS commissioning baseline, and fix on your schedule. Proactive Sunday maintenance beats emergency Tuesday heroics, every time."
  }
];

/* ============================================================
   "Read the data, make the call" — 10 rounds, healthy → failed.
   Learner reads the telemetry panel, calls the verdict, and
   picks the right next action (maps to D3/D5).
   ============================================================ */

OPTICAL.callRounds = [

  {
    id: "cr-01",
    context: "Tuesday, 14:00. Routine sweep of Operation Lightpath. The sun is out and the lambdas are flowing.",
    telemetry: {
      rxPower: { value: "-8.3 dBm", baseline: "-8.2 dBm", status: "ok" },
      osnr:    { value: "29.4 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "3.1e-4",   baseline: "3.0e-4",   status: "ok" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "Flat for 45 days. Aggressively unremarkable."
    },
    verdict: "healthy",
    verdictExplain: "Every metric sits within a whisker of its commissioning baseline and the trend is flat: Rx power in the heart of the window, OSNR carrying its full 3.4 dB of margin over the 26 dB requirement, pre-FEC right at its healthy 3e-4 operating point. This is what the D3 ladder looks like when every rung passes.",
    action: {
      choices: [
        {
          text: "Log the sweep and move on. No action needed.",
          correct: true,
          feedback: "Correct — and it's a real skill, not a cop-out. A healthy link needs exactly zero adjustments; every unnecessary change to a working system is a fresh chance to break it. Recognizing 'healthy' confidently is what lets you spend your attention where the trends are actually moving."
        },
        {
          text: "Nudge the booster up 0.5 dB to bank a little extra margin.",
          correct: false,
          feedback: "Resist! The +1 dBm/ch launch target is the computed sweet spot — 'extra' power past it buys you nonlinear penalty, not margin. Chasing improvements on a healthy link is how the best-intentioned outages begin."
        },
        {
          text: "Schedule a preventive connector cleaning across all sites.",
          correct: false,
          feedback: "Preventive sounds virtuous, but every mate/demate cycle on a healthy connector is a new contamination opportunity — you'd be manufacturing the very fault you're preventing. Clean connectors when inspection or telemetry gives you a reason."
        }
      ]
    }
  },

  {
    id: "cr-02",
    context: "Thursday, 03:15. A newly tuned alert wakes you for a 0.3 dB Rx power dip. The alert is very proud of itself.",
    telemetry: {
      rxPower: { value: "-8.5 dBm", baseline: "-8.2 dBm", status: "ok" },
      osnr:    { value: "29.2 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "3.4e-4",   baseline: "3.0e-4",   status: "ok" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "A gentle daily wobble of ±0.3 dB tracking outside temperature. The 90-day average: perfectly flat."
    },
    verdict: "healthy",
    verdictExplain: "This is diurnal breathing, not degradation: buried fiber and outdoor plant expand and contract with temperature, so a small cyclical wobble around a flat long-term average is normal physics. Every value is comfortably inside its window, and — the key tell — the multi-week average isn't going anywhere.",
    action: {
      choices: [
        {
          text: "Tune the alert threshold to sit outside the normal diurnal band, and note the pattern in the runbook.",
          correct: true,
          feedback: "Right — the fault here is in the alerting, not the optics. Alarms that page humans at 03:15 for normal thermal wobble train everyone to ignore alarms, which is how the real one gets missed. Thresholds belong outside the noise floor; the runbook note saves the next on-call the same lesson."
        },
        {
          text: "Roll a technician to re-terminate the connectors — the dip must be coming from somewhere.",
          correct: false,
          feedback: "You'd be dispatching a human to fix the weather. A cyclical ±0.3 dB that tracks temperature and averages flat has no connector to blame — and re-terminating healthy connectors introduces real risk to chase a phantom."
        },
        {
          text: "Open a degradation ticket with the fiber provider.",
          correct: false,
          feedback: "The provider will (politely) point at the flat 90-day average and close it. Degradation means a trend going somewhere; this one is going in a circle, on schedule, with the sun. Save the ticket for when the average moves."
        }
      ]
    }
  },

  {
    id: "cr-03",
    context: "Monday, 10:00. Weekly trend review, coffee in hand. One line on the dashboard has developed... ambition.",
    telemetry: {
      rxPower: { value: "-8.4 dBm", baseline: "-8.2 dBm", status: "ok" },
      osnr:    { value: "28.9 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "9.5e-4",   baseline: "3.0e-4",   status: "warn" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "Pre-FEC has tripled over three weeks — a smooth curve, no step changes. Everything else near baseline."
    },
    verdict: "degrading",
    verdictExplain: "Every absolute value still passes its gate — and that's exactly why the trend matters. Pre-FEC tripling on a smooth curve means margin is eroding from some slow cause (aging amp, creeping loss), and the D3 ladder's fifth rung — 'are 1 through 4 stable over time?' — just failed. Degrading, caught early. This is the system working.",
    action: {
      choices: [
        {
          text: "Open a proactive investigation: compare per-amp and per-span telemetry against commissioning baselines this week.",
          correct: true,
          feedback: "The right energy level: urgent enough to start now, calm enough to do it properly. With pre-FEC at 9.5e-4 against a 1.25e-2 limit, you have real margin and therefore real time — spend it localizing which element has drifted from ITS baseline, and fix it in a planned window."
        },
        {
          text: "Drain traffic to protection immediately and start emergency troubleshooting.",
          correct: false,
          feedback: "That's a failed-link response to a degrading-link signal. You're an order of magnitude below the FEC limit with zero post-FEC errors — draining now spends an emergency's worth of risk and disruption on a problem that's offering you weeks to solve it well."
        },
        {
          text: "Absolute values are all within limits — file it and recheck at next month's review.",
          correct: false,
          feedback: "The absolute values are fine TODAY; the slope is the warning. A smooth tripling in three weeks, left alone for a month, is how 'degrading' graduates into a 02:00 page. The whole point of trend review is acting while it's still cheap."
        }
      ]
    }
  },

  {
    id: "cr-04",
    context: "Friday, 02:52. The pager uses its outdoor voice: POST-FEC ERRORS on Lightpath. Customers can feel this one.",
    telemetry: {
      rxPower: { value: "-11.7 dBm", baseline: "-8.2 dBm", status: "bad" },
      osnr:    { value: "26.2 dB",   baseline: "29.5 dB",  status: "bad" },
      preFec:  { value: "1.4e-2",    baseline: "3.0e-4",   status: "bad" },
      postFec: { value: "2.7e-8 — errored frames", baseline: "0", status: "bad" },
      trend:   "Sharp degradation over the last 20 minutes and still worsening. Rx power sliding toward the window floor."
    },
    verdict: "failed",
    verdictExplain: "Pre-FEC at 1.4e-2 has crossed the ~1.25e-2 FEC limit, so the code can no longer clean the errors — and post-FEC errors are, by definition, traffic-affecting. Rx power is nearly at the -12 dBm floor and still falling. This isn't a margin conversation anymore; the link has failed and customers are taking the hit in real time.",
    action: {
      choices: [
        {
          text: "Drain traffic to the protection path FIRST, then troubleshoot the optical layer without customers on board.",
          correct: true,
          feedback: "Order of operations is everything once post-FEC errors appear: protect the service, then fix the physics. Every minute of troubleshooting with traffic on a failing link is customer pain; every minute after the drain is just engineering. Restore first, root-cause second."
        },
        {
          text: "Start the OTDR and connector inspections immediately — customers can ride it out while you find the fault fast.",
          correct: false,
          feedback: "Right tools, fatal sequencing. The link is actively erroring customer traffic and still worsening — diagnostics can wait ninety seconds for a drain; the customers shouldn't wait on your diagnostics. Post-FEC errors always mean: service first."
        },
        {
          text: "Reboot the router — clear the errored state and see if it re-converges clean.",
          correct: false,
          feedback: "The errors aren't state; they're physics. Rx power at -11.7 dBm and pre-FEC past the FEC limit will greet the rebooted router exactly as they left it — except you'll have added a hard outage on top of the degradation and erased useful telemetry history doing it."
        }
      ]
    }
  },

  {
    id: "cr-05",
    context: "Wednesday, 09:05. Overnight, remote hands performed 'cable management' at AURA-1. The telemetry has opinions about their work.",
    telemetry: {
      rxPower: { value: "-10.7 dBm", baseline: "-8.2 dBm", status: "warn" },
      osnr:    { value: "27.9 dB",   baseline: "29.5 dB",  status: "warn" },
      preFec:  { value: "1.3e-3",    baseline: "3.0e-4",   status: "warn" },
      postFec: { value: "0",         baseline: "0",        status: "ok" },
      trend:   "A clean 2.5 dB Rx power step at 01:37 — flat before, flat (at the new lower level) after."
    },
    verdict: "degrading",
    verdictExplain: "A sharp step, timed to the minute against physical work at a site, is the signature of a discrete plant event — almost always a disturbed, dirtied, or badly reseated connector. The link still has margin (post-FEC clean, pre-FEC an order of magnitude under the limit), so it's degraded rather than failed — but it's running 2.5 dB closer to the edge than it was at midnight.",
    action: {
      choices: [
        {
          text: "Send someone to inspect-and-clean the connectors that were handled — a sudden Rx step right after physical work is the #1 pattern in the book.",
          correct: true,
          feedback: "Pattern matched. The work log tells you the site, the timestamp tells you the cause, and the #1-real-cause statistics tell you it's a connector. Scope the endfaces on the touched ports, clean, re-inspect, reconnect — and expect the 2.5 dB back within the hour."
        },
        {
          text: "Raise the preamp gain 2.5 dB to restore Rx power to baseline.",
          correct: false,
          feedback: "That erases the SYMPTOM from the dashboard while the lossy, likely-reflective connector stays in the plant — now invisible AND unfixed, with extra amplifier noise added to every channel as the price of hiding it. Restore lost decibels at the point of loss, not at the next amp."
        },
        {
          text: "Watch it for a week — if it degrades further, then investigate.",
          correct: false,
          feedback: "A step change has already told you what and where; waiting adds information you don't need at margin you'd rather keep. Meanwhile a marginal connector sits in the path, one thermal cycle or nudge away from turning this into a real outage. Steps get investigated same-day."
        }
      ]
    }
  },

  {
    id: "cr-06",
    context: "Saturday, 04:44. All quiet. Too quiet — the kind of quiet where a telemetry panel has simply stopped having numbers in it.",
    telemetry: {
      rxPower: { value: "LOS (< -40 dBm)", baseline: "-8.2 dBm", status: "bad" },
      osnr:    { value: "unreadable — no signal", baseline: "29.5 dB", status: "bad" },
      preFec:  { value: "no lock", baseline: "3.0e-4", status: "bad" },
      postFec: { value: "no frames", baseline: "0", status: "bad" },
      trend:   "Vertical cliff at 04:41. OSC down on span 2 (ILA-1 → ILA-2); every other span reporting normal."
    },
    verdict: "failed",
    verdictExplain: "LOS — no light at all — plus a dead OSC on exactly one span while the rest of the line reports healthy: the fiber itself is broken on span 2. The out-of-band supervisory channel dying alongside the payload is the localizer; nothing that isn't the shared glass can silence both. Hard down, and no amount of cleaning or reseating will change it.",
    action: {
      choices: [
        {
          text: "OTDR the dead span for distance-to-fault and get the splice dispatch moving.",
          correct: true,
          feedback: "The only move that shortens this outage. In a cut, the OTDR's distance-to-fault reading is the single most valuable number you can produce — it's the difference between 'dig somewhere along 80 km' and 'dig here.' Fire the trace, convert optical km to route location, dispatch."
        },
        {
          text: "Clean and inspect the connectors at both end sites.",
          correct: false,
          feedback: "A dirty connector attenuates; it does not assassinate an entire span including its independent OSC. The end-site connectors are 100+ km from where the evidence points. Cleaning is the #1 fix for LOSS, not for LOS-with-a-dead-span."
        },
        {
          text: "Replace the pluggables at both ends — total signal loss could be total transceiver failure.",
          correct: false,
          feedback: "Two transceivers at different sites failing in the same second would be remarkable; both failing in a way that also kills a mid-route span's supervisory channel is impossible — the OSC never touches your pluggables. The pattern says glass, in span 2, and the OTDR will tell you exactly where."
        }
      ]
    }
  },

  {
    id: "cr-07",
    context: "Tuesday, 16:20. Spot-check after last week's channel-balancing work. Someone was generous with the VOA settings.",
    telemetry: {
      rxPower: { value: "-5.6 dBm", baseline: "-8.2 dBm", status: "warn" },
      osnr:    { value: "30.1 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "2.8e-4",   baseline: "3.0e-4",   status: "ok" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "Stable since the rebalance. Rx power sits 0.6 dB below the -5 dBm overload ceiling and holds steady."
    },
    verdict: "healthy",
    verdictExplain: "Every gate passes: Rx inside the window, OSNR above baseline, pre-FEC actually better than the commissioned operating point, trend stable. That's a healthy verdict — with an asterisk worth reading aloud. Rx power is parked 0.6 dB from the overload ceiling, which means the link is healthy but has spent most of its high-side headroom. Healthy and worth a note are not contradictions.",
    action: {
      choices: [
        {
          text: "Pass it as healthy, but flag the thin overload headroom for the balancing team to re-trim at the next maintenance window.",
          correct: true,
          feedback: "Nuance handled correctly. Nothing is wrong today — but the Rx window has TWO edges, and 0.6 dB of headroom means a modest upstream change could push you into receiver overload. A planned re-trim toward the -8.2 dBm baseline restores symmetric margin without any of the risk of touching it live on a Tuesday afternoon."
        },
        {
          text: "Fail the check — Rx power that high is an overload problem.",
          correct: false,
          feedback: "-5.6 dBm is inside the -12 to -5 dBm window, and the error rates agree: pre-FEC is better than baseline. 'Near the edge' and 'over the edge' are different verdicts — call this failed and you teach the org that green dashboards mean nothing."
        },
        {
          text: "Add a 3 dB pad at the receiver right now to restore headroom.",
          correct: false,
          feedback: "An uncoordinated physical change to a live, healthy production link, mid-afternoon, to fix a problem that isn't occurring — that's how healthy links stop being healthy. The instinct (restore headroom) is right; the venue is a change-managed maintenance window, and the cleaner fix is re-trimming the VOAs that caused it."
        }
      ]
    }
  },

  {
    id: "cr-08",
    context: "Thursday, 02:58. Second pre-FEC alarm this week. The band's red-end channels have started a support group.",
    telemetry: {
      rxPower: { value: "-8.6 dBm", baseline: "-8.2 dBm", status: "ok" },
      osnr:    { value: "26.5 dB",  baseline: "29.5 dB",  status: "bad" },
      preFec:  { value: "6.8e-3",   baseline: "3.0e-4",   status: "warn" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "OSNR has shed 3 dB over ten days. Neighboring channels at the red end of the band are worse off than the blue end."
    },
    verdict: "degrading",
    verdictExplain: "Still error-free after FEC, so not failed — but the OSNR margin is nearly spent: 26.5 dB against a 26 dB requirement leaves half a decibel where commissioning left 3.5. The D3 ladder pinpoints it: power passes, OSNR fails. And the slope across the band — red channels worse than blue — is the classic fingerprint of an amplifier gain/tilt problem, not a point loss.",
    action: {
      choices: [
        {
          text: "Get an OSA capture and per-ILA telemetry tonight — you're 0.5 dB of OSNR from real trouble; find the leaning amplifier before it finds you.",
          correct: true,
          feedback: "Right urgency, right instrument. Rx power near baseline rules out loss; a wavelength-sloped OSNR decline indicts the amplifier chain, and the OSA's power-vs-wavelength view will show exactly which node's output is tilted. With 0.5 dB of margin left, 'tonight' is the correct timeline — this is degrading on a schedule that ends soon."
        },
        {
          text: "Hold it for the weekly trend review — post-FEC is still clean.",
          correct: false,
          feedback: "The margin math says otherwise: 3 dB lost in ten days with 0.5 dB remaining doesn't survive to the weekly review. Post-FEC zero tells you the FEC hasn't lost yet, not that it's winning — the OSNR trend says it loses this week."
        },
        {
          text: "Drop the channel to QPSK tonight — it needs far less OSNR and buys instant margin.",
          correct: false,
          feedback: "It would buy margin — by cutting a 400G service's capacity in half to accommodate a fault you haven't even localized yet, via a reconfiguration that is very much not hitless. Modulation downshift is the lever when a route PERMANENTLY lacks OSNR; this route had 3.5 dB of margin ten days ago and can have it again once you fix the amp."
        }
      ]
    }
  },

  {
    id: "cr-09",
    context: "Sunday, 01:12. A pluggable swap at COLM-2 just 'completed successfully,' says the ticket. The wavelength was not consulted.",
    telemetry: {
      rxPower: { value: "-8.3 dBm", baseline: "-8.2 dBm", status: "ok" },
      osnr:    { value: "29.4 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "no lock — BER unmeasurable", baseline: "3.0e-4", status: "bad" },
      postFec: { value: "no frames", baseline: "0", status: "bad" },
      trend:   "Power and OSNR steady straight through the swap window. Zero frames since the new optic went in at 00:58."
    },
    verdict: "failed",
    verdictExplain: "No lock and no frames means no traffic — a failed link, full stop, even though the optical physics is immaculate. And that contradiction IS the diagnosis: when the light arrives at baseline power with baseline OSNR and the DSP still won't lock, the two ends aren't speaking the same waveform. Perfect photons, incompatible provisioning — the classic post-swap config mismatch.",
    action: {
      choices: [
        {
          text: "Diff the provisioning between the two ends — modulation, FEC, baud, frequency. The new optic almost certainly booted with factory defaults.",
          correct: true,
          feedback: "The telemetry already did your fault isolation: good power and OSNR acquit the fiber, the connectors, and the amplifier chain simultaneously, leaving only the configuration contract between the modems. Fresh optics ship speaking factory-default (often 400ZR C-FEC); your link speaks OpenZR+ oFEC DP-16QAM. Ninety seconds of diffing beats hours of anything else."
        },
        {
          text: "OTDR the route — something must have happened to the fiber during the window.",
          correct: false,
          feedback: "Rx power held at -8.3 dBm through the entire window — the fiber is delivering every expected decibel and the trace will say exactly that. When power and OSNR are at baseline, the plant has an alibi; spend the hour on the config, not on certifying healthy glass."
        },
        {
          text: "The new pluggable is clearly bad — RMA it and reinstall the original.",
          correct: false,
          feedback: "A faulty optic usually announces itself with module or laser alarms — not baseline-perfect Rx reporting paired with a polite refusal to lock. Rolling back 'works' only because the old optic carries the right config; you'd be shipping a healthy unit back to the vendor and leaving the real lesson (verify provisioning after every swap) unlearned."
        }
      ]
    }
  },

  {
    id: "cr-10",
    context: "Monday, 08:40. Post-change review: Saturday's window included a launch-power increase 'for margin.' You have been asked to admire the results.",
    telemetry: {
      rxPower: { value: "-6.0 dBm", baseline: "-8.2 dBm", status: "warn" },
      osnr:    { value: "30.6 dB",  baseline: "29.5 dB",  status: "ok" },
      preFec:  { value: "4.9e-3",   baseline: "3.0e-4",   status: "warn" },
      postFec: { value: "0",        baseline: "0",        status: "ok" },
      trend:   "Pre-FEC up 16x since Saturday's launch-power change. OSNR up 1.1 dB over the same window. These two facts are related."
    },
    verdict: "degrading",
    verdictExplain: "Read the paradox: power up, OSNR up, errors up 16x. That combination has exactly one common author — fiber nonlinearity. The raised launch power pushed 480 km of glass past its sweet spot, and the resulting self- and cross-phase distortion corrupts the constellation without appearing as noise on any OSNR readout. The link still corrects clean (post-FEC zero), so it's degrading — but it's degrading because of a change someone called an improvement.",
    action: {
      choices: [
        {
          text: "Roll back launch power to the +1 dBm/ch design value and verify pre-FEC returns to ~3e-4.",
          correct: true,
          feedback: "The design launch power is the computed bottom of the BER-vs-power curve for this route — Saturday's change moved the link up the nonlinear side of it. Revert the knob, watch pre-FEC descend back to baseline, and file the finding: past the sweet spot, every 'extra' dB of launch is a withdrawal from margin, not a deposit."
        },
        {
          text: "Keep the change — OSNR improved by 1.1 dB, so it's clearly working.",
          correct: false,
          feedback: "OSNR is the seductive wrong scoreboard here. It only measures signal against amplifier noise, and more launch power will always flatter it — while the nonlinear distortion it causes shreds the actual constellation. The link's real product is error-free bits, and the bit-error metric got 16x worse. Judge changes by BER, not by OSNR vanity metrics."
        },
        {
          text: "Add attenuation at the receiver to bring Rx power back toward -8.2 dBm.",
          correct: false,
          feedback: "A pad at the receiver treats the number, not the physics: the nonlinear damage accumulates INSIDE the fiber along all 480 km, so by the time light reaches your attenuator the constellation is already scrambled. Rx pads solve receiver overload; nonlinearity is only ever solved where it's created — at launch."
        }
      ]
    }
  }
];
