# Argos project page

Project page for **Argos: Adapt Rich Geometric Priors for Generalizable Online Scene-Change-Detection**.

Live at **https://www.multyxu.com/argos/**

## Preview locally

The page is plain static HTML/CSS with no build step. Serve it from a parent folder so it loads under `/argos/`, the same path it has on the live site:

```bash
mkdir -p /tmp/argos-test && ln -sfn "$PWD" /tmp/argos-test/argos
cd /tmp/argos-test && python3 -m http.server 8000
```

Then open http://localhost:8000/argos/.

## Structure

- `index.html` — page content
- `style.css` — styles
- `assets/` — figures, resized from the paper's `media/` folder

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
