/* Todo el contenido de la web está aquí. Cambia este archivo para actualizar el CV. */
window.CV = {
  name: "Manuel Neto",
  handle: "LManuXx",
  role: "Embedded Linux Developer",
  title: "Computer Engineer",
  company: { name: "RBZ Embedded Logics", url: "https://www.rbz.es/en/" },
  tagline: [
    "I bring up boards and ship embedded Linux.",
    "Yocto · BSPs · device trees · kernel drivers.",
    "Video pipelines with GStreamer and FFmpeg.",
    "Now learning: LLMs on the edge.",
  ],
  summary:
    "Computer Engineer with 2 years of experience in embedded systems, focused on embedded Linux. " +
    "I take custom ARM boards from first power-on to a production image: schematics, device trees, " +
    "bootloader, BSP, kernel, drivers and video. In my spare time I train small language models " +
    "and work towards running them on embedded hardware.",
  languages: ["Spanish (native)", "English (fluent)"],
  links: {
    github: "https://github.com/LManuXx",
    linkedin: "https://www.linkedin.com/in/manuel-neto-romero/",
    book: "https://lmanuxx.github.io/small-lm-on-a-budget/",
  },

  experience: [
    {
      node: "rbz",
      role: "Embedded Linux Developer",
      company: "RBZ Embedded Logics",
      url: "https://www.rbz.es/en/",
      when: "Current",
      status: "okay",
      points: [
        "Board bring-up of custom ARM boards, from schematics to a booting system",
        "BSP generation and maintenance with the Yocto Project",
        "Device trees, U-Boot and Linux kernel configuration and drivers",
        "Video capture and streaming with GStreamer, FFmpeg and V4L2 camera sensors",
      ],
    },
  ],
  education: [{ node: "degree", what: "Computer Engineering degree", status: "okay" }],

  /* Cada bloque es un chip de la placa y un módulo de lsmod */
  skills: [
    { id: "bringup", label: "BRING-UP", module: "board_bringup", size: 48210,
      title: "Board bring-up & BSPs",
      items: ["Reading schematics and datasheets", "Device trees, pinmux, clocks, regulators", "U-Boot and boot flow", "BSP generation and maintenance"] },
    { id: "yocto", label: "YOCTO", module: "yocto_bsp", size: 65536,
      title: "Yocto Project",
      items: ["Custom layers, machines and distros", "Image recipes and SDKs", "Reproducible builds and CI", "SBOM and CRA tooling (BitVex)"] },
    { id: "kernel", label: "KERNEL", module: "linux_kernel", size: 81920,
      title: "Linux kernel",
      items: ["Kernel configuration and patching", "Character and platform drivers", "I²C, SPI, UART, USB, PCIe", "Debugging on target"] },
    { id: "video", label: "VIDEO", module: "v4l2_gst_ffmpeg", size: 40960,
      title: "Video & multimedia",
      items: ["GStreamer pipelines and plugins", "FFmpeg encode, decode and streaming", "Camera sensors: V4L2, MIPI CSI-2", "Hardware-accelerated codecs"] },
    { id: "ai", label: "NPU / AI", module: "llm_edge", size: 20736,
      title: "AI on the edge (learning)",
      items: ["Training small LMs under a fixed compute budget", "Mixture-of-Experts architectures", "PyTorch and Hugging Face", "Next: quantized LLMs on embedded ARM"] },
    { id: "langs", label: "LANGS", module: "c_rust_py", size: 32768,
      title: "Languages",
      items: ["C and C++", "Rust (no_std, CLI tools, kernels)", "Python", "Bash and Make"] },
  ],
  platforms: ["ARM Cortex-A / AArch64", "NXP i.MX family", "AMD Zynq", "RISC-V", "ESP32"],

  projects: [
    { name: "small-lm-on-a-budget", icon: "🧠", lang: "Python", url: "https://github.com/LManuXx/small-lm-on-a-budget",
      desc: "Language models for Spanish, Catalan, Galician and Basque trained under a 3×10¹⁷ FLOP cap. Dense and Mixture-of-Experts models, leak tests, exact FLOP accounting and a from-zero book. 6th place in the per-person ranking (31 Dec 2026).",
      tags: ["PyTorch", "MoE", "LLM"] },
    { name: "BitVex", icon: "🛡️", lang: "Rust", url: "https://github.com/LManuXx/BitVex",
      desc: "CLI that automates Cyber Resilience Act compliance by generating OpenVEX reports from Yocto build artifacts.",
      tags: ["Rust", "Yocto", "Security"] },
    { name: "Simple-ESP32-UART-driver", icon: "🐧", lang: "C", url: "https://github.com/LManuXx/Simple-ESP32-UART-driver",
      desc: "Linux kernel character-device driver that reads data from an ESP32 over a serial link.",
      tags: ["Kernel", "Driver", "C"] },
    { name: "Rust-RISCV-Kernel", icon: "⚙️", lang: "Rust", url: "https://github.com/LManuXx/Rust-RISCV-Kernel",
      desc: "A minimal, documented RISC-V kernel in Rust: memory management, hardware abstraction and bare-metal boot on QEMU.",
      tags: ["RISC-V", "no_std", "OS"] },
    { name: "Limes", icon: "🔒", lang: "Rust", url: "https://github.com/LManuXx/Limes",
      desc: "Deterministic security boundaries for autonomous AI agents: information-flow control and a WebAssembly policy monitor.",
      tags: ["Rust", "AI agents", "Wasm"] },
    { name: "Waterly", icon: "💧", lang: "Python", url: "https://github.com/LManuXx/Waterly",
      desc: "End-to-end IoT system for spectral water-quality monitoring: ESP32 firmware, MQTT bridge and a Dockerized ThingsBoard dashboard.",
      tags: ["ESP32", "MQTT", "IoT"] },
  ],

  /* git log: fecha solo si es pública */
  log: [
    { hash: "a1c0de7", ref: "HEAD -> main", msg: "feat(job): Embedded Linux Developer @ RBZ Embedded Logics", date: "now" },
    { hash: "3e17f10", msg: "feat(ai): small-lm-on-a-budget, 6th place in Parámetro MiniGolfo", date: "Dec 2026" },
    { hash: "b17e8a2", msg: "feat(yocto): BitVex, CRA compliance from Yocto builds", date: "Nov 2026" },
    { hash: "0a7e41f", msg: "feat(iot): Waterly, spectral water-quality monitoring", date: "Sep 2026" },
    { hash: "5c4ab1e", msg: "feat(os): Rust RISC-V kernel from scratch", date: "Feb 2026" },
    { hash: "d21fe00", msg: "feat(kernel): ESP32 UART character driver", date: "Feb 2025" },
    { hash: "e1ec7a0", msg: "build: Computer Engineering degree", date: "" },
  ],

  ai: {
    bpb: "0,9700", place: "6th", budget: "3×10¹⁷ FLOPs",
    moe: "633 M total / 53.2 M active parameters",
  },
};
