// Contact form endpoint (Vercel serverless function). Sends the enquiry to our inbox through Brevo.
// Settings (Vercel project > Settings > Environment Variables): BREVO_API_KEY (required),
// CONTACT_TO and CONTACT_FROM (optional, default hello@talentspainrelocation.com).
// The sender address must be verified in Brevo (domain authenticated with SPF and DKIM).
// Without BREVO_API_KEY the function answers 503 and the page falls back to a pre-filled email.
const clean = (s, n) => String(s == null ? "" : s).replace(/[\r\n\t]+/g, " ").trim().slice(0, n);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ ok: false }); }
  let b = req.body;
  try { if (typeof b === "string") b = JSON.parse(b); } catch (e) { return res.status(400).json({ ok: false }); }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true });            // hidden field: bots fill it, people do not
  const f = {
    name: clean(b.name, 120), company: clean(b.company, 160), email: clean(b.email, 200), from: clean(b.from, 60),
    who: clean(b.who, 80), when: clean(b.when, 40), pref: clean(b.pref, 10), phone: clean(b.phone, 40), time: clean(b.time, 40),
    lang: ["en", "fr", "es", "de"].indexOf(b.lang) >= 0 ? b.lang : "en",
  };
  if (!f.name || !/^\S+@\S+\.\S+$/.test(f.email) || (f.pref === "call" && f.phone.replace(/\D/g, "").length < 7)) return res.status(400).json({ ok: false });
  const key = process.env.BREVO_API_KEY;
  if (!key) return res.status(503).json({ ok: false, reason: "not_configured" });
  const to = process.env.CONTACT_TO || "hello@talentspainrelocation.com";
  const from = process.env.CONTACT_FROM || "hello@talentspainrelocation.com";
  const rows = [["Name", f.name], ["Company", f.company], ["Email", f.email], ["Moving from", f.from], ["Who is moving", f.who], ["When", f.when],
    ["Site language", f.lang.toUpperCase()],
    ["Reach by", f.pref === "call" ? "Call back, " + f.phone + ", " + f.time + " (Spain time)" : "Email"]];
  const html = "<table>" + rows.map((r) => "<tr><td><b>" + r[0] + "</b></td><td>" + esc(r[1] || "-") + "</td></tr>").join("") + "</table>";
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { email: from, name: "Talent Spain Relocation website" }, to: [{ email: to }], replyTo: { email: f.email, name: f.name },
        subject: "New enquiry: " + f.name + (f.company ? ", " + f.company : ""), htmlContent: html }),
    });
    if (!r.ok) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(502).json({ ok: false }); }
};
