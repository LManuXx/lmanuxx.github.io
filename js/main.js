/* Rellena la página a partir de window.CV. */
(function () {
  const cv = window.CV;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero ---------- */
  $("hero-name").textContent = cv.name;
  $("hero-role").textContent = cv.role;
  $("hero-title").textContent = cv.title;
  $("hero-company").textContent = cv.company.name;
  $("hero-company").href = cv.company.url;
  $("cta-github").href = cv.links.github;
  $("cta-linkedin").href = cv.links.linkedin;
  ["hero-company", "cta-github", "cta-linkedin"].forEach((id) => { $(id).target = "_blank"; $(id).rel = "noopener"; });

  (function typer() {
    const el = $("typed");
    if (reduced) { el.textContent = cv.tagline[0]; return; }
    let li = 0, ci = 0, del = false;
    (function tick() {
      const s = cv.tagline[li];
      el.textContent = s.slice(0, ci);
      if (!del && ci < s.length) { ci++; setTimeout(tick, 38); }
      else if (!del) { del = true; setTimeout(tick, 1700); }
      else if (ci > 0) { ci--; setTimeout(tick, 16); }
      else { del = false; li = (li + 1) % cv.tagline.length; setTimeout(tick, 250); }
    })();
  })();

  /* ---------- Device tree ---------- */
  const S = (s) => `<span class="s">"${esc(s)}"</span>`;
  const P = (p) => `<span class="p">${p}</span>`;
  const N = (n) => `<span class="n">${n}</span>`;
  const K = (k) => `<span class="k">${k}</span>`;
  const Cm = (c) => `<span class="c">/* ${esc(c)} */</span>`;
  const list = (arr, pad) => arr.map(S).join(",\n" + pad);

  function renderDts() {
    const t = "\t";
    const job = cv.experience[0];
    const skills = cv.skills.map((s) =>
      `${t}${t}${N(s.module.replace(/_/g, "-"))} {\n${t}${t}${t}${P("compatible")} = ${S("manuel," + s.id)};\n` +
      `${t}${t}${t}${P("items")} = ${list(s.items, t + t + t + "        ")};\n${t}${t}};`).join("\n\n");
    return [
      `${K("/dts-v1/")};`,
      "",
      `${Cm("Compiled CV. dtc -I dts -O human cv.dts")}`,
      `/ {`,
      `${t}${P("model")} = ${S(cv.name + " Embedded Board")};`,
      `${t}${P("compatible")} = ${S("manuel,embedded-linux-developer")}, ${S("manuel,computer-engineer")};`,
      `${t}${P("experience-years")} = <${K("2")}>;`,
      "",
      `${t}${N("chosen")} {`,
      `${t}${t}${P("bootargs")} = ${S("console=curiosity quiet hire=yes")};`,
      `${t}};`,
      "",
      `${t}${N("experience")} {`,
      `${t}${t}${K(job.node)}: ${N("job@0")} {`,
      `${t}${t}${t}${P("compatible")} = ${S("rbz,embedded-logics")};`,
      `${t}${t}${t}${P("role")} = ${S(job.role)};`,
      `${t}${t}${t}${P("tasks")} = ${list(job.points, t + t + t + "        ")};`,
      `${t}${t}${t}${P("status")} = ${S(job.status)};`,
      `${t}${t}};`,
      `${t}};`,
      "",
      `${t}${N("skills")} {`,
      skills,
      `${t}};`,
      "",
      `${t}${N("cpus")} {`,
      `${t}${t}${P("platforms")} = ${list(cv.platforms, t + t + "            ")};`,
      `${t}};`,
      "",
      `${t}${K("learning")}: ${N("llm@edge")} {`,
      `${t}${t}${P("compatible")} = ${S("pytorch,mixture-of-experts")};`,
      `${t}${t}${P("best-score-bpb")} = ${S(cv.ai.bpb)};  ${Cm(cv.ai.place + " place in the per-person ranking")}`,
      `${t}${t}${P("status")} = ${S("in-progress")};`,
      `${t}};`,
      "",
      `${t}${N("education")} {`,
      `${t}${t}${N("degree")} { ${P("compatible")} = ${S("computer-engineering")}; ${P("status")} = ${S("okay")}; };`,
      `${t}};`,
      "",
      `${t}${P("languages")} = ${list(cv.languages, t + "              ")};`,
      `};`,
    ].join("\n");
  }
  window.renderDts = renderDts;
  $("dts").innerHTML = renderDts();

  $("human").innerHTML =
    cv.experience.map((j) => `<h3>${esc(j.role)} · <a href="${j.url}" target="_blank" rel="noopener">${esc(j.company)}</a></h3>` +
      `<p class="when">${esc(j.when)}</p><ul>${j.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`).join("") +
    `<h3>Education</h3><ul>${cv.education.map((e) => `<li>${esc(e.what)}</li>`).join("")}</ul>` +
    `<h3>Languages</h3><ul>${cv.languages.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`;
  $("dts-toggle").addEventListener("click", (e) => {
    const human = $("human").hidden;
    $("human").hidden = !human; $("dts").hidden = human;
    e.target.textContent = human ? "Show the device tree" : "Show the human version";
  });

  /* ---------- Proyectos ---------- */
  $("project-grid").innerHTML = cv.projects.map((p) =>
    `<a class="card" href="${p.url}" target="_blank" rel="noopener">
      <span class="perm">drwxr-xr-x  manuel  ${esc(p.lang)}</span>
      <h3>${p.icon} ${esc(p.name)}</h3>
      <p>${esc(p.desc)}</p>
      <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
    </a>`).join("");
  document.querySelectorAll(".card").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  /* ---------- Demo de tokens ---------- */
  const prompt = "Hello! I am Manuel, an embedded Linux";
  const steps = [
    [[" developer", 62], [" engineer", 21], [" enthusiast", 6], [" kernel", 4], [" board", 2]],
    [[" who", 34], [" from", 20], [" at", 18], [".", 15], [" and", 6]],
    [[" brings", 28], [" builds", 25], [" loves", 20], [" boots", 12], [" ships", 8]],
    [[" up", 71], [" Linux", 10], [" new", 8], [" life", 5], [" ideas", 3]],
    [[" boards", 44], [" Linux", 30], [" kernels", 10], [" cameras", 6], [" robots", 4]],
    [[" and", 52], [".", 30], [",", 10], [" for", 4], [" with", 2]],
    [[" is", 35], [" now", 31], [" loves", 14], [" dreams", 8], [" trains", 6]],
    [[" learning", 48], [" training", 22], [" teaching", 9], [" running", 8], [" building", 7]],
    [[" to", 64], [" how", 18], [" about", 12], [" LLMs", 4], [" fast", 1]],
    [[" run", 41], [" train", 30], [" fit", 12], [" squeeze", 9], [" deploy", 6]],
    [[" LLMs", 57], [" models", 25], [" AI", 11], [" Doom", 3], [" code", 2]],
    [[" on", 66], [" at", 14], [" in", 12], [" inside", 5], [" under", 2]],
    [[" the", 88], [" tiny", 5], [" embedded", 4], [" any", 2], [" every", 1]],
    [[" edge", 79], [" board", 12], [" device", 5], [" chip", 3], [" NPU", 1]],
    [[".", 72], ["!", 20], [",", 5], [" 🚀", 2], ["...", 1]],
  ];
  const sampledAt = { 2: 3 }; // paso en el que no gana el más probable: es muestreo, no siempre el máximo
  let demoTimer = null, demoRun = 0;
  function demo() {
    const run = ++demoRun;
    clearTimeout(demoTimer);
    const text = $("token-text"), bars = $("token-bars");
    let done = esc(prompt), i = 0;
    text.innerHTML = done;
    const next = () => {
      if (run !== demoRun) return;
      if (i >= steps.length) { text.innerHTML = done; return; }
      const cand = steps[i];
      const pick = sampledAt[i] || 0;
      bars.innerHTML = cand.map(([tok, p], k) =>
        `<li class="${k === pick ? "pick" : ""}"><span>${esc(JSON.stringify(tok))}</span><span class="bar"><i data-w="${p}"></i></span><span class="pct">${p}%</span></li>`).join("");
      requestAnimationFrame(() => bars.querySelectorAll("i").forEach((b) => (b.style.width = b.dataset.w + "%")));
      demoTimer = setTimeout(() => {
        text.innerHTML = done + `<span class="new">${esc(cand[pick][0])}</span>`;
        done += esc(cand[pick][0]);
        i++;
        demoTimer = setTimeout(next, reduced ? 0 : 520);
      }, reduced ? 0 : 900);
    };
    next();
  }
  $("token-replay").addEventListener("click", demo);
  new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { demo(); ob.disconnect(); } }, { threshold: 0.35 }).observe($("ai"));
  $("ai-bpb").textContent = cv.ai.bpb;
  $("ai-place").textContent = cv.ai.place;
  $("ai-budget").textContent = cv.ai.budget;
  $("ai-moe").textContent = cv.ai.moe;
  $("ai-book").href = cv.links.book;

  /* ---------- git log ---------- */
  $("gitlog").innerHTML = cv.log.map((c) =>
    `<li><span class="dot"></span><span class="h">${c.hash}</span><span class="msg">${c.ref ? `<span class="ref">(${esc(c.ref)})</span> ` : ""}${esc(c.msg)}</span><span class="d">${esc(c.date)}</span></li>`).join("");

  /* ---------- bitbake de contacto ---------- */
  const links = $("contact-links");
  links.innerHTML =
    `<a class="btn primary" href="${cv.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>` +
    `<a class="btn" href="${cv.links.github}" target="_blank" rel="noopener">GitHub</a>` +
    `<a class="btn" href="${cv.links.book}" target="_blank" rel="noopener">The LLM book</a>` +
    `<button class="btn ghost" type="button" data-open-term>&gt;_ terminal</button>`;
  links.querySelector("[data-open-term]").addEventListener("click", () => window.Term && window.Term.open());
  $("bb-run").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const box = $("bb-out");
    box.innerHTML = `<span class="prompt">$</span> bitbake hire-manuel\n`;
    const emit = (h) => { const d = document.createElement("div"); d.innerHTML = h; box.append(d); return d; };
    await window.runBitbake(emit);
    links.classList.add("on");
    btn.textContent = "✓ Built";
  });

  /* ---------- CV imprimible ---------- */
  $("print-sheet").innerHTML =
    `<h1>${esc(cv.name)}</h1><p class="sub">${esc(cv.role)} · ${esc(cv.title)}</p>` +
    `<p class="contact">${cv.links.github.replace("https://", "")} · ${cv.links.linkedin.replace("https://www.", "")} · ${cv.links.book.replace("https://", "")}</p>` +
    `<h2>Profile</h2><p>${esc(cv.summary)}</p>` +
    `<h2>Experience</h2>` + cv.experience.map((j) =>
      `<div class="row"><span>${esc(j.role)} · ${esc(j.company)}</span><span>${esc(j.when)}</span></div><ul>${j.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`).join("") +
    `<h2>Skills</h2><div class="cols">${cv.skills.map((s) => `<div><b>${esc(s.title)}</b>: ${s.items.map(esc).join("; ")}.</div>`).join("")}</div>` +
    `<p><b>Platforms</b>: ${cv.platforms.map(esc).join(", ")}.</p>` +
    `<h2>Selected projects</h2><ul>${cv.projects.map((p) => `<li><b>${esc(p.name)}</b>: ${esc(p.desc)}</li>`).join("")}</ul>` +
    `<h2>Education</h2><ul>${cv.education.map((e) => `<li>${esc(e.what)}</li>`).join("")}</ul>` +
    `<h2>Languages</h2><p>${cv.languages.map(esc).join(" · ")}</p>`;
  $("print-cv").addEventListener("click", () => window.print());

  /* ---------- Uptime ---------- */
  const t0 = Date.now();
  setInterval(() => { $("uptime").textContent = Math.floor((Date.now() - t0) / 1000) + "s"; }, 1000);
})();
