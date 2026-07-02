# Optical Process — Training Knowledge Base

## For an app that teaches optical engineers: the process, the components, the decisions, and the data at each stage

*Structured so each stage can become an app screen/module. Data ranges are **typical/illustrative** — real thresholds are vendor- and system-specific and should be validated against equipment specs before use in production training.*

## How to read this doc (data model for the app)

Every stage is described with the same five fields, so the app can render them consistently:

| Field | Meaning |
| --- | --- |
| **Purpose** | Why this stage exists / the goal |
| **Components & tools** | What hardware/software/instruments are involved |
| **Inputs (data in)** | What you receive/know entering the stage |
| **Decisions** | The calls you make here + the criteria that drive them |
| **Data out + gates** | What you measure, typical ranges, and pass/fail gates to advance |

A natural app object model: `Stage { id, purpose, components[], inputs[], decisions[{question, options, criteria}], metrics[{name, unit, typicalRange, passGate}], failureModes[] }`.

# PART A — The optical process as a pipeline

The end-to-end flow from "we need capacity" to "it's carrying traffic and monitored." Each box is a stage detailed in Part C.

1. Demand & capacity planning
2. Design / engineering package
3. Fiber sourcing & delivery            ← (upstream partner; Network Investments world)
4. Site survey & fiber characterization
5. Link budget & optics/amplification planning
6. Equipment install & commissioning
7. Line-system turn-up & optical power balancing
8. Optical acceptance testing
9. Wavelength / service turn-up
10. IP / service validation
11. Migration / cutover
12. Acceptance & operational handoff
13. Operate & monitor   ⇄   14. Troubleshoot / fault isolation (on alarm)

**Two layers run in parallel throughout:** the **optical (photonic) layer** (light, wavelengths, power, OSNR) and the **IP layer** (routers, circuits, BGP/IS-IS). In modern IP-over-DWDM (coherent ZR pluggables in the router) these layers converge, which is a core decision/operability theme (see Part D).

# PART B — Components reference (what each is + the data it produces)

Think of these as the "parts bin" the app can let a learner inspect.

### Transmit/receive & IP interface

| Component | Role | Data it produces / consumes |
| --- | --- | --- |
| **Router / switch** | IP layer; where circuits (BGP/IS-IS/MPLS-SR) live | Interface up/down, traffic counters; in IPoDWDM also hosts optical telemetry |
| **Coherent pluggable (400ZR / OpenZR+ / 800ZR/ZR+)** | Puts a DWDM wavelength directly in the router (IPoDWDM); the modern "line side" | Tx power, Rx power, OSNR, pre-/post-FEC BER, CD, laser freq, modulation/FEC config |
| **Transponder / muxponder** | O-E-O: converts grey client → colored line wavelength (traditional transport) | Same optical metrics; muxponder also aggregates multiple clients |

### Optical line system (OLS)

| Component | Role | Data it produces / consumes |
| --- | --- | --- |
| **Mux / Demux (AWG)** | Combines many λ onto one fiber / splits them out | Per-channel presence, insertion loss |
| **ROADM (with WSS)** | Software add/drop/pass-through of wavelengths; degrees = directions | Per-λ power, blocked/passed state, WSS attenuation, node degree |
| **EDFA (booster / preamp / in-line ILA)** | Amplifies the whole band optically (no O-E-O) | Gain (dB), tilt, output power, input power, noise figure |
| **Raman amplifier** | Distributed gain injected into the fiber itself; low noise on long spans | Pump power, on/off gain, safety interlocks |
| **VOA (variable optical attenuator)** | Trims per-channel power for balancing | Attenuation setpoint |
| **OSC (optical supervisory channel)** | Out-of-band management/telemetry between OLS nodes | Node reachability, alarms, spans health |

### The fiber plant

| Component | Role | Data |
| --- | --- | --- |
| **Optical fiber (G.652.D standard SMF; G.654.E large-area long-haul)** | The medium | Length, attenuation/km, CD, PMD, splice/connector events |
| **Patch panels / cross-connects** | Physical interconnection points | Port mapping, polarity, LOA/CFA records |

### Test & control instruments (these generate the "data at each stage")

| Instrument | Measures | Output |
| --- | --- | --- |
| **OTDR** (Optical Time-Domain Reflectometer) | Backscatter along the fiber | Per-event splice/connector loss, reflectance, attenuation/km, **distance-to-fault**, total length ("fiber map") |
| **OLTS / light source + power meter** | End-to-end insertion loss at operating λ | Total link loss (Tier-1 certification number) |
| **OSA** (Optical Spectrum Analyzer) | Power vs wavelength across the band | Per-channel power, **OSNR**, spectral shape |
| **Optical power meter** | Absolute optical power at a point | dBm |
| **VFL / inspection scope** | Short-fiber faults / connector cleanliness | Visual fault, endface image |
| **BERT** (Bit Error Rate Tester) | Injected traffic error rate | BER, error-free seconds |
| **NMS / controller / GNPy planning** | Manages OLS, models the link | Provisioned state, predicted OSNR/reach, alarms |

# PART C — Stage-by-stage: components, decisions, and data

### Stage 1 — Demand & capacity planning

- **Purpose:** decide how much capacity is needed between which sites, by when.
- **Components & tools:** capacity models, traffic forecasts, network inventory (source-of-truth systems).
- **Inputs:** projected traffic (Tbps), latency budget, growth trajectory, availability/SLA target, budget.
- **Decisions:** *How much capacity? By when? Build ahead of demand?* → Criteria: forecast growth vs. lead times (fiber build can take 12+ months, so pre-build metro rings and reserve spectrum).
- **Data out + gates:** target Tbps + latency budget + in-service date. **Gate:** approved capacity requirement.

### Stage 2 — Design / engineering package

- **Purpose:** turn the requirement into an engineered, buildable plan.
- **Components & tools:** GNPy/optical-planning tools, rack elevations, BOM, route maps.
- **Inputs:** route + distance, fiber availability, target capacity, equipment catalog.
- **Decisions:**
  - **Optic & modulation choice** (see Part D decision tree) — distance + capacity drive FR vs LR vs ZR+DWDM and QPSK vs 16QAM vs 64QAM.
  - **Amplification plan** — do spans need EDFA? Raman? intermediate ILA huts?
  - **Grid/channel plan** — 50 GHz vs 75 GHz vs flexgrid; C-band only vs C+L.
  - **Protection** — optical-layer protection switching vs IP-layer protection.
- **Data out + gates:** engineering package (route, optics, amp plan, channel plan, power/loss budget, expected OSNR, patch plan, test plan). **Gate:** design review approved; predicted OSNR clears the modulation's requirement with margin.

### Stage 3 — Fiber sourcing & delivery *(upstream partner hand-off)*

- **Purpose:** get the physical fiber commercialized and delivered.
- **Components & tools:** fiber providers, IRU/lease contracts, construction/splicing.
- **Inputs:** route strategy, diversity/latency requirements.
- **Decisions:** *Which provider? Dark fiber vs lit? IRU vs lease? Diversity path?* → cost, availability, diversity, delivery date.
- **Data out + gates:** **fiber delivery package** — fiber pair IDs, LOA/CFA (Letter of Authorization / Connecting Facility Assignment), demarcation points, route info, provider test results. **Gate:** fiber accepted/handed to deployment (ENS).

### Stage 4 — Site survey & fiber characterization

- **Purpose:** confirm the physical path is what you think it is before lighting anything.
- **Components & tools:** **OTDR, OLTS/power meter**, inspection scope; the fiber plant.
- **Inputs:** delivered fiber pair, demarc, engineering package.
- **Decisions:**
  - *Is the fiber good enough to light?* → compare measured loss to the design/link-budget allowance.
  - *Tier-1 vs Tier-2 testing?* → OLTS for end-to-end certification, OTDR to diagnose events.
  - *Any event to fix first?* (bad splice, dirty/reflective connector) before proceeding.
- **Data out + gates:** OTDR trace (per-event loss, reflectance, distance-to-fault, total length), OLTS end-to-end insertion loss, CD/PMD estimate. **Gate:** measured span loss ≤ budgeted loss (with margin); no out-of-spec events.
  - *Typical references:* SMF attenuation ~**0.2 dB/km** @1550 nm; connector loss ~**0.3–0.5 dB**; splice ~**0.1 dB**; a "good" connector reflectance is very low (e.g., APC < ~-60 dB).

### Stage 5 — Link budget & optics/amplification finalization

- **Purpose:** confirm the chosen optics close the link with the *measured* plant.
- **Components & tools:** planning tool, measured Stage-4 data.
- **Inputs:** measured span loss, route length, target capacity.
- **Decisions:**
  - *Does the chosen ZR/optic close the link with margin?* If not → lower-order modulation (more reach, less capacity) or add amplification.
  - *Amplifier siting/gain* — booster + preamp; ILA needed? (terrestrial spans typically ~**80–100 km** between amp sites; beyond ~**150 km** total you generally need intermediate amplification).
- **Data out + gates:** finalized power/loss budget with **margin** held for aging/repairs/temperature; predicted receive OSNR. **Gate:** predicted OSNR ≥ required OSNR + margin.

### Stage 6 — Equipment install & commissioning

- **Purpose:** rack, cable, power, and bring the OLS to a known-good baseline.
- **Components & tools:** amps, ROADMs/WSS, mux/demux, pluggables; racks/power/grounding.
- **Inputs:** engineering package, patch plan, site readiness.
- **Decisions:** *Install order; cross-connect/patch correctness (Tx/Rx polarity, correct fiber pair); is the site ready (power, cooling, mgmt access)?*
- **Data out + gates:** as-built patch records, device inventory, mgmt/OSC reachability. **Gate:** all nodes visible to NMS; power-on self-tests pass; cabling verified.

### Stage 7 — Line-system turn-up & optical power balancing ⭐ (core skill)

- **Purpose:** light the line system and get every wavelength to the right power/OSNR.
- **Components & tools:** EDFAs/Raman, ROADM/WSS, VOAs, **OSA**, power meter, NMS.
- **Inputs:** commissioned OLS, channel plan.
- **Decisions:**
  - *Set amplifier gain and tilt* so the band is flat across wavelengths.
  - *Set per-channel power (VOAs)* so each λ arrives at target level → uniform OSNR.
  - *Launch power* — high enough for OSNR, low enough to avoid fiber nonlinearity (the sweet spot).
- **Data out + gates:** per-channel power (dBm), amplifier gain/tilt, per-channel OSNR. **Gate:** all channels within power target; OSNR ≥ requirement across the band.
  - *Typical references:* EDFA gain ~**15–25 dB**; per-channel launch often around **0 to +1 dBm/ch** (system-dependent); nonlinear penalties climb if launch is too high.

### Stage 8 — Optical acceptance testing

- **Purpose:** prove the link meets engineered targets before it carries traffic.
- **Components & tools:** OSA, coherent receiver telemetry, BERT.
- **Inputs:** balanced line system, provisioned wavelength.
- **Decisions:** *Does it pass? Soak long enough? Protection switching works?*
- **Data out + gates:** per-channel **power, OSNR, pre-FEC BER, post-FEC BER, Q-factor**, plus a **soak/BER test** over hours/days and a protection-switch test. **Gate:** all metrics meet targets with margin; error-free soak.
  - *Typical references:* **pre-FEC BER** operates "bad" (~10⁻² to 10⁻³) and is cleaned by FEC; **post-FEC BER** target ~10⁻¹⁵ (traffic-affecting above ~10⁻¹²). Required **OSNR** rises with modulation order (QPSK lowest, 64QAM highest).

### Stage 9 — Wavelength / service turn-up

- **Purpose:** provision the actual λ/circuit and tune the coherent optic.
- **Components & tools:** coherent pluggable/transponder, NMS.
- **Inputs:** accepted line system.
- **Decisions:** *Correct frequency/λ? Correct modulation/FEC/baud, matched both ends?*
- **Data out + gates:** Rx power, OSNR, pre-/post-FEC BER, laser frequency, alarms. **Gate:** link up, error-free, margin confirmed.

### Stage 10 — IP / service validation

- **Purpose:** confirm the circuit works at the IP/service layer.
- **Components & tools:** routers, test sets.
- **Inputs:** turned-up wavelength.
- **Decisions:** *Routing adjacency healthy? Throughput/latency/MTU/loss within spec?*
- **Data out + gates:** BGP/IS-IS adjacency state, RFC 2544/Y.1564 traffic test, latency, packet loss, MTU. **Gate:** service test passes.

### Stage 11 — Migration / cutover

- **Purpose:** move live traffic onto the new path safely.
- **Components & tools:** IP reroute / optical protection, change-management tooling.
- **Inputs:** validated new path, current traffic.
- **Decisions:**
  - *Hitless or maintenance window?* → Hitless if spare capacity exists (shift via IP reroute/optical protection, <50 ms); else scheduled window.
  - *Go/No-Go* — see Part D.
  - *Rollback trigger* — pre-defined health thresholds.
- **Data out + gates:** pre/post-cutover metrics, traffic continuity. **Gate:** traffic on new path, health confirmed, old path reclaimed (each circuit moved **at most once**).

### Stage 12 — Acceptance & operational handoff

- **Purpose:** hand a documented, monitored service to operations.
- **Components & tools:** inventory/SOT systems, monitoring/alerting, runbooks.
- **Inputs:** cutover-complete circuit.
- **Decisions:** *Is documentation complete? Monitoring thresholds set?*
- **Data out + gates:** as-builts, test records, inventory update, monitoring thresholds, runbook. **Gate:** ops accepts.

### Stage 13 — Operate & monitor (continuous)

- **Purpose:** keep the link healthy; catch degradation early.
- **Components & tools:** streaming telemetry (gNMI), NMS, dashboards/alerts.
- **Inputs:** live link telemetry.
- **Decisions:** *Is margin eroding? Trend action needed before it drops traffic?*
- **Data out + gates:** trended Rx power, OSNR, **pre-FEC BER trend** (the early-warning signal), amplifier health, temperature.
  - *Key concept:* watch **pre-FEC BER trend** — a slow climb toward the FEC limit means margin is eroding; fix proactively before post-FEC errors appear.

### Stage 14 — Troubleshoot / fault isolation (on alarm)

- **Purpose:** find and fix a degraded/down link. (Full decision tree in Part D.)
- **Components & tools:** telemetry, OTDR, OSA, power meter, inspection scope, loopbacks.
- **Data:** compare current metrics to the commissioning **baseline**; isolate optical vs IP, and Tx vs fiber vs Rx.

# PART D — Decision frameworks (the "how to make a decision" engine)

These are the app's interactive decision tools. Each is a decision tree the learner can walk.

### D1 — Choose the optic & modulation (by distance + capacity)

```
Distance?
 ├─ ≤ ~3 km ....... FR pluggable (grey/short-reach)
 ├─ ≤ ~10 km ...... LR pluggable
 └─ > 10 km ....... ZR/ZR+ coherent + DWDM
        Capacity vs reach (pick modulation):
          long-haul / need reach  → DP-QPSK  (robust, less capacity)
          regional/metro          → DP-8QAM / DP-16QAM
          short DCI / max capacity→ DP-16QAM / 64QAM (needs highest OSNR)
        Beyond ~150 km total → add intermediate amplification (ILA huts)
```

Rule of thumb: **lower-order modulation = more reach, less capacity; higher-order = more capacity, less reach.** Higher order needs higher OSNR.

### D2 — Amplification decision

```
Span loss / reach?
 ├─ short, budget closes unamplified → no amp
 ├─ moderate → EDFA (booster + preamp)
 └─ long / high-loss / OSNR-limited → add Raman (distributed, low noise) and/or ILA sites
```

Watch: launch power sweet spot (too low = poor OSNR; too high = nonlinear penalty)

### D3 — "Is the link healthy?" (assessment ladder)

Check in this order; each explains the next:

1. Rx optical power  → in expected range? (too low = loss/bend; too high = overload)
2. OSNR              → ≥ required for the modulation + margin?
3. Pre-FEC BER       → comfortably below the FEC correction limit? (that's your margin)
4. Post-FEC BER      → error-free? (any post-FEC errors = traffic-affecting, urgent)
5. Trend             → are 1–4 stable over time, or eroding?

### D4 — Go / No-Go for cutover

```
GO if: new path acceptance passed (power/OSNR/BER within spec + margin),
       rollback tested, stakeholders notified, change window valid.
NO-GO if: any acceptance metric marginal, no rollback, or dependencies unverified.
During: move each circuit once; monitor optical + IP; if health crosses rollback
        threshold → revert to old path.
```

### D5 — Troubleshooting decision tree (link "up" but flapping / high pre-FEC BER)

```
Confirm symptom + pull telemetry trend (sudden vs gradual? near FEC limit?)
   ↓
Rx power off?  ──yes──▶ loss/bend/overload → inspect & CLEAN connectors (#1 real cause),
   │                     reseat pluggable, OTDR the span for a new event
   no
   ↓
OSNR low?      ──yes──▶ amplifier gain/tilt, ASE buildup, or modulation too aggressive
   │                     for the OSNR → consider lower-order modulation / more amplification
   no
   ↓
Config match? ──no───▶ fix modulation/FEC/baud mismatch between ends
   │
   yes
   ↓
Isolate: loopback / swap known-good pluggable → is it Tx, Rx, or the fiber?
Apply hysteresis to stop flapping while you fix root cause.
```

### D6 — Protection: optical-layer vs IP-layer

```
Optical protection: saves router ports, fast switch — but opaque (need external tooling
                    to know protected vs unprotected state)
IP-layer protection: visible/clean — but consumes router capacity
Decide by: port scarcity vs capacity cost vs operational visibility needs
```

# PART E — Data & metrics reference (app quiz/interpretation content)

The core numbers a trainee must learn to *read and act on*. (Ranges typical/illustrative.)

| Metric | Unit | Typical / target | Good vs bad | What decision it drives |
| --- | --- | --- | --- | --- |
| **Rx optical power** | dBm | system-specific window | too low → loss/bend; too high → overload | health check step 1; fault isolation |
| **OSNR** | dB (0.1 nm) | must exceed modulation's required OSNR + margin | degrades with each amplifier | modulation feasibility; link health |
| **Pre-FEC BER** | ratio | "bad" ~10⁻²–10⁻³, below FEC limit | trending up = margin eroding | early warning; troubleshooting |
| **Post-FEC BER** | ratio | ~10⁻¹⁵ target | any errors = traffic-affecting | urgent action / rollback |
| **Q-factor** | dB | higher = more margin | derived from BER/OSNR | link margin view |
| **Chromatic dispersion** | ps/nm | large accumulated tolerated (coherent DSP compensates) | rarely a limit now | route feasibility |
| **PMD** | ps/√km | DSP-compensated | old fiber worse | route feasibility |
| **Span / insertion loss** | dB | ~0.2 dB/km fiber + connector/splice | over budget → fix or re-plan | Stage-4 gate |
| **Reflectance / ORL** | dB | very negative = good (e.g., APC < ~-60 dB) | high reflectance = dirty/bad connector | Stage-4/14 |
| **Launch power / ch** | dBm | ~0 to +1 dBm/ch (system-dependent) | too high → nonlinearity | Stage-7 balancing |
| **Amplifier gain / tilt** | dB | EDFA ~15–25 dB | uneven tilt → uneven OSNR | Stage-7 balancing |

**FEC concept for the app:** pre-FEC BER is deliberately "bad"; **FEC corrects it to error-free** as long as pre-FEC stays under the code's limit (e.g., 400ZR C-FEC threshold ~1.25×10⁻²). The gap between operating pre-FEC BER and that limit **is your margin** — the single most important operational number.

# PART F — Turning this into an app (feature suggestions)

- **Stage simulator:** walk the 14-stage pipeline; at each stage show components, present the incoming data, and ask the learner to make the Part-D decision. Score against criteria.
- **"Read the data, make the call":** show a metrics panel (Rx power/OSNR/pre-FEC BER/trend) and ask *healthy / degrading / failed?* + next action (maps to D3/D5).
- **Troubleshooting scenarios:** inject a fault (dirty connector, amp tilt, config mismatch, fiber cut) → learner walks D5, sees which telemetry moves, and picks the fix.
- **Decision-tree tool:** interactive versions of D1–D6.
- **Component inspector:** tap any Part-B component to see its role + the data it emits, and where it sits in the pipeline.
- **Flashcards / quizzes:** Part-E metrics (definition, range, what it drives).
- **Data model to start from:** Stage, Component, Metric, Decision, FailureMode objects (schema sketched at the top).

## Sources / basis

This synthesizes optical fundamentals, deployment lifecycle, and troubleshooting method from an Optical Networking Technical Study Guide (citing OIF/OpenROADM standards, Cisco/Nokia/FS references, and Meta engineering posts). **Validate all numeric thresholds against real equipment/vendor specs before using them to train on production decisions.**
