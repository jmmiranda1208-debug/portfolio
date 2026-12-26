/* Julie Miranda — site interactions. No libraries. */

// >>> Set your contact email here (used by the project form and every "Book a deck call" button).
const CONTACT_EMAIL = "julie@mirandacreative.co";

document.documentElement.classList.add("js");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduce) document.documentElement.classList.add("no-motion");

// mailto links
document.querySelectorAll("[data-mail]").forEach(a => {
  const subj = a.getAttribute("data-mail") || "Presentation project";
  a.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subj)}`;
});
document.querySelectorAll("[data-email-text]").forEach(el => (el.textContent = CONTACT_EMAIL));

// logo strip: until a logo file exists, show the company name instead
document.querySelectorAll(".logo img").forEach(img => {
  const swap = () => { const sp = img.parentElement; sp.classList.add("txt"); sp.textContent = sp.dataset.name; };
  if (img.complete && img.naturalWidth === 0) swap(); else img.addEventListener("error", swap);
});

// nav
const nav = document.querySelector(".nav");
const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 30);
onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
const menuBtn = document.querySelector(".menu-btn"), menu = document.querySelector(".nav ul");
if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.textContent = open ? "Close" : "Menu";
    // the links come before the button in the page, so move keyboard focus into the open menu
    if (open) { const first = menu.querySelector("a"); if (first) first.focus({ preventScroll: true }); }
  });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); menuBtn.textContent = "Menu";
  }));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); menuBtn.textContent = "Menu"; menuBtn.focus();
    }
  });
}

// split headlines into words for a staggered rise
document.querySelectorAll(".split").forEach(el => {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const w = document.createElement("span"); w.className = "w";
          const s = document.createElement("span"); s.textContent = part;
          s.style.transitionDelay = (i++ * 0.07) + "s";
          w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
  };
  walk(el);
});

// reveal on scroll (plain geometry check: works everywhere, no observer quirks)
let pending = [...document.querySelectorAll(".rv,.split,.clip")];
const reveal = () => {
  const vh = window.innerHeight;
  pending = pending.filter(el => {
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.92 && r.bottom > 0) { el.classList.add("in"); return false; }
    return true;
  });
};
let ticking = false;
window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { reveal(); ticking = false; }); } }, { passive: true });
window.addEventListener("resize", reveal);
requestAnimationFrame(reveal); window.addEventListener("load", reveal);

// hero slide wall: pause button (also pauses when reduced motion is on)
// one switch for all looping motion on the page (hero wall, logo strips, service cards, sample slides); remembered across visits
const hero = document.querySelector(".hero"), motionBtns = [...document.querySelectorAll(".wall-toggle,.motion-toggle")];
if (motionBtns.length) {
  const setP = (p, save) => {
    if (hero) hero.classList.toggle("paused", p);
    document.documentElement.classList.toggle("motion-paused", p);
    motionBtns.forEach(b => { b.setAttribute("aria-pressed", p); b.textContent = p ? "Play motion" : "Pause motion"; });
    document.querySelectorAll("iframe").forEach(f => { try { f.contentWindow.postMessage({ motion: p ? "pause" : "play" }, location.origin); } catch (e) {} });
    if (save) try { localStorage.setItem("motionPaused", p ? "1" : "0"); } catch (e) {}
  };
  let saved = null; try { saved = localStorage.getItem("motionPaused"); } catch (e) {}
  setP(saved === null ? reduce : saved === "1");
  motionBtns.forEach(b => b.addEventListener("click", () => setP(!document.documentElement.classList.contains("motion-paused"), true)));
}

// scroll-driven motion demo: one slide goes from rough draft -> story -> design -> motion
const morph = document.querySelector(".morph");
if (morph) {
  const st = morph.querySelector(".mstage"), q = c => st.querySelector(c);
  const bg = q(".dbg"), stripe = q(".dstripe"), title = q(".dtitle"), head = q(".dhead"), num = q(".dnum"), cnt = q(".cnt"),
        sub = q(".dsub"), chart = q(".dchart"), yrs = q(".dyrs"), logo = q(".dlogo"), lab = q(".mlabel"), cue = q(".dcue");
  const lines = [...st.querySelectorAll(".dbullets i")], bars = [...st.querySelectorAll(".dbars i")];
  const steps = [...morph.querySelectorAll(".msteps li")];
  const labN = lab.querySelector(".ml-n"), labT = lab.querySelector(".ml-t");
  const names = ["Your draft", "Story", "Design", "Motion"];
  const hs = [46, 55, 61, 70, 92];
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(",")})`;
  const INK = [10, 33, 31], GREY = [160, 178, 166], CREAM = [242, 245, 234], MUTED = [160, 190, 172], ACC = [216, 255, 133], BAR = [52, 92, 82];
  const box = (el, x, y, w, h) => { el.style.left = x + "%"; el.style.top = y + "%"; if (w != null) el.style.width = w + "%"; if (h != null) el.style.height = h + "%"; };

  const set = p => {
    const a = ease(clamp((p - .1) / .18));   // story: cut the bullets, find the point
    const b = ease(clamp((p - .36) / .18));  // design: brand, scale, clear chart
    const out = clamp((p - .62) / .04);       // motion: clear the slide...
    const inM = p >= .66;                     // ...then reveal it in spoken order
    const rHead = ease(clamp((p - .67) / .06)), rNum = ease(clamp((p - .73) / .08));
    const rSub = ease(clamp((p - .91) / .05));
    const stage = p < .22 ? 0 : p < .48 ? 1 : p < .64 ? 2 : 3;
    const vis = r => inM ? r : 1 - out;

    // background + accents
    bg.style.opacity = b; stripe.style.width = b * 2.2 + "%";
    logo.style.opacity = b * vis(rSub); logo.style.color = mix(MUTED, MUTED, 0);
    // draft title + bullets fall away
    title.style.opacity = 1 - a; title.style.transform = `translateY(${-a * 30}%)`;
    lines.forEach((l, i) => { const t = clamp(a * 1.6 - i * .09); l.style.opacity = 1 - t; l.style.transform = `scaleX(${1 - t * .6})`; l.style.transformOrigin = "left"; });
    // headline
    box(head, lerp(6, 9, b), lerp(12, 13, b));
    head.style.fontSize = lerp(5, 5.4, b) + "cqw";
    head.style.color = mix(INK, CREAM, b);
    head.style.opacity = a * vis(rHead);
    head.style.transform = `translateY(${inM ? (1 - rHead) * 30 : (1 - a) * 20}%)`;
    // the big number
    box(num, lerp(6, 9, b), lerp(37, 37, b));
    num.style.fontSize = lerp(9, 14, b) + "cqw";
    num.style.color = mix(INK, ACC, b);
    num.style.opacity = a * vis(rNum > 0 ? 1 : 0) * (inM ? clamp(rNum * 4) : 1);
    cnt.textContent = inM ? Math.round(92 * rNum) : 92;
    // supporting line
    box(sub, lerp(6, 9, b), lerp(64, 66, b), lerp(40, 36, b));
    sub.style.color = mix(INK, MUTED, b);
    sub.style.opacity = a * vis(rSub);
    // chart: small grey afterthought -> the proof
    box(chart, lerp(64, 52, b), lerp(48, 20, b), lerp(28, 40, b), lerp(32, 60, b));
    chart.style.color = mix(GREY, BAR, b);
    chart.style.opacity = inM ? 1 : 1 - out * .0;
    yrs.style.color = mix(GREY, MUTED, b); yrs.style.opacity = b;
    bars.forEach((bar, k) => {
      const grow = inM ? ease(clamp((p - .8 - k * .022) / .05)) : 1 - out;
      bar.style.height = hs[k] * grow + "%";
      bar.style.background = mix(GREY, k === 4 ? ACC : BAR, b);
    });
    // labels
    labN.textContent = "0" + (stage + 1); labT.textContent = names[stage];
    lab.style.color = mix(INK, CREAM, b);
    const click = p < .7 ? 1 : p < .78 ? 2 : p < .9 ? 3 : 4;
    cue.textContent = "Click " + click; cue.style.opacity = clamp((p - .64) / .03) * (1 - clamp((p - .98) / .02));
    steps.forEach((li, k) => li.classList.toggle("on", k === stage - 1));
  };
  if (reduce) set(.97);
  else {
    const upd = () => {
      const r = morph.getBoundingClientRect(), total = morph.offsetHeight - window.innerHeight;
      set(clamp((-r.top - total * .04) / (total * .9)));
    };
    upd(); window.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd);
  }
}

// before / after compare slider
const ba = document.querySelector(".ba");
if (ba) {
  const range = ba.querySelector(".ba-range");
  const setPos = v => ba.style.setProperty("--pos", v + "%");
  range.addEventListener("input", () => setPos(range.value));
}

// selected work carousel: filter chips, arrows, live (animated) slides
const cdTrack = document.querySelector(".cd-track");
if (cdTrack) {
  const all = [...cdTrack.querySelectorAll(".cd-slide")], count = document.querySelector(".cd-count");
  const prev = document.querySelector(".cd-prev"), next = document.querySelector(".cd-next");
  const chips = [...document.querySelectorAll(".cd-chips button")];
  let cards = all;
  const step = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
  const cur = () => Math.round(cdTrack.scrollLeft / step());
  const pad = n => String(n).padStart(2, "0");
  const sync = () => { const atEnd = cdTrack.scrollLeft + cdTrack.clientWidth >= cdTrack.scrollWidth - 4; const n = atEnd ? cards.length - 1 : cur();
    count.textContent = pad(n + 1) + " / " + pad(cards.length); prev.disabled = cdTrack.scrollLeft < 4; next.disabled = atEnd; };
  const go = d => { const i = Math.max(0, Math.min(cards.length - 1, cur() + d)); cdTrack.scrollTo({ left: i * step(), behavior: reduce ? "auto" : "smooth" }); };
  prev.addEventListener("click", () => go(-1)); next.addEventListener("click", () => go(1));
  cdTrack.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } });
  cdTrack.addEventListener("scroll", sync, { passive: true }); window.addEventListener("resize", sync);
  chips.forEach(c => c.addEventListener("click", () => {
    const f = c.dataset.f; cards = f === "all" ? all : all.filter(x => x.dataset.cat === f);
    all.forEach(x => { x.hidden = !cards.includes(x); });
    chips.forEach(o => o.setAttribute("aria-pressed", o === c));
    cdTrack.scrollLeft = 0; sync();
  }));
  sync();
  // replay button for each animated slide
  if (!reduce) all.forEach(x => {
    const f = x.querySelector("iframe"); if (!f) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "cd-replay"; b.textContent = "↻ Replay animation";
    b.addEventListener("click", () => {
      // not loaded yet: load the animated version (it plays on load); loaded: tell it to replay in place
      if (f.dataset.src) { f.addEventListener("load", () => f.classList.add("on"), { once: true }); f.src = f.dataset.src; f.removeAttribute("data-src"); return; }
      f.classList.add("on");
      try { f.contentWindow.postMessage({ motion: "replay" }, location.origin); } catch (e) {}
    });
    x.querySelector(".cd-frame").after(b);
  });
  // swap each still for its animated version once it's near the screen
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const f = e.target.querySelector("iframe[data-src]");
      if (f) { f.addEventListener("load", () => f.classList.add("on"), { once: true }); f.src = f.dataset.src; f.removeAttribute("data-src"); }
      io.unobserve(e.target);
    }), { rootMargin: "300px 600px" });
    all.forEach(x => io.observe(x));
  }
}

// project form → opens an email with the details filled in
const form = document.querySelector("#project-form");
if (form) form.addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const body = `Hi Julie,\n\nName: ${d.name}\nCompany: ${d.company || "-"}\nWhat I need: ${d.type}\nDeadline: ${d.deadline || "-"}\n\n${d.message}\n`;
  const subj = "Presentation project: " + (d.company || d.name);
  const after = form.querySelector(".form-after");
  if (after) {
    after.querySelector(".fa-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    const cp = after.querySelector(".fa-copy");
    cp.onclick = () => navigator.clipboard.writeText(body).then(() => { cp.textContent = "copied"; });
    after.hidden = false;
  }
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
});

const y = document.querySelector("[data-year]"); if (y) y.textContent = new Date().getFullYear();

// Kind words carousel: arrows appear only when the cards overflow
(() => {
  const t = document.querySelector("#quotes-track"); if (!t) return;
  const ctl = document.querySelector(".q-controls"), prev = ctl.querySelector(".q-prev"), next = ctl.querySelector(".q-next");
  const step = () => { const c = t.querySelector(".quote"); return c ? c.getBoundingClientRect().width + 19 : t.clientWidth; };
  const sync = () => {
    const over = t.scrollWidth > t.clientWidth + 2;
    ctl.hidden = !over;
    t.setAttribute("tabindex", over ? "0" : "-1");
    prev.disabled = t.scrollLeft < 10;
    next.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 10;
  };
  prev.addEventListener("click", () => t.scrollBy({ left: -step(), behavior: reduce ? "auto" : "smooth" }));
  next.addEventListener("click", () => t.scrollBy({ left: step(), behavior: reduce ? "auto" : "smooth" }));
  t.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync); window.addEventListener("load", sync);
  if ("ResizeObserver" in window) new ResizeObserver(sync).observe(t); sync();
})();

// Cookie-free visit counts (Cloudflare Web Analytics). Runs on the live site only.
(function () {
  const token = "613d264384b74525a3032e9a70876224";
  if (!/^[0-9a-f]{32}$/.test(token) || !/^(www\.)?julieannemiranda\.com$/.test(location.hostname)) return;
  const s = document.createElement("script");
  s.type = "module";
  s.src = "https://static.cloudflareinsights.com/beacon.min.js";
  s.setAttribute("data-cf-beacon", JSON.stringify({ token }));
  document.body.appendChild(s);
})();
