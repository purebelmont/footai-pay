// footai2 — form + analytics collector.
// POST {type:"signup", email, product?, profile?, source}  → Blob footai2/signups/<id>.json
// POST {type:"event", name, data?}                         → Blob footai2/events/<yyyy-mm-dd>/<id>.json (no IP, no cookies)
// GET  ?pw=ADMIN  → admin page (signups table + event counts), &format=csv for signups
import { put, list, get } from "@vercel/blob";

const ADMIN_PW = process.env.FOOT_ADMIN_PW; // set in Vercel env (no default in public repo)
const EVENTS = new Set(["pageview", "finder_complete", "reserve_open", "reserve_submit", "signup_submit"]);
const PRODUCTS = new Set(["Ready", "Custom", ""]);
const clip = (v, n = 200) => String(v ?? "").trim().slice(0, n);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const newId = () => { const d = new Date(); return `${d.toISOString().replace(/[-:T.Z]/g, "").slice(0, 14)}-${Math.random().toString(36).slice(2, 7)}`; };

async function readPrefix(prefix, max = 5000) {
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    for (const b of page.blobs) {
      const r = await get(b.pathname, { access: "private" });
      if (r?.stream) { try { out.push(JSON.parse(await new Response(r.stream).text())); } catch {} }
      if (out.length >= max) return out;
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

function body(req) {
  if (typeof req.body === "string") { try { return JSON.parse(req.body || "{}"); } catch { return {}; } }
  return req.body || {};
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "POST") {
    const b = body(req);
    if (b.website) return res.status(200).json({ ok: true }); // honeypot
    const at = new Date().toISOString();

    if (b.type === "event") {
      const name = clip(b.name, 40);
      if (!EVENTS.has(name)) return res.status(400).json({ ok: false, error: "event" });
      const data = {};
      if (b.data && typeof b.data === "object") for (const [k, v] of Object.entries(b.data).slice(0, 6)) data[clip(k, 30)] = clip(v, 120);
      await put(`footai2/events/${at.slice(0, 10)}/${newId()}.json`, JSON.stringify({ at, name, data }), { access: "private", contentType: "application/json", addRandomSuffix: false });
      return res.status(200).json({ ok: true });
    }

    const email = clip(b.email, 160).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ ok: false, error: "email" });
    const product = PRODUCTS.has(b.product) ? b.product || "" : "";
    const rec = { id: newId(), createdAt: at, email, product, profile: clip(b.profile, 160), source: clip(b.source, 30) || "unknown" };
    await put(`footai2/signups/${rec.id}.json`, JSON.stringify(rec, null, 2), { access: "private", contentType: "application/json", addRandomSuffix: false });
    return res.status(200).json({ ok: true });
  }

  if (req.method === "GET") {
    if (!ADMIN_PW || req.query.pw !== ADMIN_PW) return res.status(401).send("unauthorized");
    const rows = (await readPrefix("footai2/signups/")).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const cols = ["createdAt", "email", "product", "profile", "source"];
    if (req.query.format === "csv") {
      const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", "attachment; filename=footai2-signups.csv");
      return res.send("﻿" + csv);
    }
    const days = Math.min(90, Math.max(1, parseInt(req.query.days, 10) || 30));
    const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
    const evPages = [];
    for (let d = new Date(); d.toISOString().slice(0, 10) >= since; d = new Date(d - 864e5)) evPages.push(d.toISOString().slice(0, 10));
    const events = [];
    for (const day of evPages) events.push(...(await readPrefix(`footai2/events/${day}/`, 3000)));
    const count = {}, results = {};
    for (const e of events) {
      count[e.name] = (count[e.name] || 0) + 1;
      if (e.name === "finder_complete") { const k = e.data?.result || "?"; results[k] = (results[k] || 0) + 1; }
    }
    const byProduct = rows.reduce((m, r) => ((m[r.product || "updates only"] = (m[r.product || "updates only"] || 0) + 1), m), {});
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex");
    const pw = encodeURIComponent(req.query.pw);
    return res.send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>footai2 admin</title>
<style>body{font:14px -apple-system,sans-serif;margin:16px;color:#13233A;background:#E8EDF1}h2{margin:18px 0 8px}.pill{display:inline-block;background:#fff;border-radius:99px;padding:6px 12px;margin:0 6px 6px 0}table{border-collapse:collapse;width:100%;background:#fff}td,th{border:1px solid #C9D3DC;padding:6px 8px;text-align:left;vertical-align:top}th{background:#F2F5FF}</style>
<h2>Events · last ${days} days</h2><div>${["pageview", "finder_complete", "reserve_open", "reserve_submit", "signup_submit"].map((k) => `<span class="pill">${k} <b>${count[k] || 0}</b></span>`).join("")}</div>
<div>${Object.entries(results).map(([k, v]) => `<span class="pill">finder → ${esc(k)} <b>${v}</b></span>`).join("")}</div>
<p><a href="?pw=${pw}&days=7">7 days</a> · <a href="?pw=${pw}&days=30">30 days</a> · <a href="?pw=${pw}&days=90">90 days</a></p>
<h2>Sign-ups · ${rows.length}</h2><div>${Object.entries(byProduct).map(([k, v]) => `<span class="pill">${esc(k)} <b>${v}</b></span>`).join("")}</div>
<p><a href="?pw=${pw}&format=csv">Download CSV</a></p>
<div style="overflow-x:auto"><table><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>${rows.map((r) => `<tr>${cols.map((c) => `<td>${esc(c === "createdAt" ? new Date(r[c]).toLocaleString("en-US", { timeZone: "America/New_York" }) : r[c])}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="5">No sign-ups yet</td></tr>`}</table></div>`);
  }
  res.status(405).json({ ok: false });
}
