/* ============================================================
   FTL_LMS — lightweight LMS/telemetry bridge (no PII by default)

   Three transports, all optional:
   1. SCORM 1.2  — if the app runs inside an LMS-provided frame,
      the standard API discovery walk finds window.API and reports
      completion + score (used by the scorm/ package build).
   2. xAPI       — if an LRS is configured, learner-performance
      statements are POSTed. Configure via localStorage:
        localStorage.setItem('ftl-lrs', JSON.stringify({
          endpoint: "https://lrs.example.com/xapi/",
          auth: "Basic <base64>",            // Authorization header
          actor: { name: "Learner", mbox: "mailto:learner@example.com" }
        }))
      No config → no network calls, ever.
   3. Local log  — last 200 events kept in localStorage for the
      pilot results export. Always on, never leaves the machine.
   ============================================================ */
(function () {
  "use strict";

  var VERB = {
    initialized: "http://adlnet.gov/expapi/verbs/initialized",
    experienced: "http://adlnet.gov/expapi/verbs/experienced",
    completed: "http://adlnet.gov/expapi/verbs/completed",
    passed: "http://adlnet.gov/expapi/verbs/passed",
    failed: "http://adlnet.gov/expapi/verbs/failed",
    answered: "http://adlnet.gov/expapi/verbs/answered"
  };
  var ACTIVITY_BASE = "https://vijay-sachdeva.github.io/optical-network-lab/#";

  /* ---- SCORM 1.2 API discovery (standard parent/opener walk) ---- */
  function findScormApi() {
    function scan(win) {
      var tries = 0;
      while (win && tries < 10) {
        try { if (win.API) return win.API; } catch (e) { return null; }
        if (win.parent === win) break;
        win = win.parent;
        tries++;
      }
      return null;
    }
    try {
      return scan(window) || (window.opener ? scan(window.opener) : null);
    } catch (e) { return null; }
  }

  var scorm = findScormApi();
  var scormReady = false;
  if (scorm) {
    try { scormReady = scorm.LMSInitialize("") === "true"; } catch (e) { scormReady = false; }
  }
  function scormSet(k, v) {
    if (!scormReady) return;
    try { scorm.LMSSetValue(k, String(v)); scorm.LMSCommit(""); } catch (e) { /* LMS hiccup — non-fatal */ }
  }

  /* ---- xAPI (only if explicitly configured) ---- */
  function lrsConfig() {
    try { return JSON.parse(localStorage.getItem("ftl-lrs")); } catch (e) { return null; }
  }
  function sendXapi(verb, objectId, objectName, result) {
    var cfg = lrsConfig();
    if (!cfg || !cfg.endpoint) return;
    var stmt = {
      actor: cfg.actor || { name: "Anonymous learner", account: { homePage: ACTIVITY_BASE, name: "anonymous" } },
      verb: { id: VERB[verb] || VERB.experienced, display: { "en-US": verb } },
      object: {
        id: ACTIVITY_BASE + objectId,
        definition: { name: { "en-US": objectName }, type: "http://adlnet.gov/expapi/activities/module" }
      },
      timestamp: new Date().toISOString()
    };
    if (result) stmt.result = result;
    try {
      fetch(cfg.endpoint.replace(/\/?$/, "/") + "statements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Experience-API-Version": "1.0.3",
          "Authorization": cfg.auth || ""
        },
        body: JSON.stringify(stmt)
      }).catch(function () { /* LRS unreachable — non-fatal */ });
    } catch (e) { /* no fetch / blocked — non-fatal */ }
  }

  /* ---- local event log (pilot instrumentation, never leaves the machine) ---- */
  var LOG_KEY = "ftl-events";
  function logLocal(entry) {
    try {
      var log = JSON.parse(localStorage.getItem(LOG_KEY)) || [];
      log.push(entry);
      if (log.length > 200) log = log.slice(-200);
      localStorage.setItem(LOG_KEY, JSON.stringify(log));
    } catch (e) { /* private mode — non-fatal */ }
  }

  /* ---- public surface ---- */
  window.FTL_LMS = {
    scormActive: scormReady,

    /* emit("passed", "certify/exam", "Final exam", {score:{scaled:.88,raw:22,max:25}, success:true}) */
    emit: function (verb, objectId, objectName, result) {
      logLocal({ t: new Date().toISOString(), verb: verb, object: objectId, result: result || null });
      sendXapi(verb, objectId, objectName, result);
    },

    /* exam outcome → SCORM completion/score (the "basic tracking" tier) */
    reportExam: function (pct, passed) {
      scormSet("cmi.core.score.min", 0);
      scormSet("cmi.core.score.max", 100);
      scormSet("cmi.core.score.raw", Math.round(pct));
      scormSet("cmi.core.lesson_status", passed ? "passed" : "failed");
    },

    eventLog: function () {
      try { return JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch (e) { return []; }
    }
  };

  window.addEventListener("beforeunload", function () {
    if (scormReady) { try { scorm.LMSFinish(""); } catch (e) { /* non-fatal */ } }
  });

  window.FTL_LMS.emit("initialized", "app", "Follow the Light");
})();
