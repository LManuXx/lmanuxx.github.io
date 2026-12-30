/* Placa interactiva: cada chip es un área de conocimiento. */
(function () {
  const cv = window.CV;
  const host = document.getElementById("pcb");
  const probe = document.getElementById("probe");
  if (!host) return;

  const W = 800, H = 550, CW = 170, CH = 80;
  const pos = {
    bringup: [40, 40], yocto: [315, 40], kernel: [590, 40],
    video: [40, 430], ai: [315, 430], langs: [590, 430],
  };
  const soc = { x: 290, y: 200, w: 220, h: 150 };
  /* Rutas ortogonales del chip al SoC */
  const routes = {
    bringup: "M125 120 V160 H330 V200",
    yocto: "M400 120 V200",
    kernel: "M675 120 V160 H470 V200",
    video: "M125 430 V390 H330 V350",
    ai: "M400 430 V350",
    langs: "M675 430 V390 H470 V350",
  };
  /* Pistas decorativas: bus paralelo, conector y relleno */
  const deco = [
    "M140 120 V150 H345 V200", "M110 120 V170 H315 V200",
    "M660 120 V150 H455 V200", "M690 120 V170 H485 V200",
    "M140 430 V400 H345 V350", "M110 430 V380 H315 V350",
    "M660 430 V400 H455 V350", "M690 430 V380 H485 V350",
    "M290 250 H230 V275 H20", "M290 300 H240 V290 H20",
    "M510 260 H600 V275 H780", "M510 290 H590 V300 H780",
    "M385 120 V200", "M415 120 V200", "M385 430 V350", "M415 430 V350",
  ];

  const ns = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, text) => {
    const e = document.createElementNS(ns, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  };

  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": "Skills board" });
  /* Agujeros de montaje y serigrafía */
  [[18, 18], [W - 18, 18], [18, H - 18], [W - 18, H - 18]].forEach(([x, y]) => {
    svg.append(el("circle", { cx: x, cy: y, r: 9, fill: "#071612", stroke: "#c9924f", "stroke-width": 3 }));
  });
  svg.append(el("text", { x: 40, y: 200, class: "silk" }, "manuel-som v2.0"));
  svg.append(el("text", { x: 40, y: 214, class: "silk" }, "REV A · 2026"));
  svg.append(el("text", { x: 640, y: 214, class: "silk" }, "J1  ETH / USB"));
  svg.append(el("text", { x: 640, y: 228, class: "silk" }, "U1  MAIN SOC"));
  /* Conector de borde dorado */
  for (let i = 0; i < 9; i++) svg.append(el("rect", { x: 0, y: 250 + i * 6, width: 10, height: 3, fill: "#d9b26b" }));
  for (let i = 0; i < 9; i++) svg.append(el("rect", { x: W - 10, y: 250 + i * 6, width: 10, height: 3, fill: "#d9b26b" }));

  deco.forEach((d) => svg.append(el("path", { d, class: "trace", opacity: 0.25 })));
  Object.entries(routes).forEach(([id, d], i) => {
    svg.append(el("path", { d, class: "trace" }));
    const p = el("path", { d, class: "pulse" });
    p.style.animationDelay = `${-i * 0.43}s`;
    svg.append(p);
  });
  /* Vías en las esquinas de las rutas */
  [[125, 160], [675, 160], [125, 390], [675, 390], [330, 160], [470, 160], [330, 390], [470, 390]].forEach(([x, y]) =>
    svg.append(el("circle", { cx: x, cy: y, r: 4, class: "via" })));

  function pins(g, x, y, w, h, n) {
    const step = w / (n + 1);
    for (let i = 1; i <= n; i++) {
      g.append(el("rect", { x: x + step * i - 2, y: y - 5, width: 4, height: 5, class: "pin" }));
      g.append(el("rect", { x: x + step * i - 2, y: y + h, width: 4, height: 5, class: "pin" }));
    }
  }

  const chips = {};
  function chip(id, x, y, w, h, label, sub, extra) {
    const g = el("g", { class: "chip " + (extra || ""), tabindex: 0, role: "button", "aria-label": label + ": " + sub });
    pins(g, x, y, w, h, Math.round(w / 16));
    g.append(el("rect", { x, y, width: w, height: h, rx: 6, class: "body" }));
    g.append(el("circle", { cx: x + 10, cy: y + 10, r: 3, fill: "#3a4a4f" }));
    g.append(el("text", { x: x + w / 2, y: y + h / 2 - 2, "text-anchor": "middle" }, label));
    g.append(el("text", { x: x + w / 2, y: y + h / 2 + 16, "text-anchor": "middle", class: "sub" }, sub));
    g.addEventListener("click", () => select(id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(id); } });
    svg.append(g);
    chips[id] = g;
  }

  cv.skills.forEach((s) => chip(s.id, pos[s.id][0], pos[s.id][1], CW, CH, s.label, s.module));
  chip("soc", soc.x, soc.y, soc.w, soc.h, "MANUEL-A2", "SoC · 2 yrs embedded Linux", "soc");
  host.append(svg);

  function select(id) {
    Object.values(chips).forEach((c) => c.classList.remove("on"));
    chips[id].classList.add("on");
    if (id === "soc") {
      probe.innerHTML =
        `<h3>U1 · MANUEL-A2</h3><p class="meta">${cv.role} @ ${cv.company.name}</p>` +
        `<p>${cv.summary}</p><p class="meta">Tap a peripheral chip to see what it does →</p>`;
      return;
    }
    const s = cv.skills.find((k) => k.id === id);
    probe.innerHTML =
      `<h3>${s.title}</h3><p class="meta">module: ${s.module} · ${s.size} bytes</p>` +
      `<ul>${s.items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  }
  select("soc");

  document.getElementById("platforms").innerHTML = cv.platforms.map((p) => `<li>${p}</li>`).join("");
})();
