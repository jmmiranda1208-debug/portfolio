// Shows one slide (?s=id, or #id) scaled to the frame, and replays its build-in motion each time it scrolls into view.
// ?loop=N replays the build every N seconds while visible. ?still = no motion (used for rendering stills). No hash = every slide stacked, for review.
(() => {
  const b = document.body, q = new URLSearchParams(location.search), id = q.get("s") || location.hash.slice(1);
  if (!id) { b.classList.add("all"); return; }
  const s = document.getElementById(id);
  if (!s) return;
  s.classList.add("show");
  if (q.has("still")) { b.classList.add("still"); return; }
  b.classList.add("embed", "pre");
  document.documentElement.classList.add("embed");
  const fit = () => { s.style.transform = `scale(${innerWidth / 1920})`; };
  fit(); addEventListener("resize", fit);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { b.classList.remove("pre"); b.classList.add("still"); return; }
  const count = () => s.querySelectorAll("[data-count]").forEach(el => {
    const t = +el.dataset.count, dec = +(el.dataset.dec || 0), pre = el.dataset.pre || "", suf = el.dataset.suf || "";
    const delay = +(el.dataset.delay || 300), D = 1700, t0 = performance.now() + delay;
    const fmt = v => pre + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    el.textContent = fmt(0);
    const step = n => { const p = Math.max(0, Math.min(1, (n - t0) / D)), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(t * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  let on = false, timer = 0;
  const loop = +(q.get("loop") || 0);
  // the parent page's "Pause motion" switch stops the replay loop
  const paused = () => { try { return parent !== window && parent.document.documentElement.classList.contains("motion-paused"); } catch (e) { return false; } };
  const play = () => {
    b.classList.remove("play"); b.classList.add("pre"); void b.offsetWidth; b.classList.remove("pre"); b.classList.add("play"); count();
    clearTimeout(timer); if (loop && on && !paused()) timer = setTimeout(play, loop * 1000);
  };
  addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || !e.data.motion) return;
    clearTimeout(timer);
    if (e.data.motion === "replay") { play(); return; }
    if (e.data.motion === "play" && loop && on) timer = setTimeout(play, loop * 1000);
  });
  new IntersectionObserver(es => es.forEach(e => {
    if (e.intersectionRatio > 0.55 && !on) { on = true; play(); }
    else if (e.intersectionRatio === 0 && on) { on = false; clearTimeout(timer); b.classList.remove("play"); b.classList.add("pre"); }
  }), { threshold: [0, 0.55] }).observe(s);
})();
