/* Client portal. Demo mode (default) uses made-up data held in memory. When portal-config.js has a Supabase URL and key,
   sign-in uses a real emailed 6-digit code (invite-only: unknown addresses cannot create accounts). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var CFG = window.PORTAL_CONFIG || {}, DICT = window.PORTAL_I18N;
  var REAL = !!(CFG.supabaseUrl && CFG.supabaseKey);
  var DEMO_CODE = "123456", LIMIT = 90, WARN = 70, TICK = 83;
  var client = null;

  /* ---------- Language ---------- */
  var LOCALES = { en: "en-GB", fr: "fr-FR", es: "es-ES" };
  var lang = "en";
  try {
    var saved = localStorage.getItem("tsr-lang");
    var nav = (navigator.language || "en").slice(0, 2);
    lang = DICT[saved] ? saved : DICT[nav] ? nav : "en";
  } catch (e) {}
  function t(key, vars) {
    var s = (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
    return vars ? s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] === undefined ? "" : vars[k]; }) : s;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dateFmt(d, opts) { return new Intl.DateTimeFormat(LOCALES[lang], opts).format(d); }
  var today = new Date(); today.setHours(12, 0, 0, 0);
  function plus(n) { var d = new Date(today.getTime()); d.setDate(d.getDate() + n); return d; }
  function workday(n) { var d = plus(n), w = d.getDay(); if (w === 6) d.setDate(d.getDate() + 2); else if (w === 0) d.setDate(d.getDate() + 1); return d; }
  var longDate = { weekday: "short", day: "numeric", month: "short" }, shortDate = { day: "numeric", month: "short" };

  function applyStatic() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-html]"), function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-ph]"), function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false"); });
    $("p-hello").textContent = t("app.hello", { name: userName });
    $("v-text").innerHTML = t("verify.text", { mail: esc($("l-mail").value.trim()) });
    if ($("dot")) $("dot").setAttribute("aria-label", unread + " " + t(unread === 1 ? "home.msgOne" : "home.msgMany"));
    if (cooldownLeft > 0) $("v-resend").textContent = t("verify.resendWait", { s: cooldownLeft });
    document.title = (window.BRAND ? window.BRAND.name : "") + " | " + t("app.nav");
  }
  function setLang(l) {
    lang = l; try { localStorage.setItem("tsr-lang", l); } catch (e) {}
    applyStatic(); if (!REAL || demoShown) renderAll();
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });

  /* ---------- Views ---------- */
  var login = $("login"), verify = $("verify"), app = $("app");
  var userName = "Priya", demoShown = !REAL;
  function show(el) {
    [login, verify, app].forEach(function (x) { x.hidden = x !== el; });
    window.scrollTo(0, 0);
    el.focus && el.focus({ preventScroll: true });
  }
  if (REAL) $("demo-bar").hidden = true;

  /* ---------- Sign in with an emailed 6-digit code ---------- */
  var attempts = 0, cooldown = null, cooldownLeft = 0;

  function loadClient() {
    if (client) return Promise.resolve(client);
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = function () { client = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } }); res(client); };
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function sendCode(mail) {
    if (!REAL) return Promise.resolve();
    return loadClient().then(function (c) {
      return c.auth.signInWithOtp({ email: mail, options: { shouldCreateUser: false } });
    }).then(function (r) {
      // Unknown addresses are not told apart from known ones. Only rate limits and network problems are shown.
      if (r && r.error && (r.error.status === 429 || /rate|limit|network|fetch/i.test(r.error.message || ""))) throw r.error;
    });
  }
  function checkCode(mail, code) {
    if (!REAL) return Promise.resolve(code === DEMO_CODE);
    return loadClient().then(function (c) { return c.auth.verifyOtp({ email: mail, token: code, type: "email" }); })
      .then(function (r) { return !r.error && !!(r.data && r.data.session); });
  }

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var mail = $("l-mail").value.trim(), msg = $("login-msg"), f = $("l-mail"), btn = e.target.querySelector("button");
    f.removeAttribute("aria-invalid");
    if (!/^\S+@\S+\.\S+$/.test(mail)) {
      f.setAttribute("aria-invalid", "true"); msg.textContent = t("login.bad"); f.focus(); return;
    }
    msg.textContent = ""; btn.disabled = true;
    sendCode(mail).then(function () {
      attempts = 0; $("v-code").value = ""; $("verify-msg").textContent = "";
      applyStatic(); show(verify); startCooldown(); $("v-code").focus();
    }).catch(function () { msg.textContent = t("net.error"); }).then(function () { btn.disabled = false; });
  });

  function startCooldown() {
    var b = $("v-resend"); clearInterval(cooldown); cooldownLeft = 30;
    b.disabled = true; b.textContent = t("verify.resendWait", { s: cooldownLeft });
    cooldown = setInterval(function () {
      cooldownLeft--;
      if (cooldownLeft <= 0) { clearInterval(cooldown); cooldownLeft = 0; b.disabled = false; b.textContent = t("verify.resend"); }
      else b.textContent = t("verify.resendWait", { s: cooldownLeft });
    }, 1000);
  }
  $("v-resend").addEventListener("click", function () {
    var mail = $("l-mail").value.trim();
    sendCode(mail).then(function () {
      attempts = 0; $("v-code").value = "";
      $("verify-msg").textContent = t(REAL ? "verify.newReal" : "verify.newDemo"); startCooldown(); $("v-code").focus();
    }).catch(function () { $("verify-msg").textContent = t("net.error"); });
  });
  $("v-back").addEventListener("click", function () { clearInterval(cooldown); cooldownLeft = 0; show(login); $("l-mail").focus(); });

  var codeIn = $("v-code");
  codeIn.addEventListener("input", function () {
    codeIn.value = codeIn.value.replace(/\D/g, "").slice(0, 6);
    codeIn.removeAttribute("aria-invalid");
    if (codeIn.value.length === 6) $("verify-form").requestSubmit();
  });

  $("verify-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = $("verify-msg");
    if (attempts >= 5) { msg.textContent = t("verify.locked"); return; }
    if (codeIn.value.length < 6) { codeIn.setAttribute("aria-invalid", "true"); msg.textContent = t("verify.digits"); codeIn.focus(); return; }
    checkCode($("l-mail").value.trim(), codeIn.value).then(function (ok) {
      if (!ok) {
        attempts++; codeIn.setAttribute("aria-invalid", "true");
        msg.textContent = attempts >= 5 ? t("verify.locked") : t(REAL ? "verify.wrong" : "verify.wrongDemo", { n: 5 - attempts });
        codeIn.select(); return;
      }
      clearInterval(cooldown); msg.textContent = "";
      enterApp();
    }).catch(function () { msg.textContent = t("net.error"); });
  });

  function enterApp() {
    if (REAL) {
      // Phase 2 loads the customer's own case from the database. Until then show a plain signed-in notice.
      userName = $("l-mail").value.trim().split("@")[0];
      demoShown = false;
      $("pmain").innerHTML = '<h1 class="p-h" data-i18n="real.title"></h1><p class="p-sub" data-i18n="real.text"></p>';
      document.querySelector(".tabbar").hidden = true;
      $("p-case").textContent = "";
      applyStatic(); show(app);
    } else {
      applyStatic(); show(app); showTab("home");
    }
  }

  $("signout").addEventListener("click", function () {
    if (REAL && client) client.auth.signOut();
    $("l-mail").value = ""; $("l-mail").removeAttribute("aria-invalid"); $("login-msg").textContent = "";
    if (REAL) location.reload(); else { show(login); $("l-mail").focus(); }
  });

  /* ---------- Tabs ---------- */
  var TABS = ["home", "tracker", "messages", "appointments", "documents"];
  var unread = 1;
  function showTab(id) {
    TABS.forEach(function (x) {
      var on = x === id;
      $("panel-" + x).hidden = !on;
      var btn = document.querySelector('.tabbar [data-tab="' + x + '"]');
      if (on) btn.setAttribute("aria-current", "page"); else btn.removeAttribute("aria-current");
    });
    if (id === "messages") { unread = 0; refreshUnread(); }
    window.scrollTo(0, 0);
    $("pmain").focus({ preventScroll: true });
    if (id === "messages") scrollThread();
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (b) { b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function (b) { b.addEventListener("click", function () { showTab(b.getAttribute("data-go")); }); });
  function refreshUnread() {
    $("dot").style.display = unread ? "block" : "none";
    $("dot").setAttribute("aria-label", unread + " " + t(unread === 1 ? "home.msgOne" : "home.msgMany"));
    $("home-unread").textContent = unread;
    $("home-unread-l").textContent = t(unread === 1 ? "home.msgOne" : "home.msgMany");
  }

  /* ---------- Demo data ---------- */
  var PEOPLE = [
    { name: "Priya", role: "role.hire", landed: -72 },
    { name: "Marco", role: "role.partner", landed: -42 },
    { name: "Leo", role: "role.child", landed: -42 },
  ];
  function renderTracker() {
    $("tr-people").innerHTML = PEOPLE.map(function (p) {
      var used = -p.landed, left = LIMIT - used, warn = used >= WARN;
      return '<li class="person"><div class="p-head"><span>' + p.name + ", " + t(p.role) + '</span><span class="chip' + (warn ? " chip-warn" : "") + '">' + t(warn ? "tr.booked" : "tr.ok") + '</span></div>' +
        '<div class="rail" role="img" aria-label="' + esc(t("tr.rail", { n: used })) + '"><div class="rail-fill" style="width:' + Math.min(used / LIMIT, 1) * 100 + '%"></div><div class="rail-tick"></div></div>' +
        '<div class="facts"><span>' + t("tr.landed", { date: dateFmt(plus(p.landed), shortDate), n: used }) + "</span><span>" + t("daysLeft", { n: left }) + "</span><span>" + esc(t("tr.last", { date: dateFmt(plus(p.landed + LIMIT), shortDate) })) + "</span></div></li>";
    }).join("");
    $("home-people").innerHTML = PEOPLE.map(function (p) { return "<li><span>" + p.name + "</span><span>" + t("daysLeft", { n: LIMIT + p.landed }) + "</span></li>"; }).join("");
  }

  var APPTS = [
    { day: 2, time: "17:00", k: "a1", mins: 30 },
    { day: 6, time: "10:30", k: "a2", mins: 60 },
    { day: 9, time: "12:00", k: "a3", mins: 45 },
  ];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function stamp(d, time, add) {
    var h = parseInt(time.slice(0, 2), 10), m = parseInt(time.slice(3), 10) + (add || 0);
    h += Math.floor(m / 60); m = m % 60;
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(h) + pad(m) + "00";
  }
  function renderAppts() {
    $("appts").innerHTML = APPTS.map(function (a, i) {
      return '<li class="appt"><span class="appt-date">' + dateFmt(workday(a.day), longDate) + ", " + a.time + '</span><span class="appt-title">' + t(a.k + ".t") + "</span>" +
        "<dl><dt>" + t("ap.where") + "</dt><dd>" + t(a.k + ".w") + "</dd><dt>" + t("ap.who") + "</dt><dd>" + t(a.k + ".who") + "</dd><dt>" + t("ap.bring") + "</dt><dd>" + t(a.k + ".b") + "</dd></dl>" +
        '<button class="btn btn-line btn-sm" type="button" data-ics="' + i + '">' + t("ap.cal") + "</button></li>";
    }).join("");
    $("home-appts").innerHTML = APPTS.map(function (a) {
      return '<li><span class="when">' + dateFmt(workday(a.day), longDate) + ", " + a.time + '</span><span class="what">' + t(a.k + ".t") + "</span></li>";
    }).join("");
    $("home-next").textContent = t("home.next", { n: LIMIT + PEOPLE[0].landed, date: dateFmt(workday(6), longDate), time: "10:30" });
  }
  $("appts").addEventListener("click", function (e) {
    var b = e.target.closest("[data-ics]"); if (!b) return;
    var a = APPTS[+b.getAttribute("data-ics")], d = workday(a.day);
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Talent Spain Relocation//Demo//EN", "BEGIN:VEVENT",
      "UID:demo-" + a.day + "@talentspain.example", "DTSTAMP:" + stamp(today, "12:00"),
      "DTSTART:" + stamp(d, a.time), "DTEND:" + stamp(d, a.time, a.mins),
      "SUMMARY:" + t(a.k + ".t"), "LOCATION:" + t(a.k + ".w"), "DESCRIPTION:" + t("ap.bring") + ": " + t(a.k + ".b"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    var link = document.createElement("a"); link.href = url; link.download = "appointment.ics";
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  });

  var THREAD = [
    { by: "who.coord", ago: 3, key: "m1" },
    { by: "who.you", me: true, ago: 3, key: "m2" },
    { by: "who.coord", ago: 2, key: "m3" },
    { by: "who.lawyer", ago: 1, isNew: true, key: "m4" },
  ];
  function renderThread() {
    var rtf = new Intl.RelativeTimeFormat(LOCALES[lang], { numeric: "auto" });
    $("thread").innerHTML = THREAD.map(function (m) {
      return '<li class="msg' + (m.me ? " me" : "") + (m.isNew ? " new" : "") + '"><span class="by">' + esc(t(m.by)) + ", " + esc(rtf.format(-m.ago, "day")) + "</span><p>" + esc(m.key ? t(m.key) : m.text) + "</p></li>";
    }).join("");
  }
  function scrollThread() { var l = $("thread").lastElementChild; if (l) l.scrollIntoView({ block: "center" }); }
  $("compose").addEventListener("submit", function (e) {
    e.preventDefault();
    var box = $("c-text"), text = box.value.trim(); if (!text) { box.focus(); return; }
    THREAD.forEach(function (m) { m.isNew = false; });
    THREAD.push({ by: "who.you", me: true, ago: 0, text: text }); box.value = ""; renderThread(); scrollThread();
    setTimeout(function () { THREAD.push({ by: "who.coord", ago: 0, key: "msg.auto" }); renderThread(); scrollThread(); }, 1200);
  });

  var DOCS = [
    { n: "d.passport", w: "Priya", s: "in" }, { n: "d.contract", w: "Priya", s: "in" },
    { n: "d.employer", w: "who.employer", s: "in" }, { n: "d.police", w: "Priya", s: "in" },
    { n: "d.passport", w: "Marco", s: "in" }, { n: "d.passport", w: "Leo", s: "in" },
    { n: "d.address", w: "who.household", s: "in" }, { n: "d.marriage", w: "who.household", s: "in" },
    { n: "d.birth", w: "Leo", s: "review" }, { n: "d.insurance", w: "who.household", s: "need" },
    { n: "d.photos", w: "Priya", s: "need" }, { n: "d.police", w: "Marco", s: "need" },
  ];
  function renderDocs() {
    var got = DOCS.filter(function (d) { return d.s === "in"; }).length;
    var rev = DOCS.filter(function (d) { return d.s === "review"; }).length;
    $("docs-sub").textContent = rev ? t("dc.subRev", { got: got, total: DOCS.length, rev: rev }) : t("dc.sub", { got: got, total: DOCS.length });
    $("docs-fill").style.width = (got / DOCS.length) * 100 + "%";
    $("home-docs").textContent = got + " / " + DOCS.length;
    $("docs").innerHTML = DOCS.map(function (d, i) {
      var right = d.s === "in" ? '<span class="chip">' + t("dc.got") + "</span>"
        : d.s === "review" ? '<span class="chip chip-idle">' + t("dc.rev") + "</span>"
        : '<label class="btn btn-sm" for="up' + i + '">' + t("dc.up") + '<input id="up' + i + '" type="file" accept="image/*,application/pdf" data-up="' + i + '"></label>';
      return '<li class="doc"><span class="doc-name">' + t(d.n) + '<span class="doc-who">' + t(d.w) + "</span></span>" + right + "</li>";
    }).join("");
  }
  $("docs").addEventListener("change", function (e) {
    var i = e.target.getAttribute && e.target.getAttribute("data-up");
    if (i === null || i === undefined || !e.target.files.length) return;
    DOCS[+i].s = "review"; renderDocs();
  });

  function renderAll() { renderTracker(); renderAppts(); renderThread(); renderDocs(); refreshUnread(); applyStatic(); }
  applyStatic();
  if (!REAL) renderAll();
})();
