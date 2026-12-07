/* FOOT AI site script (all pages, KO/EN): analytics, announcement, language, hero, fit finder,
   shop filters, product page (gallery, size, sticky buy bar), reserve dialog, signup */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EP = "/api/collect";
  const L = document.documentElement.lang === "en" ? "en" : "ko";
  const P = L === "en" ? "/en" : "";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = {
    ko: {
      chooseAnswer: "답을 하나 골라 주세요", q: (i, n) => `질문 ${i} / ${n}`, next: "다음", seeFit: "내 핏 보기",
      chooseSize: "사이즈를 골라 주세요.", sending: "보내는 중…", invalid: "이메일 주소를 확인해 주세요.",
      reserved: "예약됐어요. 주문이 열리면 결제 링크를 이메일로 보내드릴게요.", reservedBtn: "예약 완료", reserveMy: "예약하기",
      fail: "보내지 못했어요. 연결을 확인하고 다시 시도해 주세요.", onList: "알림 신청이 완료됐어요.",
      sizeBtn: (s) => `${s}mm로 예약`, chooseSizeBtn: "사이즈 고르기", count: (n) => `${n}개`,
      act: { run: "러닝", work: "업무", walk: "일상 걷기", hike: "등산" }, arch: { low: "낮은 아치", medium: "중간 아치", high: "높은 아치" },
      rDiff: "왼발과 오른발이 달라서, 양쪽을 따로 설계하는 커스텀이 맞아요.",
      rNo: "기성 인솔이 잘 맞지 않았다면, 스캔으로 만드는 커스텀이 추측 없이 정확해요.",
      rUnsure: "스캔이 아치를 직접 재 주니, 고민할 필요가 없어요.",
      readyLine: (a, act) => `<strong>$100.</strong> <strong>${a}</strong> 프로필에 <strong>${act}</strong>용으로 맞춰 드릴게요.`,
      customLine: (r) => `<strong>$250.</strong> ${r}`,
      reserveReady: "레디 $100 예약하기", reserveCustom: "커스텀 $250 예약하기",
      seeProduct: (a) => `${a} 풋베드 보기`, compareCustom: "커스텀과 비교하기", seeCustom: "커스텀 자세히 보기",
      sum: (name, size, price) => `${name}${size ? ` · ${size}mm` : ""} · $${price}`,
      readyName: (a) => `FOOT AI 레디 · ${a}`, customName: "FOOT AI 커스텀",
      captions: { scan: "발뒤꿈치와 앞꿈치에 압력이 가장 많이 실려요.", insole: "아치 아래는 격자가 촘촘해지고, 뒤꿈치는 컵 모양으로 감싸요." },
    },
    en: {
      chooseAnswer: "Choose an answer to continue", q: (i, n) => `Question ${i} of ${n}`, next: "Next", seeFit: "See my fit",
      chooseSize: "Choose a size to continue.", sending: "Sending…", invalid: "Enter a valid email address.",
      reserved: "Reserved. We'll email your checkout link when ordering opens.", reservedBtn: "Reserved", reserveMy: "Reserve my pair",
      fail: "Couldn't send that. Check your connection and try again.", onList: "You're on the list.",
      sizeBtn: (s) => `Reserve ${s} mm`, chooseSizeBtn: "Choose your size", count: (n) => `${n} footbed${n === 1 ? "" : "s"}`,
      act: { run: "running", work: "work shifts", walk: "everyday walking", hike: "hiking" }, arch: { low: "low arch", medium: "medium arch", high: "high arch" },
      rDiff: "Your left and right feet are different, so each side should be designed on its own.",
      rNo: "Standard shapes haven't fit you before. A footbed built from your scan avoids guessing.",
      rUnsure: "Your scan will measure your arch for you, so there's nothing to guess.",
      readyLine: (a, act) => `<strong>$100.</strong> We'd match you to our <strong>${a}</strong> profile with <strong>${act}</strong> support.`,
      customLine: (r) => `<strong>$250.</strong> ${r}`,
      reserveReady: "Reserve Ready for $100", reserveCustom: "Reserve Custom for $250",
      seeProduct: (a) => `See the ${a} footbed`, compareCustom: "Compare with Custom", seeCustom: "See how Custom works",
      sum: (name, size, price) => `${name}${size ? ` · ${size} mm` : ""} · $${price}`,
      readyName: (a) => `FOOT AI Ready, ${a}`, customName: "FOOT AI Custom",
      captions: { scan: "Pressure is highest under the heel and the ball of the foot.", insole: "The lattice gets denser under the arch and forms a cup around the heel." },
    },
  }[L];

  /* analytics (no cookies, no IP; automated browsers ignored) */
  const IS_BOT = /bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent) || navigator.webdriver;
  function track(name, data) {
    if (IS_BOT) return;
    try {
      const body = JSON.stringify({ type: "event", name, data: Object.assign({ lang: L }, data || {}) });
      if (navigator.sendBeacon) navigator.sendBeacon(EP, new Blob([body], { type: "application/json" }));
      else fetch(EP, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
    } catch (e) {}
  }
  if (!IS_BOT) {
    let ref = "direct"; try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (e) {}
    track("pageview", { path: location.pathname, ref, utm: new URLSearchParams(location.search).get("utm_source") || "" });
  }

  /* language toggle remembers the choice */
  $$("[data-lang-switch]").forEach((a) => a.addEventListener("click", () => { try { localStorage.setItem("fa.lang", a.dataset.langSwitch); } catch (e) {} }));

  /* rotating announcement */
  const msgs = $$("#announce .msg");
  if (msgs.length > 1 && !reduce) {
    let i = 0, paused = false; const bar = $("#announce");
    bar.addEventListener("mouseenter", () => (paused = true)); bar.addEventListener("mouseleave", () => (paused = false));
    setInterval(() => { if (paused) return; msgs[i].classList.remove("on"); i = (i + 1) % msgs.length; msgs[i].classList.add("on"); }, 5000);
  }

  /* background video: stop for reduced motion */
  $$(".vhero-media").forEach((v) => { if (reduce) { v.removeAttribute("autoplay"); v.pause(); } });

  /* hero scan/insole toggle */
  const svg = $("#scanSvg");
  if (svg) {
    const cap = $("#scanCaption"), btns = $$(".scan-toggle button");
    const setView = (v) => { btns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === v ? "true" : "false")); svg.classList.toggle("view-insole", v === "insole"); cap.textContent = T.captions[v]; };
    btns.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
    if (!reduce) setTimeout(() => { svg.classList.remove("draw"); setView("insole"); }, 3200); else svg.classList.remove("draw");
  }

  /* dialogs */
  const open = (d) => (typeof d.showModal === "function" ? d.showModal() : d.setAttribute("open", ""));
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => open($("#" + b.dataset.open))));
  $$("dialog [data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
  const dlg = $("#reserveDialog");
  function openReserve({ product, profile, label, price, size, from }) {
    $("#reserveProduct").value = product;
    $("#reserveProfile").value = profile;
    $("#reserveSum").textContent = T.sum(label, size, price);
    $("#reserveMsg").textContent = "";
    const sb = $("#reserveForm button[type=submit]"); sb.disabled = false; sb.textContent = T.reserveMy;
    track("reserve_open", { product, from, size: size || "" });
    open(dlg);
  }
  $$("[data-reserve]").forEach(bindReserve);
  function bindReserve(btn) {
    btn.addEventListener("click", () => openReserve({ product: btn.dataset.reserve, profile: btn.dataset.profile || btn.dataset.reserve, label: btn.dataset.label || btn.dataset.reserve, price: btn.dataset.price, size: btn.dataset.size, from: btn.closest("#result") ? "finder" : "page" }));
  }

  /* fit finder */
  const form = $("#finderForm");
  if (form) {
    const qs = $$(".q", form), names = ["activity", "arch", "fit", "size"];
    const next = $("#nextBtn"), back = $("#backBtn"), label = $("#stepLabel"), bar = $("#progress"), result = $("#result");
    let i = 0;
    const val = (n) => { if (n === "size") return $("#fSize").value || null; const el = form.querySelector(`input[name="${n}"]:checked`); return el ? el.value : null; };
    const render = () => {
      qs.forEach((q, k) => q.classList.toggle("active", k === i));
      result.classList.toggle("active", i === qs.length);
      back.disabled = i === 0;
      bar.style.width = (Math.min(i, qs.length) / qs.length) * 100 + "%";
      if (i < qs.length) { label.textContent = T.q(i + 1, qs.length); next.textContent = i === qs.length - 1 ? T.seeFit : T.next; next.style.display = ""; label.style.display = ""; }
      else { next.style.display = "none"; label.style.display = "none"; showResult(); }
    };
    function showResult() {
      const a = val("activity"), ar = val("arch"), f = val("fit"), s = val("size");
      const sz = s === "unsure" ? "" : s;
      const custom = ar === "unsure" || f === "diff" || f === "no";
      const reason = f === "diff" ? T.rDiff : f === "no" ? T.rNo : T.rUnsure;
      track("finder_complete", { result: custom ? "Custom" : "Ready", activity: a, arch: ar, fit: f, size: s });
      if (custom) {
        result.innerHTML = `<div class="result-card r-custom"><h3>${T.customName}</h3><p style="margin:6px 0 0">${T.customLine(reason)}</p></div>
          <button type="button" class="btn btn-heat" data-reserve="Custom" data-price="250" data-label="${T.customName}" data-profile="Custom, ${a}${sz ? ", " + sz + "mm" : ""}" ${sz ? `data-size="${sz}"` : ""}>${T.reserveCustom}</button>
          <p class="muted" style="margin-top:14px;font-size:.95rem"><a href="${P}/shop/custom">${T.seeCustom}</a></p>`;
      } else {
        const an = T.arch[ar];
        result.innerHTML = `<div class="result-card r-ready"><h3>${T.readyName(an)}</h3><p style="margin:6px 0 0">${T.readyLine(an, T.act[a])}</p></div>
          <button type="button" class="btn btn-primary" data-reserve="Ready" data-price="100" data-label="${T.readyName(an)}" data-profile="Ready, ${ar} arch, ${a}${sz ? ", " + sz + "mm" : ""}" ${sz ? `data-size="${sz}"` : ""}>${T.reserveReady}</button>
          <p class="muted" style="margin-top:14px;font-size:.95rem"><a href="${P}/shop/ready-${ar}-arch">${T.seeProduct(an)}</a> · <a href="${P}/shop/custom">${T.compareCustom}</a></p>`;
      }
      $$("[data-reserve]", result).forEach(bindReserve);
    }
    next.addEventListener("click", () => { if (!val(names[i])) { label.textContent = T.chooseAnswer; return; } i++; render(); });
    back.addEventListener("click", () => { if (i > 0) { i--; render(); } });
    form.addEventListener("change", () => { if (i < qs.length) label.textContent = T.q(i + 1, qs.length); });
    render();
  }

  /* shop collection: chips, filters, sort */
  const grid = $("#pgrid");
  if (grid && $("#fArch")) {
    let type = "all";
    const cards = $$(".pcard", grid);
    const apply = () => {
      const arch = $("#fArch").value, best = $("#fBest").value, sort = $("#fSort").value;
      let n = 0;
      cards.forEach((c) => {
        if (c.dataset.type === "promo") { c.hidden = !!(arch || best) || type !== "all"; return; }
        const ok = (type === "all" || c.dataset.type === type) && (!arch || c.dataset.arch === arch) && (!best || c.dataset.best.split(",").includes(best));
        c.hidden = !ok; if (ok) n++;
      });
      const key = (c) => (sort === "lo" ? +c.dataset.price || 1e9 : sort === "hi" ? -(+c.dataset.price || -1e9) : +c.dataset.order);
      cards.slice().sort((a, b) => key(a) - key(b) || +a.dataset.order - +b.dataset.order).forEach((c) => grid.appendChild(c));
      $("#count").textContent = T.count(n);
      $("#empty").hidden = n > 0;
      $$(".actchips .chip").forEach((x) => x.setAttribute("aria-pressed", x.dataset.best === best ? "true" : "false"));
    };
    const act = $$(".actchips .chip");
    const syncAct = () => act.forEach((x) => x.setAttribute("aria-pressed", x.dataset.best === $("#fBest").value ? "true" : "false"));
    act.forEach((b) => b.addEventListener("click", () => { $("#fBest").value = $("#fBest").value === b.dataset.best ? "" : b.dataset.best; apply(); }));
    $("#fBest").addEventListener("change", syncAct);
    $$(".chips .chip").forEach((b) => b.addEventListener("click", () => { type = b.dataset.type; $$(".chips .chip").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false")); apply(); }));
    ["#fArch", "#fBest", "#fSort"].forEach((s) => $(s).addEventListener("change", apply));
    $("#clearF").addEventListener("click", () => { $("#fArch").value = ""; $("#fBest").value = ""; type = "all"; $$(".chips .chip").forEach((x, k) => x.setAttribute("aria-pressed", k === 0 ? "true" : "false")); apply(); });
    const q = new URLSearchParams(location.search);
    if (q.get("arch")) $("#fArch").value = q.get("arch");
    if (q.get("best")) $("#fBest").value = q.get("best");
    if (q.get("type")) { const b = $(`.chips .chip[data-type="${q.get("type")}"]`); if (b) b.click(); }
    apply();
  }

  /* product page */
  $$(".thumbs [role=tab]").forEach((t) => t.addEventListener("click", () => {
    $$(".thumbs [role=tab]").forEach((x) => x.setAttribute("aria-selected", x === t ? "true" : "false"));
    $$(".stage .view").forEach((v) => v.classList.toggle("on", v.id === t.dataset.view));
  }));
  const buy = $("#buyForm");
  if (buy) {
    const needSize = !!buy.querySelector("input[name=size]");
    const chosen = () => buy.querySelector("input[name=size]:checked");
    buy.addEventListener("submit", (e) => {
      e.preventDefault();
      if (needSize && !chosen()) { $("#buyMsg").textContent = T.chooseSize; buy.querySelector("input[name=size]").focus(); return; }
      $("#buyMsg").textContent = "";
      const size = needSize ? chosen().value : "";
      const product = buy.dataset.product, arch = buy.dataset.arch;
      openReserve({ product, price: buy.dataset.price, size, label: buy.dataset.label, from: "product_page",
        profile: product === "Custom" ? "Custom" : `Ready, ${arch} arch, ${size}mm` });
    });
    const bar = $("#buybar"), mainBtn = buy.querySelector("button[type=submit]"), bb = $("#buybarBtn");
    if (bar && "IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        const show = !e.isIntersecting && e.boundingClientRect.top < 0;
        bar.classList.toggle("show", show); bar.setAttribute("aria-hidden", show ? "false" : "true"); bb.tabIndex = show ? 0 : -1;
      }).observe(mainBtn);
      const sync = () => { if (needSize) bb.textContent = chosen() ? T.sizeBtn(chosen().value) : T.chooseSizeBtn; };
      buy.addEventListener("change", sync); sync();
      bb.addEventListener("click", () => {
        if (!needSize || chosen()) buy.requestSubmit ? buy.requestSubmit() : buy.dispatchEvent(new Event("submit", { cancelable: true }));
        else { $(".sizes").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); buy.querySelector("input[name=size]").focus({ preventScroll: true }); }
      });
    }
  }

  /* recently viewed (this browser only) */
  const RKEY = "fa.recent." + L;
  const readRecent = () => { try { return JSON.parse(localStorage.getItem(RKEY) || "[]"); } catch (e) { return []; } };
  if (buy && buy.dataset.slug) {
    const item = { slug: buy.dataset.slug, name: buy.dataset.label, price: buy.dataset.priceLabel };
    const list = [item, ...readRecent().filter((x) => x.slug !== item.slug)].slice(0, 4);
    try { localStorage.setItem(RKEY, JSON.stringify(list)); } catch (e) {}
  }
  const rec = $("#recent");
  if (rec) {
    const list = readRecent();
    if (list.length) {
      const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
      $("#recentList").innerHTML = list.map((x) => `<a href="${P}/shop/${esc(x.slug)}">${esc(x.name)} <span>${esc(x.price)}</span></a>`).join("");
      rec.hidden = false;
    }
  }

  /* forms */
  async function submitTo(payload, msgEl, doneText) {
    try {
      const r = await fetch(EP, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error(r.status);
      msgEl.textContent = doneText; return true;
    } catch (e) { msgEl.textContent = T.fail; return false; }
  }
  if ($("#closeDialog")) $("#closeDialog").addEventListener("click", () => dlg.close());
  const rf = $("#reserveForm");
  if (rf) rf.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector("button[type=submit]"), msg = $("#reserveMsg");
    if (!f.email.value || !f.email.checkValidity()) { msg.textContent = T.invalid; f.email.focus(); return; }
    btn.disabled = true; msg.textContent = T.sending;
    const ok = await submitTo({ email: f.email.value, product: f.product.value, profile: `${f.profile.value} [${L}]`, source: "reserve", website: f.website.value }, msg, T.reserved);
    if (ok) { track("reserve_submit", { product: f.product.value }); btn.textContent = T.reservedBtn; f.email.value = ""; } else btn.disabled = false;
  });
  const sf = $("#signupForm");
  if (sf) sf.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, btn = f.querySelector("button[type=submit]"), msg = $("#signupMsg");
    if (!f.email.value || !f.email.checkValidity()) { msg.textContent = T.invalid; f.email.focus(); return; }
    btn.disabled = true; msg.textContent = T.sending;
    const ok = await submitTo({ email: f.email.value, source: `updates [${L}]`, website: f.website.value }, msg, T.onList);
    if (ok) { track("signup_submit"); f.email.value = ""; }
    btn.disabled = false;
  });
})();
