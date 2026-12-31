(function () {
  var ENDPOINT = "https://wolfcampus-stats.pages.dev/api/collect";
  var VID_KEY = "wc_vid_v1";
  var HEARTBEAT_MS = 15000;
  var MAX_CHUNK_MS = 55000;

  function makeId(prefix) {
    try {
      if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return prefix + "_" + crypto.randomUUID().replace(/-/g, "").slice(0, 20);
      }
    } catch (e) {}
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }

  function getVisitorId() {
    try {
      var saved = localStorage.getItem(VID_KEY);
      if (saved && /^[a-zA-Z0-9_-]{6,64}$/.test(saved)) return saved;
    } catch (e) {}
    var next = makeId("v");
    try { localStorage.setItem(VID_KEY, next); } catch (e) {}
    return next;
  }

  var vid = getVisitorId();
  var sid = makeId("s");
  var ref = document.referrer || "";
  var activeSince = document.visibilityState === "visible" ? Date.now() : 0;
  var accruedMs = 0;

  function drain(now) {
    if (activeSince > 0) {
      accruedMs += Math.min(Math.max(0, now - activeSince), MAX_CHUNK_MS);
      activeSince = now;
    }
    var d = Math.round(Math.min(accruedMs, MAX_CHUNK_MS));
    accruedMs = Math.max(0, accruedMs - d);
    return d;
  }

  function send(type) {
    var now = Date.now();
    var body = JSON.stringify({
      t: type,
      v: vid,
      s: sid,
      p: "home",
      d: type === "enter" ? 0 : drain(now),
      r: type === "enter" ? ref : "",
      l: "项目首页"
    });
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
    } catch (e) {}
    try {
      fetch(ENDPOINT, {
        method: "POST",
        mode: "cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: body
      }).catch(function () {});
    } catch (e) {}
  }

  send("enter");

  setInterval(function () {
    if (document.visibilityState === "visible") send("hb");
  }, HEARTBEAT_MS);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      send("leave");
      activeSince = 0;
    } else {
      activeSince = Date.now();
      send("hb");
    }
  });

  window.addEventListener("pagehide", function () {
    send("leave");
    activeSince = 0;
  });
})();
