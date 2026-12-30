/* Secuencia de arranque: U-Boot, kernel y login. Una vez por sesión. */
(function () {
  const boot = document.getElementById("boot");
  const out = document.getElementById("boot-log");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = sessionStorage.getItem("booted") === "1"; } catch (e) { /* modo privado */ }

  if (reduced || seen) { boot.remove(); return; }

  const L = [
    ["U-Boot SPL 2026.01 (Dec 30 2026)", 60],
    ["Trying to boot from MMC1", 90],
    ["", 20],
    ['<span class="hi">U-Boot 2026.01-manuel</span>', 70],
    ["CPU:   ARM Cortex-A · 2 years of embedded Linux", 50],
    ["Model: Manuel Neto · Embedded Linux Developer", 50],
    ["DRAM:  curiosity: unlimited", 50],
    ['<span class="warn">Hit any key to stop autoboot:  0</span>', 160],
    ["Loading Image from mmc 0:1 ... 21495816 bytes", 70],
    ["## Flattened Device Tree blob at 83000000", 40],
    ['   Loading Device Tree to cv.dtb ... <span class="ok">OK</span>', 90],
    ["", 10],
    ["Starting kernel ...", 220],
    ["", 10],
    ['<span class="ts">[    0.000000]</span> Booting Linux on physical CPU 0x0000000000 [0x410fd034]', 25],
    ['<span class="ts">[    0.000000]</span> Linux version 6.12.0-manuel (manuel@board) (aarch64-poky-linux-gcc 14.2) #2 SMP PREEMPT', 25],
    ['<span class="ts">[    0.000000]</span> Machine model: Manuel Neto Embedded Board', 40],
    ['<span class="ts">[    0.104512]</span> board_bringup: schematics parsed, device tree loaded', 55],
    ['<span class="ts">[    0.208331]</span> yocto_bsp: layers synced, image built', 55],
    ['<span class="ts">[    0.311204]</span> linux_kernel: drivers probed: i2c spi uart usb pcie', 55],
    ['<span class="ts">[    0.402117]</span> v4l2_gst_ffmpeg: camera sensor detected, pipeline up', 55],
    ['<span class="ts">[    0.512888]</span> llm_edge: loading experts (20.7M active of 217M) ...', 120],
    ['<span class="ts">[    0.620045]</span> rbz: Embedded Linux Developer registered', 70],
    ['<span class="ok">[  OK  ]</span> Started Curiosity Service.', 70],
    ['<span class="ok">[  OK  ]</span> Reached target Hire-Ready.', 160],
    ["", 10],
    ['manuel-board login: <span class="hi">recruiter</span> (automatic login)', 450],
  ];

  let i = 0, timer = null, done = false;
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    try { sessionStorage.setItem("booted", "1"); } catch (e) { /* nada */ }
    boot.classList.add("hide");
    setTimeout(() => boot.remove(), 500);
    window.removeEventListener("keydown", finish);
    boot.removeEventListener("click", finish);
    document.dispatchEvent(new CustomEvent("booted"));
  }
  function step() {
    if (i >= L.length) { timer = setTimeout(finish, 350); return; }
    const [html, wait] = L[i++];
    out.insertAdjacentHTML("beforeend", html + "\n");
    timer = setTimeout(step, wait);
  }
  window.addEventListener("keydown", finish);
  boot.addEventListener("click", finish);
  step();
})();
