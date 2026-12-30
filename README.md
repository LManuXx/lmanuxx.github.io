# lmanuxx.github.io

Personal site and CV of **Manuel Neto**, Embedded Linux Developer. Live at **https://lmanuxx.github.io**.

The site boots like an embedded Linux board, and has:

- A **U-Boot and kernel boot log** on first visit. Any key skips it, and it is never shown when the system asks for reduced motion.
- An **interactive terminal**. Press <kbd>`</kbd> or click *terminal*. It has command history, Tab completion and a fake filesystem. Try `neofetch`, `lsmod`, `cat cv.dts`, `cat /proc/cpuinfo`, `dmesg` and `bitbake hire-manuel`.
- **Skills as a system-on-module.** Each chip on the SVG board can be probed for details, and pulses run along the copper traces.
- **The CV as a device tree** (`cv.dts`), with a human-readable version.
- A **next-token sampling demo** for the LLM work.
- A **`git log --graph`** timeline.
- A **`bitbake`** build that unlocks the contact links.
- An **oscilloscope** hero that follows the mouse.
- **Download CV** prints a clean one-page CV from the same data.

No frameworks, no build step, no trackers: plain HTML, CSS and JavaScript.

## Edit the content

All text lives in [`js/data.js`](js/data.js). Change it there and every section, the terminal and the printable CV follow.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

The repository is named `lmanuxx.github.io`, so GitHub Pages serves it at the root. In Settings → Pages, set the source to *Deploy from a branch*, branch `main`, folder `/`.
