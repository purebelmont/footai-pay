// Delete test rows (emails ending @footai.test) and events from today. Needs BLOB_READ_WRITE_TOKEN as T.
import { list, get, del } from "@vercel/blob";
const T = process.env.T; let n = 0;
let cursor; do {
  const p = await list({ prefix: "footai2/signups/", cursor, limit: 1000, token: T });
  for (const bl of p.blobs) { const r = await get(bl.pathname, { access: "private", token: T }); const j = JSON.parse(await new Response(r.stream).text());
    if (/@footai\.test$/.test(j.email)) { await del(bl.url, { token: T }); n++; } }
  cursor = p.hasMore ? p.cursor : undefined; } while (cursor);
console.log("deleted test signups", n);
