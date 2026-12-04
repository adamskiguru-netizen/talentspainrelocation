/* Deadline tracker (hero) + contact form stub. Illustrative figures only. */
(function () {
  // Each person's 90 days start on their own arrival day (days after the family's first arrival).
  var people = [
    { id: "p1", name: "Priya, the hire", arrive: 45 },
    { id: "p2", name: "Marco, partner", arrive: 0 },
    { id: "p3", name: "Leo, age 7", arrive: 0 },
  ];
  var LIMIT = 90, WARN = 70, TICK = 83;
  var day = document.getElementById("day");
  var dayOut = document.getElementById("day-out");
  var arrive = document.getElementById("arrive");
  var list = document.getElementById("people");
  var next = document.getElementById("next");
  if (!day || !list) return;

  var fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }

  list.innerHTML = people.map(function (p) {
    return '<li class="person" id="' + p.id + '">' +
      '<div class="p-head"><span>' + p.name + '</span><span class="chip" data-chip>On track</span></div>' +
      '<div class="rail" role="img" aria-label="Days used out of 90"><div class="rail-fill" data-fill></div><div class="rail-tick"></div></div>' +
      '<div class="facts"><span data-arr></span><span data-left></span><span data-limit></span></div>' +
      '</li>';
  }).join("");

  function render() {
    var d = parseInt(day.value, 10);
    dayOut.textContent = "Day " + d;
    var start = arrive.value ? new Date(arrive.value + "T12:00:00") : new Date();
    var worst = null, waiting = null;
    people.forEach(function (p) {
      var el = document.getElementById(p.id);
      var used = d - p.arrive;
      var chip = el.querySelector("[data-chip]");
      var arrDate = fmt.format(addDays(start, p.arrive));
      var fill = el.querySelector("[data-fill]");
      if (used < 0) {
        chip.className = "chip chip-idle";
        chip.textContent = "Not here yet";
        fill.style.width = "0%";
        el.querySelector("[data-arr]").textContent = "Lands " + arrDate;
        el.querySelector("[data-left]").textContent = "";
        el.querySelector("[data-limit]").textContent = "Clock not started";
        waiting = p;
        return;
      }
      var left = LIMIT - used;
      var state = used >= LIMIT ? "late" : used >= TICK ? "urgent" : used >= WARN ? "warn" : "ok";
      chip.className = "chip" + (state === "late" ? " chip-late" : state === "urgent" || state === "warn" ? " chip-warn" : "");
      chip.textContent = { ok: "On track", warn: "Book the appointment", urgent: "File this week", late: "Over 90 days" }[state];
      fill.style.width = Math.min(used / LIMIT, 1) * 100 + "%";
      el.querySelector("[data-arr]").innerHTML = "Landed " + arrDate + ", day <b>" + Math.min(used, 99) + "</b>";
      el.querySelector("[data-left]").innerHTML = left > 0 ? "<b>" + left + "</b> days left" : "<b>0</b> days left";
      el.querySelector("[data-limit]").textContent = left > 0 ? "Last day " + fmt.format(addDays(start, p.arrive + LIMIT)) : "Past the limit";
      if (!worst || used > worst.used) worst = { p: p, used: used, state: state, left: left };
    });
    var who = worst.p.name.split(",")[0];
    var msg = {
      ok: waiting
        ? "On track. " + waiting.name.split(",")[0] + " lands " + fmt.format(addDays(start, waiting.arrive)) + ", so her employer documents need to be ready before then."
        : "Everyone is on track. Next step: collect each person's civil documents with apostilles.",
      warn: who + " has " + worst.left + " days left. Book the foreigner-office appointment now; slots can be weeks out.",
      urgent: who + " has " + worst.left + " days left. The application has to be lodged this week.",
      late: who + " is past 90 days. Talk to the lawyer today before anyone travels.",
    }[worst.state];
    next.textContent = msg;
  }

  var today = new Date();
  arrive.value = today.toISOString().slice(0, 10);
  day.addEventListener("input", render);
  arrive.addEventListener("input", render);
  render();

  var form = document.getElementById("form");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    document.getElementById("form-msg").textContent = "This is a concept mock-up, so nothing was sent. The real form will confirm by email.";
  });
})();
