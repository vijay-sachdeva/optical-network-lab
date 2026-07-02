/* Validates the five data files against docs/data-contract.md. Run: node tools/validate.js */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const files = ["stages.js", "components.js", "trees.js", "metrics.js", "scenarios.js", "ecosystem.js", "assessment.js"];
const sandbox = { window: {} };
vm.createContext(sandbox);

const errors = [];
const err = (f, msg) => errors.push(`[${f}] ${msg}`);

for (const f of files) {
  const p = path.join(root, "js", "data", f);
  if (!fs.existsSync(p)) { err(f, "file missing"); continue; }
  try {
    vm.runInContext(fs.readFileSync(p, "utf8"), sandbox, { filename: f });
  } catch (e) {
    err(f, `failed to evaluate: ${e.message}`);
  }
}

const O = sandbox.window.OPTICAL || {};

const COMPONENT_IDS = ["router","coherent-pluggable","transponder","mux-demux","roadm","edfa","raman","voa","osc","fiber","patch-panel","otdr","olts","osa","power-meter","inspection-scope","bert","nms"];
const METRIC_IDS = ["rx-power","osnr","pre-fec-ber","post-fec-ber","q-factor","cd","pmd","span-loss","reflectance","launch-power","amp-gain-tilt"];
const TREE_IDS = ["D1","D2","D3","D4","D5","D6"];
const TELEM_KEYS = ["rxPower","osnr","preFec","postFec","trend"];
const STATUS = ["ok","warn","bad"];

function reqKeys(f, obj, keys, label) {
  for (const k of keys) if (obj[k] === undefined || obj[k] === null) err(f, `${label}: missing key "${k}"`);
}
function checkTelemetry(f, t, label) {
  if (!t) return err(f, `${label}: missing telemetry`);
  reqKeys(f, t, TELEM_KEYS, label);
  for (const k of ["rxPower","osnr","preFec","postFec"]) {
    const m = t[k];
    if (!m) continue;
    reqKeys(f, m, ["value","baseline","status"], `${label}.${k}`);
    if (m.status && !STATUS.includes(m.status)) err(f, `${label}.${k}: bad status "${m.status}"`);
  }
  if (t.trend !== undefined && typeof t.trend !== "string") err(f, `${label}: trend must be a string`);
}
function oneCorrect(f, choices, label, key = "correct") {
  if (!Array.isArray(choices) || choices.length < 2) return err(f, `${label}: needs >=2 choices`);
  const n = choices.filter(c => c[key] === true).length;
  if (n !== 1) err(f, `${label}: expected exactly 1 ${key}:true, got ${n}`);
}

// ---- stages.js ----
{
  const f = "stages.js";
  if (!O.mission) err(f, "OPTICAL.mission missing");
  else reqKeys(f, O.mission, ["name","from","to","km","spans","capacity","optic","channel","requiredOsnr","baselineOsnr","rxWindow","rxBaseline","fecLimit"], "mission");
  const st = O.stages;
  if (!Array.isArray(st) || st.length !== 14) err(f, `OPTICAL.stages must have 14 entries, got ${st ? st.length : "none"}`);
  (st || []).forEach((s, i) => {
    const L = `stage[${i}] (${s && s.slug})`;
    reqKeys(f, s, ["id","slug","name","short","emoji","phase","tagline","story","purpose","components","inputs","decisions","dataOut","gate","challenge","funFact"], L);
    if (s.id !== i + 1) err(f, `${L}: id should be ${i + 1}`);
    if (!["PLAN","BUILD","LIGHT","RUN"].includes(s.phase)) err(f, `${L}: bad phase "${s.phase}"`);
    (s.components || []).forEach(c => { if (!COMPONENT_IDS.includes(c)) err(f, `${L}: unknown component id "${c}"`); });
    (s.decisions || []).forEach((d, j) => {
      reqKeys(f, d, ["question","criteria"], `${L}.decisions[${j}]`);
      if (d.treeId && !TREE_IDS.includes(d.treeId)) err(f, `${L}.decisions[${j}]: bad treeId "${d.treeId}"`);
    });
    (s.dataOut || []).forEach((d, j) => reqKeys(f, d, ["name","detail"], `${L}.dataOut[${j}]`));
    if (s.gate) reqKeys(f, s.gate, ["name","criteria"], `${L}.gate`);
    if (s.challenge) {
      reqKeys(f, s.challenge, ["setup","question","choices"], `${L}.challenge`);
      oneCorrect(f, s.challenge.choices, `${L}.challenge`);
      (s.challenge.choices || []).forEach((c, j) => reqKeys(f, c, ["text","feedback"], `${L}.challenge.choices[${j}]`));
    }
  });
}

// ---- components.js ----
{
  const f = "components.js";
  const cats = O.componentCategories;
  if (!cats) err(f, "OPTICAL.componentCategories missing");
  else ["txrx","ols","plant","test"].forEach(k => { if (!cats[k]) err(f, `componentCategories.${k} missing`); });
  const cs = O.components;
  if (!Array.isArray(cs)) err(f, "OPTICAL.components missing/not array");
  const seen = new Set();
  (cs || []).forEach((c, i) => {
    const L = `component[${i}] (${c && c.id})`;
    reqKeys(f, c, ["id","name","category","emoji","role","dataProduced","detail","stages","funFact"], L);
    if (!COMPONENT_IDS.includes(c.id)) err(f, `${L}: id not in canonical list`);
    if (seen.has(c.id)) err(f, `${L}: duplicate id`);
    seen.add(c.id);
    if (!["txrx","ols","plant","test"].includes(c.category)) err(f, `${L}: bad category "${c.category}"`);
    (c.stages || []).forEach(n => { if (typeof n !== "number" || n < 1 || n > 14) err(f, `${L}: bad stage ref ${n}`); });
  });
  COMPONENT_IDS.forEach(id => { if (cs && !seen.has(id)) err(f, `canonical component "${id}" not defined`); });
}

// ---- trees.js ----
{
  const f = "trees.js";
  const ts = O.trees;
  if (!ts) err(f, "OPTICAL.trees missing");
  TREE_IDS.forEach(tid => {
    const t = ts && ts[tid];
    if (!t) return err(f, `tree ${tid} missing`);
    reqKeys(f, t, ["id","title","emoji","intro","root","nodes"], tid);
    const nodes = t.nodes || {};
    if (!nodes[t.root]) err(f, `${tid}: root "${t.root}" not in nodes`);
    const reachable = new Set();
    const walk = id => {
      if (reachable.has(id)) return;
      reachable.add(id);
      const n = nodes[id];
      if (!n) return err(f, `${tid}: dangling node ref "${id}"`);
      if (n.type === "question") {
        if (!Array.isArray(n.options) || n.options.length < 2) err(f, `${tid}.${id}: question needs >=2 options`);
        (n.options || []).forEach(o => { reqKeys(f, o, ["label","next"], `${tid}.${id}.option`); if (o.next) walk(o.next); });
      } else if (n.type === "outcome") {
        reqKeys(f, n, ["tone","text","detail"], `${tid}.${id}`);
        if (!["good","warn","info"].includes(n.tone)) err(f, `${tid}.${id}: bad tone "${n.tone}"`);
      } else err(f, `${tid}.${id}: bad type "${n && n.type}"`);
    };
    if (nodes[t.root]) walk(t.root);
    Object.keys(nodes).forEach(id => { if (!reachable.has(id)) err(f, `${tid}: node "${id}" unreachable`); });
  });
}

// ---- metrics.js ----
{
  const f = "metrics.js";
  const ms = O.metrics;
  if (!Array.isArray(ms)) err(f, "OPTICAL.metrics missing/not array");
  const seen = new Set();
  (ms || []).forEach((m, i) => {
    const L = `metric[${i}] (${m && m.id})`;
    reqKeys(f, m, ["id","name","unit","typical","goodBad","drives","stages","concept","flash"], L);
    if (!METRIC_IDS.includes(m.id)) err(f, `${L}: id not in canonical list`);
    seen.add(m.id);
    if (m.flash) reqKeys(f, m.flash, ["front","back"], `${L}.flash`);
  });
  METRIC_IDS.forEach(id => { if (ms && !seen.has(id)) err(f, `canonical metric "${id}" not defined`); });
  const q = O.quiz;
  if (!Array.isArray(q) || q.length < 14) err(f, `OPTICAL.quiz needs >=14 questions, got ${q ? q.length : "none"}`);
  (q || []).forEach((x, i) => {
    reqKeys(f, x, ["q","choices","answer","explain"], `quiz[${i}]`);
    if (!Array.isArray(x.choices) || x.choices.length !== 4) err(f, `quiz[${i}]: needs exactly 4 choices`);
    if (typeof x.answer !== "number" || x.answer < 0 || x.answer > 3) err(f, `quiz[${i}]: bad answer index`);
  });
  if (typeof O.fecConcept !== "string" || !O.fecConcept) err(f, "OPTICAL.fecConcept missing");
}

// ---- scenarios.js ----
{
  const f = "scenarios.js";
  const sc = O.scenarios;
  if (!Array.isArray(sc) || sc.length < 6) err(f, `OPTICAL.scenarios needs >=6, got ${sc ? sc.length : "none"}`);
  (sc || []).forEach((s, i) => {
    const L = `scenario[${i}] (${s && s.id})`;
    reqKeys(f, s, ["id","title","emoji","difficulty","briefing","fault","telemetry","steps","resolution","lesson"], L);
    if (![1,2,3].includes(s.difficulty)) err(f, `${L}: bad difficulty`);
    checkTelemetry(f, s.telemetry, L);
    if (!Array.isArray(s.steps) || s.steps.length < 3) err(f, `${L}: needs >=3 steps`);
    (s.steps || []).forEach((st, j) => {
      reqKeys(f, st, ["prompt","choices"], `${L}.steps[${j}]`);
      const n = (st.choices || []).filter(c => c.verdict === "correct").length;
      if (n !== 1) err(f, `${L}.steps[${j}]: expected exactly 1 verdict:"correct", got ${n}`);
      (st.choices || []).forEach((c, k) => {
        reqKeys(f, c, ["text","verdict","feedback"], `${L}.steps[${j}].choices[${k}]`);
        if (!["correct","plausible","wrong"].includes(c.verdict)) err(f, `${L}.steps[${j}].choices[${k}]: bad verdict`);
      });
    });
  });
  const cr = O.callRounds;
  if (!Array.isArray(cr) || cr.length < 10) err(f, `OPTICAL.callRounds needs >=10, got ${cr ? cr.length : "none"}`);
  (cr || []).forEach((r, i) => {
    const L = `callRound[${i}] (${r && r.id})`;
    reqKeys(f, r, ["id","context","telemetry","verdict","verdictExplain","action"], L);
    if (!["healthy","degrading","failed"].includes(r.verdict)) err(f, `${L}: bad verdict "${r.verdict}"`);
    checkTelemetry(f, r.telemetry, L);
    if (!r.action || !Array.isArray(r.action.choices)) err(f, `${L}: action.choices missing`);
    else {
      oneCorrect(f, r.action.choices, `${L}.action`);
      r.action.choices.forEach((c, k) => reqKeys(f, c, ["text","feedback"], `${L}.action.choices[${k}]`));
    }
  });
}

// ---- ecosystem.js ----
{
  const f = "ecosystem.js";
  const g = O.glass;
  if (!g) err(f, "OPTICAL.glass missing");
  else {
    reqKeys(f, g, ["intro","layers","math","generations","strandOptions","insight"], "glass");
    (g.layers || []).forEach((l, i) => reqKeys(f, l, ["id","name","emoji","what","numbers"], `glass.layers[${i}]`));
    if (!Array.isArray(g.layers) || g.layers.length < 3) err(f, "glass.layers needs >=3 entries");
    if (g.math) reqKeys(f, g.math, ["title","lines"], "glass.math");
    (g.generations || []).forEach((x, i) => {
      reqKeys(f, x, ["label","channels","gbps","note"], `glass.generations[${i}]`);
      if (typeof x.channels !== "number" || typeof x.gbps !== "number") err(f, `glass.generations[${i}]: channels/gbps must be numbers`);
    });
    if (!Array.isArray(g.strandOptions) || !g.strandOptions.every(n => typeof n === "number" && n % 2 === 0)) err(f, "glass.strandOptions must be even numbers");
  }
  const ps = O.players;
  if (!Array.isArray(ps) || ps.length < 8) err(f, `OPTICAL.players needs >=8 entries, got ${ps ? ps.length : "none"}`);
  const seen = new Set();
  (ps || []).forEach((p, i) => {
    const L = `player[${i}] (${p && p.id})`;
    reqKeys(f, p, ["id","name","emoji","who","role","sells","stages","insight"], L);
    if (seen.has(p.id)) err(f, `${L}: duplicate id`);
    seen.add(p.id);
    (p.stages || []).forEach(n => { if (typeof n !== "number" || n < 1 || n > 14) err(f, `${L}: bad stage ref ${n}`); });
  });
}

// ---- assessment.js ----
{
  const f = "assessment.js";
  const A = O.assessment;
  if (!A) err(f, "OPTICAL.assessment missing");
  else {
    reqKeys(f, A, ["config","skills","pool"], "assessment");
    if (A.config) reqKeys(f, A.config, ["preCount","examCount","passPct","skillFlagPct","courseName","version"], "assessment.config");
    const skillIds = Object.keys(A.skills || {});
    if (skillIds.length !== 5) err(f, `assessment.skills should have 5 entries, got ${skillIds.length}`);
    skillIds.forEach(k => reqKeys(f, A.skills[k], ["name","emoji","review"], `skills.${k}`));
    const perSkill = {};
    (A.pool || []).forEach((q, i) => {
      const L = `pool[${i}]`;
      reqKeys(f, q, ["skill","q","choices","answer","explain"], L);
      if (!skillIds.includes(q.skill)) err(f, `${L}: unknown skill "${q.skill}"`);
      if (!Array.isArray(q.choices) || q.choices.length !== 4) err(f, `${L}: needs exactly 4 choices`);
      if (typeof q.answer !== "number" || q.answer < 0 || q.answer > 3) err(f, `${L}: bad answer index`);
      perSkill[q.skill] = (perSkill[q.skill] || 0) + 1;
    });
    const need = A.config ? Math.max(A.config.preCount, A.config.examCount) : 5;
    skillIds.forEach(k => {
      if ((perSkill[k] || 0) < need) err(f, `skill "${k}" has ${perSkill[k] || 0} questions; needs >= ${need} to sample the exam`);
    });
  }
}

if (errors.length) {
  console.error(`VALIDATION FAILED — ${errors.length} error(s):`);
  errors.forEach(e => console.error("  " + e));
  process.exit(1);
}
console.log("VALIDATION PASSED — all data files conform to the contract.");
