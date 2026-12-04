/* Client portal demo. All data is made up and kept in memory; nothing is sent or stored. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var DEMO_CODE = "123456", LIMIT = 90, WARN = 70, TICK = 83;
  var dFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
  var sFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  var today = new Date(); today.setHours(12, 0, 0, 0);
  function workday(n) { var d = plus(n), w = d.getDay(); if (w === 6) d.setDate(d.getDate() + 2); else if (w === 0) d.setDate(d.getDate() + 1); return d; }
  function plus(n) { var d = new Date(today.getTime()); d.setDate(d.getDate() + n); return d; }

  /* ---------- Sign in with a 6-digit code ---------- */
  var login = $("login"), verify = $("verify"), app = $("app");
  var attempts = 0, cooldown = null;

  function show(el) {
    [login, verify, app].forEach(function (x) { x.hidden = x !== el; });
    window.scrollTo(0, 0);
    el.focus && el.focus({ preventScroll: true });
  }

  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var mail = $("l-mail").value.trim(), msg = $("login-msg"), f = $("l-mail");
    f.removeAttribute("aria-invalid");
    if (!/^\S+@\S+\.\S+$/.test(mail)) {
      f.setAttribute("aria-invalid", "true");
      msg.textContent = "Please enter a valid email address.";
      f.focus();
      return;
    }
    msg.textContent = "";
    $("v-mail").textContent = mail;
    attempts = 0; $("v-code").value = ""; $("verify-msg").textContent = "";
    show(verify); startCooldown(); $("v-code").focus();
  });

  function startCooldown() {
    var left = 30, b = $("v-resend");
    clearInterval(cooldown);
    b.disabled = true; b.textContent = "Send a new code in " + left + "s";
    cooldown = setInterval(function () {
      left--;
      if (left <= 0) { clearInterval(cooldown); b.disabled = false; b.textContent = "Send a new code"; }
      else b.textContent = "Send a new code in " + left + "s";
    }, 1000);
  }

  $("v-resend").addEventListener("click", function () {
    attempts = 0; $("v-code").value = "";
    $("verify-msg").textContent = "A new code is on its way. In this demo it is still 123456.";
    startCooldown(); $("v-code").focus();
  });
  $("v-back").addEventListener("click", function () { clearInterval(cooldown); show(login); $("l-mail").focus(); });

  var codeIn = $("v-code");
  codeIn.addEventListener("input", function () {
    codeIn.value = codeIn.value.replace(/\D/g, "").slice(0, 6);
    codeIn.removeAttribute("aria-invalid");
    if (codeIn.value.length === 6) $("verify-form").requestSubmit();
  });

  $("verify-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = $("verify-msg");
    if (attempts >= 5) { msg.textContent = "Too many attempts. Send a new code to try again."; return; }
    if (codeIn.value.length < 6) {
      codeIn.setAttribute("aria-invalid", "true");
      msg.textContent = "Enter all 6 digits.";
      codeIn.focus();
      return;
    }
    if (codeIn.value !== DEMO_CODE) {
      attempts++;
      codeIn.setAttribute("aria-invalid", "true");
      msg.textContent = attempts >= 5
        ? "Too many attempts. Send a new code to try again."
        : "That code does not match. In this demo it is 123456. " + (5 - attempts) + " tries left.";
      codeIn.select();
      return;
    }
    clearInterval(cooldown);
    msg.textContent = "";
    show(app); showTab("home");
  });

  $("signout").addEventListener("click", function () {
    $("l-mail").value = ""; $("l-mail").removeAttribute("aria-invalid"); $("login-msg").textContent = "";
    show(login); $("l-mail").focus();
  });

  /* ---------- Tabs ---------- */
  var TABS = ["home", "tracker", "messages", "appointments", "documents"];
  var unread = 1;
  function showTab(id) {
    TABS.forEach(function (t) {
      var on = t === id;
      $("panel-" + t).hidden = !on;
      var btn = document.querySelector('.tabbar [data-tab="' + t + '"]');
      if (on) btn.setAttribute("aria-current", "page"); else btn.removeAttribute("aria-current");
    });
    if (id === "messages") { unread = 0; refreshUnread(); }
    window.scrollTo(0, 0);
    $("pmain").focus({ preventScroll: true });
    if (id === "messages") scrollThread();
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab")); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-go]"), function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-go")); });
  });
  function refreshUnread() {
    $("dot").style.display = unread ? "block" : "none";
    $("home-unread").textContent = unread;
    document.querySelector('[data-go="messages"] span').textContent = unread === 1 ? "new message" : "new messages";
  }

  /* ---------- Tracker ---------- */
  var PEOPLE = [
    { name: "Priya", role: "the hire", landed: -72 },
    { name: "Marco", role: "partner", landed: -42 },
    { name: "Leo", role: "age 7", landed: -42 },
  ];
  function state(used) { return used >= LIMIT ? "late" : used >= TICK ? "urgent" : used >= WARN ? "warn" : "ok"; }
  function chipFor(p, used) {
    var s = state(used);
    if (s === "ok") return { cls: "chip", txt: "On track" };
    return { cls: "chip chip-warn", txt: "Appointment booked" };
  }
  function renderTracker() {
    $("tr-people").innerHTML = PEOPLE.map(function (p) {
      var used = -p.landed, left = LIMIT - used, c = chipFor(p, used);
      return '<li class="person"><div class="p-head"><span>' + p.name + ", " + p.role + '</span><span class="' + c.cls + '">' + c.txt + '</span></div>' +
        '<div class="rail" role="img" aria-label="' + used + ' of 90 days used"><div class="rail-fill" style="width:' + Math.min(used / LIMIT, 1) * 100 + '%"></div><div class="rail-tick"></div></div>' +
        '<div class="facts"><span>Landed ' + sFmt.format(plus(p.landed)) + ", day <b>" + used + '</b></span><span><b>' + left + '</b> days left</span><span>Last day ' + sFmt.format(plus(p.landed + LIMIT)) + '</span></div></li>';
    }).join("");
    $("home-people").innerHTML = PEOPLE.map(function (p) {
      var left = LIMIT - -p.landed;
      return "<li><span>" + p.name + '</span><span><b>' + left + "</b> days left</span></li>";
    }).join("");
  }

  /* ---------- Appointments ---------- */
  var APPTS = [
    { day: 2, time: "17:00", title: "Household documents review", where: "Video call with your coordinator", bring: "Marco's and Leo's birth and marriage certificates, to hand", who: "Priya and Marco", mins: 30 },
    { day: 6, time: "10:30", title: "Residence application", where: "Foreigners' office, Alicante", bring: "Passport, signed contract, passport photos and the apostilled folder", who: "Priya, with our coordinator", mins: 60 },
    { day: 9, time: "12:00", title: "Bank account opening", where: "Branch in Elche", bring: "Passport and your foreigner ID number", who: "Priya and Marco", mins: 45 },
  ];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function stamp(d, time, add) {
    var h = parseInt(time.slice(0, 2), 10), m = parseInt(time.slice(3), 10) + (add || 0);
    h += Math.floor(m / 60); m = m % 60;
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(h) + pad(m) + "00";
  }
  function renderAppts() {
    $("appts").innerHTML = APPTS.map(function (a, i) {
      return '<li class="appt"><span class="appt-date">' + dFmt.format(workday(a.day)) + ", " + a.time + '</span><span class="appt-title">' + a.title + '</span>' +
        '<dl><dt>Where</dt><dd>' + a.where + '</dd><dt>Who</dt><dd>' + a.who + '</dd><dt>Bring</dt><dd>' + a.bring + '</dd></dl>' +
        '<button class="btn btn-line btn-sm" type="button" data-ics="' + i + '">Add to my calendar</button></li>';
    }).join("");
    $("home-appts").innerHTML = APPTS.map(function (a) {
      return '<li><span class="when">' + dFmt.format(workday(a.day)) + ", " + a.time + '</span><span class="what">' + a.title + "</span></li>";
    }).join("");
    $("home-next").textContent = "Priya has 18 days left. Her residence application is booked for " + dFmt.format(workday(6)) + " at 10:30. Bring the originals listed under Visits.";
  }
  $("appts").addEventListener("click", function (e) {
    var b = e.target.closest("[data-ics]"); if (!b) return;
    var a = APPTS[+b.getAttribute("data-ics")], d = workday(a.day);
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Talent Spain Relocation//Demo//EN", "BEGIN:VEVENT",
      "UID:demo-" + a.day + "@talentspain.example", "DTSTAMP:" + stamp(today, "12:00"),
      "DTSTART:" + stamp(d, a.time), "DTEND:" + stamp(d, a.time, a.mins),
      "SUMMARY:" + a.title, "LOCATION:" + a.where, "DESCRIPTION:Bring: " + a.bring, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    var link = document.createElement("a"); link.href = url; link.download = "appointment.ics";
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  });

  /* ---------- Messages ---------- */
  var THREAD = [
    { by: "Lucía, coordinator", ago: 3, text: "Welcome to your plan, Priya. I have named Marco and Leo on it, so each of them has their own tracker." },
    { by: "You", me: true, ago: 3, text: "Thank you. Should Marco bring his police certificate?" },
    { by: "Lucía, coordinator", ago: 2, text: "Yes please, apostilled if you can. I have added it to your documents list." },
    { by: "Our lawyer", ago: 1, isNew: true, text: "Your residence application is booked. Please bring the originals listed under Visits, and keep your passport with you until it is lodged." },
  ];
  function msgHtml(m) {
    var when = m.ago === 0 ? "just now" : m.ago === 1 ? "yesterday" : m.ago + " days ago";
    return '<li class="msg' + (m.me ? " me" : "") + (m.isNew ? " new" : "") + '"><span class="by">' + m.by + ", " + when + "</span><p></p></li>";
  }
  function renderThread() {
    $("thread").innerHTML = THREAD.map(msgHtml).join("");
    Array.prototype.forEach.call($("thread").children, function (li, i) { li.querySelector("p").textContent = THREAD[i].text; });
  }
  function scrollThread() { var t = $("thread").lastElementChild; if (t) t.scrollIntoView({ block: "center" }); }
  $("compose").addEventListener("submit", function (e) {
    e.preventDefault();
    var box = $("c-text"), text = box.value.trim(); if (!text) { box.focus(); return; }
    THREAD.forEach(function (m) { m.isNew = false; });
    THREAD.push({ by: "You", me: true, ago: 0, text: text }); box.value = ""; renderThread(); scrollThread();
    setTimeout(function () {
      THREAD.push({ by: "Lucía, coordinator", ago: 0, text: "Thanks, I have this. I will reply properly within one working day." });
      renderThread(); scrollThread();
    }, 1200);
  });

  /* ---------- Documents ---------- */
  var DOCS = [
    { n: "Passport", w: "Priya", s: "in" }, { n: "Signed employment contract", w: "Priya", s: "in" },
    { n: "Employer letter", w: "Employer", s: "in" }, { n: "Police certificate", w: "Priya", s: "in" },
    { n: "Passport", w: "Marco", s: "in" }, { n: "Passport", w: "Leo", s: "in" },
    { n: "Proof of UK address", w: "Household", s: "in" }, { n: "Marriage certificate, apostilled", w: "Household", s: "in" },
    { n: "Birth certificate, apostilled", w: "Leo", s: "review" }, { n: "Private health insurance proof", w: "Household", s: "need" },
    { n: "Passport photos", w: "Priya", s: "need" }, { n: "Police certificate", w: "Marco", s: "need" },
  ];
  function renderDocs() {
    var got = DOCS.filter(function (d) { return d.s === "in"; }).length;
    var rev = DOCS.filter(function (d) { return d.s === "review"; }).length;
    $("docs-sub").textContent = got + " of " + DOCS.length + " received" + (rev ? ", " + rev + " in review." : ".");
    $("docs-fill").style.width = (got / DOCS.length) * 100 + "%";
    $("home-docs").textContent = got + " of " + DOCS.length;
    $("docs").innerHTML = DOCS.map(function (d, i) {
      var right = d.s === "in" ? '<span class="chip">Received</span>'
        : d.s === "review" ? '<span class="chip chip-idle">In review</span>'
        : '<label class="btn btn-sm" for="up' + i + '">Upload<input id="up' + i + '" type="file" accept="image/*,application/pdf" data-up="' + i + '"></label>';
      return '<li class="doc"><span class="doc-name">' + d.n + '<span class="doc-who">' + d.w + "</span></span>" + right + "</li>";
    }).join("");
  }
  $("docs").addEventListener("change", function (e) {
    var i = e.target.getAttribute && e.target.getAttribute("data-up");
    if (i === null || i === undefined || !e.target.files.length) return;
    DOCS[+i].s = "review"; renderDocs();
  });

  document.querySelector(".rail-tick") && 0;
  renderTracker(); renderAppts(); renderThread(); renderDocs(); refreshUnread();
})();
