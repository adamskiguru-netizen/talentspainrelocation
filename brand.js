/* Brand switch. Change NAME here (or open any page with ?brand=Talent%20Global%20Relocation) and every [data-brand] updates. */
(function () {
  var BRANDS = {
    default: { name: "Talent Spain Relocation", short: "Talent Spain", tag: "Spain, handled for employer and employee" },
  };
  var cfg = Object.assign({}, BRANDS.default);
  try {
    var q = new URLSearchParams(location.search).get("brand");
    if (q) { cfg.name = q; cfg.short = q; }
  } catch (e) {}
  window.BRAND = cfg;
  document.querySelectorAll("[data-brand]").forEach(function (el) {
    var k = el.getAttribute("data-brand");
    el.textContent = cfg[k] || cfg.name;
  });
  document.title = document.title.replace("{brand}", cfg.name);
})();
