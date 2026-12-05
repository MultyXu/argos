# Argos project page

Project page for **Argos: Adapt Rich Geometric Priors for Generalizable Online Scene-Change-Detection**.

Live at **https://www.multyxu.com/argos/**

## Preview locally

Static HTML/CSS/JS, no build step. Serve it from a parent folder so it loads under `/argos/` (the live path), with a
server that supports HTTP range requests (Safari needs them for MP4):

```bash
mkdir -p ~/.local/share/argos-serve && ln -sfn "$PWD" ~/.local/share/argos-serve/argos
cd ~/.local/share/argos-serve && npx http-server@14.1.1 . -p 8765 -a 127.0.0.1 -c-1
```

Open http://localhost:8765/argos/ (remote machine: `ssh -L 8765:localhost:8765 <host>` first).

## Structure

See `website_outline.md` (the source of truth for content and asset provenance).

- `index.html`, `style.css`: page and theme
- `js/main.js`: section markers, demo picker, results tables (rendered from `assets/data/tables.json`), SLAM scenes
- `js/viewer.js`: change-aware point-cloud viewer (three.js; joint / visit 0 / visit 1, same semantics as `cd_demo_gradio`)
- `lib/`: vendored three.js r170 and OrbitControls
- `assets/logo/`: Visor-guardian logo, favicon
- `assets/video/`: hero loop, Argos-SLAM robot demo
- `assets/demos/<scene>/`: qualitative video, thumbnail, `points.bin` + `meta.json`
- `assets/slam/<scene>/`: Argos-SLAM map (`points.bin` + `meta.json`) and thumbnail
- `assets/data/tables.json`: results tables extracted from the paper source
- Asset builders live in `vggt-omega/scripts/website/` (`run_pairs.py`, `export_points.py`, `export_slam_scene.py`,
  `paper_tables.py`).

## Updating

- **Links:** when the arXiv, code or dataset links are ready, replace the matching `<span class="btn disabled">` in `index.html` with `<a class="btn" href="...">`.
- **BibTeX:** update the entry at the bottom of `index.html` once the arXiv ID is assigned.
- **Figures:** export from the paper's source, then resize to keep the page light (about 2400 px wide, JPEG):
  ```bash
  sips -s format jpeg -s formatOptions 85 --resampleWidth 2400 figure.png --out assets/figure.jpg
  ```
- **Tables:** numbers are copied from the paper's `Sections/tables.tex`; keep the two in sync.

## Deployment

Served by GitHub Pages from the `main` branch (root folder). Because the user site `MultyXu.github.io` uses the custom domain `www.multyxu.com`, this repo is served at `www.multyxu.com/argos/` automatically.
