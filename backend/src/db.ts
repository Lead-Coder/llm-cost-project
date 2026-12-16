import pg from "pg";
const pool = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined }) : null;
export function databaseReady(): boolean { return Boolean(pool); }

export async function createReport(report: { id: string; workloads: unknown; estimate: unknown }) {
  if (!pool) throw new Error("Database is not configured");
  await pool.query("INSERT INTO reports (id, workloads, estimate) VALUES ($1,$2,$3)", [report.id, JSON.stringify(report.workloads), JSON.stringify(report.estimate)]);
}
export async function getReport(id: string) {
  if (!pool) return null;
  const { rows } = await pool.query("SELECT id, workloads, estimate, created_at FROM reports WHERE id=$1", [id]);
  return rows[0] ?? null;
}
export async function createLead(lead: { email: string; company?: string; role?: string; spendBand?: string; reportId: string }) {
  if (!pool) throw new Error("Database is not configured");
  await pool.query("INSERT INTO leads (email, company, role, spend_band, report_id) VALUES ($1,$2,$3,$4,$5)", [lead.email, lead.company ?? null, lead.role ?? null, lead.spendBand ?? null, lead.reportId]);
}
export async function reserveLlmSpend(ip: string): Promise<boolean> {
  if (!pool) return false;
  const { rows } = await pool.query("SELECT reserve_llm_request($1, $2) AS ok", [ip, 0.01]);
  return rows[0]?.ok === true;
}
export async function rateLimitIp(ip: string, bucket: string, maximum: number): Promise<boolean> {
  if (!pool) return false;
  const { rows } = await pool.query("SELECT consume_rate_limit($1,$2,$3) AS ok", [ip, bucket, maximum]);
  return rows[0]?.ok === true;
}
