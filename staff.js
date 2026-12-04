/* Staff console demo. Made-up clients held in memory. It shows what the live version will do:
   one overview of every case, what is received and what is still needed, and a notification for every change. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var today = new Date(); today.setHours(12, 0, 0, 0);
  function plus(n) { var d = new Date(today.getTime()); d.setDate(d.getDate() + n); return d; }
  function workday(n) { var d = plus(n), w = d.getDay(); if (w === 6) d.setDate(d.getDate() + 2); else if (w === 0) d.setDate(d.getDate() + 1); return d; }
  var fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
  var rtf = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });
  var STAGES = ["Intake", "Documents", "Filed", "Waiting for card", "Complete"];

  var CASES = [
    { ref: "TSR-0142", company: "Acme Ltd", route: "UK", stage: "Documents",
      people: [{ n: "Priya", k: "the hire", l: -72 }, { n: "Marco", k: "partner", l: -42 }, { n: "Leo", k: "child, 7", l: -42 }],
      docs: [["Passport", "Priya", "received"], ["Signed contract", "Priya", "received"], ["Employer letter", "Employer", "received"], ["Police certificate", "Priya", "received"],
             ["Passport", "Marco", "received"], ["Passport", "Leo", "received"], ["Proof of UK address", "Household", "received"], ["Marriage certificate, apostilled", "Household", "received"],
             ["Birth certificate, apostilled", "Leo", "review"], ["Private health insurance", "Household", "needed"], ["Passport photos", "Priya", "needed"], ["Police certificate", "Marco", "needed"]],
      appts: [[6, "10:30", "Residence application, Alicante"], [9, "12:00", "Bank account opening, Elche"]],
      msgs: [["Priya", 0, 1, "Uploaded Leo's birth certificate. Is the apostille on the right page?"]], log: [["Birth certificate uploaded by Priya", 0], ["Residence application booked", 1]] },
    { ref: "TSR-0144", company: "Helix Inc", route: "US", stage: "Documents",
      people: [{ n: "Sarah", k: "the hire", l: -80 }],
      docs: [["Passport", "Sarah", "received"], ["Signed contract", "Sarah", "received"], ["FBI background check, apostilled", "Sarah", "needed"], ["Health insurance", "Sarah", "review"], ["Passport photos", "Sarah", "received"]],
      appts: [[3, "09:30", "Residence application, Madrid"]],
      msgs: [["Sarah", 0, 2, "The FBI check is still with the apostille office. Can we file without it?"]], log: [["Reminder: 10 days left on Sarah's 90 days", 0]] },
    { ref: "TSR-0146", company: "Acme Ltd", route: "UK", stage: "Waiting for card",
      people: [{ n: "Emma", k: "the hire", l: -41 }],
      docs: [["Passport", "Emma", "received"], ["Signed contract", "Emma", "received"], ["Police certificate", "Emma", "received"], ["Health insurance", "Emma", "received"]],
      appts: [[14, "11:00", "Card collection, Alicante"]], msgs: [], log: [["Application filed", 20]] },
    { ref: "TSR-0143", company: "Orbis SAS", route: "France", stage: "Documents",
      people: [{ n: "Jean-Luc", k: "the hire", l: -12 }, { n: "Claire", k: "partner", l: -12 }],
      docs: [["Passport or ID card", "Jean-Luc", "received"], ["Contract", "Jean-Luc", "received"], ["Passport or ID card", "Claire", "needed"], ["Certificate of residence in France", "Household", "needed"], ["Health insurance (S1 or private)", "Household", "needed"], ["Passport photos", "Jean-Luc", "review"]],
      appts: [[11, "10:00", "Registration appointment, Valencia"]],
      msgs: [["Jean-Luc", 0, 3, "Merci. Claire's ID is being renewed, will upload next week."]], log: [["Plan activated", 12]] },
    { ref: "TSR-0145", company: "Koala Pay", route: "Australia", stage: "Intake",
      people: [{ n: "Tom", k: "the hire", l: 20 }, { n: "Ava", k: "partner", l: 20 }],
      docs: [["Passport", "Tom", "received"], ["Passport", "Ava", "received"], ["Signed contract", "Tom", "received"], ["Police certificate", "Tom", "needed"], ["Police certificate", "Ava", "needed"], ["Marriage certificate, apostilled", "Household", "needed"], ["Health insurance", "Household", "needed"], ["Passport photos", "Tom", "needed"], ["Passport photos", "Ava", "needed"]],
      appts: [], msgs: [], log: [["Plan activated", 8]] },
    { ref: "TSR-0147", company: "Orbis SAS", route: "France", stage: "Intake",
      people: [{ n: "Marc", k: "the hire", l: 40 }],
      docs: [["Passport or ID card", "Marc", "needed"], ["Contract", "Marc", "needed"], ["Health insurance (S1 or private)", "Marc", "needed"]],
      appts: [], msgs: [], log: [["Plan activated", 2]] },
  ];
  var FEED = [
    { id: 1, ref: "TSR-0142", text: "Priya uploaded a document", sub: "TSR-0142 · 2 hours ago", unread: true },
    { id: 2, ref: "TSR-0142", text: "New message from Priya", sub: "TSR-0142 · 2 hours ago", unread: true },
    { id: 3, ref: "TSR-0144", text: "Deadline: 10 days left for Sarah", sub: "TSR-0144 · this morning", unread: true },
    { id: 4, ref: "TSR-0145", text: "Tom's landing date is set", sub: "TSR-0145 · yesterday", unread: false },
  ];
  var OUT = [], filter = "all", openRef = null, nid = 10;

  function c(ref) { return CASES.filter(function (x) { return x.ref === ref; })[0]; }
  function count(cs, st) { return cs.docs.filter(function (d) { return d[2] === st; }).length; }
  function daysLeft(cs) {
    var v = cs.people.filter(function (p) { return p.l <= 0; }).map(function (p) { return 90 + p.l; });
    return v.length ? Math.min.apply(null, v) : null;
  }
  function nextAppt(cs) { return cs.appts.length ? workday(cs.appts[0][0]) : null; }
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove("on"); }, 3800); }

  /* ---- notifications: every change tells the right people ---- */
  function emailLine(to, what) { OUT.unshift({ to: to, what: what, at: new Date() }); renderOut(); }
  function tell(who, what, customerLine) { toast(who + " notified" + (what ? ": " + what : "")); if (customerLine) emailLine(customerLine[0], customerLine[1]); }

  /* ---- sign in ---- */
  $("s-login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var m = $("s-mail").value.trim(), code = $("s-code").value.trim(), msg = $("s-login-msg");
    if (!/^\S+@\S+\.\S+$/.test(m)) { msg.textContent = "Enter your work email."; return; }
    if (code !== "123456") { msg.textContent = "That code does not match. In this demo it is 123456."; return; }
    $("s-login").hidden = true; $("s-app").hidden = false; renderAll(); window.scrollTo(0, 0);
  });
  $("s-out").addEventListener("click", function () { $("s-app").hidden = true; $("s-login").hidden = false; $("s-code").value = ""; closeFeed(); showList(); });

  /* ---- list ---- */
  var FILTERS = [["all", "All clients"], ["review", "Needs my review"], ["waiting", "Waiting on client"], ["deadline", "Deadline close"]];
  function matches(cs) {
    var q = $("q").value.trim().toLowerCase();
    if (q && (cs.ref + " " + cs.company + " " + cs.people.map(function (p) { return p.n; }).join(" ")).toLowerCase().indexOf(q) < 0) return false;
    if (filter === "review") return count(cs, "review") > 0;
    if (filter === "waiting") return count(cs, "needed") + count(cs, "rejected") > 0;
    if (filter === "deadline") { var d = daysLeft(cs); return d !== null && d <= 20; }
    return true;
  }
  function renderList() {
    var all = CASES.slice().sort(function (a, b) { var x = daysLeft(a), y = daysLeft(b); return (x === null ? 999 : x) - (y === null ? 999 : y); });
    $("stats").innerHTML = [
      [CASES.length, "open cases"], [CASES.reduce(function (n, x) { return n + count(x, "review"); }, 0), "documents to review"],
      [CASES.reduce(function (n, x) { return n + count(x, "needed") + count(x, "rejected"); }, 0), "documents still needed"],
      [CASES.filter(function (x) { var d = daysLeft(x); return d !== null && d <= 20; }).length, "deadlines within 20 days"]
    ].map(function (s) { return '<div class="s-stat"><b>' + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");
    $("filters").innerHTML = FILTERS.map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filter === f[0]) + '">' + f[1] + "</button>"; }).join("");
    var rows = all.filter(matches);
    $("cases").innerHTML = rows.length ? rows.map(function (cs) {
      var d = daysLeft(cs), tot = cs.docs.length, got = count(cs, "received"), rev = count(cs, "review"), need = count(cs, "needed") + count(cs, "rejected"), na = nextAppt(cs);
      var cls = d === null ? "" : d <= 7 ? "late" : d <= 20 ? "warn" : "";
      var flags = (rev ? '<span class="chip chip-warn">' + rev + " to review</span>" : "") + (need ? '<span class="chip chip-idle">' + need + " needed</span>" : "") + (!rev && !need ? '<span class="chip">Complete</span>' : "");
      return '<li><button class="s-row" type="button" data-ref="' + cs.ref + '">' +
        '<span class="s-who"><b>' + esc(cs.people[0].n) + (cs.people.length > 1 ? " +" + (cs.people.length - 1) : "") + "</b><small>" + esc(cs.company) + " · " + cs.ref + " · " + cs.route + "</small></span>" +
        '<span class="s-cell"><span class="s-days ' + cls + '">' + (d === null ? "Not landed" : d + " days") + "</span><small>" + (d === null ? "lands " + fmt.format(plus(cs.people[0].l)) : "left on tightest clock") + "</small></span>" +
        '<span class="s-cell"><b>' + got + " of " + tot + '</b> documents<span class="s-bar"><i style="width:' + (tot ? got / tot * 100 : 0) + '%"></i></span><span class="s-flags">' + flags + "</span></span>" +
        '<span class="s-cell">' + esc(cs.stage) + "<small>" + (na ? "Next: " + fmt.format(na) : "No appointment") + "</small></span>" +
        '<span class="s-cell">' + (cs.msgs.length ? "Message " + rtf.format(-cs.msgs[0][2], "day") : "No messages") + "</span></button></li>";
    }).join("") : '<li class="s-empty">No clients match.</li>';
  }
  $("filters").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (b) { filter = b.getAttribute("data-f"); renderList(); } });
  $("q").addEventListener("input", renderList);
  $("cases").addEventListener("click", function (e) { var b = e.target.closest("[data-ref]"); if (b) showCase(b.getAttribute("data-ref")); });

  /* ---- case detail ---- */
  function showList() { openRef = null; $("v-case").hidden = true; $("v-list").hidden = false; renderList(); window.scrollTo(0, 0); }
  function showCase(ref) { openRef = ref; $("v-list").hidden = true; $("v-case").hidden = false; renderCase(); window.scrollTo(0, 0); $("s-main").focus({ preventScroll: true }); closeFeed(); }
  function renderCase() {
    var cs = c(openRef); if (!cs) return;
    var d = daysLeft(cs);
    var people = cs.people.map(function (p) {
      var used = -p.l, left = 90 - used;
      return "<li><b>" + esc(p.n) + "</b>, " + esc(p.k) + "<br><small>" + (p.l > 0 ? "Lands " + fmt.format(plus(p.l)) + " (in " + p.l + " days)" : "Day " + used + " of 90, last day " + fmt.format(plus(p.l + 90)) + ". " + left + " days left") + "</small>" +
        (p.l <= 0 ? '<div class="s-bar"><i style="width:' + Math.min(used / 90 * 100, 100) + '%;background:' + (left <= 7 ? "var(--sello)" : "var(--tinta)") + '"></i></div>' : "") + "</li>";
    }).join("");
    var order = { rejected: 0, review: 1, needed: 2, received: 3 };
    var docs = cs.docs.map(function (x, i) { return { n: x[0], w: x[1], s: x[2], i: i }; }).sort(function (a, b) { return order[a.s] - order[b.s]; }).map(function (x) {
      var chip = x.s === "received" ? '<span class="chip">Received</span>' : x.s === "review" ? '<span class="chip chip-warn">In review</span>' : x.s === "rejected" ? '<span class="chip chip-late">Rejected</span>' : '<span class="chip chip-idle">Needed</span>';
      var act = x.s === "review" ? '<button class="btn btn-xs" type="button" data-doc="' + x.i + '" data-do="accept">Accept</button><button class="btn btn-xs btn-line" type="button" data-doc="' + x.i + '" data-do="reject">Reject</button>' :
        x.s === "needed" || x.s === "rejected" ? '<button class="btn btn-xs btn-line" type="button" data-doc="' + x.i + '" data-do="chase">Send reminder</button>' : "";
      return '<div class="s-dl"><span class="s-dl-n">' + esc(x.n) + "<small>" + esc(x.w) + '</small></span><span class="s-act">' + chip + act + "</span></div>";
    }).join("");
    var appts = cs.appts.length ? cs.appts.map(function (a) { return "<li><b>" + fmt.format(workday(a[0])) + ", " + a[1] + "</b><br>" + esc(a[2]) + "</li>"; }).join("") : '<li class="s-empty">No appointments yet.</li>';
    var thread = cs.msgs.map(function (m) { return '<li class="s-msg' + (m[1] ? " me" : "") + '"><b>' + esc(m[0]) + ", " + rtf.format(-m[2], "day") + "</b>" + esc(m[3]) + "</li>"; }).join("") || '<li class="s-empty">No messages yet.</li>';
    var log = cs.log.map(function (l) { return "<li>" + esc(l[0]) + " <small>" + (l[1] === 0 ? "today" : rtf.format(-l[1], "day")) + "</small></li>"; }).join("");
    $("v-case").innerHTML = '<button class="s-link s-back" type="button" id="back">All clients</button>' +
      '<div class="s-head"><div><h1>' + esc(cs.people[0].n) + (cs.people.length > 1 ? " and household" : "") + '</h1><span class="s-note">' + esc(cs.company) + " · " + cs.ref + " · from " + cs.route + "</span></div>" +
      '<div class="s-stage"><label for="stage">Stage</label><select id="stage">' + STAGES.map(function (s) { return "<option" + (s === cs.stage ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></div></div>" +
      '<div class="s-grid"><div>' +
      '<div class="s-card"><h2>Documents: ' + count(cs, "received") + " of " + cs.docs.length + " received</h2>" + docs + "</div>" +
      '<div class="s-card"><h2>Messages</h2><ul class="s-thread" id="thread">' + thread + '</ul><form class="s-compose" id="compose"><label class="sr" for="ctext">Reply</label><input class="field-in" id="ctext" placeholder="Reply to the client"><button class="btn btn-xs" type="submit">Send</button></form></div>' +
      '</div><div>' +
      '<div class="s-card"><h2>People' + (d !== null ? " · tightest clock " + d + " days" : "") + '</h2><ul class="s-ppl">' + people + "</ul></div>" +
      '<div class="s-card"><h2>Appointments</h2><ul class="s-ppl">' + appts + '</ul><p><button class="btn btn-xs btn-line" type="button" id="book">Book an appointment</button></p></div>' +
      '<div class="s-card"><h2>Activity</h2><ul class="s-log">' + log + "</ul></div></div></div>";
  }
  $("v-case").addEventListener("click", function (e) {
    var cs = c(openRef); if (!cs) return;
    if (e.target.id === "back") return showList();
    if (e.target.id === "book") {
      var day = 10 + cs.appts.length * 3; cs.appts.push([day, "10:00", "Follow-up appointment"]); cs.log.unshift(["Appointment booked", 0]);
      tell("Client", "appointment booked", [cs.people[0].n + " (client)", "An update on your relocation plan: 1 appointment booked"]); return renderCase();
    }
    var b = e.target.closest("[data-doc]"); if (!b) return;
    var d = cs.docs[+b.getAttribute("data-doc")], act = b.getAttribute("data-do");
    if (act === "accept") { d[2] = "received"; cs.log.unshift(["Document accepted", 0]); tell("Client", "document accepted", [cs.people[0].n + " (client)", "An update on your relocation plan: 1 document update"]); }
    if (act === "reject") { d[2] = "rejected"; cs.log.unshift(["Document rejected, client asked to upload again", 0]); tell("Client", "document needs re-uploading", [cs.people[0].n + " (client)", "An update on your relocation plan: 1 document update"]); }
    if (act === "chase") { cs.log.unshift(["Reminder sent for a missing document", 0]); tell("Client", "reminder sent", [cs.people[0].n + " (client)", "An update on your relocation plan: we are still waiting for some documents"]); }
    renderCase();
  });
  $("v-case").addEventListener("change", function (e) {
    if (e.target.id !== "stage") return;
    var cs = c(openRef); cs.stage = e.target.value; cs.log.unshift(["Stage changed to " + cs.stage, 0]);
    tell("Client and employer", "stage is now " + cs.stage, null);
    emailLine(cs.people[0].n + " (client)", "An update on your relocation plan: your plan moved to a new stage");
    emailLine(cs.company + " (employer)", "An update on your relocation plan: stage changed. Status only, no documents or messages");
    renderCase();
  });
  $("v-case").addEventListener("submit", function (e) {
    e.preventDefault(); if (e.target.id !== "compose") return;
    var t = $("ctext").value.trim(), cs = c(openRef); if (!t) return;
    cs.msgs.unshift(["Lucía", 1, 0, t]); cs.log.unshift(["Message sent", 0]);
    tell("Client", "new message", [cs.people[0].n + " (client)", "An update on your relocation plan: 1 new message"]); renderCase();
    var th = $("thread"); if (th) th.scrollTop = 0; $("ctext").focus();
  });

  /* ---- feed ---- */
  function renderFeed() {
    var n = FEED.filter(function (f) { return f.unread; }).length;
    $("badge").hidden = !n; $("badge").textContent = n; $("bell").setAttribute("aria-label", n + " unread notifications");
    $("feed-list").innerHTML = FEED.length ? FEED.map(function (f) { return '<li class="' + (f.unread ? "unread" : "") + '"><button type="button" data-fid="' + f.id + '">' + esc(f.text) + "<small>" + esc(f.sub) + "</small></button></li>"; }).join("") : '<li class="s-empty">Nothing new.</li>';
  }
  function closeFeed() { $("feed").hidden = true; $("bell").setAttribute("aria-expanded", "false"); }
  $("bell").addEventListener("click", function () { var open = $("feed").hidden; $("feed").hidden = !open; $("bell").setAttribute("aria-expanded", String(open)); });
  $("read-all").addEventListener("click", function () { FEED.forEach(function (f) { f.unread = false; }); renderFeed(); });
  $("feed-list").addEventListener("click", function (e) { var b = e.target.closest("[data-fid]"); if (!b) return; var f = FEED.filter(function (x) { return x.id === +b.getAttribute("data-fid"); })[0]; f.unread = false; renderFeed(); closeFeed(); showCase(f.ref); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeFeed(); });
  document.addEventListener("click", function (e) { if (!$("feed").hidden && !e.target.closest("#feed") && !e.target.closest("#bell")) closeFeed(); });

  function renderOut() {
    $("out-n").textContent = OUT.length ? "(" + OUT.length + ")" : "";
    $("out-list").innerHTML = OUT.length ? OUT.map(function (o) { return "<li><b>To " + esc(o.to) + ":</b> " + esc(o.what) + "</li>"; }).join("") : '<li class="s-note">Nothing yet. Accept a document, send a message or change a stage and it will appear here.</li>';
  }
  function renderAll() { renderList(); renderFeed(); renderOut(); if (openRef) renderCase(); }
  window.__staffDemo = { simulateUpload: function () { var cs = c("TSR-0145"); cs.docs[3][2] = "review"; FEED.unshift({ id: ++nid, ref: cs.ref, text: "Tom uploaded a document", sub: cs.ref + " · just now", unread: true }); renderAll(); } };
})();
