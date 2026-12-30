/* Osciloscopio de fondo: rejilla y una señal que sigue al ratón. */
(function () {
  const cv = document.getElementById("scope");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const legend = document.getElementById("scope-freq");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, dpr = 1, t = 0, running = true;
  let freq = 1, amp = 0.28, tf = 1, ta = 0.28;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function grid() {
    ctx.strokeStyle = "rgba(63,182,200,0.08)";
    ctx.lineWidth = 1;
    const cols = 10, rows = 8;
    for (let i = 1; i < cols; i++) { const x = (w / cols) * i; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let j = 1; j < rows; j++) { const y = (h / rows) * j; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = "rgba(63,182,200,0.16)";
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
  }

  /* Señal: fundamental + armónicos + un poco de ruido, como un reloj real con ringing */
  function signal(x) {
    const p = (x / w) * Math.PI * 2 * 3 * freq + t;
    const sq = Math.sin(p) + Math.sin(3 * p) / 3 + Math.sin(5 * p) / 5 + Math.sin(7 * p) / 7;
    return sq * 0.75 + Math.sin(p * 13.7 + t * 3) * 0.035;
  }

  function trace(color, blur, width, offset) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.shadowColor = color; ctx.shadowBlur = blur;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const y = h * 0.5 + offset - signal(x) * h * amp;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.shadowBlur = 0;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    grid();
    trace("rgba(245,176,65,0.9)", 12, 1.6, h * 0.12);
    ctx.globalAlpha = 0.35;
    trace("rgba(63,182,200,0.9)", 8, 1.2, -h * 0.22);
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (!running) return;
    freq += (tf - freq) * 0.06; amp += (ta - amp) * 0.06; t += 0.035;
    draw();
    if (legend) legend.textContent = "f = " + freq.toFixed(2) + " kHz";
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", () => { size(); if (reduced) draw(); });
  window.addEventListener("pointermove", (e) => {
    tf = 0.5 + (e.clientX / window.innerWidth) * 2.5;
    ta = 0.12 + (1 - e.clientY / window.innerHeight) * 0.25;
  }, { passive: true });

  size();
  if (reduced) { draw(); return; }
  new IntersectionObserver((es) => {
    const vis = es[0].isIntersecting;
    if (vis && !running) { running = true; loop(); } else if (!vis) running = false;
  }).observe(cv);
  loop();
})();
