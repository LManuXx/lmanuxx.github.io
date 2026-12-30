/* Terminal: intérprete con historial, Tab, sistema de archivos simulado y comandos. */
(function () {
  const cv = window.CV;
  const term = document.getElementById("term");
  const out = document.getElementById("term-out");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-in");
  const chipsBox = document.getElementById("term-chips");
  const pd = term.querySelector(".pd");
  const started = Date.now();
  let cwd = "~", hist = [], hi = -1, busy = false, opener = null;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const print = (html, cls) => {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.innerHTML = html;
    out.append(d);
    out.scrollTop = out.scrollHeight;
    return d;
  };
  const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${esc(text || url)}</a>`;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Sistema de archivos ---------- */
  const files = {
    "~/about.txt": () => cv.summary + "\n\nLanguages: " + cv.languages.join(", "),
    "~/contact.txt": () => `GitHub:   ${link(cv.links.github)}\nLinkedIn: ${link(cv.links.linkedin)}\nBook:     ${link(cv.links.book)}`,
    "~/cv.dts": () => window.renderDts ? window.renderDts() : "",
    "/proc/cpuinfo": () => [
      ["processor", "0"], ["model name", `${cv.name} · ${cv.role}`], ["employer", cv.company.name],
      ["experience", "2 years (embedded systems, embedded Linux)"], ["isa", "C C++ Rust Python Bash"],
      ["features", "bringup bsp yocto devicetree uboot kernel drivers gstreamer ffmpeg v4l2"],
      ["learning", "llm moe quantization edge-inference"],
    ].map(([k, v]) => k.padEnd(12) + ": " + esc(v)).join("\n"),
    "/etc/os-release": () => `NAME="Manuel Linux"\nVERSION="2.0 (hire-ready)"\nID=manuel\nID_LIKE=poky\nHOME_URL="${cv.links.github}"`,
  };
  const dirs = {
    "~": ["about.txt", "contact.txt", "cv.dts", "projects/", "skills/"],
    "~/projects": cv.projects.map((p) => p.name),
    "~/skills": cv.skills.map((s) => s.module + ".ko"),
    "/": ["bin/", "boot/", "etc/", "home/", "proc/", "usr/"],
    "/proc": ["cpuinfo", "uptime", "version"],
    "/etc": ["os-release", "hostname"],
  };
  function resolve(p) {
    if (!p || p === "~") return "~";
    if (p === "..") return cwd === "~" ? "/" : cwd.includes("/") && cwd !== "/" ? (cwd.split("/").slice(0, -1).join("/") || "/") : "/";
    if (p.startsWith("/") || p.startsWith("~")) return p.replace(/\/$/, "") || "/";
    return (cwd === "/" ? "" : cwd) + "/" + p.replace(/\/$/, "");
  }

  /* ---------- Comandos ---------- */
  const C = {
    help() {
      return [
        "<span class='acc'>Available commands</span>",
        "  whoami, about        who I am",
        "  neofetch             system info, the fun way",
        "  ls, cd, cat          browse: try <span class='amb'>cat cv.dts</span> or <span class='amb'>cat /proc/cpuinfo</span>",
        "  lsmod                skills, as loaded kernel modules",
        "  projects             my projects (<span class='amb'>open &lt;name&gt;</span> to visit one)",
        "  dmesg                kernel log of my career",
        "  git log              history",
        "  bitbake hire-manuel  build the hiring image",
        "  contact              how to reach me",
        "  uname, uptime, date, echo, history, clear, exit",
        "<span class='dim'>Tab completes, ↑ ↓ browse history, Esc closes.</span>",
      ].join("\n");
    },
    whoami: () => `${cv.name}: ${cv.title}, ${cv.role} @ ${link(cv.company.url, cv.company.name)}`,
    about: () => files["~/about.txt"](),
    neofetch() {
      const art = [
        "<span class='amb'>     .--.     </span>",
        "<span class='amb'>    |o_o |    </span>",
        "<span class='amb'>    |:_/ |    </span>",
        "<span class='amb'>   //   \\ \\   </span>",
        "<span class='amb'>  (|     | )  </span>",
        "<span class='amb'> /'\\_   _/`\\  </span>",
        "<span class='amb'> \\___)=(___/  </span>",
        "", "", "", "", "",
      ];
      const info = [
        `<span class='ok'>manuel</span>@<span class='ok'>board</span>`,
        "------------",
        `<span class='acc'>OS</span>: Embedded Linux (Yocto-built)`,
        `<span class='acc'>Host</span>: ${esc(cv.company.name)}`,
        `<span class='acc'>Kernel</span>: 6.12.0-manuel`,
        `<span class='acc'>Uptime</span>: 2 years in embedded`,
        `<span class='acc'>CPU</span>: ARM Cortex-A (AArch64)`,
        `<span class='acc'>GPU</span>: GStreamer · FFmpeg · V4L2`,
        `<span class='acc'>Shell</span>: C, C++, Rust, Python, Bash`,
        `<span class='acc'>Memory</span>: 217M params / 20.7M active`,
        `<span class='acc'>Learning</span>: LLMs on the edge`,
        `<span class='acc'>Locale</span>: es_ES, en_US`,
      ];
      const pal = ["#ff6b6b", "#f5b041", "#5fd38d", "#3fb6c8", "#b392f0", "#d9e4e7"].map((c) => `<span style="color:${c}">███</span>`).join("");
      if (out.clientWidth < 560) return info.join("\n") + "\n" + pal;
      return info.map((l, i) => (art[i] || "              ") + "  " + l).join("\n") + "\n" + " ".repeat(16) + pal;
    },
    lsmod() {
      const rows = cv.skills.map((s) => `${s.module.padEnd(20)}${String(s.size).padStart(7)}  1 manuel`);
      return "<span class='acc'>Module              Size    Used by</span>\n" + rows.join("\n") +
        "\n<span class='dim'>Tip: cat skills/&lt;module&gt;.ko for details</span>";
    },
    dmesg() {
      return [
        "[    0.000000] Booting Manuel: Computer Engineering degree",
        "[    1.024000] embedded: ESP32 firmware, sensors, IoT (Waterly)",
        "[    2.048000] kernel: first character driver loaded (ESP32 UART)",
        "[    4.096000] os: RISC-V kernel written in Rust",
        `[    8.192000] <span class='ok'>rbz: ${esc(cv.role)} @ ${esc(cv.company.name)}</span>`,
        "[    8.192001] rbz: board bring-up, BSPs, device trees, kernel, video",
        "[   16.384000] yocto: BitVex, CRA compliance from Yocto builds",
        "[   32.768000] <span class='amb'>llm_edge: small-lm-on-a-budget, 4th place in Parámetro MiniGolfo</span>",
        "[   65.536000] llm_edge: training Mixture-of-Experts model ...",
      ].join("\n");
    },
    projects() {
      return cv.projects.map((p) => `${p.icon} <span class='acc'>${p.name.padEnd(26)}</span>${esc(p.desc.split(":")[0].split(".")[0])}`).join("\n") +
        "\n<span class='dim'>open &lt;name&gt; to visit it on GitHub</span>";
    },
    open(args) {
      const q = (args[0] || "").toLowerCase();
      const p = cv.projects.find((x) => x.name.toLowerCase().startsWith(q));
      if (!q || !p) return "<span class='err'>open: project not found. Try: projects</span>";
      window.open(p.url, "_blank", "noopener");
      return `Opening ${link(p.url, p.name)} ...`;
    },
    contact: () => files["~/contact.txt"](),
    skills: () => C.lsmod(),
    uname: (a) => a.includes("-a") ? "Linux manuel-board 6.12.0-manuel #2 SMP PREEMPT aarch64 GNU/Linux" : "Linux",
    uptime() {
      const s = Math.floor((Date.now() - started) / 1000);
      return ` up ${s}s on this page, 2 years in embedded, load average: curious, focused, caffeinated`;
    },
    date: () => new Date().toString(),
    echo: (a) => esc(a.join(" ")),
    history: () => hist.map((h, i) => `${String(i + 1).padStart(4)}  ${esc(h)}`).join("\n"),
    pwd: () => (cwd === "~" ? "/home/manuel" : cwd.replace("~", "/home/manuel")),
    clear() { out.innerHTML = ""; return null; },
    exit() { close(); return null; },
    gui() { close(); return null; },
    ls(args) {
      const target = resolve(args.find((a) => !a.startsWith("-")) || cwd);
      const list = dirs[target];
      if (!list) return files[target] ? esc(target.split("/").pop()) : `<span class='err'>ls: cannot access '${esc(target)}': No such file or directory</span>`;
      return list.map((n) => (n.endsWith("/") ? `<span class='acc'>${n}</span>` : n)).join("  ");
    },
    cd(args) {
      const t = resolve(args[0]);
      if (!dirs[t]) return `<span class='err'>cd: ${esc(args[0])}: No such directory</span>`;
      cwd = t; pd.textContent = cwd; return null;
    },
    cat(args) {
      if (!args[0]) return "<span class='err'>cat: missing file operand</span>";
      const t = resolve(args[0]);
      if (files[t]) return t.endsWith(".dts") ? files[t]() : files[t]().replace(/\n/g, "\n");
      const mod = t.match(/skills\/(.+)\.ko$/);
      if (mod) {
        const s = cv.skills.find((k) => k.module === mod[1]);
        if (s) return `<span class='acc'>${s.title}</span>\n` + s.items.map((i) => "  ▹ " + i).join("\n");
      }
      if (t === "/proc/uptime") return C.uptime();
      if (t === "/proc/version") return C.uname(["-a"]);
      if (t === "/etc/hostname") return "manuel-board";
      if (dirs[t]) return `<span class='err'>cat: ${esc(args[0])}: Is a directory</span>`;
      return `<span class='err'>cat: ${esc(args[0])}: No such file or directory</span>`;
    },
    git(args) {
      if (args[0] !== "log") return "usage: git log";
      return cv.log.map((c) => `<span class='amb'>* ${c.hash}</span>${c.ref ? ` <span class='ok'>(${c.ref})</span>` : ""} ${esc(c.msg)}${c.date ? ` <span class='dim'>${c.date}</span>` : ""}`).join("\n");
    },
    sudo(args) {
      if (args[0] === "rm") return C.rm(args.slice(1));
      if (args.join(" ").startsWith("hire")) return "<span class='ok'>[sudo] password for recruiter: ********</span>\nPermission granted. Run <span class='amb'>contact</span> 🙂";
      return "manuel is not in the sudoers file. This incident will be reported.";
    },
    rm: (a) => a.includes("-rf") ? "<span class='err'>rm: cannot remove '/': Read-only file system (squashfs)</span>" : "rm: nothing to remove",
    vim: () => "You would never get out. Type <span class='amb'>exit</span> instead.",
    nano: () => C.vim(),
    vi: () => C.vim(),
    emacs: () => "This board only has 8 MB of flash.",
    make: (a) => a.includes("menuconfig") ? "*** Manuel configuration: [*] Embedded Linux  [*] Yocto  [*] Kernel  [*] Video  [M] LLMs on the edge" : "make: Nothing to be done for 'all'.",
    ping: (a) => `PING ${esc(a[0] || "recruiter")}: 64 bytes, time=0.42 ms. Reachable on ${link(cv.links.linkedin, "LinkedIn")}`,
    async bitbake(args) {
      if (args[0] !== "hire-manuel") return "ERROR: Nothing PROVIDES '" + esc(args[0] || "") + "'. Try: bitbake hire-manuel";
      await runBitbake((h) => print(h));
      return files["~/contact.txt"]();
    },
  };
  C.ll = (a) => C.ls(a);
  C.man = (a) => (a[0] === "manuel" ? files["~/about.txt"]() : "What manual page do you want? Try: man manuel");
  C.dtc = () => files["~/cv.dts"]();

  /* bitbake compartido con la sección de contacto */
  async function runBitbake(emit) {
    const tasks = ["do_fetch", "do_unpack", "do_patch", "do_configure", "do_compile", "do_install", "do_package", "do_image"];
    emit("Loading cache: 100% |##########| Time: 0:00:00\nParsing recipes: 100% |##########| Time: 0:00:01\n<span class='note acc'>NOTE: Resolving any missing task queue dependencies</span>");
    await sleep(350);
    const line = emit("");
    for (let i = 0; i < tasks.length; i++) {
      const pct = Math.round(((i + 1) / tasks.length) * 100);
      const bar = "#".repeat(Math.round(pct / 10)).padEnd(10, " ");
      line.innerHTML = `<span class='amb progress'>Running task ${i + 1} of ${tasks.length}: hire-manuel-1.0-r0 ${tasks[i]}  |${bar}| ${pct}%</span>`;
      await sleep(260);
    }
    emit("<span class='ok'>NOTE: Tasks Summary: Attempted 8 tasks, all succeeded.</span>\n<span class='ok'>Image ready: hire-manuel.wic</span>");
  }
  window.runBitbake = runBitbake;

  /* ---------- Ejecución ---------- */
  async function run(raw) {
    const line = raw.trim();
    print(`<span class='pu'>manuel@board</span>:<span class='pd'>${esc(cwd)}</span>$ <span class='cmd'>${esc(line)}</span>`);
    if (!line) return;
    hist.push(line); hi = hist.length;
    const [cmd, ...args] = line.split(/\s+/);
    const fn = C[cmd.toLowerCase()];
    if (!fn) { print(`<span class='err'>${esc(cmd)}: command not found.</span> Try <span class='amb'>help</span>`); return; }
    busy = true;
    try {
      const res = await fn(args);
      if (res) print(res);
    } finally { busy = false; }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const v = input.value; input.value = "";
    await run(v);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; }
    else if (e.key === "Tab") { e.preventDefault(); complete(); }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); out.innerHTML = ""; }
  });

  function complete() {
    const v = input.value, parts = v.split(/\s+/);
    const last = parts[parts.length - 1];
    const pool = parts.length === 1 ? Object.keys(C)
      : parts[0] === "open" ? cv.projects.map((p) => p.name)
      : (dirs[cwd] || []).concat(cwd === "~" ? ["/proc/cpuinfo", "/etc/os-release"] : []);
    const m = pool.filter((n) => n.startsWith(last));
    if (m.length === 1) { parts[parts.length - 1] = m[0]; input.value = parts.join(" ") + (m[0].endsWith("/") ? "" : " "); }
    else if (m.length > 1) print(m.join("  "), "dim");
  }

  /* ---------- Abrir y cerrar ---------- */
  function open() {
    if (!term.hidden) return;
    opener = document.activeElement;
    term.hidden = false;
    document.body.style.overflow = "hidden";
    if (!out.childElementCount) {
      print(`<span class='ok'>Welcome to Manuel Linux 2.0 (hire-ready)</span>  <span class='dim'>${new Date().toDateString()}</span>\nType <span class='amb'>help</span> to see what you can do. Tap a suggestion below on mobile.\n`);
    }
    input.focus();
  }
  function close() {
    term.hidden = true;
    document.body.style.overflow = "";
    if (opener && opener.focus) opener.focus();
  }
  window.Term = { open, close, run };

  ["help", "neofetch", "whoami", "lsmod", "cat cv.dts", "cat /proc/cpuinfo", "projects", "dmesg", "git log", "bitbake hire-manuel", "contact", "clear"].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c;
    b.addEventListener("click", () => { if (!busy) run(c); input.focus({ preventScroll: true }); });
    chipsBox.append(b);
  });

  document.querySelectorAll("[data-open-term]").forEach((b) => b.addEventListener("click", open));
  document.querySelectorAll("[data-close-term]").forEach((b) => b.addEventListener("click", close));
  term.addEventListener("click", (e) => { if (e.target === term) close(); });
  term.querySelector(".term-out").addEventListener("click", () => { if (!window.getSelection().toString()) input.focus(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !term.hidden) { close(); return; }
    if (e.key === "`" && !e.ctrlKey && !e.metaKey) {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (term.hidden && tag !== "INPUT" && tag !== "TEXTAREA") { e.preventDefault(); open(); }
      else if (!term.hidden) { e.preventDefault(); close(); }
    }
  });
})();
