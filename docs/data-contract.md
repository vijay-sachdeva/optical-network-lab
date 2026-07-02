# Data contract — "Follow the Light" (optical-network-lab)

Every data file is a plain `<script>` (NO ES modules, NO imports). Each file starts with:

```js
window.OPTICAL = window.OPTICAL || {};
```

then assigns its payload onto `OPTICAL`. Files must be valid ES2017 (runs directly in the browser, also loaded by `tools/validate.js` in Node via eval). No trailing commas problems, no template-literal backtick issues — just clean object literals. Unicode (λ, ⁻, dB·km) is encouraged where it aids readability.

## The shared story (all files must be consistent with this)

**Mission: "Operation Lightpath."** The learner is a network engineer at a hyperscaler. Their job: light a **400 Gb/s wavelength** between two data centers — **AURA-1 (Ashburn, VA)** and **COLM-2 (Columbus, OH)** — and keep it alive.

Canonical mission facts (use these numbers everywhere; they are illustrative and the app displays a caveat):

- Route: **480 km** of leased dark fiber (G.652.D), **6 spans** of 78–88 km, **5 ILA (in-line amplifier) huts** plus booster/preamp at the ends.
- Per-span loss ≈ **17–19 dB** (~0.2 dB/km + connectors/splices).
- Optic: **OpenZR+ 400G coherent pluggable, DP-16QAM, ~60 Gbaud**, C-band, **75 GHz grid**, channel 21 (~193.7 THz / 1547.7 nm).
- Launch power target: **+1 dBm/ch**. Rx power window: **-12 to -5 dBm** (baseline **-8.2 dBm**).
- Required OSNR for 400G DP-16QAM: **~26 dB** (0.1 nm). Commissioned OSNR baseline: **29.5 dB** → **3.5 dB margin**.
- FEC: pre-FEC BER limit **~1.25×10⁻²** (400ZR C-FEC, illustrative). Healthy operating pre-FEC ≈ **3×10⁻⁴**. Post-FEC target: **0 errors (~10⁻¹⁵)**.
- Fiber lead time joke material: fiber builds take 12+ months; the pluggable ships in a padded envelope.

**Voice:** second person, present tense, playful but technically precise. Think "a sharp senior engineer narrating over your shoulder." Puns about light/lambdas welcome, never at the cost of accuracy. NEVER invent numbers that contradict the canonical facts or `docs/knowledge-base.md`.

**Source of truth for all technical content:** `docs/knowledge-base.md` (Parts A–F). Do not contradict it. Where it gives ranges, use them.

---

## File 1 — `js/data/stages.js` (owner: stages agent)

```js
window.OPTICAL = window.OPTICAL || {};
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
OPTICAL.stages = [ /* exactly 14, ids 1..14 */ ];
```

Each stage object:

| key | type | notes |
| --- | --- | --- |
| `id` | number | 1..14, matches knowledge-base Part A order |
| `slug` | string | kebab, e.g. `"fiber-characterization"` |
| `name` | string | full name from Part A/C |
| `short` | string | ≤ 12 chars, for the pipeline map |
| `emoji` | string | one emoji |
| `phase` | string | `"PLAN"` (1–3), `"BUILD"` (4–6), `"LIGHT"` (7–11), `"RUN"` (12–14) |
| `tagline` | string | one punchy line |
| `story` | string | 2–4 sentences, second-person mission narrative advancing Operation Lightpath |
| `purpose` | string | from Part C |
| `components` | string[] | component ids (must exist in components.js — see canonical id list below) |
| `inputs` | string[] | data-in bullets from Part C |
| `decisions` | array of `{ question, criteria, treeId }` | `treeId` ∈ `"D1".."D6"` or `null` |
| `dataOut` | array of `{ name, detail }` | what you measure/produce |
| `gate` | `{ name, criteria }` | the pass/fail gate |
| `reference` | string \| null | the "typical references" numbers from Part C, verbatim-ish |
| `challenge` | object | see below — THE interactive moment |
| `funFact` | string | one genuinely fun/insider fact |

`challenge`: `{ setup, question, choices: [ { text, correct, feedback } ] }` — 3–4 choices, **exactly one** `correct: true`. `setup` gives concrete numbers consistent with the mission facts. `feedback` explains why right/wrong in 1–2 sentences (educational, never snarky about the learner). Challenges must test the Part-C decision for that stage (e.g. Stage 4: given an OTDR trace summary with a 2.8 dB splice event, do you proceed or fix?).

## File 2 — `js/data/components.js` (owner: components agent)

```js
OPTICAL.componentCategories = {
  txrx:  { name: "Transmit, Receive & IP", emoji: "🔌", blurb: "..." },
  ols:   { name: "Optical Line System",    emoji: "🌈", blurb: "..." },
  plant: { name: "The Fiber Plant",        emoji: "🕸️", blurb: "..." },
  test:  { name: "Test & Control",         emoji: "🔬", blurb: "..." }
};
OPTICAL.components = [ /* every Part-B row */ ];
```

Component object: `{ id, name, category, emoji, role, dataProduced: string[], detail, stages: number[], funFact }`.

**Canonical component ids (use EXACTLY these — stages.js references them):**
`router`, `coherent-pluggable`, `transponder`, `mux-demux`, `roadm`, `edfa`, `raman`, `voa`, `osc`, `fiber`, `patch-panel`, `otdr`, `olts`, `osa`, `power-meter`, `inspection-scope`, `bert`, `nms`.

`detail` = 2–4 sentences of plain-English explanation a smart newcomer would enjoy (analogies encouraged: EDFA = "a megaphone for the whole rainbow at once").

## File 3 — `js/data/trees.js` (owner: trees agent)

```js
OPTICAL.trees = { D1: {...}, D2: {...}, D3: {...}, D4: {...}, D5: {...}, D6: {...} };
```

Tree: `{ id, title, emoji, intro, root, nodes }`. `nodes` is an object keyed by node id.
- Question node: `{ type: "question", text, detail (optional context), options: [ { label, next } ] }` (2–4 options).
- Outcome node: `{ type: "outcome", tone: "good"|"warn"|"info", text, detail }` — `detail` teaches: what you chose, why it's right, what to watch out for.

Faithfully encode Part D (D1 optic/modulation, D2 amplification, D3 health ladder, D4 go/no-go, D5 troubleshooting, D6 protection). D3 and D5 should walk step-by-step (each rung its own question node, learner answers with the observed condition). Every path must terminate in an outcome node; no dangling `next` ids. Aim for 6–14 nodes per tree.

## File 4 — `js/data/metrics.js` (owner: metrics agent)

```js
OPTICAL.metrics = [ /* all 11 Part-E rows */ ];
OPTICAL.quiz = [ /* 14–18 questions */ ];
OPTICAL.fecConcept = "short paragraph: the pre-FEC margin concept from Part E";
```

Metric: `{ id, name, unit, typical, goodBad, drives, stages: number[], concept, flash: { front, back } }`.
**Canonical metric ids:** `rx-power`, `osnr`, `pre-fec-ber`, `post-fec-ber`, `q-factor`, `cd`, `pmd`, `span-loss`, `reflectance`, `launch-power`, `amp-gain-tilt`.
`concept` = 1–2 sentences of intuition. `flash.front` = a question ("What does a rising pre-FEC BER trend tell you?"), `flash.back` = the answer with the number.

Quiz question: `{ q, choices: string[4], answer: 0-3, explain }`. Mix: reading values ("Rx power reads -21 dBm against a -12 to -5 window — what's your first suspicion?"), concept checks, decision calls. Ground every number in Part E / mission facts.

## File 5 — `js/data/scenarios.js` (owner: scenarios agent)

```js
OPTICAL.scenarios = [ /* 6 scenarios */ ];
OPTICAL.callRounds = [ /* 10 rounds */ ];
```

Telemetry panel shape (used by BOTH scenarios and callRounds):

```js
telemetry: {
  rxPower: { value: "-8.4 dBm", baseline: "-8.2 dBm", status: "ok" },   // status ∈ ok|warn|bad
  osnr:    { value: "29.1 dB",  baseline: "29.5 dB",  status: "ok" },
  preFec:  { value: "3.2e-4",   baseline: "3.0e-4",   status: "ok" },
  postFec: { value: "0",        baseline: "0",         status: "ok" },
  trend:   "flat for 30 days"                                            // one-line trend note
}
```

Scenario: `{ id, title, emoji, difficulty: 1|2|3, briefing, fault, telemetry, steps, resolution, lesson }`.
- `briefing` = the 02:00 pager story (concrete, consistent with mission).
- `fault` = hidden root cause (shown at the end).
- `steps` = 3–4 × `{ prompt, choices: [ { text, verdict: "correct"|"plausible"|"wrong", feedback } ] }` walking the D5 ladder. `plausible` = reasonable but not the best next move (half credit).
- Required faults across the 6: **dirty connector** (the #1 real cause!), **amplifier gain tilt**, **modulation/FEC config mismatch**, **fiber cut** (backhoe!), **slow margin erosion / aging**, **too-high launch power → nonlinearity**. Telemetry signatures must differ correctly per fault (e.g. fiber cut = LOS/no Rx power; config mismatch = good power, no lock).

callRound: `{ id, context, telemetry, verdict: "healthy"|"degrading"|"failed", verdictExplain, action: { choices: [ { text, correct, feedback } ] } }` — 10 rounds spanning clearly-healthy → subtly-degrading → failed. `context` is one flavorful line ("Tuesday, 14:00. Routine sweep of Operation Lightpath.").

## File 6 — `js/data/ecosystem.js` (cable anatomy + value chain)

```js
OPTICAL.glass = {
  intro, insight,
  layers: [ { id, name, emoji, what, numbers } ],        // strand → pair → cable → conduit
  math: { title, lines: string[] },                       // the Tbps arithmetic
  generations: [ { label, channels, gbps, note } ],       // calculator inputs (numbers)
  strandOptions: number[]                                  // even strand counts for the calculator
};
OPTICAL.players = [ { id, name, emoji, who, role, sells, stages: number[], insight } ];  // >= 8, ordered along the value chain
```

Anchors: 1 pair = 2 strands (one Tx each direction); C-band ≈ 4.8 THz → ~64 × 75 GHz channels → ~25.6 Tbps/pair at 400G; C+L ≈ ×2; terrestrial cables 144–3,456+ strands; subsea ~12–24 pairs (e.g. Dunant ~250 Tbps on 12 pairs). Trench cost ≫ glass cost.

---

## Validation

`node tools/validate.js` loads all five files and checks: counts, required keys, id cross-references (stage→component, stage→tree, tree node reachability + no dangling `next`, exactly one correct choice per challenge/action, verdict enums, status enums). It must exit 0.
