import http from "node:http";

const PORT = Number(process.env.PORT || 3000);
const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const CONTACT_TO = process.env.CONTACT_TO || "";
const FROM_EMAIL = process.env.FROM_EMAIL || "";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "";

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  const allowed = !ALLOWED_ORIGIN || origin === ALLOWED_ORIGIN;
  const headers = {
    ...(allowed && origin ? {"Access-Control-Allow-Origin": origin, "Vary":"Origin"} : {}),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };
  if (req.method === "OPTIONS") { res.writeHead(204, headers); return res.end(); }
  if (req.url !== "/api/contact" || req.method !== "POST") {
    res.writeHead(404, headers); return res.end(JSON.stringify({error:"Not found"}));
  }
  if (!allowed) { res.writeHead(403, headers); return res.end(JSON.stringify({error:"Origin not allowed"})); }
  if (!RESEND_API_KEY || !CONTACT_TO || !FROM_EMAIL) {
    res.writeHead(503, headers); return res.end(JSON.stringify({error:"Email service is not configured"}));
  }
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try {
    if (raw.length > 20000) throw new Error("Request too large");
    const data = JSON.parse(raw);
    const email = String(data.email || "").trim();
    const name = String(data.name || "").trim();
    const topic = String(data.topic || "General question").trim();
    const plan = String(data.plan || "Not applicable").trim();
    if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !topic || topic.length > 120) {
      res.writeHead(400, headers); return res.end(JSON.stringify({error:"Invalid form data"}));
    }
    const term = Number(data.term || 0);
    const discount = Number(data.discount || 0);
    const total = Number(data.total || 0);
    const currency = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number.isFinite(n) ? n : 0);
    const summary = [
      `Name: ${name}`, `Customer email: ${email}`, `Enquiry type: ${topic}`,
      `Plan: ${plan}`,
      `Billing period: ${term === 0 ? "Not applicable" : term === 1 ? "Monthly" : `${term} months prepaid`}`,
      `Discount: ${discount}%`, `Estimated total: ${currency(total)}`,
      `Team size: ${String(data.teamSize || "Not specified")}`,
      `Number of seats: ${Number(data.seats || 1)}`,
      `Discounted monthly price per person: ${currency(Number(data.perSeatMonthly || 0))}`,
      `Estimated monthly total for team: ${currency(Number(data.effectiveMonthly || 0))}`,
      `Integration: ${String(data.integration || "Not specified")}`,
      `Data interest: ${String(data.dataNeed || "Not specified")}`,
      "", "Question:", String(data.message || "(No message)")
    ].join("\n");
    const send = async (to, subject, text) => fetch("https://api.resend.com/emails", {
      method:"POST",
      headers:{"Authorization":`Bearer ${RESEND_API_KEY}`,"Content-Type":"application/json"},
      body:JSON.stringify({from:FROM_EMAIL,to:[to],subject,text})
    });
    const admin = await send(CONTACT_TO, `ChainScope enquiry — ${topic}`, summary);
    if (!admin.ok) throw new Error("Admin email delivery failed");
    const customerText = [
      `Hello ${name},`, "",
      `We received your ChainScope enquiry about: ${topic}.`,
      `Plan of interest: ${plan}.`,
      `Requested team seats: ${Number(data.seats || 1)}.`,
      term ? `Billing period: ${term === 1 ? "Monthly" : `${term} months prepaid`}.` : "",
      term ? `Discount: ${discount}%. Estimated total: ${currency(total)}.` : "",
      "", "This is an enquiry acknowledgement, not an invoice or an active subscription.",
      "A member of the ChainScope team will follow up by email."
    ].filter(Boolean).join("\n");
    const customer = await send(email, "We received your ChainScope enquiry", customerText);
    if (!customer.ok) throw new Error("Customer confirmation email delivery failed");
    res.writeHead(200, headers); res.end(JSON.stringify({ok:true}));
  } catch (error) {
    res.writeHead(500, headers); res.end(JSON.stringify({error:"Unable to send enquiry"}));
  }
});
server.listen(PORT, () => console.log(`ChainScope contact API listening on ${PORT}`));
