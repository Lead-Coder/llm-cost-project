import "dotenv/config";
import crypto from "node:crypto";
import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { Resend } from "resend";
import { calculate, validateWorkloads } from "./engine.js";
import { databaseReady, createLead, createReport, getReport, rateLimitIp, reserveLlmSpend } from "./db.js";
import { INTAKE_PROMPT, validateIntake } from "./intake.js";
import { MODELS } from "./models.js";

const app = express();
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS || 0));
app.use(cors({ origin: process.env.PUBLIC_APP_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "32kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false }));
const ip = (req: express.Request) => String(req.ip ?? "unknown").slice(0, 64);

app.get("/api/health", (_req, res) => res.json({ ok: true, database: databaseReady(), ai: Boolean(process.env.OPENAI_API_KEY) }));
app.get("/api/models", (_req, res) => res.json(MODELS));
app.post("/api/intake", async (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 3000) return res.status(400).json({ error: "Describe the workload in 1–3,000 characters." });
  if (!process.env.OPENAI_API_KEY || !databaseReady()) return res.status(503).json({ error: "AI intake is unavailable. Continue with the editable manual form." });
  try {
    if (!(await rateLimitIp(ip(req), `intake:${Math.floor(Date.now() / 60_000)}`, 5))) return res.status(429).json({ error: "Intake limit reached. Use the manual form or try again in a minute." });
    if (!(await reserveLlmSpend(ip(req)))) return res.status(429).json({ error: "The shared $5 daily AI budget is reached. Use the manual form; calculations stay available." });
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", signal: AbortSignal.timeout(8_000),
      headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ model: "gpt-4.1-mini", temperature: 0, max_tokens: 900, response_format: { type: "json_object" }, messages: [{ role: "system", content: INTAKE_PROMPT }, { role: "user", content: text }] })
    });
    if (!response.ok) throw new Error("AI request failed");
    const body = await response.json() as { choices?: { message?: { content?: string } }[] };
    const parsed: unknown = JSON.parse(body.choices?.[0]?.message?.content ?? "");
    const validated = validateIntake(parsed);
    if (!validated) throw new Error("AI output failed schema validation");
    return res.json(validated);
  } catch {
    return res.status(502).json({ error: "Could not safely read that description. Nothing was calculated; use or edit the manual form." });
  }
});
app.post("/api/reports", async (req, res) => {
  if (!databaseReady()) return res.status(503).json({ error: "Report saving is not configured yet." });
  if (!validateWorkloads(req.body?.workloads)) return res.status(400).json({ error: "Workload data is invalid." });
  try {
    const estimate = calculate(req.body.workloads);
    const id = crypto.randomBytes(10).toString("base64url");
    await createReport({ id, workloads: req.body.workloads, estimate });
    return res.status(201).json({ id, url: `${process.env.PUBLIC_API_URL || "http://localhost:8787"}/r/${id}` });
  } catch { return res.status(500).json({ error: "Could not save the report. The estimate is still available on this page." }); }
});
app.get("/api/reports/:id", async (req, res) => {
  const id = String(req.params.id);
  if (!/^[a-zA-Z0-9_-]{12,40}$/.test(id)) return res.status(404).json({ error: "Report not found." });
  try { const report = await getReport(id); return report ? res.json(report) : res.status(404).json({ error: "Report not found." }); }
  catch { return res.status(503).json({ error: "Reports are temporarily unavailable." }); }
});
app.get("/api/reports/:id/og.svg", async (req, res) => {
  const report = await getReport(String(req.params.id));
  if (!report) return res.status(404).end();
  const savings = Number((report.estimate as { savings?: number })?.savings ?? 0).toLocaleString("en-US", { maximumFractionDigits: 0 });
  res.type("image/svg+xml").send(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="100%" height="100%" fill="#101b25"/><circle cx="1050" cy="90" r="310" fill="#173d39"/><text x="88" y="125" fill="#b8c9c5" font-family="Arial" font-size="28">METERLINE / COST COMPASS</text><text x="88" y="300" fill="#f1f4ed" font-family="Arial" font-size="58" font-weight="700">A clearer view of your AI bill.</text><text x="88" y="430" fill="#95edc0" font-family="Arial" font-size="88" font-weight="700">$${savings}/mo</text></svg>`);
});
app.get("/r/:id", async (req, res) => {
  const id = String(req.params.id);
  const report = await getReport(id);
  if (!report) return res.status(404).send("Report not found");
  const savings = Number((report.estimate as { savings?: number })?.savings ?? 0);
  const title = `Save an estimated $${Math.round(savings).toLocaleString()} per month on LLM costs`;
  const origin = process.env.PUBLIC_API_URL || "http://localhost:8787";
  const image = `${origin}/api/reports/${encodeURIComponent(id)}/og.svg`;
  const url = `${process.env.PUBLIC_APP_URL || "http://localhost:5173"}/report/${encodeURIComponent(id)}`;
  return res.type("html").send(`<!doctype html><html><head><title>${title}</title><meta property="og:title" content="${title}"/><meta property="og:description" content="A transparent model-by-model cost estimate."/><meta property="og:image" content="${image}"/><meta property="og:type" content="website"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${title}"/><meta name="twitter:image" content="${image}"/><meta http-equiv="refresh" content="0;url=${url}"/></head><body><a href="${url}">Open this public cost report</a></body></html>`);
});

app.post("/api/leads", async (req, res) => {
  const { email, company, role, spendBand, reportId } = req.body ?? {};
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof reportId !== "string" || !/^[\w-]{12,40}$/.test(reportId)) return res.status(400).json({ error: "Enter a valid email and save the report first." });
  if (!databaseReady()) return res.status(503).json({ error: "Lead capture is not configured yet." });
  try {
    if (!(await rateLimitIp(ip(req), `lead:${Math.floor(Date.now() / 3_600_000)}`, 5))) return res.status(429).json({ error: "Too many requests. Try again later." });
    await createLead({ email, company: typeof company === "string" ? company.slice(0, 120) : undefined, role: typeof role === "string" ? role.slice(0, 120) : undefined, spendBand: typeof spendBand === "string" ? spendBand.slice(0, 40) : undefined, reportId });
    if (process.env.RESEND_API_KEY && process.env.REPORT_FROM_EMAIL) {
      const reportUrl = `${process.env.PUBLIC_APP_URL}/report/${reportId}`;
      await new Resend(process.env.RESEND_API_KEY).emails.send({ from: process.env.REPORT_FROM_EMAIL, to: email, subject: "Your LLM cost report", html: `<p>Your report is ready.</p><p><a href="${reportUrl}">View your shareable report</a></p>` });
    }
    return res.status(201).json({ ok: true, emailed: Boolean(process.env.RESEND_API_KEY && process.env.REPORT_FROM_EMAIL) });
  } catch { return res.status(500).json({ error: "Could not save your details. Please try again later." }); }
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => console.log(`Cost Compass API listening on ${port}`));
