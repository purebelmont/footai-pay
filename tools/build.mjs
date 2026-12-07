// FOOT AI site generator — Korean (default, /) + English (/en/).
// Pages: home, /shop, /shop/<4 products>, /privacy, /terms.  Run: node tools/build.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SITE = "https://footai2.ilproai.com";
const HOME_CSS = fs.readFileSync(path.join(ROOT, "tools/home.css"), "utf8");
const SHOP_CSS = fs.readFileSync(path.join(ROOT, "tools/shop.css"), "utf8");
const LANGS = ["ko", "en"];
const pre = (L) => (L === "en" ? "/en" : "");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* ---------- sizes: Mondopoint (foot length in mm), every 5 mm ---------- */
const MM = []; for (let m = 220; m <= 310; m += 5) MM.push(m);
const usW = (m) => { const v = 5 + (m - 220) / 10; return v <= 14 ? v : null; };
const usM = (m) => { const v = 7 + (m - 250) / 10; return v >= 4 ? v : null; };
const usLabel = (L, m) => {
  const w = usW(m), mm = usM(m), parts = [];
  if (w) parts.push(L === "en" ? `W ${w}` : `여 ${w}`);
  if (mm) parts.push(L === "en" ? `M ${mm}` : `남 ${mm}`);
  return "US " + parts.join(" · ");
};

/* ---------- catalog ---------- */
const P = [
  { slug: "ready-low-arch", type: "Ready", arch: "low", price: 100, h: 16, lv: [1, 1, 1, 2], best: ["Walking", "Running"],
    name: { ko: "FOOT AI 레디 · 낮은 아치", en: "FOOT AI Ready, low arch" }, short: { ko: "낮은 아치", en: "Low arch" },
    tagline: { ko: "평평한 발과 얇은 신발에 맞춘 낮고 넓은 아치.", en: "A lower, wider arch for flatter feet and lower-volume shoes." },
    fits: { ko: "깔창을 뺄 수 있는 러닝화와 운동화", en: "Running shoes and sneakers with a removable insole" },
    specs: { ko: ["낮음", "얇음", "중간", "보통"], en: ["Low", "Thin", "Medium", "Moderate"] },
    about: { ko: "신발 바닥에 가깝게 붙는 낮고 넓은 아치예요. 서 있을 때 발바닥 대부분이 바닥에 닿거나, 높은 아치가 발밑에 뭉쳐 느껴졌다면 이걸 고르세요.",
      en: "A low, broad arch that sits close to the floor of the shoe. Pick it if most of your sole touches the ground when you stand, or if higher arches have felt like a lump under your foot." } },
  { slug: "ready-medium-arch", type: "Ready", arch: "medium", price: 100, h: 32, lv: [2, 2, 2, 2], best: ["Walking", "Work", "Running"],
    name: { ko: "FOOT AI 레디 · 중간 아치", en: "FOOT AI Ready, medium arch" }, short: { ko: "중간 아치", en: "Medium arch" },
    tagline: { ko: "발 안쪽에 곡선이 보이는 발을 위한 중간 높이 아치.", en: "Our middle profile, for a visible curve on the inside of the foot." },
    fits: { ko: "깔창을 뺄 수 있는 운동화, 러닝화, 작업화", en: "Everyday sneakers, running and work shoes with a removable insole" },
    specs: { ko: ["중간", "보통", "중간~단단함", "보통"], en: ["Medium", "Mid", "Medium-firm", "Moderate"] },
    about: { ko: "가장 많은 발에 맞는 중간 높이 아치예요. 서 있을 때 발 안쪽에 곡선이 또렷하게 보인다면 이걸 고르세요.",
      en: "A middle arch height that suits the widest range of feet. Pick it if you can see a clear curve on the inside of your foot when you stand." } },
  { slug: "ready-high-arch", type: "Ready", arch: "high", price: 100, h: 50, lv: [3, 2, 3, 3], best: ["Walking", "Hiking", "Work"],
    name: { ko: "FOOT AI 레디 · 높은 아치", en: "FOOT AI Ready, high arch" }, short: { ko: "높은 아치", en: "High arch" },
    tagline: { ko: "아치가 높은 발밑 빈 공간을 채워 주는 높은 아치.", en: "A taller arch that fills the space under high-arched feet." },
    fits: { ko: "깔창을 뺄 수 있고 안쪽에 여유가 있는 신발과 부츠", en: "Shoes and boots with a removable insole and some room inside" },
    specs: { ko: ["높음", "보통", "단단함", "깊음"], en: ["High", "Mid", "Firm", "Deep"] },
    about: { ko: "높은 아치에 더 깊은 뒤꿈치 컵을 더했어요. 서 있을 때 뒤꿈치와 앞꿈치만 바닥에 닿는다면 이걸 고르세요.",
      en: "A tall arch with a deeper heel cup. Pick it if only your heel and the ball of your foot touch the floor when you stand." } },
  { slug: "custom", type: "Custom", arch: "scan", price: 250, h: 34, best: ["Running", "Work", "Walking", "Hiking"],
    name: { ko: "FOOT AI 커스텀", en: "FOOT AI Custom" }, short: { ko: "커스텀", en: "Custom" },
    tagline: { ko: "휴대폰 사진으로 양발을 따로 설계해 내 발에 맞춰 출력해요.", en: "Each foot designed from your phone photos, then printed for you." },
    fits: { ko: "깔창을 뺄 수 있는 모든 신발 · 고른 활동에 맞춰 조정", en: "Any shoe with a removable insole; tuned to the activity you choose" },
    specs: { ko: ["스캔으로 맞춤", "활동에 맞춰 설정", "활동에 맞춰 설정", "스캔으로 맞춤"], en: ["Shaped from your scan", "Set for your activity", "Set for your activity", "Shaped from your scan"] },
    about: { ko: "종이 위에 발을 올리고 한 발당 사진 두 장을 찍어요. 양발 각각의 3D 모델을 만들고, 왼쪽과 오른쪽을 따로 설계하며, 신을 활동에 맞춰 격자 단단함을 정해요.",
      en: "You take two photos of each foot on a sheet of paper. We build a 3D model of each foot and design the left and right footbeds separately, with the lattice firmness set for how you'll wear them." } },
];
const SPEC_KEYS = { ko: ["아치 높이", "두께", "단단함", "뒤꿈치 컵"], en: ["Arch height", "Profile", "Firmness", "Heel cup"] };
const BEST = { Walking: { ko: "걷기", en: "Walking" }, Running: { ko: "러닝", en: "Running" }, Work: { ko: "업무", en: "Work" }, Hiking: { ko: "등산", en: "Hiking" } };
const bestTxt = (p, L) => p.best.map((b) => BEST[b][L]).join(", ");

/* ---------- art ---------- */
const SOLE = "M150 572 C112 572 96 545 96 508 C96 462 106 428 104 388 C100 342 92 302 94 258 C96 214 108 184 122 166 C140 146 190 146 204 166 C218 192 216 230 207 272 C198 316 182 356 186 398 C190 440 208 470 208 508 C208 545 190 572 150 572 Z";
function art(p, id, L, label = false) {
  const custom = p.type === "Custom", line = custom ? "#13233A" : "#2456E8", dense = custom ? "#FF9F1C" : "#13233A", fill = custom ? "#FFF6EA" : "#F4F7FF";
  const h = p.h, top = 330 - h;
  const prof = `M70 344 C68 312 74 300 86 300 L90 330 C150 331 196 ${330 - h * 0.55} 250 ${top} C300 ${top - 2} 336 330 400 334 C452 336 500 337 536 337 L536 346 L70 346 Z`;
  const surf = `M90 330 C150 331 196 ${330 - h * 0.55} 250 ${top} C300 ${top - 2} 336 330 400 334 C452 336 500 337 536 337`;
  const archW = 70 + h * 1.6;
  const lab = custom ? (L === "en" ? "Arch from your scan" : "스캔으로 만든 아치") : p.short[L];
  return `<svg viewBox="0 0 600 400" role="img" aria-label="${esc(p.name[L])}" class="art"><defs>
<pattern id="${id}l" width="16" height="13.86" patternUnits="userSpaceOnUse"><path d="M4 0 L12 0 L16 6.93 L12 13.86 L4 13.86 L0 6.93 Z" fill="none" stroke="${line}" stroke-width="1.5"/></pattern>
<pattern id="${id}d" width="10" height="8.66" patternUnits="userSpaceOnUse"><path d="M2.5 0 L7.5 0 L10 4.33 L7.5 8.66 L2.5 8.66 L0 4.33 Z" fill="none" stroke="${dense}" stroke-width="1.3"/></pattern>
<clipPath id="${id}c"><path d="${SOLE}" transform="translate(300 150) rotate(90) scale(1.08) translate(-150 -360)"/></clipPath><clipPath id="${id}p"><path d="${prof}"/></clipPath></defs>
<g transform="translate(300 150) rotate(90) scale(1.08) translate(-150 -360)"><path d="${SOLE}" fill="${fill}" stroke="${line}" stroke-width="2.4"/></g>
<g clip-path="url(#${id}c)"><rect x="40" y="60" width="520" height="190" fill="url(#${id}l)"/><rect x="${300 - archW / 2 - 40}" y="60" width="${archW}" height="190" fill="url(#${id}d)" opacity=".9"/><ellipse cx="112" cy="152" rx="32" ry="36" fill="${fill}" stroke="#13233A" stroke-width="1.5"/></g>
<g clip-path="url(#${id}p)"><rect x="60" y="250" width="490" height="110" fill="${fill}"/><rect x="60" y="250" width="490" height="110" fill="url(#${id}l)"/></g>
<path d="${prof}" fill="none" stroke="#13233A" stroke-width="2.2"/><path d="${surf}" fill="none" stroke="#FF9F1C" stroke-width="4.5" stroke-linecap="round"/>
<line x1="250" y1="${top - 6}" x2="250" y2="346" stroke="#52606F" stroke-width="1.2" stroke-dasharray="3 4"/>
${label ? `<text x="262" y="${top - 2}" font-family="Archivo, sans-serif" font-size="15" font-weight="700" fill="#13233A">${lab}</text>` : ""}
<text x="70" y="378" font-family="Archivo, sans-serif" font-size="13" fill="#52606F">${L === "en" ? "Heel" : "뒤꿈치"}</text><text x="${L === "en" ? 505 : 512}" y="378" font-family="Archivo, sans-serif" font-size="13" fill="#52606F">${L === "en" ? "Toes" : "발가락"}</text></svg>`;
}
function zoneArt(p, id, L) {
  const h = p.h, top = 150 - h * 1.1;
  const prof = `M30 200 C28 140 40 120 64 120 L68 186 C140 188 200 ${186 - h * 0.6} 262 ${top} C320 ${top - 2} 350 184 410 190 C450 194 490 196 500 196 L500 210 L30 210 Z`;
  return `<svg viewBox="0 0 530 240" role="img" aria-label="${L === "en" ? "Side view with three zones: heel cup, arch and forefoot" : "뒤꿈치 컵, 아치, 앞꿈치 세 구역의 옆모습"}" class="art">
<defs><pattern id="${id}l" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M3.5 0 L10.5 0 L14 6 L10.5 12 L3.5 12 L0 6 Z" fill="none" stroke="#2456E8" stroke-width="1.4"/></pattern><clipPath id="${id}c"><path d="${prof}"/></clipPath></defs>
<g clip-path="url(#${id}c)"><rect width="530" height="240" fill="#F4F7FF"/><rect width="530" height="240" fill="url(#${id}l)"/></g><path d="${prof}" fill="none" stroke="#13233A" stroke-width="2.5"/>
<g font-family="Archivo, sans-serif" font-size="15" font-weight="700"><circle cx="48" cy="96" r="15" fill="#13233A"/><text x="48" y="101" fill="#fff" text-anchor="middle">1</text>
<circle cx="262" cy="${top - 26}" r="15" fill="#13233A"/><text x="262" y="${top - 21}" fill="#fff" text-anchor="middle">2</text><circle cx="440" cy="160" r="15" fill="#13233A"/><text x="440" y="165" fill="#fff" text-anchor="middle">3</text></g></svg>`;
}

/* ---------- shared chrome ---------- */
const FONT = `<link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:"Archivo";font-style:normal;font-weight:400 900;font-stretch:62% 125%;font-display:swap;src:url(/fonts/archivo-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}</style>`;
const LOGO = `<svg viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="8" fill="#2456E8"/><g fill="#fff" transform="translate(-.75 -.9)"><path d="M10.2 10.6C12.6 9.6 16.2 10.1 17.4 12.2C18.3 13.9 17.6 16.4 17 18.6C16.5 20.6 16.6 23.2 13.8 23.5C11.2 23.8 10.2 22.2 10.4 20.2C10.6 18.6 11.9 17.3 11.4 15.6C11 14.3 9.2 13.9 9 12.4C8.9 11.6 9.4 11 10.2 10.6Z"/><ellipse cx="10.1" cy="7.3" rx="1.6" ry="2.15" transform="rotate(-12 10.1 7.3)"/><ellipse cx="13.2" cy="6.3" rx="1.05" ry="1.25"/><ellipse cx="15.3" cy="6.9" rx=".95" ry="1.1"/><ellipse cx="17" cy="8.2" rx=".85" ry=".95"/><ellipse cx="18.2" cy="10" rx=".75" ry=".82"/></g></svg>`;
const KO_FONT_FIX = `html[lang="ko"] body{font-family:"Archivo","Apple SD Gothic Neo","Pretendard","Malgun Gothic","Noto Sans KR",system-ui,sans-serif;word-break:keep-all}
html[lang="ko"] .display{letter-spacing:-.03em;line-height:1.12}`;
const LANGBTN = `.langsw{font-weight:700;font-size:.9rem;text-decoration:none;border:2px solid var(--line);border-radius:999px;padding:7px 12px;background:var(--paper);white-space:nowrap}.langsw:hover{border-color:var(--ink)}.navr{display:flex;gap:10px;align-items:center}`;

function head(L, { title, desc, url, css, img = "/og.png" }) {
  const alt = (l) => `${SITE}${pre(l)}${url === "/" && l === "en" ? "/" : url}`;
  return `<!DOCTYPE html><html lang="${L}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${alt(L)}">
<link rel="alternate" hreflang="ko" href="${alt("ko")}"><link rel="alternate" hreflang="en" href="${alt("en")}"><link rel="alternate" hreflang="x-default" href="${alt("ko")}">
<meta name="theme-color" content="#E8EDF1"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="FOOT AI"><meta property="og:locale" content="${L === "en" ? "en_US" : "ko_KR"}"><meta property="og:url" content="${alt(L)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
${FONT}<style>${css}${KO_FONT_FIX}${LANGBTN}</style></head><body>`;
}
const ANNOUNCE = (L) => `<div class="announce" id="announce"><span class="msg on">${L === "en" ? "Scan your feet with your phone. Two photos per foot is all it takes." : "휴대폰으로 발을 스캔하세요. 한 발에 사진 두 장이면 충분해요."}</span><span class="msg">${L === "en" ? "Reserve now. Nothing is charged until ordering opens." : "지금 예약하세요. 주문이 열릴 때까지 결제되지 않아요."}</span><span class="msg">${L === "en" ? "Every size from 220 to 310 mm, in low, medium and high arch." : "220~310mm 모든 사이즈, 낮은·중간·높은 아치."}</span></div>`;
function nav(L, url, { shop = false, home = false } = {}) {
  const p = pre(L), other = L === "en" ? "ko" : "en";
  const switchHref = `${pre(other)}${url === "/" ? "/" : url}`.replace(/^$/, "/");
  const h = home ? "" : `${p}/`;
  const links = L === "en" ? [["Shop", `${p}/shop`], ["Technology", `${p}/technology`], ["Fit finder", `${h}#finder`], ["Inside the footbed", `${h}#inside`], ["FAQ", `${h}#faq`]]
    : [["쇼핑", `${p}/shop`], ["기술", `${p}/technology`], ["핏 찾기", `${h}#finder`], ["풋베드 구조", `${h}#inside`], ["자주 묻는 질문", `${h}#faq`]];
  return `${ANNOUNCE(L)}<header class="nav"><div class="wrap">
<a class="logo" href="${p}/" aria-label="${L === "en" ? "FOOT AI home" : "FOOT AI 홈"}">${LOGO}FOOT AI</a>
<nav aria-label="${L === "en" ? "Main" : "주 메뉴"}"><ul>${links.map(([t, u], i) => `<li><a href="${u}"${(i === 0 && url.startsWith("/shop")) || (i === 1 && url === "/technology") ? ' aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul></nav>
<div class="navr"><a class="langsw" href="${switchHref}" lang="${other}" hreflang="${other}" data-lang-switch="${other}">${L === "en" ? "한국어" : "English"}</a><a class="btn btn-primary btn-sm" href="${p}/shop">${L === "en" ? "Shop" : "쇼핑하기"}</a></div></div>
${shop ? `<div class="subnav wrap" aria-label="${L === "en" ? "Shop by arch" : "아치별 쇼핑"}">${P.map((x) => `<a href="${p}/shop/${x.slug}">${x.short[L]}</a>`).join("")}<a href="${p}/shop">${L === "en" ? "Shop all" : "풋베드 전체 보기"}</a></div>` : ""}</header>`;
}
function footer(L) {
  const p = pre(L), en = L === "en";
  return `<footer><div class="wrap"><div><h2 class="display" style="font-size:2rem">${en ? "Get launch updates." : "출시 소식 받기"}</h2><p>${en ? "We'll email you when ordering opens and when your size is in stock." : "주문이 열리고 내 사이즈가 준비되면 이메일로 알려드릴게요."}</p>
<form class="signup" id="signupForm" novalidate><label for="signupEmail" class="sr-only">${en ? "Email" : "이메일"}</label><input type="email" id="signupEmail" name="email" placeholder="you@example.com" required autocomplete="email"><input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn btn-heat" type="submit">${en ? "Send me updates" : "알림 받기"}</button></form>
<div class="form-msg" id="signupMsg" aria-live="polite"></div></div>
<div class="foot-links"><a href="${p}/shop">${en ? "Shop all" : "전체 상품"}</a><a href="${p}/#finder">${en ? "Fit finder" : "핏 찾기"}</a><a href="${p}/technology">${en ? "Technology" : "기술"}</a><a href="${p}/size-guide">${en ? "Size guide" : "사이즈 가이드"}</a>${P.map((x) => `<a href="${p}/shop/${x.slug}">${x.short[L]}</a>`).join("")}<a href="${p}/privacy">${en ? "Privacy policy" : "개인정보 처리방침"}</a><a href="${p}/terms">${en ? "Terms" : "이용약관"}</a></div>
<div class="legal">© 2026 FOOT AI by ILPRO AI. ${en ? "FOOT AI footbeds are not medical devices and are not intended to diagnose or treat any condition." : "FOOT AI 풋베드는 의료기기가 아니며, 질환의 진단이나 치료를 위한 제품이 아닙니다."} <a href="${p}/privacy">${en ? "Privacy" : "개인정보"}</a> · <a href="${p}/terms">${en ? "Terms" : "약관"}</a></div></div></footer>`;
}
function dialogs(L) {
  const en = L === "en", p = pre(L);
  return `<dialog id="reserveDialog" aria-labelledby="reserveTitle"><button class="dialog-close" type="button" aria-label="${en ? "Close" : "닫기"}" id="closeDialog">×</button>
<h3 id="reserveTitle">${en ? "Reserve your pair" : "내 풋베드 예약하기"}</h3><p class="muted">${en ? "Leave your email and we'll send your checkout link when ordering opens. Nothing is charged now." : "이메일을 남기면 주문이 열릴 때 결제 링크를 보내드려요. 지금은 결제되지 않아요."}</p>
<form id="reserveForm" novalidate><input type="hidden" name="product" id="reserveProduct"><input type="hidden" name="profile" id="reserveProfile"><p class="reserve-sum" id="reserveSum"></p>
<label for="reserveEmail" style="font-weight:600">${en ? "Email" : "이메일"}</label><input type="email" id="reserveEmail" name="email" required autocomplete="email" placeholder="you@example.com">
<input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn btn-primary" type="submit">${en ? "Reserve my pair" : "예약하기"}</button>
<p class="dialog-note">${en ? "We'll only use your email for your reservation and launch news." : "이메일은 예약과 출시 소식에만 사용해요."} <a href="${p}/privacy">${en ? "Privacy policy" : "개인정보 처리방침"}</a></p>
<div class="form-msg" id="reserveMsg" style="color:#B45309" aria-live="polite"></div></form></dialog>
<dialog id="sizeDialog" aria-labelledby="sizeTitle"><button class="dialog-close" type="button" aria-label="${en ? "Close" : "닫기"}" data-close>×</button>
<h3 id="sizeTitle">${en ? "Size chart" : "사이즈 표"}</h3><p class="muted"><a href="${p}/size-guide">${en ? "How to measure your foot" : "발 길이 재는 방법 보기"}</a></p><p class="muted">${en ? "Sizes are Mondopoint: your foot length in millimeters. Stand on paper, mark your heel and longest toe, and measure. US sizes are approximate." : "사이즈는 발 길이(mm) 기준이에요. 종이 위에 서서 뒤꿈치와 가장 긴 발가락 끝을 표시하고 재 보세요. US 사이즈는 참고용이에요."}</p>
<div class="size-scroll"><table class="size-table"><thead><tr><th scope="col">mm</th><th scope="col">${en ? "US women" : "US 여성"}</th><th scope="col">${en ? "US men" : "US 남성"}</th></tr></thead><tbody>${MM.map((m) => `<tr><th scope="row">${m}</th><td>${usW(m) ?? "–"}</td><td>${usM(m) ?? "–"}</td></tr>`).join("")}</tbody></table></div></dialog>`;
}
const TRUST = (L) => `<ul class="trust"><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/></svg>${L === "en" ? "60-day fit promise" : "60일 핏 보장"}</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/></svg>${L === "en" ? "Nothing charged to reserve" : "예약 시 결제 없음"}</li><li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h16M7 18V9M12 18V5M17 18v-6"/></svg>${L === "en" ? "Every size, 220–310 mm" : "220~310mm 모든 사이즈"}</li></ul>`;
const tail = `<script src="/site.js" defer></script></body></html>`;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const faqLd = (qa) => ld({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })) });
const faqHtml = (qa) => qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n");

/* ---------- HOME ---------- */
function home(L) {
  const en = L === "en", p = pre(L);
  const FAQ = en ? [
    ["What's the difference between Ready and Custom?", "Ready footbeds are printed ahead of time in three arch heights (low, medium and high) and every size from 220 to 310 mm. The fit finder matches you to the closest one. Custom footbeds are designed from your own photos, left and right separately, and printed after you order."],
    ["What size should I choose?", "Sizes are in millimeters of foot length (Mondopoint), in 5 mm steps from 220 to 310 mm. Stand on paper, mark your heel and longest toe, and measure. The size chart shows approximate US sizes."],
    ["How do the phone photos work?", "You stand on a plain sheet of paper and photograph each foot from above and from the side. The paper gives us a known size to measure against. The guide checks each photo and asks for a retake if it's blurry or the foot is cut off."],
    ["What happens to my foot photos?", `They're stored privately, used only to design your footbeds, and never sold or shared for advertising. You can ask us to delete your photos and scan at any time. Details are in our <a href="${p}/privacy">privacy policy</a>.`],
    ["What are they made of?", "A flexible TPU lattice, 3D-printed as one piece, with a fabric top cover. The lattice is denser where you need support and more open where you need flex."],
    ["Will they fit my shoes?", "They work best in shoes with a removable insole. Take the original insole out and put FOOT AI in its place. Very slim dress shoes and high heels usually don't have room."],
    ["Are these a medical treatment?", "No. FOOT AI footbeds are designed for fit and comfort. If you have ongoing foot pain, diabetes or a diagnosed foot condition, see a doctor or podiatrist."],
    ["How long does shipping take?", "Ready footbeds ship from stock. Custom footbeds are printed after we receive your photos, so they take longer. We'll email you a delivery date when you order."],
  ] : [
    ["레디와 커스텀은 무엇이 다른가요?", "레디는 낮은·중간·높은 세 가지 아치와 220~310mm 모든 사이즈로 미리 출력해 둔 풋베드예요. 핏 찾기가 가장 가까운 것을 골라 드려요. 커스텀은 내 사진으로 왼발과 오른발을 따로 설계해 주문 후 출력해요."],
    ["사이즈는 어떻게 고르나요?", "사이즈는 발 길이(mm)예요. 220~310mm까지 5mm 단위로 있어요. 종이 위에 서서 뒤꿈치와 가장 긴 발가락 끝을 표시하고 길이를 재 보세요. 사이즈 표에 US 사이즈도 참고로 나와 있어요."],
    ["휴대폰 사진은 어떻게 찍나요?", "흰 종이 위에 서서 한 발씩 위와 옆에서 사진을 찍어요. 종이가 크기 기준이 되어 길이를 정확히 잴 수 있어요. 가이드가 사진마다 확인하고, 흐리거나 발이 잘리면 다시 찍도록 알려 드려요."],
    ["내 발 사진은 어떻게 관리되나요?", `비공개 저장소에 보관하고 풋베드 설계에만 써요. 판매하거나 광고에 쓰지 않아요. 언제든 사진과 스캔 삭제를 요청할 수 있어요. 자세한 내용은 <a href="${p}/privacy">개인정보 처리방침</a>에 있어요.`],
    ["무엇으로 만드나요?", "유연한 TPU 격자를 한 덩어리로 3D 출력하고, 위에 원단 커버를 씌워요. 받쳐 줄 곳은 격자가 촘촘하고, 휘어야 할 곳은 성글어요."],
    ["내 신발에 들어가나요?", "깔창을 뺄 수 있는 신발에 가장 잘 맞아요. 원래 깔창을 빼고 그 자리에 FOOT AI를 넣으면 돼요. 아주 얇은 구두나 하이힐은 공간이 부족할 수 있어요."],
    ["치료용 제품인가요?", "아니요. FOOT AI 풋베드는 착용감과 핏을 위한 제품이에요. 발 통증이 계속되거나 당뇨, 진단받은 발 질환이 있다면 의사나 전문의와 상담하세요."],
    ["배송은 얼마나 걸리나요?", "레디는 재고에서 바로 보내요. 커스텀은 사진을 받은 뒤 출력하므로 조금 더 걸려요. 주문하면 도착 예정일을 이메일로 알려 드려요."],
  ];
  const opt = (name, id, v, a, b) => `<div class="opt"><input type="radio" name="${name}" id="${id}" value="${v}"><label for="${id}">${a}<span>${b}</span></label></div>`;
  const check = (c, k) => `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="9" fill="${c}"/><path d="M5 9.3l2.6 2.5L13 6.4" stroke="${k}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  const heroSvg = fs.readFileSync(path.join(ROOT, "tools/hero.svg"), "utf8").replace("{{TITLE}}", en ? "A foot scan shown as contour lines with pressure zones under the heel and ball of the foot, which turns into a lattice insole." : "발뒤꿈치와 앞꿈치에 압력이 표시된 발 스캔 등고선이 격자 인솔로 바뀌는 그림");
  const archTile = (x, d) => `<a class="arch-tile" href="${p}/shop/${x.slug}"><svg viewBox="0 0 160 50" aria-hidden="true"><path d="${d}" fill="none" stroke="#FF9F1C" stroke-width="4" stroke-linecap="round"/><path d="M8 44H152" stroke="#13233A" stroke-width="2"/></svg><b>${x.short[L]}</b><span>$100</span></a>`;
  return `${head(L, { title: en ? "FOOT AI — 3D-printed insoles from your phone" : "FOOT AI — 휴대폰으로 만드는 3D 프린팅 인솔", desc: en ? "Take two photos of your feet. FOOT AI designs a 3D-printed footbed around your arch and heel. Ready footbeds $100 in every size, fully custom $250." : "발 사진 두 장이면 FOOT AI가 내 아치와 뒤꿈치에 맞춘 3D 프린팅 풋베드를 만들어요. 레디 $100(모든 사이즈), 커스텀 $250.", url: "/", css: HOME_CSS })}
${nav(L, "/", { home: true, shop: true })}<main id="top">
<section class="vhero" aria-label="${en ? "FOOT AI" : "FOOT AI 소개"}">
<video class="vhero-media" autoplay muted loop playsinline preload="metadata" poster="/media/print-clear.webp" aria-hidden="true"><source src="/media/hero-print.mp4" type="video/mp4"></video>
<div class="wrap vhero-in"><p class="vhero-kicker">${en ? "3D-printed footbeds" : "3D 프린팅 풋베드"}</p>
<h1 class="display">${en ? "Insoles printed for the feet you actually have." : "내 발 그대로, 3D로 출력하는 인솔."}</h1>
<p class="vhero-lede">${en ? "Take two photos with your phone. We read your arch and heel, then 3D-print a footbed that matches them." : "휴대폰으로 사진 두 장을 찍으세요. 아치와 뒤꿈치를 읽어 꼭 맞는 풋베드를 3D 프린팅해요."}</p>
<div class="hero-ctas"><a class="btn btn-heat" href="${p}/shop">${en ? "Shop footbeds" : "풋베드 쇼핑하기"}</a><a class="btn btn-onDark" href="#finder">${en ? "Find my fit" : "내 핏 찾기"}</a></div>
<p class="vhero-note">${en ? "Ready from $100 · every size 220–310 mm · Custom from $250" : "레디 $100부터 · 220~310mm 모든 사이즈 · 커스텀 $250부터"}</p></div></section>

<section class="best"><div class="wrap"><div class="row-head"><h2 class="display">${en ? "Our footbeds" : "FOOT AI 풋베드"}</h2><a class="arrowlink" href="${p}/shop">${en ? "Shop all" : "풋베드 전체 보기"}</a></div>
<div class="pgrid pgrid-4">${P.map((x) => card(x, L)).join("")}</div></div></section>

<section class="stories"><div class="wrap">
${[["scan-foot", 884, 1920, en ? "Your phone is the scanner." : "휴대폰이 곧 스캐너예요.", en ? "Stand on a sheet of paper and take two photos of each foot. The guide checks every photo, so there's nothing to guess." : "종이 위에 서서 한 발에 사진 두 장. 가이드가 사진마다 확인해 주니 헤맬 일이 없어요.", en ? "Find my fit" : "내 핏 찾기", "#finder"],
   ["slicer-zones", 1400, 400, en ? "Designed around your arch." : "내 아치에 맞춰 설계해요.", en ? "Pressure zones from your scan become lattice density: firmer under the arch, softer where your foot flexes." : "스캔에서 읽은 압력 구역이 격자 밀도가 돼요. 아치 아래는 단단하게, 발이 휘는 곳은 부드럽게.", en ? "Inside the footbed" : "풋베드 구조 보기", "#inside"],
   ["print-red", 900, 1600, en ? "Printed in soft TPU." : "부드러운 TPU로 출력해요.", en ? "Each pair is 3D-printed as one flexible piece in our lab, finished with a top cover and shipped to your door." : "한 켤레씩 우리 랩에서 유연한 한 덩어리로 3D 출력하고, 커버를 씌워 집으로 보내 드려요.", en ? "Shop footbeds" : "풋베드 쇼핑하기", `${p}/shop`]]
  .map(([img, w, h, t, d, c, u], i) => `<article class="story${i % 2 ? " flip" : ""}"><div class="story-img${h < w ? " wide" : ""}"><img src="/media/${img}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"></div>
<div class="story-txt"><h2 class="display">${t}</h2><p class="lede">${d}</p><a class="btn btn-primary" href="${u}">${c}</a></div></article>`).join("")}
</div></section>

<section id="shop"><div class="wrap">
<h2 class="display">${en ? "Two ways to get a footbed that fits." : "꼭 맞는 풋베드를 만나는 두 가지 방법."}</h2>
<p class="lede">${en ? "Ready is matched from shapes we print ahead of time. Custom is designed from your own scan and printed only for you." : "레디는 미리 출력해 둔 모양 중에서 골라 드리고, 커스텀은 내 스캔으로 설계해 나만을 위해 출력해요."}</p>
<div class="products-grid">
<article class="product ready" aria-labelledby="readyTitle"><span class="tag">${en ? "Matched in two minutes" : "2분 만에 매칭"}</span><h3 id="readyTitle">FOOT AI ${en ? "Ready" : "레디"}</h3><div class="price">$100 <small>${en ? "per pair" : "한 켤레"}</small></div>
<p>${en ? "A pre-printed lattice footbed in low, medium or high arch, in every size from 220 to 310 mm. The fit finder picks the one closest to your feet." : "낮은·중간·높은 아치, 220~310mm 모든 사이즈로 미리 출력한 격자 풋베드예요. 핏 찾기가 내 발에 가장 가까운 것을 골라 드려요."}</p>
<ul><li>${check("#2456E8", "#fff")}${en ? "Low, medium or high arch" : "낮은·중간·높은 아치"}</li><li>${check("#2456E8", "#fff")}${en ? "Every size, 220–310 mm in 5 mm steps" : "220~310mm, 5mm 단위 모든 사이즈"}</li><li>${check("#2456E8", "#fff")}${en ? "Ships from stock, so it arrives sooner" : "재고에서 바로 배송"}</li><li>${check("#2456E8", "#fff")}${en ? "Good for feet that are similar left and right" : "양발 모양이 비슷한 분께 추천"}</li></ul>
<a class="btn btn-primary" href="${p}/shop?type=Ready">${en ? "Shop Ready footbeds" : "레디 풋베드 보기"}</a></article>
<article class="product custom" aria-labelledby="customTitle"><span class="tag">${en ? "Printed from your scan" : "내 스캔으로 출력"}</span><h3 id="customTitle">FOOT AI ${en ? "Custom" : "커스텀"}</h3><div class="price">$250 <small>${en ? "per pair" : "한 켤레"}</small></div>
<p>${en ? "Your phone photos become a 3D model of each foot. We design the left and right footbeds separately and print them to order." : "휴대폰 사진으로 양발 각각의 3D 모델을 만들고, 왼쪽과 오른쪽 풋베드를 따로 설계해 주문 후 출력해요."}</p>
<ul><li>${check("#FF9F1C", "#13233A")}${en ? "Arch and heel cup shaped from your scan" : "스캔으로 만든 아치와 뒤꿈치 컵"}</li><li>${check("#FF9F1C", "#13233A")}${en ? "Left and right designed separately" : "왼발·오른발 따로 설계"}</li><li>${check("#FF9F1C", "#13233A")}${en ? "Lattice firmness set for your activity" : "활동에 맞춘 격자 단단함"}</li><li>${check("#FF9F1C", "#13233A")}${en ? "Your scan is saved for easy reorders" : "스캔 저장으로 쉬운 재주문"}</li></ul>
<a class="btn btn-heat" href="${p}/shop/custom">${en ? "See Custom" : "커스텀 보기"}</a></article></div>
</div></section>

<section id="how" style="padding-top:24px"><div class="wrap how-grid"><div class="how-video"><video controls preload="none" playsinline width="360" height="640" poster="/media/promo-poster.webp"><source src="/media/promo-45s.mp4" type="video/mp4"></video><p class="fine">${en ? "45 seconds · sound on" : "45초 · 소리 켜고 보세요 · 영상 자막은 영어예요"}</p></div><div>
<h2 class="display">${en ? "From two photos to a printed pair." : "사진 두 장에서 출력까지."}</h2><div class="steps steps-v">
<div class="step"><div class="step-num" aria-hidden="true">1</div><h3>${en ? "Photograph your feet" : "발 사진 찍기"}</h3><p class="muted">${en ? "Stand on a sheet of paper and take two photos of each foot with your phone. The guide tells you if a photo needs retaking." : "종이 위에 서서 한 발에 사진 두 장씩 찍어요. 다시 찍어야 할 사진은 가이드가 알려 드려요."}</p></div>
<div class="step"><div class="step-num" aria-hidden="true">2</div><h3>${en ? "We design your footbed" : "풋베드 설계"}</h3><p class="muted">${en ? "FOOT AI measures length, width and arch from the photos and builds the footbed shape. Ready orders are matched to the closest pre-printed profile." : "FOOT AI가 사진에서 길이, 발볼, 아치를 재서 풋베드 모양을 만들어요. 레디는 가장 가까운 프로필로 매칭해요."}</p></div>
<div class="step"><div class="step-num" aria-hidden="true">3</div><h3>${en ? "Print and ship" : "출력과 배송"}</h3><p class="muted">${en ? "Custom footbeds are 3D-printed in flexible TPU lattice, finished with a top cover and shipped to you." : "커스텀 풋베드는 유연한 TPU 격자로 3D 출력하고, 커버를 씌워 보내 드려요."}</p></div></div></div></div></section>

<section id="finder" style="padding-top:24px"><div class="wrap"><div class="finder"><div>
<h2 class="display">${en ? "Not sure which one?" : "어떤 걸 골라야 할지 모르겠다면?"}</h2><p class="lede" style="margin-bottom:0">${en ? "Four questions. We'll recommend Ready or Custom, and which arch fits." : "질문 네 개면 레디와 커스텀 중, 그리고 어떤 아치가 맞는지 추천해 드려요."}</p></div>
<div><div class="finder-progress" aria-hidden="true"><span id="progress"></span></div><form id="finderForm" novalidate>
<div class="q active"><fieldset><legend>${en ? "Where will you wear them most?" : "주로 어디서 신으세요?"}</legend><div class="options">
${opt("activity", "a1", "run", en ? "Running" : "러닝", en ? "Road and trail shoes" : "러닝화, 트레일화")}${opt("activity", "a2", "work", en ? "On my feet at work" : "일하면서 오래 서 있어요", en ? "Shifts, boots, safety shoes" : "근무화, 부츠, 안전화")}${opt("activity", "a3", "walk", en ? "Everyday walking" : "일상 걷기", en ? "Sneakers and casual shoes" : "운동화, 캐주얼화")}${opt("activity", "a4", "hike", en ? "Hiking" : "등산", en ? "Boots on uneven ground" : "울퉁불퉁한 길, 등산화")}</div></fieldset></div>
<div class="q"><fieldset><legend>${en ? "When you stand, how does your arch look?" : "서 있을 때 아치는 어떤 모양인가요?"}</legend><div class="options">
${opt("arch", "b1", "low", en ? "Low or flat" : "낮거나 평평해요", en ? "Most of the sole touches the floor" : "발바닥 대부분이 바닥에 닿아요")}${opt("arch", "b2", "medium", en ? "Medium" : "중간이에요", en ? "A visible curve on the inside" : "안쪽에 곡선이 보여요")}${opt("arch", "b3", "high", en ? "High" : "높아요", en ? "Only heel and ball touch" : "뒤꿈치와 앞꿈치만 닿아요")}${opt("arch", "b4", "unsure", en ? "I'm not sure" : "잘 모르겠어요", en ? "That's what the scan is for" : "스캔이 대신 재 드려요")}</div></fieldset></div>
<div class="q"><fieldset><legend>${en ? "Have store-bought insoles fit you well?" : "시중 인솔이 잘 맞았나요?"}</legend><div class="options">
${opt("fit", "c1", "ok", en ? "Mostly yes" : "대체로 맞았어요", en ? "I want something better made" : "더 잘 만든 걸 원해요")}${opt("fit", "c2", "no", en ? "No" : "잘 안 맞았어요", en ? "The arch lands in the wrong place" : "아치 위치가 어긋나요")}${opt("fit", "c3", "diff", en ? "My feet are different" : "양발이 달라요", en ? "Left and right don't match" : "왼발과 오른발 모양이 달라요")}${opt("fit", "c4", "never", en ? "Never tried any" : "써 본 적 없어요", en ? "This is my first pair" : "이번이 처음이에요")}</div></fieldset></div>
<div class="q"><fieldset><legend><label for="fSize">${en ? "What's your foot length?" : "발 길이(사이즈)는요?"}</label></legend>
<select id="fSize" class="sizeselect"><option value="">${en ? "Choose a size (mm)" : "사이즈 선택 (mm)"}</option>${MM.map((m) => `<option value="${m}">${m} mm · ${usLabel(L, m)}</option>`).join("")}<option value="unsure">${en ? "Not sure — I'll measure later" : "잘 모르겠어요 — 나중에 잴게요"}</option></select>
<p class="muted" style="font-size:.92rem;margin:10px 0 0">${en ? "Mondopoint = foot length in millimeters. Most Korean shoe sizes are the same number." : "발 길이(mm) 기준이에요. 평소 신는 신발 사이즈(예: 250)와 거의 같아요."} <a href="${p}/size-guide">${en ? "How to measure" : "재는 방법"}</a></p></fieldset></div>
<div class="result" id="result" aria-live="polite"></div>
<div class="finder-nav"><button type="button" class="linkbtn" id="backBtn" disabled>${en ? "Back" : "이전"}</button><span class="muted" id="stepLabel" aria-live="polite">${en ? "Question 1 of 4" : "질문 1 / 4"}</span><button type="button" class="btn btn-primary btn-sm" id="nextBtn">${en ? "Next" : "다음"}</button></div>
</form></div></div></div></section>

<section id="activities" style="padding-top:24px"><div class="wrap"><h2 class="display">${en ? "Tuned for how you move." : "움직임에 맞춰 조정해요."}</h2>
<p class="lede">${en ? "The same scan, a different lattice. We change heel cup depth and firmness for the shoes you'll wear." : "같은 스캔이라도 격자는 달라요. 신을 신발에 맞춰 뒤꿈치 컵 깊이와 단단함을 바꿔요."}</p><div class="activities">
${[["#DCE5FF", '<path d="M13 29c4 0 6-2 8-6s4-8 10-8" fill="none" stroke="#2456E8" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="15" r="3" fill="#2456E8"/>', en ? "Running" : "러닝", en ? "Thinner profile and a softer forefoot so the footbed fits low-volume running shoes." : "얇은 두께와 부드러운 앞꿈치로 러닝화 안에 쏙 들어가요.", "Running"],
   ["#FFE2B8", '<rect x="12" y="20" width="20" height="11" rx="3" fill="none" stroke="#13233A" stroke-width="3"/><path d="M17 20v-4h10v4" fill="none" stroke="#13233A" stroke-width="3"/>', en ? "On your feet at work" : "오래 서서 일할 때", en ? "Deeper heel cup and a firmer arch for long shifts in boots and safety shoes." : "깊은 뒤꿈치 컵과 단단한 아치로 근무화와 안전화에 맞춰요.", "Work"],
   ["#DCE5FF", '<path d="M15 30l5-16M24 30l5-16" stroke="#2456E8" stroke-width="3" stroke-linecap="round"/>', en ? "Everyday walking" : "일상 걷기", en ? "Balanced support that moves between sneakers and casual shoes." : "운동화와 캐주얼화를 오가며 쓰기 좋은 균형 잡힌 받침.", "Walking"],
   ["#FFE2B8", '<path d="M10 31l9-14 6 9 4-5 6 10z" fill="none" stroke="#13233A" stroke-width="3" stroke-linejoin="round"/>', en ? "Hiking" : "등산", en ? "Stiffer midfoot and a heel cup that holds the foot steady on uneven ground." : "단단한 중간부와 뒤꿈치 컵이 울퉁불퉁한 길에서 발을 안정적으로 잡아 줘요.", "Hiking"]]
  .map(([bg, ic, t, d, best]) => `<a class="activity" href="${p}/shop?best=${best}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="${bg}"/>${ic}</svg><h3>${t}</h3><p>${d}</p></a>`).join("")}</div></div></section>

<section id="inside" style="padding-top:24px"><div class="wrap inside"><div class="scan-stage"><div class="scan-toggle" role="group" aria-label="${en ? "Switch view" : "보기 전환"}"><button type="button" aria-pressed="true" data-view="scan">${en ? "Your scan" : "내 스캔"}</button><button type="button" aria-pressed="false" data-view="insole">${en ? "Your insole" : "내 인솔"}</button></div>
${heroSvg}<p class="scan-caption" id="scanCaption" aria-live="polite">${en ? "Pressure is highest under the heel and the ball of the foot." : "발뒤꿈치와 앞꿈치에 압력이 가장 많이 실려요."}</p></div><div>
<h2 class="display">${en ? "One printed piece, three jobs." : "한 번의 출력, 세 가지 역할."}</h2><p class="lede" style="margin-bottom:0">${en ? "There's no glued-on arch pad. The lattice changes density from heel to toe, so each area does its own job." : "아치 패드를 따로 붙이지 않아요. 뒤꿈치부터 발가락까지 격자 밀도가 달라져 구역마다 제 역할을 해요."}</p>
<div class="zones"><div class="zone"><div class="zone-mark" aria-hidden="true">1</div><div><h3>${en ? "Heel cup" : "뒤꿈치 컵"}</h3><p>${en ? "A deeper cup holds the fat pad under your heel and keeps the foot centered." : "깊은 컵이 뒤꿈치를 감싸 발을 가운데로 잡아 줘요."}</p></div></div>
<div class="zone"><div class="zone-mark" aria-hidden="true">2</div><div><h3>${en ? "Arch" : "아치"}</h3><p>${en ? "A denser lattice placed where your scan shows your arch, not where an average foot has one." : "평균 발이 아닌, 내 스캔이 보여 준 아치 자리에 촘촘한 격자를 놓아요."}</p></div></div>
<div class="zone"><div class="zone-mark" aria-hidden="true">3</div><div><h3>${en ? "Forefoot" : "앞꿈치"}</h3><p>${en ? "An open, thin lattice that flexes with your toes and fits inside the shoe." : "성글고 얇은 격자가 발가락과 함께 휘고 신발 안에 잘 들어가요."}</p></div></div></div></div></div></section>

<section class="lab" style="padding-top:24px"><div class="wrap"><h2 class="display">${en ? "From our lab." : "FOOT AI 랩에서."}</h2><p class="lede">${en ? "Every pair is designed, printed and finished by our small team." : "모든 풋베드는 작은 팀이 직접 설계하고, 출력하고, 마감해요."}</p></div>
<div class="lab-strip">${[["design-sketch", 900, 1200, en ? "Sketching the outline" : "윤곽 스케치"], ["design-slicer", 900, 1600, en ? "Pressure zones in the slicer" : "슬라이서 속 압력 구역"], ["printing-bed", 900, 1600, en ? "Printing the lattice" : "격자 출력"], ["print-machine", 900, 1600, en ? "The printer at work" : "작업 중인 프린터"], ["insoles-red", 1050, 1400, en ? "Finished pairs" : "완성된 풋베드"], ["lab-bench", 900, 1200, en ? "Our bench" : "우리 작업대"]]
  .map(([img, w, h, c]) => `<figure><img src="/media/${img}.webp" width="${w}" height="${h}" alt="${c}" loading="lazy" decoding="async"><figcaption>${c}</figcaption></figure>`).join("")}</div></section>

<section id="compare" style="padding-top:24px"><div class="wrap"><h2 class="display">${en ? "Where FOOT AI sits." : "FOOT AI의 자리."}</h2><p class="lede">${en ? "More fitted than a drugstore insert, without the clinic appointment." : "약국 인솔보다 꼭 맞고, 병원 예약은 필요 없어요."}</p>
<div class="table-wrap" tabindex="0" role="region" aria-label="${en ? "Comparison table" : "비교표"}"><table><thead><tr><td></td><th scope="col">${en ? "Store insoles" : "시중 인솔"}</th><th scope="col" class="col-us">FOOT AI ${en ? "Ready" : "레디"}</th><th scope="col" class="col-us2">FOOT AI ${en ? "Custom" : "커스텀"}</th><th scope="col">${en ? "Clinic orthotics" : "병원 맞춤 깔창"}</th></tr></thead><tbody>
<tr><th scope="row">${en ? "Typical price" : "보통 가격"}</th><td>$20–90</td><td class="col-us"><strong>$100</strong></td><td class="col-us2"><strong>$250</strong></td><td>$300–800</td></tr>
<tr><th scope="row">${en ? "Shape" : "모양"}</th><td>${en ? "One average shape per size" : "사이즈별 평균 모양 하나"}</td><td class="col-us">${en ? "Low, medium or high arch, every size" : "낮은·중간·높은 아치, 모든 사이즈"}</td><td class="col-us2">${en ? "Built from your scan, each foot separately" : "내 스캔으로, 양발 따로"}</td><td>${en ? "Built from a cast or clinic scan" : "본뜨기나 병원 스캔으로"}</td></tr>
<tr><th scope="row">${en ? "How you get it" : "구매 방법"}</th><td>${en ? "Buy off the shelf" : "매장에서 구매"}</td><td class="col-us">${en ? "Fit finder online" : "온라인 핏 찾기"}</td><td class="col-us2">${en ? "Phone photos at home" : "집에서 휴대폰 사진"}</td><td>${en ? "Appointment and fitting" : "예약 후 방문"}</td></tr>
<tr><th scope="row">${en ? "Made with" : "소재"}</th><td>${en ? "Molded foam" : "성형 폼"}</td><td class="col-us">${en ? "3D-printed TPU lattice" : "3D 출력 TPU 격자"}</td><td class="col-us2">${en ? "3D-printed TPU lattice" : "3D 출력 TPU 격자"}</td><td>${en ? "Varies by lab" : "제작소마다 다름"}</td></tr></tbody></table></div>
<p class="fine">${en ? "Store insole and clinic orthotic prices are typical US retail ranges reported by GoodRx and RunRepeat." : "시중 인솔과 병원 맞춤 깔창 가격은 GoodRx와 RunRepeat이 소개한 미국 일반 소매가 범위예요."}</p></div></section>

<section style="padding-top:24px"><div class="wrap"><div class="promise"><div><h2 class="display">${en ? "If they don't feel right, we fix them." : "편하지 않으면, 다시 맞춰 드려요."}</h2><p>${en ? "Wear them for a few weeks. If the fit is off, tell us what you feel and we'll adjust the design." : "몇 주 신어 보세요. 핏이 어긋나면 느낌을 알려 주세요. 설계를 조정해 드려요."}</p></div>
<ul>${[en ? "60-day fit promise" : "60일 핏 보장", en ? "One free adjustment on Custom" : "커스텀 1회 무료 조정", en ? "Your scan saved for reorders" : "재주문을 위한 스캔 저장"].map((x) => `<li><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="11" fill="#fff"/><path d="M6 11.3l3.2 3L16 7.6" stroke="#2456E8" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>${x}</li>`).join("")}</ul></div></div></section>

<section id="faq" style="padding-top:24px"><div class="wrap"><h2 class="display">${en ? "Questions" : "자주 묻는 질문"}</h2><div class="faq">${faqHtml(FAQ)}</div></div></section>
${faqLd(FAQ)}
</main>${footer(L)}${dialogs(L)}${tail}`;
}

/* ---------- SHOP ---------- */
function card(p, L) {
  const pp = pre(L), en = L === "en";
  return `<article class="pcard${p.type === "Custom" ? " pcard-custom" : ""}" data-type="${p.type}" data-arch="${p.arch}" data-best="${p.best.join(",")}" data-price="${p.price}" data-order="${P.indexOf(p)}">
<a class="pcard-link" href="${pp}/shop/${p.slug}"><span class="badge">${p.type === "Custom" ? (en ? "Printed to order" : "주문 후 출력") : en ? "Ships from stock" : "재고 배송"}</span><div class="pcard-img">${art(p, "c" + p.slug, L, true)}</div>
<h3>${p.name[L]}</h3><p class="tagline">${p.tagline[L]}</p><p class="bestfor">${bestTxt(p, L)} · ${p.type === "Custom" ? (en ? "sized from your scan" : "스캔으로 사이즈 측정") : "220–310 mm"}</p></a>
<div class="pcard-foot"><span class="pprice">$${p.price} <small>${en ? "per pair" : "한 켤레"}</small></span><a class="btn ${p.type === "Custom" ? "btn-heat" : "btn-ghost"} btn-sm" href="${pp}/shop/${p.slug}">${p.type === "Custom" ? (en ? "See Custom" : "커스텀 보기") : en ? "Choose your size" : "사이즈 고르기"}</a></div></article>`;
}
function compareTable(L, current) {
  const en = L === "en", pp = pre(L), cc = (p) => (p.slug === current ? ' class="col-cur"' : "");
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="${en ? "Footbed comparison" : "풋베드 비교"}"><table><thead><tr><td></td>${P.map((p) => `<th scope="col"${cc(p)}><a href="${pp}/shop/${p.slug}">${p.type === "Custom" ? p.short[L] : (en ? "Ready, " : "레디 · ") + p.short[L].toLowerCase()}</a></th>`).join("")}</tr></thead><tbody>
<tr><th scope="row">${en ? "Price" : "가격"}</th>${P.map((p) => `<td${cc(p)}><strong>$${p.price}</strong></td>`).join("")}</tr>
${SPEC_KEYS[L].map((k, i) => `<tr><th scope="row">${k}</th>${P.map((p) => `<td${cc(p)}>${p.specs[L][i]}</td>`).join("")}</tr>`).join("")}
<tr><th scope="row">${en ? "Sizes" : "사이즈"}</th>${P.map((p) => `<td${cc(p)}>${p.type === "Custom" ? (en ? "Measured from your photos" : "사진으로 측정") : "220–310 mm"}</td>`).join("")}</tr>
<tr><th scope="row">${en ? "Best for" : "추천 용도"}</th>${P.map((p) => `<td${cc(p)}>${bestTxt(p, L)}</td>`).join("")}</tr>
<tr><th scope="row">${en ? "Delivery" : "배송"}</th>${P.map((p) => `<td${cc(p)}>${p.type === "Custom" ? (en ? "Printed after your photos" : "사진 받은 뒤 출력") : en ? "Ships from stock" : "재고에서 바로"}</td>`).join("")}</tr></tbody></table></div>`;
}
function shop(L) {
  const en = L === "en", pp = pre(L);
  const guide = [["low", en ? "Low arch" : "낮은 아치", en ? "Almost the whole sole shows, with little or no curve on the inside." : "발바닥 거의 전체가 찍히고, 안쪽 곡선이 거의 없어요.", 0, 0.9],
    ["medium", en ? "Medium arch" : "중간 아치", en ? "A clear curve on the inside, with about half the midfoot showing." : "안쪽 곡선이 또렷하고, 중간 부분이 절반쯤 찍혀요.", 1, 0.55],
    ["high", en ? "High arch" : "높은 아치", en ? "Mostly heel and ball of the foot, joined by a thin strip or not at all." : "뒤꿈치와 앞꿈치 위주로 찍히고, 가는 띠로 이어지거나 끊겨 있어요.", 2, 0.22]];
  return `${head(L, { title: en ? "Shop footbeds — FOOT AI" : "풋베드 쇼핑 — FOOT AI", desc: en ? "3D-printed lattice footbeds in low, medium and high arch, every size from 220 to 310 mm, for $100. Or fully custom from your phone photos for $250." : "낮은·중간·높은 아치, 220~310mm 모든 사이즈의 3D 프린팅 격자 풋베드 $100. 휴대폰 사진으로 만드는 커스텀 $250.", url: "/shop", css: SHOP_CSS })}
${nav(L, "/shop", { shop: true })}<main id="top">
<section class="coll-head"><div class="wrap"><nav class="crumbs" aria-label="${en ? "Breadcrumb" : "현재 위치"}"><a href="${pp}/">${en ? "Home" : "홈"}</a> / <span aria-current="page">${en ? "Shop" : "쇼핑"}</span></nav>
<h1 class="display">${en ? "Shop footbeds" : "풋베드 쇼핑"}</h1>
<div class="coll-bar"><div class="chips" role="group" aria-label="${en ? "Footbed type" : "풋베드 종류"}"><button type="button" class="chip" aria-pressed="true" data-type="all">${en ? "All footbeds" : "전체"}</button><button type="button" class="chip" aria-pressed="false" data-type="Ready">${en ? "Ready" : "레디"}</button><button type="button" class="chip" aria-pressed="false" data-type="Custom">${en ? "Custom" : "커스텀"}</button></div>
<a class="btn btn-heat btn-sm" href="${pp}/#finder">${en ? "Take the fit finder" : "핏 찾기 시작"}</a></div>
<div class="actchips" role="group" aria-label="${en ? "Shop by activity" : "활동별 쇼핑"}"><span>${en ? "Shop by activity" : "활동별"}</span>${Object.entries(BEST).map(([k, v]) => `<button type="button" class="chip chip-sm" aria-pressed="false" data-best="${k}">${v[L]}</button>`).join("")}</div></div></section>
<section class="coll"><div class="wrap"><div class="filterbar"><div class="filters">
<label class="sel"><span>${en ? "Arch height" : "아치 높이"}</span><select id="fArch"><option value="">${en ? "All" : "전체"}</option><option value="low">${en ? "Low" : "낮음"}</option><option value="medium">${en ? "Medium" : "중간"}</option><option value="high">${en ? "High" : "높음"}</option><option value="scan">${en ? "From your scan" : "스캔 맞춤"}</option></select></label>
<label class="sel"><span>${en ? "Best for" : "용도"}</span><select id="fBest"><option value="">${en ? "All" : "전체"}</option>${Object.entries(BEST).map(([k, v]) => `<option value="${k}">${v[L]}</option>`).join("")}</select></label></div>
<div class="filters"><span class="count" id="count" aria-live="polite">${en ? `${P.length} footbeds` : `${P.length}개`}</span>
<label class="sel"><span>${en ? "Sort" : "정렬"}</span><select id="fSort"><option value="rec">${en ? "Recommended" : "추천순"}</option><option value="lo">${en ? "Price, low to high" : "낮은 가격순"}</option><option value="hi">${en ? "Price, high to low" : "높은 가격순"}</option></select></label></div></div>
<h2 class="sr-only">${en ? "Footbeds" : "풋베드"}</h2><div class="pgrid" id="pgrid">${P.map((p) => card(p, L)).join("")}
<article class="pcard pcard-promo" data-type="promo" data-order="99"><div><h3 class="display">${en ? "Not sure which arch?" : "어떤 아치인지 모르겠다면?"}</h3><p>${en ? "Answer four questions and we'll recommend low, medium, high or Custom." : "질문 네 개에 답하면 낮은·중간·높은 아치나 커스텀을 추천해 드려요."}</p>
<ol class="qlist">${(en ? ["Where you'll wear them", "How your arch looks", "How store insoles have fit", "Your foot length"] : ["주로 신을 곳", "아치 모양", "시중 인솔 착용감", "발 길이"]).map((x) => `<li>${x}</li>`).join("")}</ol></div><a class="btn btn-primary" href="${pp}/#finder">${en ? "Take the fit finder" : "핏 찾기 시작"}</a></article></div>
<p class="empty" id="empty" hidden>${en ? "No footbeds match those filters." : "조건에 맞는 풋베드가 없어요."} <button type="button" class="linkbtn" id="clearF">${en ? "Clear filters" : "필터 초기화"}</button></p>
<div class="recent" id="recent" hidden><h2>${en ? "Recently viewed" : "최근 본 풋베드"}</h2><div class="recent-list" id="recentList"></div></div>
${TRUST(L)}</div></section>
<section class="guide"><div class="wrap"><h2 class="display">${en ? "How to tell your arch height." : "내 아치 높이 알아보기."}</h2><p class="lede">${en ? "Wet your foot, stand on a piece of paper or a dark towel for a few seconds, and look at the print." : "발을 물에 적신 뒤 종이나 어두운 수건 위에 몇 초 서 있다가, 찍힌 모양을 보세요."}</p>
<div class="guide-grid">${guide.map(([k, t, d, i, w]) => `<a class="guide-card" href="${pp}/shop/${P[i].slug}"><svg viewBox="0 0 120 210" aria-hidden="true" class="print"><path d="M52 204 C34 204 29 188 31 172 C33 156 38 142 36 126 C33 106 26 90 28 70 C30 52 42 44 58 44 C76 44 90 52 92 72 C94 92 88 110 86 130 C84 150 88 166 86 182 C84 198 72 204 52 204 Z" fill="#2456E8" opacity=".85"/><ellipse cx="26" cy="124" rx="${6 + 30 * (1 - w)}" ry="38" fill="#fff"/>${[[44, 28, 10], [63, 24, 7], [76, 28, 6], [86, 35, 5], [93, 44, 4.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2456E8" opacity=".85"/>`).join("")}</svg><div><h3>${t}</h3><p>${d}</p><span class="arrowlink">${en ? `Shop ${t.toLowerCase()}` : `${t} 보기`}</span></div></a>`).join("")}</div>
<p class="fine">${en ? "Still unsure, or your feet look different from each other? Custom measures each foot from photos." : "그래도 헷갈리거나 양발 모양이 다르다면, 사진으로 양발을 각각 재는 커스텀을 추천해요."}</p></div></section>
<section class="compare-sec"><div class="wrap"><h2 class="display">${en ? "Compare footbeds." : "풋베드 비교."}</h2>${compareTable(L)}</div></section>
</main>${footer(L)}${dialogs(L)}${tail}`;
}

/* ---------- PRODUCT ---------- */
function pdp(p, L) {
  const en = L === "en", pp = pre(L), custom = p.type === "Custom";
  const FAQ = en ? [
    ["How do I choose a size?", custom ? "You don't need to. Custom is sized from your photos, so the length and width come from your own feet." : "Pick your foot length in millimeters, in 5 mm steps from 220 to 310. Stand on paper, mark your heel and longest toe, and measure. Each footbed also has printed trim lines."],
    ["What if the arch doesn't feel right?", `Tell us within 60 days of delivery and we'll help you switch to another arch height${custom ? " or adjust your Custom design once for free" : ""}.`],
    ["Are these a medical treatment?", "No. FOOT AI footbeds are designed for fit and comfort. If you have ongoing foot pain, diabetes or a diagnosed foot condition, see a doctor or podiatrist."],
    ["When will I be charged?", "Not now. Reserving saves your place. When ordering opens we email a checkout link, and you decide then."],
  ] : [
    ["사이즈는 어떻게 고르나요?", custom ? "고르지 않아도 돼요. 커스텀은 사진으로 길이와 발볼을 재서 만들어요." : "발 길이를 mm로 골라 주세요. 220~310mm까지 5mm 단위예요. 종이 위에 서서 뒤꿈치와 가장 긴 발가락 끝을 표시하고 재면 돼요. 풋베드에 재단선도 인쇄돼 있어요."],
    ["아치가 맞지 않으면요?", `배송 후 60일 안에 알려 주세요. 다른 아치 높이로 바꿀 수 있게 도와 드려요${custom ? ". 커스텀은 설계를 한 번 무료로 조정해 드려요" : ""}.`],
    ["치료용 제품인가요?", "아니요. FOOT AI 풋베드는 착용감과 핏을 위한 제품이에요. 발 통증이 계속되거나 당뇨, 진단받은 발 질환이 있다면 의사나 전문의와 상담하세요."],
    ["언제 결제되나요?", "지금은 결제되지 않아요. 예약하면 자리가 저장되고, 주문이 열리면 결제 링크를 이메일로 보내 드려요. 그때 결정하시면 돼요."],
  ];
  const productLd = { "@context": "https://schema.org", "@type": "Product", name: p.name[L], description: p.tagline[L], brand: { "@type": "Brand", name: "FOOT AI" }, image: `${SITE}/og.png`,
    offers: { "@type": "Offer", price: String(p.price), priceCurrency: "USD", availability: "https://schema.org/PreOrder", url: `${SITE}${pp}/shop/${p.slug}` } };
  const crumbsLd = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [[en ? "Home" : "홈", `${SITE}${pp}/`], [en ? "Shop" : "쇼핑", `${SITE}${pp}/shop`], [p.short[L], `${SITE}${pp}/shop/${p.slug}`]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: u })) };
  const sizesHtml = custom ? `<div class="scan-note"><b>${en ? "Sized from your photos" : "사진으로 사이즈 측정"}</b><span>${en ? "After you reserve, we'll send a link to the photo guide. It checks each photo and asks for a retake if it's blurry or the foot is cut off." : "예약하면 사진 촬영 가이드 링크를 보내 드려요. 사진마다 확인하고, 흐리거나 발이 잘리면 다시 찍도록 알려 드려요."}</span></div>`
    : `<div class="size-head"><span id="sizeLabel">${en ? "Size (foot length, mm)" : "사이즈 (발 길이, mm)"}</span><button type="button" class="linkbtn" data-open="sizeDialog">${en ? "Size chart" : "사이즈 표"}</button></div>
<div class="sizes" role="radiogroup" aria-labelledby="sizeLabel">${MM.map((m) => `<label class="size"><input type="radio" name="size" value="${m}"><span><b>${m}</b>${usLabel(L, m)}</span></label>`).join("")}</div>`;
  const heelTxt = p.arch === "high" ? (en ? "A deeper cup that holds the heel steady." : "깊은 컵이 뒤꿈치를 안정적으로 잡아 줘요.") : custom ? (en ? "Shaped to the curve of your heel from your scan." : "스캔으로 내 뒤꿈치 곡선에 맞춰요.") : en ? "A cup that keeps the heel centered on the footbed." : "뒤꿈치를 풋베드 가운데로 잡아 주는 컵.";
  const archTxt = custom ? (en ? "Denser lattice placed exactly where your scan shows your arch." : "스캔이 보여 준 아치 자리에 정확히 촘촘한 격자를 놓아요.") : en ? `Denser lattice under a ${p.arch} arch, so the curve holds its shape.` : `${p.short[L]} 아래 촘촘한 격자가 곡선을 그대로 유지해요.`;
  const btnLabel = custom ? (en ? "Reserve Custom for $250" : "커스텀 $250 예약하기") : en ? `Reserve ${p.short[L].toLowerCase()} for $100` : `${p.short[L]} $100 예약하기`;
  return `${head(L, { title: `${p.name[L]} — $${p.price}`, desc: `${p.tagline[L]} ${en ? `3D-printed TPU lattice footbed, $${p.price} per pair.` : `3D 프린팅 TPU 격자 풋베드, 한 켤레 $${p.price}.`}`, url: `/shop/${p.slug}`, css: SHOP_CSS })}
${ld(productLd)}${ld(crumbsLd)}
${nav(L, `/shop/${p.slug}`, { shop: true })}<main id="top">
<section class="pdp"><div class="wrap"><nav class="crumbs" aria-label="${en ? "Breadcrumb" : "현재 위치"}"><a href="${pp}/">${en ? "Home" : "홈"}</a> / <a href="${pp}/shop">${en ? "Shop" : "쇼핑"}</a> / <span aria-current="page">${p.short[L]}</span></nav>
<div class="pdp-grid"><div class="gallery"><div class="thumbs" role="tablist" aria-label="${en ? "Product views" : "제품 보기"}">
<button type="button" role="tab" aria-selected="true" aria-controls="v1" data-view="v1">${art(p, "t1", L)}</button><button type="button" role="tab" aria-selected="false" aria-controls="v2" data-view="v2">${zoneArt(p, "t2", L)}</button></div>
<div class="stage"><span class="badge">${custom ? (en ? "Printed to order" : "주문 후 출력") : en ? "Ships from stock" : "재고 배송"}</span><div id="v1" role="tabpanel" class="view on">${art(p, "m1", L, true)}</div><div id="v2" role="tabpanel" class="view">${zoneArt(p, "m2", L)}</div></div></div>
<div class="buybox"><p class="kicker">${custom ? (en ? "Printed from your scan" : "내 스캔으로 출력") : en ? "FOOT AI Ready" : "FOOT AI 레디"}</p><h1 class="display">${p.name[L]}</h1>
<p class="bprice">$${p.price} <small>${en ? "per pair" : "한 켤레"}</small></p>
<p class="meta"><b>${en ? "Best for:" : "추천 용도:"}</b> ${bestTxt(p, L)}</p><p class="meta"><b>${en ? "Fits best in:" : "잘 맞는 신발:"}</b> ${p.fits[L]}</p>
<div class="promo-strip">${en ? "60-day fit promise" : "60일 핏 보장"}${custom ? (en ? " · one free adjustment" : " · 1회 무료 조정") : en ? " · every size, 220–310 mm" : " · 220~310mm 모든 사이즈"}</div>
<dl class="specs">${SPEC_KEYS[L].map((k, i) => `<div><dt>${k}</dt><dd>${p.lv ? `<span class="meter" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${n <= p.lv[i] ? "on" : ""}"></i>`).join("")}</span>` : ""}${p.specs[L][i]}</dd></div>`).join("")}</dl>
<form id="buyForm" data-slug="${p.slug}" data-price-label="$${p.price}" data-product="${p.type}" data-arch="${p.arch}" data-price="${p.price}" data-label="${esc(p.name[L])}" novalidate>${sizesHtml}
<p class="form-msg" id="buyMsg" aria-live="polite" style="color:#B45309"></p><button class="btn ${custom ? "btn-heat" : "btn-primary"} btn-block" type="submit">${btnLabel}</button></form>
${TRUST(L)}<div class="about"><h2>${en ? "About this footbed" : "이 풋베드는요"}</h2><p>${p.about[L]}</p>${custom ? "" : `<p>${en ? `Not sure it's the right arch? <a href="${pp}/#finder">Take the fit finder</a> or look at <a href="${pp}/shop/custom">Custom</a>, which measures each foot from photos.` : `아치가 맞는지 헷갈린다면 <a href="${pp}/#finder">핏 찾기</a>를 해 보거나, 사진으로 양발을 재는 <a href="${pp}/shop/custom">커스텀</a>을 보세요.`}</p>`}</div>
<div class="details">
<details open><summary>${en ? "Materials" : "소재"}</summary><p>${en ? "Flexible TPU lattice, 3D-printed as one piece, with a fabric top cover. No glued-on pads." : "유연한 TPU 격자를 한 덩어리로 3D 출력하고, 위에 원단 커버를 씌웠어요. 따로 붙인 패드가 없어요."}</p></details>
<details><summary>${en ? "Trim to fit" : "트리밍 방법"}</summary><p>${en ? "Take out your shoe's original insole, lay it on top as a template, and cut along the closest printed line at the toe. Trim a little at a time." : "신발의 원래 깔창을 빼서 위에 대고, 발가락 쪽에서 가장 가까운 인쇄선을 따라 잘라요. 조금씩 잘라 맞추세요."}</p><svg viewBox="0 0 320 120" class="trimsvg" aria-hidden="true"><path d="M30 60 C30 30 50 22 80 22 L230 26 C270 28 296 40 296 60 C296 80 270 92 230 94 L80 98 C50 98 30 90 30 60 Z" fill="#F4F7FF" stroke="#2456E8" stroke-width="2"/>${[0, 1, 2, 3].map((n) => `<path d="M${250 + n * 12} ${30 + n * 2} C${266 + n * 12} ${44} ${266 + n * 12} ${76} ${250 + n * 12} ${90 - n * 2}" fill="none" stroke="#52606F" stroke-width="1.2" stroke-dasharray="3 3"/>`).join("")}<path d="M286 60 h22" stroke="#FF9F1C" stroke-width="3" stroke-linecap="round"/><text x="34" y="114" font-family="Archivo,sans-serif" font-size="12" fill="#52606F">${en ? "Trim along the printed lines at the toe" : "발가락 쪽 인쇄선을 따라 자르세요"}</text></svg></details>
<details><summary>${en ? "Care" : "관리 방법"}</summary><p>${en ? "Hand wash with mild soap and cool water, then air dry away from heaters and direct sun. Take them out of your shoes now and then to let them breathe." : "중성세제와 찬물로 손세탁한 뒤, 히터와 직사광선을 피해 그늘에서 말려 주세요. 가끔 신발에서 꺼내 바람을 쐬어 주면 좋아요."}</p></details>
<details><summary>${en ? "Shipping and fit promise" : "배송 · 핏 보장"}</summary><p>${custom ? (en ? "Printed after we receive your photos. We'll email a delivery date when you order." : "사진을 받은 뒤 출력해요. 주문하면 도착 예정일을 이메일로 알려 드려요.") : en ? "Ships from stock in your size." : "고른 사이즈를 재고에서 바로 보내요."} ${en ? "If the fit is off, tell us within 60 days of delivery." : "핏이 맞지 않으면 배송 후 60일 안에 알려 주세요."}</p></details>
</div>
</div></div></div></section>
<section class="tech"><div class="wrap tech-grid"><div class="profile-wrap">${zoneArt(p, "x", L)}</div><div><p class="kicker">${en ? "Inside the footbed" : "풋베드 구조"}</p><h2 class="display">${en ? "One printed piece, three jobs." : "한 번의 출력, 세 가지 역할."}</h2>
<div class="zones"><div class="zone"><div class="zone-mark" aria-hidden="true">1</div><div><h3>${en ? "Heel cup" : "뒤꿈치 컵"}</h3><p>${heelTxt}</p></div></div><div class="zone"><div class="zone-mark" aria-hidden="true">2</div><div><h3>${en ? "Arch" : "아치"}</h3><p>${archTxt}</p></div></div><div class="zone"><div class="zone-mark" aria-hidden="true">3</div><div><h3>${en ? "Forefoot" : "앞꿈치"}</h3><p>${en ? "An open, thin lattice that flexes with your toes and fits inside the shoe." : "성글고 얇은 격자가 발가락과 함께 휘고 신발 안에 잘 들어가요."}</p></div></div></div></div></div></section>
<section class="compare-sec"><div class="wrap"><h2 class="display">${en ? "Compare footbeds." : "풋베드 비교."}</h2>${compareTable(L, p.slug)}</div></section>
<section class="also"><div class="wrap"><h2 class="display">${en ? "You might also look at." : "함께 보면 좋은 풋베드."}</h2><div class="pgrid">${P.filter((o) => o !== p).map((o) => card(o, L)).join("")}</div></div></section>
<section class="faq-mini"><div class="wrap faq"><h2 class="display">${en ? "Questions" : "자주 묻는 질문"}</h2>${faqHtml(FAQ)}</div></section>${faqLd(FAQ)}
<div class="buybar" id="buybar" aria-hidden="true"><div><b>${p.short[L]}</b><span>$${p.price} ${en ? "per pair" : "한 켤레"}</span></div><button type="button" class="btn ${custom ? "btn-heat" : "btn-primary"}" id="buybarBtn" tabindex="-1">${custom ? btnLabel : en ? "Choose your size" : "사이즈 고르기"}</button></div>
</main>${footer(L)}${dialogs(L)}${tail}`;
}


/* ---------- TECHNOLOGY ---------- */
function tech(L) {
  const en = L === "en", p = pre(L);
  const stage = (n, img, w, h, t, d, pts, flip) => `<article class="story${flip ? " flip" : ""}"><div class="story-img${h < w ? " wide" : ""}"><img src="/media/${img}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"></div>
<div class="story-txt"><p class="kicker">${en ? "Step" : "단계"} ${n}</p><h2 class="display">${t}</h2><p class="lede">${d}</p><ul class="tlist">${pts.map((x) => `<li>${x}</li>`).join("")}</ul></div></article>`;
  const measures = en ? [["Length", "Heel to longest toe, for your size in millimeters."], ["Width", "Across the ball of the foot, for the footbed outline."], ["Arch height", "From the side photo, for where the arch sits and how high."], ["Heel width", "For the shape and depth of the heel cup."]]
    : [["길이", "뒤꿈치부터 가장 긴 발가락까지. mm 사이즈를 정해요."], ["발볼", "앞꿈치 가장 넓은 곳. 풋베드 윤곽을 정해요."], ["아치 높이", "옆 사진에서 아치 위치와 높이를 재요."], ["뒤꿈치 폭", "뒤꿈치 컵의 모양과 깊이를 정해요."]];
  return `${head(L, { title: en ? "How FOOT AI works — technology" : "FOOT AI 기술 — 사진에서 풋베드까지", desc: en ? "How two phone photos become a 3D-printed lattice footbed: capture, measure and design, print and finish." : "휴대폰 사진 두 장이 3D 프린팅 격자 풋베드가 되는 과정: 촬영, 측정과 설계, 출력과 마감.", url: "/technology", css: HOME_CSS })}
${nav(L, "/technology", { shop: true })}<main id="top">
<section class="tech-hero"><div class="wrap"><p class="kicker">${en ? "Technology" : "기술"}</p>
<h1 class="display">${en ? "Two photos in. One footbed out." : "사진 두 장이 풋베드가 되기까지."}</h1>
<p class="lede">${en ? "It all happens at home. Here's what happens between the photos you take and the pair that arrives at your door." : "찍은 사진이 집 앞에 도착하는 풋베드가 되기까지, 그 사이에 일어나는 일을 보여 드릴게요."}</p>
<div class="hero-ctas"><a class="btn btn-primary" href="${p}/shop">${en ? "Shop footbeds" : "풋베드 쇼핑하기"}</a><a class="btn btn-ghost" href="${p}/#finder">${en ? "Find my fit" : "내 핏 찾기"}</a></div></div></section>
<section class="stories"><div class="wrap">
${stage(1, "scan-foot", 884, 1920, en ? "Capture" : "촬영", en ? "Stand on a sheet of letter or A4 paper and take two photos of each foot: one from above, one from the side." : "A4 종이 위에 서서 한 발에 두 장, 위에서 한 장과 옆에서 한 장을 찍어요.", en ? ["The paper is a known size, so it works as a ruler", "Each photo is checked for blur and cut-off toes before upload", "Takes a couple of minutes at home"] : ["종이 크기를 알기 때문에 자 역할을 해요", "올리기 전에 흐림이나 잘린 발가락을 먼저 확인해요", "집에서 몇 분이면 끝나요"], false)}
${stage(2, "slicer-zones", 1400, 400, en ? "Measure and design" : "측정과 설계", en ? "FOOT AI measures each foot and turns the measurements into a footbed shape, left and right separately for Custom." : "FOOT AI가 발을 재고, 그 치수로 풋베드 모양을 만들어요. 커스텀은 왼발과 오른발을 따로 설계해요.", en ? ["Ready orders are matched to low, medium or high arch", "Custom gets an arch and heel cup shaped from your scan", "Lattice density is set zone by zone"] : ["레디는 낮은·중간·높은 아치 중 가장 가까운 것으로 매칭해요", "커스텀은 스캔으로 아치와 뒤꿈치 컵을 만들어요", "격자 밀도를 구역마다 따로 정해요"], true)}
${stage(3, "printing-bed", 900, 1600, en ? "Print and finish" : "출력과 마감", en ? "Each footbed is 3D-printed in flexible TPU as one piece, then finished with a fabric top cover and checked by hand." : "풋베드는 유연한 TPU로 한 덩어리째 3D 출력하고, 원단 커버를 씌운 뒤 손으로 직접 확인해요.", en ? ["No glued-on pads to peel or shift", "Open lattice lets air through", "Printed trim lines for an exact fit in your shoe"] : ["떨어지거나 밀리는 접착 패드가 없어요", "열린 격자 사이로 공기가 통해요", "인쇄된 재단선으로 신발에 꼭 맞게 잘라요"], false)}
</div></section>
<section class="measure"><div class="wrap"><h2 class="display">${en ? "What we measure." : "무엇을 재나요."}</h2><div class="mgrid">${measures.map(([t, d], i) => `<div class="mcard"><span class="mnum">${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>
<section class="how-sec"><div class="wrap how-grid"><div class="how-video"><video controls preload="none" playsinline width="360" height="640" poster="/media/promo-poster.webp"><source src="/media/promo-45s.mp4" type="video/mp4"></video><p class="fine">${en ? "45 seconds · sound on" : "45초 · 영상 자막은 영어예요"}</p></div>
<div><h2 class="display">${en ? "Why a printed lattice." : "왜 3D 프린팅 격자일까요."}</h2><div class="zones">
<div class="zone"><div class="zone-mark" aria-hidden="true">1</div><div><h3>${en ? "One piece" : "한 덩어리"}</h3><p>${en ? "Support comes from the structure itself, so nothing is glued on." : "받침이 구조 자체에서 나와서 따로 붙인 것이 없어요."}</p></div></div>
<div class="zone"><div class="zone-mark" aria-hidden="true">2</div><div><h3>${en ? "Tuned zone by zone" : "구역마다 조정"}</h3><p>${en ? "Denser cells hold the arch; open cells flex at the forefoot." : "촘촘한 격자는 아치를 받치고, 성근 격자는 앞꿈치에서 휘어요."}</p></div></div>
<div class="zone"><div class="zone-mark" aria-hidden="true">3</div><div><h3>${en ? "Made to order" : "주문 후 제작"}</h3><p>${en ? "Custom pairs are printed only after your photos arrive, so nothing sits in a warehouse." : "커스텀은 사진을 받은 뒤에만 출력해서 창고에 쌓이는 재고가 없어요."}</p></div></div></div>
<div class="hero-ctas" style="margin-top:26px"><a class="btn btn-primary" href="${p}/shop">${en ? "Shop footbeds" : "풋베드 쇼핑하기"}</a></div></div></div></section>
</main>${footer(L)}${dialogs(L)}${tail}`;
}


/* ---------- SIZE GUIDE ---------- */
function sizeGuide(L) {
  const en = L === "en", p = pre(L);
  const steps = en ? [
    ["Paper against a wall", "Put a sheet of A4 or letter paper on a hard floor, short edge touching the wall."],
    ["Stand with your heel on the wall", "Stand on the paper in socks, heel against the wall, weight on both feet."],
    ["Mark your longest toe", "Have someone mark the tip of your longest toe, holding the pen straight up."],
    ["Measure in millimeters", "Measure wall edge to mark. Do both feet and use the longer one, rounded up to the next 5 mm."],
  ] : [
    ["벽에 종이 대기", "딱딱한 바닥에 A4 종이를 놓고, 짧은 쪽을 벽에 붙여요."],
    ["뒤꿈치를 벽에 붙이고 서기", "양말을 신고 종이 위에 서서, 뒤꿈치를 벽에 붙이고 양발에 체중을 실어요."],
    ["가장 긴 발가락 표시", "다른 사람이 펜을 똑바로 세워 가장 긴 발가락 끝을 표시해요."],
    ["mm로 재기", "벽 쪽 끝에서 표시까지 재요. 양발 모두 재서 긴 쪽을 쓰고, 5mm 단위로 올려 주세요."],
  ];
  const ill = (i) => {
    const toe = i >= 2 ? `<circle cx="96" cy="34" r="4" fill="#FF9F1C"/>` : "";
    const ruler = i === 3 ? `<path d="M128 34 V150" stroke="#2456E8" stroke-width="2.5"/><path d="M122 34 h12 M122 150 h12" stroke="#2456E8" stroke-width="2.5"/>` : "";
    const foot = i >= 1 ? `<path d="M90 150 C70 150 66 136 68 122 C70 106 64 88 66 70 C68 50 78 36 92 36 C106 36 114 50 112 68 C110 90 108 108 110 124 C112 140 104 150 90 150 Z" fill="#2456E8" opacity=".8"/>` : "";
    return `<svg viewBox="0 0 180 170" aria-hidden="true" class="gstep-svg"><rect x="20" y="150" width="140" height="10" fill="#13233A"/><rect x="40" y="20" width="100" height="130" fill="#fff" stroke="#C9D3DC" stroke-width="2"/>${foot}${toe}${ruler}<text x="90" y="166" text-anchor="middle" font-family="Archivo,sans-serif" font-size="9" fill="#fff">${en ? "WALL" : "벽"}</text></svg>`;
  };
  return `${head(L, { title: en ? "Size guide — FOOT AI" : "사이즈 가이드 — FOOT AI", desc: en ? "Measure your foot length in millimeters at home and find your FOOT AI size, 220 to 310 mm." : "집에서 발 길이를 mm로 재고 FOOT AI 사이즈(220~310mm)를 찾아보세요.", url: "/size-guide", css: HOME_CSS })}
${nav(L, "/size-guide", { shop: true })}<main id="top">
<section class="tech-hero"><div class="wrap"><p class="kicker">${en ? "Size guide" : "사이즈 가이드"}</p><h1 class="display">${en ? "Find your size in four steps." : "네 단계로 내 사이즈 찾기."}</h1>
<p class="lede">${en ? "FOOT AI sizes are your foot length in millimeters (Mondopoint), from 220 to 310 mm in 5 mm steps. Most Korean shoe sizes use the same number." : "FOOT AI 사이즈는 발 길이(mm)예요. 220~310mm까지 5mm 단위이고, 평소 신는 신발 사이즈 숫자와 거의 같아요."}</p></div></section>
<section style="padding-top:8px"><div class="wrap"><h2 class="sr-only">${en ? "How to measure" : "재는 방법"}</h2><ol class="gsteps">${steps.map(([t, d], i) => `<li class="gstep">${ill(i)}<span class="mnum">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol></div></section>
<section style="padding-top:8px"><div class="wrap gchart"><div><h2 class="display">${en ? "Size chart." : "사이즈 표."}</h2>
<p class="lede">${en ? "US sizes are approximate. When in doubt, go by your measured length." : "US 사이즈는 참고용이에요. 헷갈리면 직접 잰 길이를 기준으로 고르세요."}</p>
<div class="tipbox"><h3>${en ? "Between two sizes?" : "두 사이즈 사이라면?"}</h3><p>${en ? "Choose the larger one. Every Ready footbed has printed trim lines at the toe, so you can cut it to the exact length of your shoe." : "큰 쪽을 고르세요. 레디 풋베드는 발가락 쪽에 재단선이 인쇄돼 있어 신발 길이에 맞게 잘라 쓸 수 있어요."}</p>
<h3 style="margin-top:14px">${en ? "Ordering Custom?" : "커스텀을 주문한다면?"}</h3><p>${en ? "No need to measure. Custom is sized from your photos." : "잴 필요 없어요. 커스텀은 사진으로 사이즈를 재요."}</p>
<div class="hero-ctas" style="margin-top:16px"><a class="btn btn-primary" href="${p}/shop">${en ? "Shop footbeds" : "풋베드 쇼핑하기"}</a><a class="btn btn-ghost" href="${p}/shop/custom">${en ? "See Custom" : "커스텀 보기"}</a></div></div></div>
<div class="table-wrap gtable" tabindex="0" role="region" aria-label="${en ? "Size chart" : "사이즈 표"}"><table><thead><tr><th scope="col">${en ? "Foot length (mm)" : "발 길이 (mm)"}</th><th scope="col">${en ? "US women" : "US 여성"}</th><th scope="col">${en ? "US men" : "US 남성"}</th></tr></thead><tbody>${MM.map((m) => `<tr><th scope="row">${m}</th><td>${usW(m) ?? "–"}</td><td>${usM(m) ?? "–"}</td></tr>`).join("")}</tbody></table></div></div></section>
</main>${footer(L)}${dialogs(L)}${tail}`;
}

/* ---------- LEGAL ---------- */
function legal(L, kind) {
  const src = fs.readFileSync(path.join(ROOT, `tools/legal/${kind}.${L}.html`), "utf8");
  const en = L === "en";
  const title = kind === "privacy" ? (en ? "Privacy policy — FOOT AI" : "개인정보 처리방침 — FOOT AI") : en ? "Terms — FOOT AI" : "이용약관 — FOOT AI";
  const desc = kind === "privacy" ? (en ? "How FOOT AI collects, stores and deletes your email, foot photos and foot scans." : "FOOT AI가 이메일, 발 사진, 발 스캔을 수집·보관·삭제하는 방법.") : en ? "Terms for reserving and buying FOOT AI 3D-printed footbeds." : "FOOT AI 3D 프린팅 풋베드 예약과 구매에 관한 약관.";
  const css = SHOP_CSS + `.legalmain{max-width:780px;margin:0 auto;padding:30px 24px 70px}.legalmain h1{font-weight:850;font-variation-settings:"wdth" 125;font-size:clamp(2rem,5vw,2.8rem);line-height:1.08;margin:6px 0 8px}.legalmain h2{font-size:1.2rem;font-variation-settings:"wdth" 112;margin:30px 0 8px}.legalmain p,.legalmain li{color:#2B3A4E}.legalmain .m{color:#52606F;font-size:.95rem}.legalmain .card{background:#fff;border-radius:20px;padding:18px 20px;margin:18px 0}.legalmain a{color:#1A45C7}`;
  return `${head(L, { title, desc, url: `/${kind}`, css })}${nav(L, `/${kind}`)}<main class="legalmain" id="top">${src.replaceAll("{{P}}", pre(L))}</main>${footer(L)}${tail}`;
}

/* ---------- write ---------- */
const out = (rel, html) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const urls = [];
for (const L of LANGS) {
  const b = L === "en" ? "en/" : "";
  out(`${b}index.html`, home(L)); urls.push(`${pre(L)}/`);
  out(`${b}shop/index.html`, shop(L)); urls.push(`${pre(L)}/shop`);
  for (const p of P) { out(`${b}shop/${p.slug}.html`, pdp(p, L)); urls.push(`${pre(L)}/shop/${p.slug}`); }
  out(`${b}technology.html`, tech(L)); urls.push(`${pre(L)}/technology`);
  out(`${b}size-guide.html`, sizeGuide(L)); urls.push(`${pre(L)}/size-guide`);
  for (const k of ["privacy", "terms"]) { out(`${b}${k}.html`, legal(L, k)); urls.push(`${pre(L)}/${k}`); }
}
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log("built", urls.length, "pages");
