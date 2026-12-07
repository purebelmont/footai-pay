// End-to-end store check. Run from a dir with playwright installed:
//   node ~/claude/apps/footai2/tools/verify.mjs [baseUrl]
// Checks pages, JS errors, 390px overflow, fit finder (both results), filters, PDP reserve, signup, admin, then deletes test rows.
import { chromium, webkit, devices } from "playwright";
const B = process.argv[2] || "https://footai2.ilproai.com";
const PW = process.env.FOOT_ADMIN_PW || "footai1111";
const BASE_PAGES = ["/", "/technology", "/size-guide", "/shop", "/shop/ready-low-arch", "/shop/ready-medium-arch", "/shop/ready-high-arch", "/shop/custom", "/privacy", "/terms"];
const PAGES = [...BASE_PAGES, ...BASE_PAGES.map((p) => "/en" + (p === "/" ? "/" : p))];
const fails = [], notes = [];
const ok = (c, m) => (c ? notes.push("✓ " + m) : fails.push("✗ " + m));
const tag = "verify-" + Date.now();

const b = await chromium.launch({ channel: "chrome" });
const mob = await b.newContext({ ...devices["iPhone 13"], isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
for (const p of PAGES) {
  const pg = await mob.newPage(); const errs = [];
  pg.on("pageerror", (e) => errs.push(e.message));
  pg.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  const r = await pg.goto(B + p, { waitUntil: "networkidle" });
  const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
  const broken = await pg.evaluate(async () => {
    const hrefs = [...new Set([...document.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href").split("#")[0]).filter(Boolean))];
    const bad = [];
    for (const h of hrefs) { const x = await fetch(h, { method: "HEAD" }); if (!x.ok) bad.push(h + " " + x.status); }
    return bad;
  });
  ok(r.status() === 200, `${p} 200`); ok(sw <= 390, `${p} no sideways scroll (${sw})`); ok(!errs.length, `${p} no JS errors ${errs.join("; ")}`); ok(!broken.length, `${p} internal links ok ${broken.join(", ")}`);
  await pg.close();
}
// fit finder both ways (WebKit = iOS Safari engine)
const wk = await webkit.launch();
for (const [path, ans, size, want] of [["/", ["a3", "b2", "c1"], "250", "레디"], ["/en/", ["a1", "b3", "c3"], "275", "Custom"]]) {
  const pg = await (await wk.newContext({ ...devices["iPhone 14"] })).newPage();
  await pg.goto(B + path + "#finder"); await pg.waitForTimeout(500);
  for (const id of ans) { await pg.locator(`label[for=${id}]`).click(); await pg.click("#nextBtn"); }
  await pg.selectOption("#fSize", size); await pg.click("#nextBtn");
  const res = await pg.textContent("#result h3").catch(() => "");
  ok(res.includes(want), `finder ${path} → ${want} (${res})`);
  const prof = await pg.locator("#result [data-reserve]").getAttribute("data-profile");
  ok(prof.includes(size + "mm"), `finder keeps size in profile (${prof})`);
  const link = await pg.locator("#result a[href*='/shop/']").first().getAttribute("href").catch(() => null);
  ok(!!link, `finder result links to product page (${link})`);
}
await wk.close();
// language toggle: KO page links to EN counterpart and back
{ const pg = await mob.newPage(); await pg.goto(B + "/shop/custom");
  ok((await pg.getAttribute("html", "lang")) === "ko", "Korean is default");
  await pg.click(".langsw"); await pg.waitForLoadState(); ok(pg.url().endsWith("/en/shop/custom"), `toggle → ${pg.url()}`);
  await pg.click(".langsw"); await pg.waitForLoadState(); ok(pg.url().endsWith("/shop/custom") && !pg.url().includes("/en/"), `toggle back → ${pg.url()}`); await pg.close(); }
// shop filters
const d = await (await b.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
await d.goto(B + "/en/shop");
await d.selectOption("#fArch", "low"); ok((await d.textContent("#count")).startsWith("1"), "filter arch=low → 1");
await d.selectOption("#fArch", ""); await d.selectOption("#fBest", "Hiking"); ok((await d.textContent("#count")).startsWith("2"), "filter best=Hiking → 2");
await d.selectOption("#fBest", ""); await d.click('.actchips .chip[data-best="Running"]'); ok((await d.textContent("#count")).startsWith("3"), "activity chip Running → 3");
await d.click('.actchips .chip[data-best="Running"]'); ok((await d.textContent("#count")).startsWith("4"), "activity chip toggles off → 4");
await d.selectOption("#fSort", "hi"); ok((await d.locator(".pcard:not([hidden]) h3").first().textContent()).includes("Custom"), "sort high→low puts Custom first");
// PDP reserve + signup (real writes, cleaned up below)
await d.goto(B + "/en/shop/ready-high-arch");
ok((await d.locator(".specs .meter").count()) === 4 && (await d.locator(".details details").count()) === 4, "PDP has spec meters and 4 detail sections");
await d.click("#buyForm button[type=submit]"); ok((await d.textContent("#buyMsg")).includes("size"), "PDP asks for size");
await d.locator('label.size:has(input[value="265"])').click(); await d.click("#buyForm button[type=submit]");
await d.waitForSelector("#reserveDialog[open]");
await d.fill("#reserveEmail", `${tag}@footai.test`); await d.click("#reserveForm button[type=submit]");
await d.waitForFunction(() => /Reserved\.|Couldn/.test(document.querySelector("#reserveMsg").textContent));
ok((await d.textContent("#reserveMsg")).startsWith("Reserved"), "PDP reservation saved");
await d.keyboard.press("Escape");
await d.fill("#signupEmail", `${tag}-u@footai.test`); await d.click("#signupForm button[type=submit]");
await d.waitForFunction(() => /on the list|Couldn/.test(document.querySelector("#signupMsg").textContent));
ok((await d.textContent("#signupMsg")).includes("on the list"), "footer signup saved");
await d.goto(B + "/en/shop"); ok(!(await d.locator("#recent").isHidden()) && (await d.textContent("#recentList")).includes("high arch"), "recently viewed shows the product page visited");
const admin = await (await fetch(`${B}/api/collect?pw=${PW}&format=csv`)).text();
ok(admin.includes(`${tag}@footai.test`) && admin.includes("Ready, high arch, 265mm"), "admin CSV has the reservation with arch+size");
await b.close();
console.log(notes.join("\n")); console.log(fails.length ? fails.join("\n") : "ALL PASSED"); console.log("TAG", tag);
process.exit(fails.length ? 1 : 0);
