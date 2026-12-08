/* Deadline tracker (hero) with a tab per country of origin, plus the contact form. */
(function () {
  var LIMIT = 90, WARN = 70, TICK = 83;
  var DEFAULT_MSGS = {
    ok: "Everyone is on track. Next step: collect each person's civil documents with apostilles.",
    okWait: "On track. The family lands {date}, so their civil documents and the household paperwork need to be ready before then.",
    warn: "{who} has {left} days left. Book the foreigner-office appointment now; slots can be weeks out.",
    urgent: "{who} has {left} days left. The application has to be lodged this week.",
    late: "{who} is past 90 days. Talk to our lawyer today before anyone travels.",
  };
  var NON_EU_CHIPS = { ok: "On track", warn: "Book the appointment", urgent: "File this week", late: "Over 90 days" };
  var TABS = [
    {
      id: "uk", label: "UK",
      intro: "Each person's 90 days start on the day they land, and families rarely land together. Move the slider to see who runs out first.",
      people: [{ name: "Priya, the hire", arrive: 0 }, { name: "Marco, partner", arrive: 30 }, { name: "Leo, age 7", arrive: 30 }],
      chips: NON_EU_CHIPS, msgs: DEFAULT_MSGS, lastLabel: "Last day", leftLabel: "days left",
      legend: "UK citizens can stay 90 days in any 180 without a visa. Red tick marks day 83. Example family only: Priya lands first for the job, Marco and Leo follow a month later.",
    },
    {
      id: "us", label: "US",
      intro: "Each person's 90 days start on the day they land, and families rarely land together. Move the slider to see who runs out first.",
      people: [{ name: "Jordan, the hire", arrive: 0 }, { name: "Sam, partner", arrive: 30 }, { name: "Ava, age 9", arrive: 30 }],
      chips: NON_EU_CHIPS, msgs: DEFAULT_MSGS, lastLabel: "Last day", leftLabel: "days left",
      legend: "US citizens can stay 90 days in any 180 without a visa. Red tick marks day 83. Longer stays need a permit such as highly qualified professional, intra-company transfer or international teleworker. Example family only: Jordan lands first for the job, Sam and Ava follow a month later.",
    },
    {
      id: "anz", label: "AU / NZ / CA",
      intro: "Australian, New Zealand and Canadian citizens each get 90 days visa-free, counted from the day each person lands.",
      people: [{ name: "Mia, the hire", arrive: 0 }, { name: "Tom, partner", arrive: 30 }, { name: "Noah, age 6", arrive: 30 }],
      chips: NON_EU_CHIPS, msgs: DEFAULT_MSGS, lastLabel: "Last day", leftLabel: "days left",
      legend: "Red tick marks day 83. Working holiday visas (ages 18 to 30) are a separate route for individuals, not an employer relocation. Example family only: Mia lands first for the job, Tom and Noah follow a month later.",
    },
    {
      id: "fr", label: "France",
      intro: "EU citizens have no visa-free limit, but everyone has to register as a resident after three months. Each person's three months start on the day they land.",
      people: [{ name: "Claire, the hire", arrive: 0 }, { name: "Julien, partner", arrive: 30 }, { name: "Léo, age 7", arrive: 30 }],
      chips: { ok: "On track", warn: "Book registration", urgent: "Register this week", late: "Past 3 months" },
      msgs: {
        ok: "Everyone is on track. Next step: collect each person's civil documents and the employer's posting paperwork.",
        okWait: "On track. The family lands {date}, so their civil documents and registration paperwork need to be ready before then.",
        warn: "{who} has {left} days left to register. Book the appointment now; slots can be weeks out.",
        urgent: "{who} has {left} days left. Register this week.",
        late: "{who} is past three months. Talk to our lawyer today.",
      },
      lastLabel: "Register by", leftLabel: "days to register",
      legend: "Red tick marks day 83. Example family only: Claire lands first for the job, Julien and Léo follow a month later.",
    },
  ];

  var EN = {
    day: "Day {n}", notHere: "Not here yet", lands: "Lands {date}", idle: "Clock not started",
    landed: "Landed {date}, day <b>{n}</b>", pastLimit: "Past the limit", railLabel: "Days used out of 90",
    vName: "your name", vMail: "a work email", vPhone: "a phone number",
    add: "Please add {list}.", sending: "Sending...",
    fail: 'We could not send this automatically. Please <a href="{href}">email us with your details filled in</a>, or write to hello@talentspainrelocation.com.',
    subject: "Enquiry from {name}",
    lbName: "Name", lbCo: "Company", lbMail: "Email", lbFrom: "Moving from", lbWho: "Who is moving", lbWhen: "When", lbReach: "Reach by",
    reachCall: "call back, {phone}, {time} (Spain time)", reachMail: "email",
    okCall: "Thanks, {first}. We will call you {time} (Spain time) within one working day.",
    okMail: "Thanks, {first}. We will email you within one working day.",
    times: { "Morning": "in the morning", "Afternoon": "in the afternoon", "Any time": "at any time" }
  };
  var LANG = (document.documentElement.lang || "en").slice(0, 2);
  var L = (window.APP_I18N || {})[LANG];
  var S = EN, LOCALE = "en-GB";
  if (L) {
    S = {}; for (var k in EN) S[k] = (L.s && L.s[k] !== undefined) ? L.s[k] : EN[k];
    LOCALE = L.locale || LOCALE;
    TABS.forEach(function (t) {
      var o = L.tabs && L.tabs[t.id]; if (!o) return;
      t.intro = o.intro; t.legend = o.legend; t.chips = o.chips; t.msgs = o.msgs;
      t.lastLabel = o.lastLabel; t.leftLabel = o.leftLabel;
      t.people = t.people.map(function (p, i) { return { name: o.people[i], arrive: p.arrive }; });
    });
  }

  var day = document.getElementById("day");
  var dayOut = document.getElementById("day-out");
  var arrive = document.getElementById("arrive");
  var list = document.getElementById("people");
  var next = document.getElementById("next");
  var intro = document.getElementById("clock-intro");
  var legend = document.getElementById("legend");
  var tabBtns = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
  if (!day || !list) return;

  var fmt = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function fill(t, v) { return t.replace(/\{(\w+)\}/g, function (_, k) { return v[k] === undefined ? "" : v[k]; }); }

  var cfg = TABS[0];

  function buildList() {
    list.innerHTML = cfg.people.map(function (p, i) {
      return '<li class="person" id="p' + i + '">' +
        '<div class="p-head"><span>' + p.name + '</span><span class="chip" data-chip>On track</span></div>' +
        '<div class="rail" role="img" aria-label="' + S.railLabel + '"><div class="rail-fill" data-fill></div><div class="rail-tick"></div></div>' +
        '<div class="facts"><span data-arr></span><span data-left></span><span data-limit></span></div>' +
        '</li>';
    }).join("");
    intro.textContent = cfg.intro;
    legend.textContent = cfg.legend;
  }

  function render() {
    var d = parseInt(day.value, 10);
    dayOut.textContent = fill(S.day, { n: d });
    var start = arrive.value ? new Date(arrive.value + "T12:00:00") : new Date();
    var worst = null, waiting = null;
    cfg.people.forEach(function (p, i) {
      var el = document.getElementById("p" + i);
      var used = d - p.arrive;
      var chip = el.querySelector("[data-chip]");
      var arrDate = fmt.format(addDays(start, p.arrive));
      var bar = el.querySelector("[data-fill]");
      if (used < 0) {
        chip.className = "chip chip-idle";
        chip.textContent = S.notHere;
        bar.style.width = "0%";
        el.querySelector("[data-arr]").textContent = fill(S.lands, { date: arrDate });
        el.querySelector("[data-left]").textContent = "";
        el.querySelector("[data-limit]").textContent = S.idle;
        waiting = p;
        return;
      }
      var left = LIMIT - used;
      var state = used >= LIMIT ? "late" : used >= TICK ? "urgent" : used >= WARN ? "warn" : "ok";
      chip.className = "chip" + (state === "late" ? " chip-late" : state === "urgent" || state === "warn" ? " chip-warn" : "");
      chip.textContent = cfg.chips[state];
      bar.style.width = Math.min(used / LIMIT, 1) * 100 + "%";
      el.querySelector("[data-arr]").innerHTML = fill(S.landed, { date: arrDate, n: Math.min(used, 99) });
      el.querySelector("[data-left]").innerHTML = "<b>" + Math.max(left, 0) + "</b> " + cfg.leftLabel;
      el.querySelector("[data-limit]").textContent = left > 0 ? cfg.lastLabel + " " + fmt.format(addDays(start, p.arrive + LIMIT)) : S.pastLimit;
      if (!worst || used > worst.used) worst = { p: p, used: used, state: state, left: left };
    });
    var v = {
      who: worst.p.name.split(",")[0],
      left: worst.left,
      waiting: waiting ? waiting.name.split(",")[0] : "",
      date: waiting ? fmt.format(addDays(start, waiting.arrive)) : "",
    };
    var key = worst.state === "ok" ? (waiting ? "okWait" : "ok") : worst.state;
    next.textContent = fill(cfg.msgs[key], v);
  }

  function select(id, focus) {
    cfg = TABS.filter(function (t) { return t.id === id; })[0];
    tabBtns.forEach(function (b) {
      var on = b.getAttribute("data-tab") === id;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    buildList();
    render();
  }

  tabBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { select(b.getAttribute("data-tab")); });
    b.addEventListener("keydown", function (e) {
      var n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
      if (n === null) return;
      e.preventDefault();
      select(tabBtns[(n + tabBtns.length) % tabBtns.length].getAttribute("data-tab"), true);
    });
  });

  arrive.value = new Date().toISOString().slice(0, 10);
  day.addEventListener("input", render);
  arrive.addEventListener("input", render);
  // Reserve the height of the longest intro and legend so switching tabs never shifts the layout.
  function equalise() {
    [[intro, "intro"], [legend, "legend"]].forEach(function (pair) {
      var el = pair[0], key = pair[1];
      if (!el) return;
      el.style.minHeight = "0";
      var keep = el.textContent, tallest = el.offsetHeight;
      TABS.forEach(function (t) { el.textContent = t[key]; tallest = Math.max(tallest, el.offsetHeight); });
      el.textContent = keep;
      el.style.minHeight = tallest + "px";
    });
  }

  select("uk");
  equalise();
  var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(equalise, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalise);

  var form = document.getElementById("form");
  if (form) {
    var callFields = document.getElementById("call-fields");
    var msg = document.getElementById("form-msg");
    function pref() { return form.querySelector('input[name="pref"]:checked').value; }
    function togglePref() { callFields.hidden = pref() !== "call"; }
    Array.prototype.forEach.call(form.querySelectorAll('input[name="pref"]'), function (r) { r.addEventListener("change", togglePref); });
    togglePref();
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("f-name"), mail = document.getElementById("f-mail"), phone = document.getElementById("f-phone");
      var bad = [];
      [name, mail, phone].forEach(function (f) { f.removeAttribute("aria-invalid"); });
      if (!name.value.trim()) bad.push([name, S.vName]);
      if (!/^\S+@\S+\.\S+$/.test(mail.value.trim())) bad.push([mail, S.vMail]);
      if (pref() === "call" && phone.value.replace(/\D/g, "").length < 7) bad.push([phone, S.vPhone]);
      if (bad.length) {
        bad.forEach(function (b) { b[0].setAttribute("aria-invalid", "true"); });
        msg.className = "form-msg";
        msg.textContent = fill(S.add, { list: bad.map(function (b) { return b[1]; }).join(", ") });
        bad[0][0].focus();
        return;
      }
      var first = name.value.trim().split(" ")[0];
      var data = {
        name: name.value.trim(), company: document.getElementById("f-co").value.trim(), email: mail.value.trim(),
        from: document.getElementById("f-from").value, who: document.getElementById("f-who").value,
        when: (form.querySelector('input[name="when"]:checked') || {}).value || "", pref: pref(),
        phone: phone.value.trim(), time: document.getElementById("f-time").value, website: document.getElementById("f-web").value, lang: LANG
      };
      var btn = form.querySelector('button[type="submit"]'); btn.disabled = true; msg.className = "form-msg"; msg.textContent = S.sending;
      function fallback() {
        var timeL = S.times[data.time] || data.time;
        var body = S.lbName + ": " + data.name + "\n" + S.lbCo + ": " + data.company + "\n" + S.lbMail + ": " + data.email +
          "\n" + S.lbFrom + ": " + data.from + "\n" + S.lbWho + ": " + data.who + "\n" + S.lbWhen + ": " + data.when +
          "\n" + S.lbReach + ": " + (data.pref === "call" ? fill(S.reachCall, { phone: data.phone, time: timeL }) : S.reachMail);
        var href = "mailto:hello@talentspainrelocation.com?subject=" + encodeURIComponent(fill(S.subject, { name: data.name })) + "&body=" + encodeURIComponent(body);
        msg.className = "form-msg";
        msg.innerHTML = fill(S.fail, { href: href });
        btn.disabled = false;
      }
      fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) {
          if (!r.ok) return fallback();
          msg.className = "form-msg ok";
          msg.textContent = data.pref === "call"
            ? fill(S.okCall, { first: first, time: S.times[data.time] || data.time })
            : fill(S.okMail, { first: first });
          form.reset(); togglePref(); btn.disabled = false;
        }).catch(fallback);
    });
  }
})();
