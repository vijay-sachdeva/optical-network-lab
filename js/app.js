/* ═══════════════════════════════════════════════════════════════════
   Follow the Light — app engine
   Vanilla JS, hash router, no build step. Data lives in js/data/*.js
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  const O = window.OPTICAL || {};
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ── progress / margin bank ─────────────────────────────────── */
  const STORE_KEY = "ftl-progress-v1";
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  const P = Object.assign({ xp: 0, stages: {}, scen: {}, bestCall: null, bestQuiz: null, assess: { name: "", pre: null, exam: null } }, loadProgress());
  if (!P.assess) P.assess = { name: "", pre: null, exam: null };
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(P)); } catch (e) { /* private mode */ } }
  function addXp(n) { P.xp = Math.round((P.xp + n) * 10) / 10; save(); renderXp(); }
  function renderXp() {
    const el = $("#xp");
    if (el) el.innerHTML = "margin bank: <b>" + esc(P.xp) + " dB</b>";
  }
  function stagesDone() { return Object.keys(P.stages).length; }

  /* ── router ─────────────────────────────────────────────────── */
  const routes = {
    "": renderJourney, journey: renderJourney, stage: renderStage,
    parts: renderParts, trees: renderTrees, call: renderCall,
    warroom: renderWarroom, study: renderStudy, about: renderAbout,
    ecosystem: renderEcosystem, certify: renderCertify,
  };

  function lms(verb, obj, name, result) {
    if (window.FTL_LMS) window.FTL_LMS.emit(verb, obj, name, result);
  }

  function nav() {
    const hash = location.hash.replace(/^#\/?/, "");
    const [view, arg, arg2] = hash.split("/");
    const fn = routes[view] || renderJourney;
    $$("nav.tabs a").forEach(a => {
      const v = a.getAttribute("data-view");
      const active = v === (view || "journey") || (v === "journey" && view === "stage") ||
        (v === "trees" && view === "trees") || (v === "warroom" && view === "warroom");
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const main = $("#app");
    main.innerHTML = "";
    fn(main, arg, arg2);
    window.scrollTo({ top: 0 });
  }
  window.addEventListener("hashchange", nav);

  function dataMissing(main) {
    main.innerHTML = '<div class="card"><h2>Loading the lab…</h2><p class="muted">The content files did not load. If you are running from source, make sure <code>js/data/*.js</code> exist.</p></div>';
  }

  /* ── shared renderers ───────────────────────────────────────── */
  function telemetryPanel(t, title) {
    const rows = [
      ["Rx power", t.rxPower], ["OSNR", t.osnr],
      ["pre-FEC BER", t.preFec], ["post-FEC BER", t.postFec],
    ].map(([name, m]) => m ? (
      '<div class="t-row"><span class="led ' + esc(m.status) + '"></span>' +
      '<span class="t-name">' + esc(name) + "</span>" +
      '<span class="t-val ' + esc(m.status) + '">' + esc(m.value) + "</span>" +
      '<span class="t-base">baseline ' + esc(m.baseline) + "</span></div>"
    ) : "").join("");
    return '<div class="telemetry"><div class="t-head"><span>' + esc(title || "LINK TELEMETRY") +
      '</span><span class="pulse-dot">● LIVE</span></div>' + rows +
      '<div class="t-trend">' + esc(t.trend || "") + "</div></div>";
  }

  function choiceButtons(choices, cls) {
    return '<div class="choices">' + choices.map((c, i) =>
      '<button class="choice ' + (cls || "") + '" data-i="' + i + '">' + esc(c.text) + "</button>"
    ).join("") + "</div>";
  }

  function caveatHtml() {
    return '<div class="caveat">⚠️ <b>Training wheels on:</b> every numeric range in this lab is <b>typical / illustrative</b>, distilled from public standards and vendor material. Real thresholds are vendor- and system-specific — validate against actual equipment specs before making production decisions.</div>';
  }

  /* ════════════════════ JOURNEY (home) ═══════════════════════ */
  function fiberMapSvg() {
    const m = O.mission;
    const done = stagesDone(), pct = done / 14;
    const W = 720, y = 62;
    const x0 = 70, x1 = 650;
    const ilas = 5;
    let dots = "";
    for (let i = 1; i <= ilas; i++) {
      const x = x0 + (x1 - x0) * (i / (ilas + 1));
      dots += '<rect x="' + (x - 5) + '" y="' + (y - 5) + '" width="10" height="10" rx="2" fill="#16203c" stroke="#fbbf24" stroke-width="1.4"/>' +
        '<text x="' + x + '" y="' + (y + 24) + '" text-anchor="middle" class="route-label">ILA-' + i + "</text>";
    }
    const litLen = (x1 - x0) * pct;
    return '<div class="fiber-map"><svg viewBox="0 0 ' + W + ' 108" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Route map from Ashburn to Columbus">' +
      '<defs><linearGradient id="spec" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#8b5cf6"/><stop offset=".25" stop-color="#06b6d4"/>' +
      '<stop offset=".5" stop-color="#10b981"/><stop offset=".75" stop-color="#eab308"/>' +
      '<stop offset="1" stop-color="#ef4444"/></linearGradient></defs>' +
      '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#223052" stroke-width="4" stroke-linecap="round"/>' +
      (litLen > 2 ? '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + litLen) + '" y2="' + y + '" stroke="url(#spec)" stroke-width="4" stroke-linecap="round"/>' : "") +
      '<circle cx="' + x0 + '" cy="' + y + '" r="9" fill="#101830" stroke="#a78bfa" stroke-width="2.5"/>' +
      '<circle cx="' + x1 + '" cy="' + y + '" r="9" fill="#101830" stroke="#34d399" stroke-width="2.5"/>' +
      dots +
      '<circle r="4.5" fill="#fff" opacity="0.95"><animateMotion dur="5s" repeatCount="indefinite" path="M ' + x0 + " " + y + " L " + x1 + " " + y + '"/></circle>' +
      '<circle r="9" fill="none" stroke="#67e8f9" stroke-width="1.5" opacity="0.6"><animateMotion dur="5s" repeatCount="indefinite" path="M ' + x0 + " " + y + " L " + x1 + " " + y + '"/></circle>' +
      '<text x="' + x0 + '" y="' + (y - 20) + '" text-anchor="middle" class="route-label end">' + esc(m ? m.from : "A") + "</text>" +
      '<text x="' + x1 + '" y="' + (y - 20) + '" text-anchor="middle" class="route-label end">' + esc(m ? m.to : "B") + "</text>" +
      '<text x="' + (W / 2) + '" y="100" text-anchor="middle" class="route-label">' +
      esc(m ? m.km + " km · " + m.spans + " spans · " + m.channel : "") + "</text>" +
      "</svg></div>";
  }

  function subwayMap(currentId) {
    if (!O.stages) return "";
    const firstOpen = (O.stages.find(s => !P.stages[s.id]) || {}).id;
    return '<div class="subway">' + O.stages.map(s => {
      const done = !!P.stages[s.id];
      const cur = s.id === (currentId || firstOpen);
      return '<a class="snode phase-' + esc(s.phase) + (done ? " done" : "") + (cur ? " current" : "") +
        '" href="#/stage/' + s.id + '"><span class="dot">' + (done ? "✓" : esc(s.emoji)) + "</span>" +
        '<span class="nm"><span class="num">' + (s.id) + "</span>" + esc(s.short) + "</span></a>";
    }).join("") + "</div>";
  }

  function renderJourney(main) {
    if (!O.stages || !O.mission) return dataMissing(main);
    const m = O.mission;
    const done = stagesDone();
    const next = O.stages.find(s => !P.stages[s.id]);
    const allDone = !next;
    main.innerHTML =
      '<div class="card glow">' +
      '<div class="kicker">Your mission</div>' +
      '<h1>' + esc(m.name) + '</h1>' +
      '<p class="muted">Light a <b class="spectrum-text">' + esc(m.capacity) + " wavelength</b> from <b>" + esc(m.from) + "</b> to <b>" + esc(m.to) + "</b> — " +
      esc(m.km) + " km of leased dark fiber, " + esc(m.spans) + " spans, one very particular color of light. " +
      "Then keep it alive at 2 a.m. when the pager goes off.</p>" +
      fiberMapSvg() +
      '<div class="btn-row">' +
      (allDone
        ? '<span class="stamp">MISSION COMPLETE</span>'
        : '<a class="btn primary" href="#/stage/' + next.id + '">' + (done ? "Resume at Stage " + next.id + " — " + esc(next.name) : "Begin the journey") + " →</a>") +
      '<a class="btn ghost" href="#/about">What is this?</a>' +
      "</div></div>" +

      '<div class="card"><div class="kicker">The 14-stage pipeline · ' + done + '/14 gates passed</div>' +
      "<h3>From “we need capacity” to “it’s carrying traffic”</h3>" +
      subwayMap() +
      '<p class="small muted">Four eras of a lightpath: <span class="phase-tag phase-PLAN" style="--pc:var(--plan)">Plan 1–3</span> <span class="phase-tag" style="--pc:var(--build)">Build 4–6</span> <span class="phase-tag" style="--pc:var(--light)">Light 7–11</span> <span class="phase-tag" style="--pc:var(--run)">Run 12–14</span> — pass each stage’s gate to advance the pulse across the map.</p></div>' +

      '<div class="grid cols-3">' +
      quickCard("🧰", "Parts Bin", "Every box and instrument on the route — what it does, what data it emits.", "#/parts") +
      quickCard("🌳", "Decision Lab", "Walk the six real decision trees engineers use, from optic choice to go/no-go.", "#/trees") +
      quickCard("📟", "Make the Call", "Telemetry flashes up. Healthy, degrading, or failed? Trust the ladder.", "#/call") +
      quickCard("🚨", "War Room", "The pager goes off. Six faults, one D5 ladder. Find root cause.", "#/warroom") +
      quickCard("🏗️", "Ecosystem", "Strands, pairs, Tbps-per-fiber — and every company between the forecast and the photons.", "#/ecosystem") +
      quickCard("🎓", "Study Hall", "The 11 numbers that matter: reference table, flashcards, and a 16-question quiz.", "#/study") +
      quickCard("💡", "About & sources", "What this is, what it is not, and the caveat that keeps you honest.", "#/about") +
      "</div>" + caveatHtml();
  }

  function quickCard(emoji, title, blurb, href) {
    return '<a class="part-card" style="text-decoration:none;color:inherit" href="' + href + '">' +
      '<div class="p-emoji">' + emoji + "</div><h4>" + esc(title) + '</h4><p class="small muted">' + esc(blurb) + "</p></a>";
  }

  /* ════════════════════ STAGE VIEW ═══════════════════════════ */
  function renderStage(main, arg) {
    if (!O.stages) return dataMissing(main);
    const id = parseInt(arg, 10);
    const s = O.stages.find(x => x.id === id);
    if (!s) { location.hash = "#/journey"; return; }
    const comps = (s.components || []).map(cid => (O.components || []).find(c => c.id === cid)).filter(Boolean);
    const done = !!P.stages[s.id];

    main.innerHTML =
      '<div class="phase-' + esc(s.phase) + '">' +
      subwayMap(s.id) +
      '<div class="card stage-hero">' +
      '<div class="stage-head"><div class="stage-emoji">' + esc(s.emoji) + "</div><div style='flex:1'>" +
      '<div class="kicker">Stage ' + s.id + " of 14 · <span class='phase-tag'>" + esc(s.phase) + "</span>" + (done ? ' · <span style="color:var(--ok)">✓ gate passed</span>' : "") + "</div>" +
      "<h1>" + esc(s.name) + "</h1>" +
      '<p class="muted" style="margin:0">' + esc(s.tagline) + "</p></div></div>" +
      '<div class="story-box"><div class="kicker">📡 Mission log</div>' + esc(s.story) + "</div>" +
      "<p><b>Why this stage exists:</b> " + esc(s.purpose) + "</p>" +
      "</div>" +

      '<div class="grid cols-2">' +
      '<div class="card"><div class="kicker">📥 Data in — what you arrive with</div><ul class="field-list">' +
      (s.inputs || []).map(i => "<li>" + esc(i) + "</li>").join("") + "</ul>" +
      '<div class="kicker" style="margin-top:14px">🔧 On the bench</div><div>' +
      comps.map(c => '<span class="chip clickable" data-part="' + esc(c.id) + '">' + esc(c.emoji) + " " + esc(c.name) + "</span>").join("") +
      "</div></div>" +

      '<div class="card"><div class="kicker">🧭 Decisions made here</div>' +
      (s.decisions || []).map(d =>
        '<div class="decision-line"><span class="q">' + esc(d.question) + "</span>" +
        (d.treeId ? '<a class="tree-link" href="#/trees/' + esc(d.treeId) + '">tree ' + esc(d.treeId) + " ↗</a>" : "") +
        '<div class="small muted">' + esc(d.criteria) + "</div></div>"
      ).join("") + "</div></div>" +

      '<div class="card"><div class="kicker">📤 Data out — what this stage produces</div><ul class="field-list dataout">' +
      (s.dataOut || []).map(d => "<li><b>" + esc(d.name) + "</b> — " + esc(d.detail) + "</li>").join("") + "</ul>" +
      (s.reference ? '<div class="ref-box">📏 typical numbers · ' + esc(s.reference) + "</div>" : "") +
      '<div class="gate-box"><div class="kicker">🚧 Gate — ' + esc(s.gate.name) + "</div>" + esc(s.gate.criteria) + "</div></div>" +

      '<div class="card challenge" id="challenge">' +
      '<div class="kicker">⚡ Make the call</div>' +
      "<p>" + esc(s.challenge.setup) + "</p>" +
      "<p><b>" + esc(s.challenge.question) + "</b></p>" +
      choiceButtons(s.challenge.choices) +
      '<div id="challenge-result"></div></div>' +

      '<div class="card small muted">💡 <b style="color:var(--text)">Fun fact:</b> ' + esc(s.funFact) + "</div>" +

      '<div class="stage-nav">' +
      (s.id > 1 ? '<a class="btn ghost" href="#/stage/' + (s.id - 1) + '">← Stage ' + (s.id - 1) + "</a>" : '<a class="btn ghost" href="#/journey">← Mission map</a>') +
      (s.id < 14 ? '<a class="btn" href="#/stage/' + (s.id + 1) + '">Stage ' + (s.id + 1) + " →</a>" : '<a class="btn primary" href="#/journey">Finish → Mission map</a>') +
      "</div>" + caveatHtml() + "</div>";

    bindPartChips(main);

    let attempts = 0;
    $$("#challenge .choice", main).forEach(btn => btn.addEventListener("click", () => {
      const i = +btn.getAttribute("data-i");
      const ch = s.challenge.choices[i];
      attempts++;
      if (ch.correct) {
        $$("#challenge .choice", main).forEach(b => {
          const c = s.challenge.choices[+b.getAttribute("data-i")];
          b.disabled = true;
          b.classList.add(c.correct ? "correct" : "wrong");
          b.innerHTML = esc(c.text) + '<span class="fb">' + esc(c.feedback) + "</span>";
        });
        const first = attempts === 1;
        if (!P.stages[s.id]) {
          P.stages[s.id] = first ? "first" : "done";
          addXp(first ? 3 : 1);
          save();
          lms("completed", "stage/" + s.id, s.name, { success: true });
        }
        $("#challenge-result", main).innerHTML =
          '<span class="stamp">Gate passed' + (first ? " · +3 dB margin" : " · +1 dB") + "</span>" +
          (s.id < 14 ? '<div class="btn-row"><a class="btn primary" href="#/stage/' + (s.id + 1) + '">Advance to Stage ' + (s.id + 1) + " →</a></div>"
            : '<div class="btn-row"><a class="btn primary" href="#/journey">🎉 Return to the mission map</a></div>');
      } else {
        btn.classList.add("wrong");
        btn.disabled = true;
        btn.innerHTML = esc(ch.text) + '<span class="fb">' + esc(ch.feedback) + "</span>";
      }
    }));
  }

  /* ════════════════════ PARTS BIN ════════════════════════════ */
  function renderParts(main) {
    if (!O.components) return dataMissing(main);
    const cats = O.componentCategories || {};
    main.innerHTML =
      '<div class="card"><div class="kicker">The parts bin</div><h1>Everything on the route 🧰</h1>' +
      '<p class="muted">Every box, fiber, and instrument between the two routers — tap one to see its role, the data it emits, and where it appears in the 14-stage pipeline.</p></div>' +
      Object.keys(cats).map(k =>
        '<div class="kicker" style="margin:18px 0 10px">' + esc(cats[k].emoji) + " " + esc(cats[k].name) + ' — <span style="text-transform:none;letter-spacing:0">' + esc(cats[k].blurb) + "</span></div>" +
        '<div class="grid cols-3">' +
        O.components.filter(c => c.category === k).map(c =>
          '<div class="part-card" data-part="' + esc(c.id) + '"><div class="p-emoji">' + esc(c.emoji) + "</div>" +
          "<h4>" + esc(c.name) + '</h4><p class="small muted">' + esc(c.role) + "</p></div>"
        ).join("") + "</div>"
      ).join("") + caveatHtml();
    bindPartChips(main);
  }

  function bindPartChips(scope) {
    $$("[data-part]", scope).forEach(el => el.addEventListener("click", () => {
      const c = (O.components || []).find(x => x.id === el.getAttribute("data-part"));
      if (c) partModal(c);
    }));
  }

  function partModal(c) {
    const back = document.createElement("div");
    back.className = "modal-back";
    back.innerHTML = '<div class="modal">' +
      '<button class="close" aria-label="Close">✕</button>' +
      '<div class="p-emoji" style="font-size:2.2rem">' + esc(c.emoji) + "</div>" +
      "<h2>" + esc(c.name) + "</h2>" +
      '<p class="muted">' + esc(c.role) + "</p>" +
      "<p>" + esc(c.detail) + "</p>" +
      '<div class="kicker">Data it produces / consumes</div><ul class="field-list">' +
      (c.dataProduced || []).map(d => "<li>" + esc(d) + "</li>").join("") + "</ul>" +
      '<div class="kicker" style="margin-top:12px">Appears in stages</div><div>' +
      (c.stages || []).map(n => '<a class="chip clickable" style="text-decoration:none" href="#/stage/' + n + '">' + n + ". " + esc((O.stages && O.stages[n - 1] || {}).short || n) + "</a>").join("") + "</div>" +
      '<p class="small muted" style="margin-top:14px">💡 ' + esc(c.funFact) + "</p></div>";
    document.body.appendChild(back);
    const close = () => back.remove();
    back.addEventListener("click", e => { if (e.target === back) close(); });
    $(".close", back).addEventListener("click", close);
    $$("a", back).forEach(a => a.addEventListener("click", close));
  }

  /* ════════════════════ DECISION LAB ═════════════════════════ */
  const treeState = { id: null, path: [] };

  function renderTrees(main, arg) {
    if (!O.trees) return dataMissing(main);
    if (!arg) {
      treeState.id = null; treeState.path = [];
      main.innerHTML =
        '<div class="card"><div class="kicker">The decision lab</div><h1>Six trees every optical engineer climbs 🌳</h1>' +
        '<p class="muted">These are the actual decision frameworks — pick one and walk it. Your choices are remembered as a breadcrumb trail so you can see <i>why</i> you landed where you did.</p></div>' +
        '<div class="grid cols-2">' +
        Object.values(O.trees).map(t =>
          '<a class="part-card" style="text-decoration:none;color:inherit" href="#/trees/' + esc(t.id) + '">' +
          '<div class="p-emoji">' + esc(t.emoji) + '</div><h4><span class="spectrum-text">' + esc(t.id) + "</span> · " + esc(t.title) + "</h4>" +
          '<p class="small muted">' + esc(t.intro) + "</p></a>"
        ).join("") + "</div>" + caveatHtml();
      return;
    }
    const t = O.trees[arg];
    if (!t) { location.hash = "#/trees"; return; }
    if (treeState.id !== t.id) { treeState.id = t.id; treeState.path = [t.root]; }
    drawTree(main, t);
  }

  function drawTree(main, t) {
    const curId = treeState.path[treeState.path.length - 1];
    const node = t.nodes[curId];
    const crumbs = treeState.path.slice(0, -1).map((nid, idx) => {
      const n = t.nodes[nid];
      const nextId = treeState.path[idx + 1];
      const opt = (n.options || []).find(o => o.next === nextId);
      return '<span class="crumb">' + esc(n.text) + " → <b>" + esc(opt ? opt.label : "?") + "</b></span>";
    }).join("");

    main.innerHTML =
      '<div class="card"><div class="kicker"><a href="#/trees" style="color:var(--faint);text-decoration:none">← decision lab</a> · ' + esc(t.id) + "</div>" +
      "<h1>" + esc(t.emoji) + " " + esc(t.title) + "</h1>" +
      '<p class="muted">' + esc(t.intro) + "</p>" +
      (crumbs ? '<div class="crumbs">' + crumbs + "</div>" : "") +
      (node.type === "question"
        ? "<h3>" + esc(node.text) + "</h3>" +
          (node.detail ? '<p class="small muted">' + esc(node.detail) + "</p>" : "") +
          '<div class="choices">' + node.options.map((o, i) => '<button class="choice" data-i="' + i + '">' + esc(o.label) + "</button>").join("") + "</div>"
        : '<div class="outcome ' + esc(node.tone) + '"><h3>' + esc(node.text) + "</h3><p>" + esc(node.detail) + "</p></div>") +
      '<div class="btn-row">' +
      (treeState.path.length > 1 ? '<button class="btn ghost" id="tree-back">← Back one step</button>' : "") +
      (node.type === "outcome" ? '<button class="btn primary" id="tree-restart">Walk it again</button>' : "") +
      "</div></div>" + caveatHtml();

    $$(".choice", main).forEach(btn => btn.addEventListener("click", () => {
      const o = node.options[+btn.getAttribute("data-i")];
      treeState.path.push(o.next);
      drawTree(main, t);
    }));
    const back = $("#tree-back", main);
    if (back) back.addEventListener("click", () => { treeState.path.pop(); drawTree(main, t); });
    const restart = $("#tree-restart", main);
    if (restart) restart.addEventListener("click", () => { treeState.path = [t.root]; drawTree(main, t); });
  }

  /* ════════════════════ MAKE THE CALL ════════════════════════ */
  let callGame = null;

  function renderCall(main) {
    if (!O.callRounds) return dataMissing(main);
    if (!callGame) {
      main.innerHTML =
        '<div class="card glow center" style="padding:44px 24px">' +
        '<div class="p-emoji" style="font-size:3rem">📟</div>' +
        "<h1>Make the Call</h1>" +
        '<p class="muted" style="max-width:560px;margin:0 auto 6px">Ten telemetry panels from Operation Lightpath. For each: is the link <b style="color:var(--ok)">healthy</b>, <b style="color:var(--warn)">degrading</b>, or <b style="color:var(--bad)">failed</b>? Then pick the right next move. The D3 ladder is your friend: power → OSNR → pre-FEC → post-FEC → trend.</p>' +
        (P.bestCall != null ? '<p class="small muted">Personal best: <b style="color:var(--light)">' + P.bestCall + "/20</b></p>" : "") +
        '<div class="btn-row" style="justify-content:center"><button class="btn primary" id="call-start">Take the pager →</button>' +
        '<a class="btn ghost" href="#/trees/D3">Review the D3 ladder first</a></div></div>' + caveatHtml();
      $("#call-start", main).addEventListener("click", () => {
        callGame = { i: 0, score: 0, phase: "verdict", order: O.callRounds.slice() };
        renderCall(main.parentElement ? main : $("#app"));
      });
      return;
    }
    const g = callGame;
    if (g.i >= g.order.length) {
      const best = P.bestCall == null || g.score > P.bestCall;
      if (best) { P.bestCall = g.score; save(); }
      lms("completed", "call", "Make the Call", { score: { raw: g.score, max: 20 } });
      const grade = g.score >= 17 ? ["🏆", "Wavelength whisperer. Ops would page you first."] :
        g.score >= 12 ? ["🌟", "Solid instincts — the ladder is becoming reflex."] :
        g.score >= 7 ? ["📚", "Getting there. Re-walk D3 and watch the pre-FEC trend."] :
        ["🔦", "Everyone starts in the dark. Literally. Try the Journey stages 7–8 first."];
      main.innerHTML = '<div class="card glow center" style="padding:44px 24px">' +
        '<div class="p-emoji" style="font-size:3rem">' + grade[0] + "</div>" +
        "<h1>" + g.score + " / 20</h1><p class='muted'>" + esc(grade[1]) + "</p>" +
        (best ? '<p class="small" style="color:var(--light)">★ New personal best</p>' : "") +
        '<div class="btn-row" style="justify-content:center"><button class="btn primary" id="call-again">Run it again</button>' +
        '<a class="btn ghost" href="#/warroom">Escalate to the War Room →</a></div></div>';
      $("#call-again", main).addEventListener("click", () => { callGame = null; renderCall(main); });
      return;
    }
    const r = g.order[g.i];
    main.innerHTML =
      '<div class="scorebar"><span>ROUND ' + (g.i + 1) + "/" + g.order.length + "</span>" +
      '<div class="prog"><i style="width:' + (g.i / g.order.length * 100) + '%"></i></div>' +
      "<span>SCORE " + g.score + "</span></div>" +
      '<div class="card"><p class="muted small" style="margin-top:0">' + esc(r.context) + "</p>" +
      telemetryPanel(r.telemetry) +
      '<div id="call-zone">' +
      '<p style="margin-bottom:4px"><b>Your verdict?</b></p>' +
      '<div class="verdict-row">' +
      ["healthy", "degrading", "failed"].map(v => '<button class="verdict-btn" data-v="' + v + '">' +
        (v === "healthy" ? "🟢 Healthy" : v === "degrading" ? "🟡 Degrading" : "🔴 Failed") + "</button>").join("") +
      "</div><div id='call-fb'></div></div></div>";

    $$(".verdict-btn", main).forEach(b => b.addEventListener("click", () => {
      const pick = b.getAttribute("data-v");
      const right = pick === r.verdict;
      if (right) { g.score += 1; }
      $$(".verdict-btn", main).forEach(x => {
        x.disabled = true;
        if (x.getAttribute("data-v") === r.verdict) x.classList.add("picked-right");
        else if (x === b) x.classList.add("picked-wrong");
      });
      $("#call-fb", main).innerHTML =
        '<div class="result-banner ' + (right ? "good" : "badd") + '">' + (right ? "✓ Called it. +1" : "✗ It was <b>" + esc(r.verdict) + "</b>.") +
        ' <span class="small">' + esc(r.verdictExplain) + "</span></div>" +
        "<p><b>Next move?</b></p>" + choiceButtons(r.action.choices) ;
      let acted = false;
      $$("#call-fb .choice", main).forEach(cb => cb.addEventListener("click", () => {
        const c = r.action.choices[+cb.getAttribute("data-i")];
        if (c.correct) {
          if (!acted) g.score += 1;
          $$("#call-fb .choice", main).forEach(x => {
            const cc = r.action.choices[+x.getAttribute("data-i")];
            x.disabled = true; x.classList.add(cc.correct ? "correct" : "wrong");
            x.innerHTML = esc(cc.text) + '<span class="fb">' + esc(cc.feedback) + "</span>";
          });
          $("#call-fb", main).insertAdjacentHTML("beforeend",
            '<div class="btn-row"><button class="btn primary" id="call-next">' + (g.i + 1 < g.order.length ? "Next panel →" : "See your score →") + "</button></div>");
          $("#call-next", main).addEventListener("click", () => { g.i++; g.phase = "verdict"; renderCall(main); });
        } else {
          acted = true;
          cb.disabled = true; cb.classList.add("wrong");
          cb.innerHTML = esc(c.text) + '<span class="fb">' + esc(c.feedback) + "</span>";
        }
      }));
    }));
  }

  /* ════════════════════ WAR ROOM ═════════════════════════════ */
  let scenRun = null;

  function renderWarroom(main, arg) {
    if (!O.scenarios) return dataMissing(main);
    if (!arg) {
      scenRun = null;
      main.innerHTML =
        '<div class="card"><div class="kicker">The war room</div><h1>The pager goes off 🚨</h1>' +
        '<p class="muted">Six real fault patterns, hidden behind live telemetry. Walk the D5 troubleshooting ladder: confirm the symptom, check Rx power, check OSNR, check config, then isolate. Correct moves score 2, plausible-but-slower moves score 1.</p></div>' +
        '<div class="grid cols-2">' +
        O.scenarios.map(s =>
          '<a class="scen-card' + (P.scen[s.id] ? " solved" : "") + '" style="text-decoration:none;color:inherit" href="#/warroom/' + esc(s.id) + '">' +
          (P.scen[s.id] ? '<span class="solved-tag">✓ SOLVED ' + esc(P.scen[s.id]) + "%</span>" : "") +
          '<div class="p-emoji">' + esc(s.emoji) + "</div><h4>" + esc(s.title) + "</h4>" +
          '<div class="diff">' + "▮".repeat(s.difficulty) + "▯".repeat(3 - s.difficulty) + " difficulty</div>" +
          '<p class="small muted">' + esc(s.briefing.slice(0, 110)) + "…</p></a>"
        ).join("") + "</div>" + caveatHtml();
      return;
    }
    const s = O.scenarios.find(x => x.id === arg);
    if (!s) { location.hash = "#/warroom"; return; }
    if (!scenRun || scenRun.id !== s.id) scenRun = { id: s.id, step: 0, score: 0, firstPick: true };
    drawScenario(main, s);
  }

  function drawScenario(main, s) {
    const g = scenRun;
    const maxScore = s.steps.length * 2;
    if (g.step >= s.steps.length) {
      const pct = Math.round(g.score / maxScore * 100);
      const prevBest = P.scen[s.id] || 0;
      if (pct > prevBest) { P.scen[s.id] = pct; save(); }
      if (pct >= 75 && prevBest < 75) addXp(2);
      lms("completed", "warroom/" + s.id, s.title, { score: { scaled: pct / 100, raw: g.score, max: maxScore } });
      main.innerHTML =
        '<div class="card glow"><div class="kicker"><a href="#/warroom" style="color:var(--faint);text-decoration:none">← war room</a></div>' +
        '<h1>Root cause found ' + esc(s.emoji) + "</h1>" +
        '<div class="result-banner ' + (pct >= 75 ? "good" : pct >= 40 ? "mid" : "badd") + '">You scored ' + g.score + "/" + maxScore + " (" + pct + "%)" + (pct >= 75 ? " — clean isolation. +2 dB margin" : "") + "</div>" +
        '<div class="pager"><div class="kicker">The fault was</div><b>' + esc(s.fault) + "</b></div>" +
        "<p><b>Resolution:</b> " + esc(s.resolution) + "</p>" +
        '<div class="story-box"><div class="kicker">🎓 The lesson</div>' + esc(s.lesson) + "</div>" +
        '<div class="btn-row"><a class="btn primary" href="#/warroom">Back to the board</a>' +
        '<button class="btn ghost" id="scen-retry">Run this one again</button></div></div>';
      $("#scen-retry", main).addEventListener("click", () => { scenRun = { id: s.id, step: 0, score: 0, firstPick: true }; drawScenario(main, s); });
      return;
    }
    const step = s.steps[g.step];
    main.innerHTML =
      '<div class="card"><div class="kicker"><a href="#/warroom" style="color:var(--faint);text-decoration:none">← war room</a> · ' + esc(s.title) + " · step " + (g.step + 1) + "/" + s.steps.length + "</div>" +
      '<div class="pager"><div class="kicker">🚨 Pager · 02:00</div>' + esc(s.briefing) + "</div>" +
      telemetryPanel(s.telemetry, "OPERATION LIGHTPATH — LIVE") +
      '<h3 style="margin-top:18px">' + esc(step.prompt) + "</h3>" +
      choiceButtons(step.choices) +
      '<div id="scen-fb"></div></div>';

    g.firstPick = true;
    $$(".choice", main).forEach(btn => btn.addEventListener("click", () => {
      const c = step.choices[+btn.getAttribute("data-i")];
      if (c.verdict === "correct") {
        if (g.firstPick) g.score += 2;
        $$(".choice", main).forEach(x => {
          const cc = step.choices[+x.getAttribute("data-i")];
          x.disabled = true;
          x.classList.add(cc.verdict === "correct" ? "correct" : cc.verdict === "plausible" ? "plausible" : "wrong");
          x.innerHTML = esc(cc.text) + '<span class="fb">' + esc(cc.feedback) + "</span>";
        });
        $("#scen-fb", main).innerHTML = '<div class="btn-row"><button class="btn primary" id="scen-next">' +
          (g.step + 1 < s.steps.length ? "Next step →" : "Reveal root cause →") + "</button></div>";
        $("#scen-next", main).addEventListener("click", () => { g.step++; drawScenario(main, s); });
      } else {
        if (c.verdict === "plausible" && g.firstPick) g.score += 1;
        g.firstPick = false;
        btn.disabled = true;
        btn.classList.add(c.verdict === "plausible" ? "plausible" : "wrong");
        btn.innerHTML = esc(c.text) + '<span class="fb">' + esc(c.feedback) + "</span>";
      }
    }));
  }

  /* ════════════════════ STUDY HALL ═══════════════════════════ */
  const study = { tab: "metrics", flashIdx: 0, flipped: false, deck: null, quiz: null };

  function renderStudy(main, arg) {
    if (!O.metrics) return dataMissing(main);
    if (arg && ["metrics", "flash", "quiz"].includes(arg)) study.tab = arg;
    main.innerHTML =
      '<div class="card"><div class="kicker">Study hall</div><h1>The numbers that run the show 🎓</h1>' +
      '<p class="muted">' + esc(O.fecConcept || "") + "</p>" +
      '<div class="btn-row">' +
      '<button class="btn ' + (study.tab === "metrics" ? "primary" : "") + '" data-tab="metrics">📊 Reference table</button>' +
      '<button class="btn ' + (study.tab === "flash" ? "primary" : "") + '" data-tab="flash">🎴 Flashcards</button>' +
      '<button class="btn ' + (study.tab === "quiz" ? "primary" : "") + '" data-tab="quiz">✍️ Quiz' + (P.bestQuiz != null ? " · best " + P.bestQuiz + "/" + (O.quiz || []).length : "") + "</button>" +
      "</div></div><div id='study-body'></div>" + caveatHtml();
    $$("[data-tab]", main).forEach(b => b.addEventListener("click", () => {
      study.tab = b.getAttribute("data-tab");
      if (study.tab === "quiz") study.quiz = null;
      renderStudy(main);
    }));
    const body = $("#study-body", main);
    if (study.tab === "metrics") drawMetricsTable(body);
    else if (study.tab === "flash") drawFlash(body);
    else drawQuiz(body);
  }

  function drawMetricsTable(body) {
    body.innerHTML = '<div class="card" style="overflow-x:auto"><table class="mtable"><thead><tr>' +
      "<th>Metric</th><th>Unit</th><th>Typical / target</th><th>Good vs bad</th><th>Drives</th></tr></thead><tbody>" +
      O.metrics.map(m => "<tr><td>" + esc(m.name) + '</td><td class="unit">' + esc(m.unit) + "</td><td>" + esc(m.typical) +
        "</td><td>" + esc(m.goodBad) + "</td><td class='muted'>" + esc(m.drives) + "</td></tr>").join("") +
      "</tbody></table></div>";
  }

  function drawFlash(body) {
    if (!study.deck) study.deck = O.metrics.map(m => m.flash);
    const card = study.deck[study.flashIdx % study.deck.length];
    body.innerHTML =
      '<div class="card"><div class="flash-stage"><div class="flash-card' + (study.flipped ? " flipped" : "") + '" id="fcard" role="button" tabindex="0" aria-label="Flashcard — press Enter to flip">' +
      '<div class="flash-face front"><div class="kicker">Question ' + (study.flashIdx % study.deck.length + 1) + "/" + study.deck.length + " · tap to flip</div><h3>" + esc(card.front) + "</h3></div>" +
      '<div class="flash-face back"><div class="kicker">Answer</div><p>' + esc(card.back) + "</p></div>" +
      "</div></div>" +
      '<div class="btn-row" style="justify-content:center;margin-top:18px">' +
      '<button class="btn ghost" id="f-prev">← Prev</button>' +
      '<button class="btn" id="f-flip">Flip 🔁</button>' +
      '<button class="btn ghost" id="f-shuf">Shuffle 🔀</button>' +
      '<button class="btn primary" id="f-next">Next →</button></div></div>';
    $("#fcard", body).addEventListener("click", () => { study.flipped = !study.flipped; $("#fcard", body).classList.toggle("flipped"); });
    $("#fcard", body).addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); study.flipped = !study.flipped; $("#fcard", body).classList.toggle("flipped"); }
    });
    $("#f-flip", body).addEventListener("click", () => { study.flipped = !study.flipped; $("#fcard", body).classList.toggle("flipped"); });
    $("#f-next", body).addEventListener("click", () => { study.flashIdx++; study.flipped = false; drawFlash(body); });
    $("#f-prev", body).addEventListener("click", () => { study.flashIdx = (study.flashIdx - 1 + study.deck.length) % study.deck.length; study.flipped = false; drawFlash(body); });
    $("#f-shuf", body).addEventListener("click", () => {
      for (let i = study.deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [study.deck[i], study.deck[j]] = [study.deck[j], study.deck[i]]; }
      study.flashIdx = 0; study.flipped = false; drawFlash(body);
    });
  }

  function drawQuiz(body) {
    const Q = O.quiz || [];
    if (!study.quiz) study.quiz = { i: 0, score: 0 };
    const g = study.quiz;
    if (g.i >= Q.length) {
      if (P.bestQuiz == null || g.score > P.bestQuiz) { P.bestQuiz = g.score; save(); }
      lms("completed", "study/quiz", "Study Hall quiz", { score: { raw: g.score, max: Q.length } });
      body.innerHTML = '<div class="card glow center" style="padding:40px">' +
        "<h1>" + g.score + " / " + Q.length + "</h1>" +
        '<p class="muted">' + (g.score >= Q.length * 0.85 ? "Certified photon wrangler. 🏆" : g.score >= Q.length * 0.6 ? "Strong — the reference table is sinking in. 🌟" : "Keep at it — flashcards are two clicks away. 🎴") + "</p>" +
        '<div class="btn-row" style="justify-content:center"><button class="btn primary" id="q-again">Retake</button></div></div>';
      $("#q-again", body).addEventListener("click", () => { study.quiz = null; drawQuiz(body); });
      return;
    }
    const q = Q[g.i];
    body.innerHTML =
      '<div class="scorebar"><span>Q' + (g.i + 1) + "/" + Q.length + '</span><div class="prog"><i style="width:' + (g.i / Q.length * 100) + '%"></i></div><span>SCORE ' + g.score + "</span></div>" +
      '<div class="card"><h3>' + esc(q.q) + "</h3>" +
      '<div class="choices">' + q.choices.map((c, i) => '<button class="choice" data-i="' + i + '">' + esc(c) + "</button>").join("") + "</div>" +
      "<div id='q-fb'></div></div>";
    $$(".choice", body).forEach(btn => btn.addEventListener("click", () => {
      const i = +btn.getAttribute("data-i");
      const right = i === q.answer;
      if (right) g.score++;
      $$(".choice", body).forEach(x => {
        x.disabled = true;
        const xi = +x.getAttribute("data-i");
        if (xi === q.answer) x.classList.add("correct");
        else if (xi === i) x.classList.add("wrong");
      });
      $("#q-fb", body).innerHTML =
        '<div class="result-banner ' + (right ? "good" : "badd") + '">' + (right ? "✓ Correct." : "✗ Not quite.") + ' <span class="small">' + esc(q.explain) + "</span></div>" +
        '<div class="btn-row"><button class="btn primary" id="q-next">' + (g.i + 1 < Q.length ? "Next →" : "Finish →") + "</button></div>";
      $("#q-next", body).addEventListener("click", () => { g.i++; drawQuiz(body); });
    }));
  }

  /* ════════════════════ CERTIFY (assessment) ═════════════════ */
  let assessRun = null; // { mode: "pre"|"exam", qs, i, answers[] }

  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function sampleQuestions(perSkill) {
    const A = O.assessment;
    let qs = [];
    Object.keys(A.skills).forEach(sk => {
      const bank = shuffled(A.pool.filter(q => q.skill === sk)).slice(0, perSkill);
      qs = qs.concat(bank);
    });
    return shuffled(qs).map(q => {
      const choices = shuffled(q.choices.map((text, i) => ({ text, correct: i === q.answer })));
      return { q: q.q, skill: q.skill, explain: q.explain, choices };
    });
  }

  function scoreRun(run) {
    const bySkill = {};
    Object.keys(O.assessment.skills).forEach(sk => { bySkill[sk] = { ok: 0, n: 0 }; });
    run.qs.forEach((q, i) => {
      bySkill[q.skill].n++;
      if (run.answers[i] && run.answers[i].correct) bySkill[q.skill].ok++;
    });
    const ok = run.answers.filter(a => a && a.correct).length;
    return { pct: Math.round(ok / run.qs.length * 100), ok, n: run.qs.length, bySkill, date: new Date().toISOString().slice(0, 10) };
  }

  function skillBars(bySkill, flagPct) {
    const A = O.assessment;
    return Object.keys(A.skills).map(sk => {
      const s = bySkill[sk] || { ok: 0, n: 0 };
      const pct = s.n ? Math.round(s.ok / s.n * 100) : 0;
      const low = pct < (flagPct || 60);
      return '<div class="skill-row">' +
        '<span class="skill-name">' + esc(A.skills[sk].emoji) + " " + esc(A.skills[sk].name) + "</span>" +
        '<div class="skill-bar"><i style="width:' + pct + '%;background:' + (low ? "var(--bad)" : pct >= 80 ? "var(--ok)" : "var(--warn)") + '"></i></div>' +
        '<span class="skill-pct">' + s.ok + "/" + s.n + "</span>" +
        (low ? '<a class="tree-link" href="' + esc(A.skills[sk].review) + '">review ↗</a>' : "") +
        "</div>";
    }).join("");
  }

  function renderCertify(main) {
    if (!O.assessment) return dataMissing(main);
    const A = O.assessment, cfg = A.config;

    if (assessRun) return drawAssessQuestion(main);

    const pre = P.assess.pre, exam = P.assess.exam;
    main.innerHTML =
      '<div class="card glow"><div class="kicker">Certification track</div>' +
      "<h1>Prove it 🎖️</h1>" +
      '<p class="muted">The full assessment path for <b>' + esc(cfg.courseName) + "</b> v" + esc(cfg.version) + ": a 10-question pre-test to set your baseline, the course itself, then a randomized " + (cfg.examCount * 5) + "-question final exam across five skills. Pass at " + cfg.passPct + "% and the certificate is yours. <a href='https://github.com/vijay-sachdeva/optical-network-lab/blob/main/docs/curriculum.md' target='_blank' rel='noopener'>Full curriculum spec ↗</a></p></div>" +

      '<div class="grid cols-2">' +
      '<div class="card"><div class="kicker">Step 1 · Baseline</div><h3>📋 Pre-test</h3>' +
      '<p class="small muted">10 randomized questions, 2 per skill. No pass bar — this is the "before" picture that makes your score lift measurable.</p>' +
      (pre
        ? '<div class="result-banner mid">Baseline: <b>' + pre.pct + "%</b> on " + esc(pre.date) + "</div>" + skillBars(pre.bySkill, 0) +
          '<div class="btn-row"><button class="btn ghost" id="pre-retake">Retake baseline</button></div>'
        : '<div class="btn-row"><button class="btn primary" id="pre-start">Take the pre-test →</button></div>') +
      "</div>" +

      '<div class="card"><div class="kicker">Step 3 · Prove it</div><h3>🎓 Final exam</h3>' +
      '<p class="small muted">' + (cfg.examCount * 5) + " randomized questions, " + cfg.examCount + ' per skill, no feedback until the end. Pass ≥ ' + cfg.passPct + "%; any skill under " + cfg.skillFlagPct + "% gets flagged for review.</p>" +
      (!pre
        ? '<p class="small" style="color:var(--warn)">Take the pre-test first — the exam unlocks after your baseline is recorded.</p>'
        : (exam
          ? '<div class="result-banner ' + (exam.passed ? "good" : "badd") + '">' + (exam.passed ? "✓ PASSED" : "Best attempt") + ": <b>" + exam.pct + "%</b> on " + esc(exam.date) +
            (exam.lift != null ? ' · lift vs baseline: <b>' + (exam.lift >= 0 ? "+" : "") + exam.lift + " pts</b>" : "") + "</div>" + skillBars(exam.bySkill, cfg.skillFlagPct) +
            '<div class="btn-row"><button class="btn ' + (exam.passed ? "ghost" : "primary") + '" id="exam-start">' + (exam.passed ? "Retake exam" : "Retake exam →") + "</button></div>"
          : '<div class="btn-row"><button class="btn primary" id="exam-start">Start the exam →</button></div>')) +
      "</div></div>" +

      (exam && exam.passed ?
        '<div class="card challenge"><div class="kicker">🏆 Certificate</div>' +
        '<div class="btn-row" style="align-items:center"><label class="small muted">Name on certificate&nbsp;' +
        '<input id="cert-name" class="cert-input" maxlength="60" placeholder="Your name (stays on this device)" value="' + esc(P.assess.name || "") + '"/></label>' +
        '<button class="btn primary" id="cert-show">View certificate</button></div>' +
        '<p class="small muted">Client-side self-assessment record — your name never leaves this browser. Not a proctored credential.</p></div>'
        : "") +

      '<div class="card"><div class="kicker">Pilot instrumentation</div>' +
      '<p class="small muted">Running this as a pilot? Learners can export their full results — baseline, exam, per-skill scores, gates passed, scenario record, and the local event log — as a JSON file to send to the facilitator. Nothing is transmitted automatically; see the <a href="#/about">privacy notes</a>.</p>' +
      '<div class="btn-row"><button class="btn ghost" id="export-results">⬇ Export my results (JSON)</button></div></div>' +
      caveatHtml();

    const startRun = mode => {
      assessRun = { mode, qs: sampleQuestions(mode === "pre" ? cfg.preCount : cfg.examCount), i: 0, answers: [] };
      lms("experienced", "certify/" + mode, mode === "pre" ? "Pre-test" : "Final exam");
      drawAssessQuestion(main);
    };
    const preBtn = $("#pre-start", main) || $("#pre-retake", main);
    if (preBtn) preBtn.addEventListener("click", () => startRun("pre"));
    const examBtn = $("#exam-start", main);
    if (examBtn) examBtn.addEventListener("click", () => startRun("exam"));
    const certBtn = $("#cert-show", main);
    if (certBtn) certBtn.addEventListener("click", () => {
      P.assess.name = ($("#cert-name", main).value || "").trim();
      save();
      drawCertificate(main);
    });
    const exp = $("#export-results", main);
    if (exp) exp.addEventListener("click", exportResults);
  }

  function drawAssessQuestion(main) {
    const run = assessRun, cfg = O.assessment.config;
    if (run.i >= run.qs.length) return drawAssessResults(main);
    const q = run.qs[run.i];
    main.innerHTML =
      '<div class="scorebar"><span>' + (run.mode === "pre" ? "PRE-TEST" : "FINAL EXAM") + " · Q" + (run.i + 1) + "/" + run.qs.length + "</span>" +
      '<div class="prog"><i style="width:' + (run.i / run.qs.length * 100) + '%"></i></div>' +
      '<span>' + esc(O.assessment.skills[q.skill].emoji) + "</span></div>" +
      '<div class="card"><h3>' + esc(q.q) + "</h3>" +
      '<div class="choices">' + q.choices.map((c, i) => '<button class="choice" data-i="' + i + '">' + esc(c.text) + "</button>").join("") + "</div>" +
      '<p class="small muted" style="margin-bottom:0">No feedback until the end — answer and move on. <button class="btn ghost" id="assess-quit" style="padding:2px 10px;font-size:.78rem">Abandon</button></p></div>';
    $$(".choice", main).forEach(btn => btn.addEventListener("click", () => {
      run.answers[run.i] = q.choices[+btn.getAttribute("data-i")];
      run.i++;
      drawAssessQuestion(main);
    }));
    $("#assess-quit", main).addEventListener("click", () => { assessRun = null; renderCertify(main); });
  }

  function drawAssessResults(main) {
    const run = assessRun, cfg = O.assessment.config;
    const r = scoreRun(run);
    assessRun = null;

    if (run.mode === "pre") {
      P.assess.pre = r;
      save();
      lms("completed", "certify/pre", "Pre-test", { score: { scaled: r.pct / 100, raw: r.ok, max: r.n } });
      main.innerHTML =
        '<div class="card glow center" style="padding:40px 24px"><div class="p-emoji" style="font-size:3rem">📋</div>' +
        "<h1>Baseline: " + r.pct + "%</h1>" +
        '<p class="muted" style="max-width:520px;margin:0 auto">No judgment — that\'s the "before" picture. Now go light the wavelength: the Journey, the trees, the games. The exam will measure the difference.</p></div>' +
        '<div class="card"><div class="kicker">Your starting point by skill</div>' + skillBars(r.bySkill, 0) + "</div>" +
        '<div class="btn-row"><a class="btn primary" href="#/stage/1">Start the Journey →</a><button class="btn ghost" id="back-certify">Back to Certify</button></div>';
      $("#back-certify", main).addEventListener("click", () => renderCertify(main));
      return;
    }

    // exam
    const passed = r.pct >= cfg.passPct;
    r.passed = passed;
    r.lift = P.assess.pre ? r.pct - P.assess.pre.pct : null;
    const prevBest = P.assess.exam;
    if (!prevBest || r.pct > prevBest.pct || (passed && !prevBest.passed)) P.assess.exam = r;
    save();
    lms(passed ? "passed" : "failed", "certify/exam", "Final exam", { score: { scaled: r.pct / 100, raw: r.ok, max: r.n }, success: passed });
    if (window.FTL_LMS) FTL_LMS.reportExam(r.pct, passed);
    if (passed && (!prevBest || !prevBest.passed)) addXp(5);

    const wrong = run.qs.map((q, i) => ({ q, a: run.answers[i], i })).filter(x => !x.a || !x.a.correct);
    main.innerHTML =
      '<div class="card glow center" style="padding:36px 24px">' +
      '<div class="p-emoji" style="font-size:3rem">' + (passed ? "🏆" : "📚") + "</div>" +
      "<h1>" + r.pct + "% — " + (passed ? "PASSED" : "not yet") + "</h1>" +
      '<p class="muted">' + r.ok + "/" + r.n + " correct · pass bar " + cfg.passPct + "%" +
      (r.lift != null ? " · <b style='color:var(--light)'>" + (r.lift >= 0 ? "+" : "") + r.lift + " points vs your baseline</b>" : "") + "</p>" +
      (passed ? '<span class="stamp">CERTIFIED · +5 dB</span>' : "") + "</div>" +
      '<div class="card"><div class="kicker">Skill breakdown</div>' + skillBars(r.bySkill, cfg.skillFlagPct) +
      '<p class="small muted">Skills under ' + cfg.skillFlagPct + "% link back to the module that teaches them.</p></div>" +
      (wrong.length ? '<div class="card"><div class="kicker">Review — what you missed</div>' +
        wrong.map(x =>
          '<div class="decision-line"><span class="q">' + esc(x.q.q) + "</span>" +
          '<div class="small" style="color:var(--bad)">Your answer: ' + esc(x.a ? x.a.text : "(skipped)") + "</div>" +
          '<div class="small" style="color:var(--ok)">Correct: ' + esc((x.q.choices.find(c => c.correct) || {}).text) + "</div>" +
          '<div class="small muted">' + esc(x.q.explain) + "</div></div>"
        ).join("") + "</div>" : "") +
      '<div class="btn-row">' +
      '<button class="btn primary" id="back-certify">' + (passed ? "Get your certificate →" : "Back to Certify") + "</button>" +
      '<a class="btn ghost" href="#/journey">Mission map</a></div>';
    $("#back-certify", main).addEventListener("click", () => renderCertify(main));
  }

  function drawCertificate(main) {
    const cfg = O.assessment.config, e = P.assess.exam;
    if (!e || !e.passed) { location.hash = "#/certify"; return; }
    const name = P.assess.name || "Anonymous Photon Wrangler";
    main.innerHTML =
      '<div class="cert-print" id="certificate">' +
      '<div class="cert-frame">' +
      '<div class="cert-band"></div>' +
      '<div class="cert-lambda">λ</div>' +
      '<div class="kicker">Certificate of Completion</div>' +
      "<h1>" + esc(name) + "</h1>" +
      '<p class="muted">has completed</p>' +
      "<h2>" + esc(cfg.courseName) + "</h2>" +
      '<p class="muted">Follow the Light · interactive optical network engineering lab · v' + esc(cfg.version) + "</p>" +
      '<div class="cert-score">Final exam: <b>' + e.pct + "%</b>" +
      (e.lift != null ? " · Score lift vs baseline: <b>" + (e.lift >= 0 ? "+" : "") + e.lift + " pts</b>" : "") +
      " · " + esc(e.date) + "</div>" +
      '<div style="max-width:560px;margin:14px auto 0">' + skillBars(e.bySkill, 0) + "</div>" +
      '<p class="small muted" style="margin-top:18px">Client-side self-assessment record (unproctored). Course content is typical/illustrative — see the curriculum spec.<br/>github.com/vijay-sachdeva/optical-network-lab</p>' +
      '<div class="cert-band"></div>' +
      "</div></div>" +
      '<div class="btn-row no-print" style="justify-content:center"><button class="btn primary" id="cert-print-btn">🖨 Print / save as PDF</button>' +
      '<a class="btn ghost" href="#/certify">← Back</a></div>';
    $("#cert-print-btn", main).addEventListener("click", () => window.print());
  }

  function exportResults() {
    const data = {
      course: O.assessment.config.courseName,
      version: O.assessment.config.version,
      exportedAt: new Date().toISOString(),
      name: P.assess.name || null,
      baseline: P.assess.pre,
      exam: P.assess.exam,
      marginBankDb: P.xp,
      gatesPassed: Object.keys(P.stages).map(Number).sort((a, b) => a - b),
      scenarios: P.scen,
      bestCall: P.bestCall,
      bestQuiz: P.bestQuiz,
      eventLog: window.FTL_LMS ? FTL_LMS.eventLog() : []
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ftl-results-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  /* ════════════════════ ECOSYSTEM ════════════════════════════ */
  const calcState = { strands: 432, gen: 1, cl: false };

  function renderEcosystem(main) {
    if (!O.glass || !O.players) return dataMissing(main);
    const g = O.glass;
    main.innerHTML =
      '<div class="card glow"><div class="kicker">The glass & the players</div>' +
      "<h1>Where your fiber pair actually lives 🏗️</h1>" +
      '<p class="muted">' + esc(g.intro) + "</p></div>" +

      '<div class="grid cols-2">' +
      g.layers.map(l =>
        '<div class="card"><div class="p-emoji">' + esc(l.emoji) + "</div><h3>" + esc(l.name) + "</h3>" +
        "<p>" + esc(l.what) + "</p>" +
        '<div class="ref-box">' + esc(l.numbers) + "</div></div>"
      ).join("") + "</div>" +

      '<div class="card challenge"><div class="kicker">🧮 ' + esc(g.math.title) + "</div><ul class='field-list'>" +
      g.math.lines.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
      '<hr class="spectrum"/>' +
      '<h3>Capacity calculator — light up a cable</h3>' +
      '<div class="btn-row" style="align-items:center">' +
      '<label class="small muted">Cable size <select id="calc-strands" class="btn" style="padding:6px 10px">' +
      g.strandOptions.map(n => '<option value="' + n + '"' + (n === calcState.strands ? " selected" : "") + ">" + n + " strands</option>").join("") +
      "</select></label>" +
      '<label class="small muted">Generation <select id="calc-gen" class="btn" style="padding:6px 10px">' +
      g.generations.map((x, i) => '<option value="' + i + '"' + (i === calcState.gen ? " selected" : "") + ">" + esc(x.label) + "</option>").join("") +
      "</select></label>" +
      '<label class="small muted"><input type="checkbox" id="calc-cl"' + (calcState.cl ? " checked" : "") + "/> add L-band (×2)</label>" +
      "</div><div id='calc-out'></div></div>" +

      '<div class="card"><div class="kicker">🗺️ The value chain</div>' +
      "<h3>Who builds, sells, and lights the path</h3>" +
      '<p class="small muted">Ten kinds of company touch Operation Lightpath between the capacity forecast and the 02:00 page — in roughly this order.</p></div>' +
      '<div class="grid cols-2">' +
      O.players.map(p =>
        '<div class="card"><div class="stage-head"><div class="p-emoji">' + esc(p.emoji) + '</div><div style="flex:1">' +
        "<h3 style='margin-bottom:2px'>" + esc(p.name) + "</h3>" +
        '<div class="small" style="color:var(--info)">' + esc(p.who) + "</div></div></div>" +
        "<p><b>" + esc(p.role) + "</b></p>" +
        '<p class="small muted">' + esc(p.sells) + "</p>" +
        '<div class="story-box" style="margin:10px 0 8px"><div class="kicker">Insider read</div><span class="small">' + esc(p.insight) + "</span></div>" +
        "<div>" + (p.stages || []).map(n => '<a class="chip clickable" style="text-decoration:none" href="#/stage/' + n + '">' + n + ". " + esc((O.stages && O.stages[n - 1] || {}).short || n) + "</a>").join("") + "</div></div>"
      ).join("") + "</div>" +

      '<div class="card small muted">💡 <b style="color:var(--text)">The asymmetry that explains everything:</b> ' + esc(g.insight) + "</div>" +
      caveatHtml();

    const recalc = () => {
      const gen = g.generations[calcState.gen];
      const pairs = calcState.strands / 2;
      const perPair = gen.channels * gen.gbps / 1000 * (calcState.cl ? 2 : 1);
      const total = perPair * pairs;
      $("#calc-out", main).innerHTML =
        '<div class="grid cols-3" style="margin-top:14px">' +
        '<div class="telemetry center"><div class="kicker">fiber pairs</div><div class="stat-big spectrum-text">' + pairs.toLocaleString() + "</div><div class='small muted'>" + calcState.strands + " strands ÷ 2</div></div>" +
        '<div class="telemetry center"><div class="kicker">per pair</div><div class="stat-big spectrum-text">' + perPair.toFixed(1) + " T</div><div class='small muted'>" + gen.channels + " ch × " + gen.gbps + "G" + (calcState.cl ? " × 2 bands" : "") + "</div></div>" +
        '<div class="telemetry center"><div class="kicker">whole cable, fully lit</div><div class="stat-big spectrum-text">' + (total >= 1000 ? (total / 1000).toFixed(1) + " P" : Math.round(total).toLocaleString() + " T") + "bps</div><div class='small muted'>" + esc(gen.note) + "</div></div>" +
        "</div>" +
        '<p class="small muted" style="margin-bottom:0">Illustrative ceiling — real cables run mostly dark for years. That’s not waste; that’s the option value the trench bought.</p>';
    };
    recalc();
    $("#calc-strands", main).addEventListener("change", e => { calcState.strands = +e.target.value; recalc(); });
    $("#calc-gen", main).addEventListener("change", e => { calcState.gen = +e.target.value; recalc(); });
    $("#calc-cl", main).addEventListener("change", e => { calcState.cl = e.target.checked; recalc(); });
  }

  /* ════════════════════ ABOUT ════════════════════════════════ */
  function renderAbout(main) {
    const m = O.mission || {};
    main.innerHTML =
      '<div class="card"><div class="kicker">About</div><h1>Follow the Light <span class="lambda spectrum-text">λ</span></h1>' +
      "<p>An interactive field guide to <b>optical network engineering</b> — the discipline of turning dark fiber into wavelengths that carry the internet between data centers. You play the engineer running <b>" + esc(m.name || "the mission") + "</b>: lighting a " + esc(m.capacity || "400G") + " wave across " + esc(m.km || "480") + " km and keeping it alive.</p>" +
      "<h3>How to use it</h3><ul class='field-list'>" +
      "<li><b>The Journey</b> — the 14-stage pipeline from capacity planning to 2 a.m. troubleshooting. Each stage: why it exists, what data arrives, what decisions get made, what gate you must pass. One interactive call per stage.</li>" +
      "<li><b>Parts Bin</b> — the component encyclopedia: routers, coherent pluggables, ROADMs, EDFAs, OTDRs and friends.</li>" +
      "<li><b>Decision Lab</b> — six walkable decision trees (optic choice, amplification, health ladder, go/no-go, troubleshooting, protection).</li>" +
      "<li><b>Make the Call & War Room</b> — games that train the core skill: reading telemetry and acting on it.</li>" +
      "<li><b>Study Hall</b> — the metrics reference, flashcards, and quiz.</li></ul>" +
      "<h3>The one big caveat</h3><p class='muted'>Every numeric range here (OSNR requirements, FEC limits, span losses, launch powers) is <b>typical and illustrative</b>, synthesized from public standards (OIF 400ZR, OpenZR+, OpenROADM) and vendor educational material. Real systems differ. Validate against actual equipment specs before using any of this for production decisions.</p>" +
      "<h3>Data model</h3><p class='small muted'>The content is plain structured data — <code>Stage</code>, <code>Component</code>, <code>Metric</code>, <code>DecisionTree</code>, <code>Scenario</code>, <code>Assessment</code> objects in <code>js/data/</code> — so it can be extended, corrected, or reused. PRs welcome.</p>" +

      "<h3>Review status</h3><p class='small muted'>⚠️ This content has <b>not yet been reviewed by independent optical SMEs</b>. It teaches reasoning patterns and vocabulary, not production thresholds. If you're an optical engineer and spot an error, <a href='https://github.com/vijay-sachdeva/optical-network-lab/issues' target='_blank' rel='noopener'>open an issue</a> — reviewer credits will be listed here.</p>" +

      "<h3>Sources</h3><ul class='field-list small'>" +
      "<li>OIF 400ZR Implementation Agreement (oiforum.com) — coherent DCI interface, C-FEC</li>" +
      "<li>OpenZR+ MSA (openzrplus.org) — multi-rate coherent modes, oFEC</li>" +
      "<li>OpenROADM MSA (openroadm.org) — open line-system model</li>" +
      "<li>ITU-T G.694.1 — DWDM flexible grid; ITU-T G.652/G.654 — fiber types</li>" +
      "<li>ADL xAPI specification (adlnet.gov) — learner-telemetry event format</li>" +
      "<li>Vendor educational material (Ciena, Cisco, Nokia, EXFO, VIAVI application notes) for typical ranges</li></ul>" +

      "<h3>Privacy</h3><p class='small muted'>No accounts, no cookies, no analytics, no PII collection. All progress, scores, and the certificate name live in <b>your browser's localStorage only</b> and never leave your machine. The optional xAPI/LMS integration transmits data only if you (or your LMS) explicitly configure an endpoint — see <a href='https://github.com/vijay-sachdeva/optical-network-lab/blob/main/docs/lms-integration.md' target='_blank' rel='noopener'>LMS integration docs</a>. \"Export my results\" produces a local file download; you choose who receives it.</p>" +

      "<h3>For trainers & LMS admins</h3><p class='small muted'>See the <a href='https://github.com/vijay-sachdeva/optical-network-lab/blob/main/docs/curriculum.md' target='_blank' rel='noopener'>curriculum spec</a> (objectives, seat time, pass criteria) and <a href='https://github.com/vijay-sachdeva/optical-network-lab/blob/main/docs/lms-integration.md' target='_blank' rel='noopener'>LMS integration guide</a> (SCORM 1.2 package, xAPI statements). The <a href='#/certify'>Certify tab</a> has the pre/post assessment and pilot results export.</p>" +

      '<div class="btn-row"><a class="btn" href="https://github.com/vijay-sachdeva/optical-network-lab" target="_blank" rel="noopener">⭐ Source on GitHub</a>' +
      '<a class="btn ghost" href="https://github.com/vijay-sachdeva/optical-network-lab/blob/main/CHANGELOG.md" target="_blank" rel="noopener">v0.2.0 · changelog</a>' +
      '<button class="btn ghost" id="reset-progress">Reset my progress</button></div></div>' + caveatHtml();
    $("#reset-progress", main).addEventListener("click", () => {
      if (confirm("Reset all progress (stages, scores, margin bank)?")) {
        localStorage.removeItem(STORE_KEY);
        P.xp = 0; P.stages = {}; P.scen = {}; P.bestCall = null; P.bestQuiz = null;
        renderXp(); location.hash = "#/journey";
      }
    });
  }

  /* ── boot ───────────────────────────────────────────────────── */
  document.addEventListener("DOMContentLoaded", () => {
    renderXp();
    nav();
  });
})();
