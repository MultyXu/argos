# Argos project website: outline

This file is the source of truth for the project page (`index.html`). When results change, update this
file first, then the matching block in `index.html`. Every asset names where it comes from, so it can be
regenerated. Live site: https://www.multyxu.com/argos/ (repo `github.com/MultyXu/argos`).

Status labels: **READY** (final asset exists), **PRELIM** (placeholder to replace), **TODO** (not made yet),
**BLOCKED** (waiting on something outside this repo).

## Visual identity

- **Idea:** "the watchman who never closes all his eyes". Argos Panoptes ("all-seeing") was the
  hundred-eyed giant whom Hera set to watch over Io. Some of his eyes were always awake. After Hermes
  slew him, Hera set his eyes into the peacock's tail. The page borrows two things from that story:
  many eyes (many views, many visits) and the peacock eyespot.
- **Logo (CHOSEN 2026-12-04): "Visor guardian".** A shield-shaped robotic guardian head with one dark visor holding
  five cyan ring eyes; the centre eye is coral (the change). Greek-key marks at the temples, angular cheek vents,
  no mouth. Source: `_design/logos_v3.html` (`gvisor`). TODO: final SVGs (`assets/logo/`): full colour, one-colour,
  favicon.
- **Palette:** the same as the hero video, so the film and the page read as one piece:
  - visit 0: indigo `#4f5bd5`
  - visit 1: amber `#f59e0b`
  - change: coral `#ff3b5c`
  - match / static: cyan `#00b8c8`
  - ink: `#15171a`
  - frozen modules: cool blue `#eef4fc` / `#9dbbe3`
  - trained modules: warm `#fff8ef` / `#f0a35e`
- **Type:** Space Grotesk for the wordmark, headings and labels; Inter for reading text.
- **Header:** small guardian logo inline to the left of the "ARGOS" wordmark (as on TTT3R), full title below.
- **Theme (CHOSEN): white throughout**, no dark header. Identity comes from the guardian mark, the big "ARGOS"
  wordmark, eye-row section markers (five rings, one coral; the coral eye travels left → right through the page:
  first section leftmost, middle section centre, last section rightmost, index = round(i·4/(N−1)), computed in JS), a fine Greek-key rule under the header, cyan for
  interactive elements, and the video's colour meanings everywhere.
- **Look mock:** `_design/look/index.html` (Claude page "Argos site look").
- **Interaction rules:** every heavy asset (point cloud, SLAM map, long video) loads on demand, with a
  poster and a progress bar. Videos autoplay muted, loop and use `playsinline`. Everything works at
  360 px wide.

## Repo layout (target)

```
index.html                 single page, no build step
style.css                  theme (tokens above)
js/viewer.js               shared point-cloud viewer (three.js, change-aware modes)
js/main.js                 tabs, lazy loading, BibTeX copy
lib/three.module.min.js    vendored
assets/logo/               logo SVGs, favicon
assets/video/              hero, robot demo, qualitative clips (web encodes)
assets/figures/            diagrams, plots, stills
assets/pointclouds/        per-sample binaries (or hosted elsewhere, see hosting)
tools/                     scripts that rebuild every asset from the source folders below
```

## Sections (in this order)

### 1. Header: title, authors, logo, links
- Title: **Argos: Adapt Rich Geometric Priors for Generalizable Online Scene-Change-Detection**.
- Authors: Ruihan Xu¹, Jiae Yoon², Kaichen Zhou¹, Ue-Hwan Kim², Luca Carlone¹.
  Affiliations: ¹MIT, ²Gwangju Institute of Science and Technology. Venue line: "Preprint · 2026" until
  the ICLR decision.
- Logo next to or above the title.
- Link buttons, each with an icon:

  | Button | Target | Status |
  |---|---|---|
  | Paper | ICLR OpenReview / camera-ready PDF | BLOCKED (decision) |
  | arXiv | https://arxiv.org/abs/2610.10181 | READY |
  | Demo | Hugging Face Space | TODO |
  | Weights | Hugging Face model repo | [MultyXu/Argos](https://huggingface.co/MultyXu/Argos) |
  | Datasets | Hugging Face dataset repo(s): Argos-CD-HSSD, -SceneSmith, -real | [MultyXu/Argos-CD](https://huggingface.co/datasets/MultyXu/Argos-CD) |
  | Code | GitHub repository | TODO |
  | Video | 3-min project video (YouTube or HF) | TODO |

  Buttons that aren't live yet render disabled with a "coming soon" tooltip.

### 2. Hero video
- The 47.9 s loop: `vggt-omega/teaser_video/hf/hero/renders/argos_hero_v2_web.{mp4,webm}`, with poster
  `argos_hero_v2_poster.jpg`. **READY (v2)**.
- Composition source: `vggt-omega/teaser_video/hf/hero/`. Skill: `research-project-video-creation`.
- Full width, autoplay muted loop. A small caption below links to the 3-min video once it exists.

### 3. Abstract
- Copy the latest paper abstract verbatim from `Projects/VGGT-Omega-CD-ICLR-2027/main.tex` (`\begin{abstract}`).
  It matches arXiv v1. **READY.**

### 4. Why "Argos"
- One or two sentences. Draft: *Argos Panoptes was the hundred-eyed watchman of Greek myth who never
  closed all his eyes at once. A robot that keeps watching its world for changes felt like his heir.
  The name also joins our lab's mythological family: Hydra, Heracles, Khronos and Clio.* **DRAFT, check.**

### 5. Qualitative results: video + interactive point cloud
- Layout like TTT3R's "Length Generalization Results": video on the left, point cloud on the right,
  and a row of 5 selectable sample thumbnails below.
- Video: `vggt-omega/qualitative_videos_gt_tpfpfn/scenediff/*.mp4` (5 SceneDiff clips: lounge_1/2,
  living_room_41/42, living_room_17/18, bedroom_1/2, table_2/3). **PRELIM**: the samples will be replaced
  with better picks later.
- Point cloud: Argos Foundation run on the same pair, exported like `scripts/teaser_video/export_web.py`
  (downsampled to fit the size budget). Three modes, matching `cd_demo_gradio` /
  `visual_util.select_pointcloud_mode`:
  1. **Joint map**: all points of both visits;
  2. **Change-aware v0**: joint minus visit-1 change points;
  3. **Change-aware v1**: joint minus visit-0 change points.

  Static geometry is identical in both change-aware modes. Change points are drawn in coral. **TODO.**
- Viewer: orbit within limits, reset view, mode toggle, loading bar. Shares `js/viewer.js` with
  section 10.

### 6. Contributions (3)
1. **Geometrically grounded change detection:** Argos adapts implicit 3D priors through co-visibility-aware
   inter-session comparison, for joint change detection and reconstruction from a pair of RGB sequences.
2. **Large-scale dataset and generalization:** the Argos-CD dataset, combined with pretrained GFM features
   and multi-dataset training, gives strong benchmark performance and synthetic-to-real transfer.
3. **Online change-aware mapping:** Argos-SLAM connects learned change predictions to online
   reconstruction of a change-aware 4D map.

### 7. Motivation (paper §4.1)
- The paper's §4.1 motivation figure and text: GFM features already encode cross-visit correspondence,
  and inconsistency must be read through co-visibility. Asset: `assets/attention.jpg` (PRELIM). The hero
  video's kettle/scissors attention can be reused here as a short clip.
- State the gap explicitly: we bridge two communities, **3D geometric foundation models** and **scene
  change detection**.
- Source: `VGGT-Omega-CD-ICLR-2027/Sections/5_method.tex` §Motivation (change evidence = co-visibility ∧
  cross-visit inconsistency; VGGT-Ω's matching loss; attention probe as in PAGE-4D and VGGT-SLAM 2.0), with
  the figure `\LayerAttentionViz` (defined in `Sections/figures.tex`, images in `media/`). **READY to port.**

### 8. Method
- System diagram: the paper figure (`assets/architecture.jpg`), optionally with the simplified animated
  diagram from the hero video as a hover or toggle. 2–3 sentences on the comparator modules.

### 9. Key results
1. **Real-world data works well:** SceneDiff and Argos-CD-real table plus qualitative strip (READY in the
   current site).
2. **Beats all baselines on video SCD:** Argos-CD-HSSD / -SceneSmith / VSCD table (READY in the current
   site); headline numbers as stat tiles (+42.01 change IoU, 62.54 real-world change IoU, 0.59 s per pass).
3. **Ablation: the observation generalizes across GFMs:** `\ArchitectureAblationTable` in
   `VGGT-Omega-CD-ICLR-2027/Sections/tables.tex`, discussed in `Sections/6_experiment.tex` §Ablation Studies.
   On VSCD both GFM backbones (π³, VGGT-Ω) clearly beat the 2D backbones (SAM, DINOv2); on PSCD, VGGT-Ω still
   beats both. Also covers the component rows (DPT head only, + cross-attention, + camera reader). **READY to port.**
- Tables get the palette's "ours" highlight, sortable columns optional, horizontal scroll on phones.

### 10. Argos-SLAM
- Large demo video: `vggt-omega/Argos_robot_experiment 2.mp4` (62 MB). Re-encode for the web
  (≤ ~20 MB) with a poster. **TODO.**
- Interactive real-world scenes from the appendix, each loaded on demand (thumbnail, then click to load):
  - human, iPhone: office, home_full, 31_outside_workshop. Inputs: `vggt-omega/Data/CD_bags/human/{office,home_full,...}`.
    SLAM outputs: `found_it/VGGT-SLAM/out/human/*`.
  - robot (Agilex + D455): raw inputs are on the external SSD (not needed: the SLAM outputs exist).
  - Appendix scenes (corrected 2026-12-05): human: office, home_full; robot: 31_altrium, workshop_0917, 31_large.
    31_outside_workshop is NOT in the appendix (removed). Display order: Building floor (31_large), Apartment,
    Workshop, Office, Atrium. SLAM outputs: `found_it/VGGT-SLAM/out/human/*`, `out/robot/{31_altrium,workshop_0917}`,
    `out/robot_offline/31_large`.
- Each scene: change-aware map with the v0 / v1 / joint toggle and numbered change labels.
  Heavy (submaps add up to tens of MB), so: voxel-downsample, compact binary, lazy-load.
- Text: online loop numbers (new submap every 8.2 s; async CD job 6.9 s).

### 11. BibTeX
- Current arXiv entry with a copy button. Update to the ICLR entry after the decision.

## Hosting and size budget
- GitHub Pages: ≤ 100 MB per file, ~1 GB repo soft limit. The hero (9.5 MB) and robot demo (~20 MB) fit.
- Point clouds and SLAM maps (5 samples + 6 scenes, several MB each after downsampling): Hugging Face
  dataset repo preferred (user, 2026-12-04); details under discussion.
- Reference: vggt-omega.github.io serves ~20 MB `.glb` files from the repo and loads them on click.

## Display decisions (2026-12-05)
- Section 9 (Key results) is built but hidden (`hidden` on `#results`); unhide to restore.
- Qualitative samples (2026-12-05): paper-figure samples first — Table (SceneDiff table_1_table_4, idx 99) and Kitchen
  (SceneDiff P09-…0082/0084, idx 13) from Fig. 4; Living room (VSCD_new test LivingRoomScene01, idx 146, 32+32 frames)
  from Fig. 21; House (SceneSmith-House scene_097, idx 1) from Fig. 23. Built with
  `vggt-omega/scripts/website/make_sample.py` (same qualitative config + index as the figure). Then the earlier five.
- Earlier sample order: Sofa (living_room_17/18), Bedroom, Desk (table_2/3), Lounge, Living room (living_room_41/42).
- Subtitle on one line on desktop.

- Sample order (2026-12-05, final for now): Sofa, Bedroom, Table (Fig. 4), Lounge, TV corner, Kitchen (Fig. 4),
  House (Fig. 23). Removed: Desk (table_2_table_3), VSCD Living room (Fig. 21); their assets moved to
  `vggt-omega/teaser_video/website_runs/unused_demos/`.

## Build status (2026-12-04, local, not committed)
- Built: all 11 sections. Live viewers for the 5 SceneDiff samples and 6 Argos-SLAM scenes; tables generated from
  the paper (`paper_tables.py`), best/second recomputed per column.
- Note for the paper: in `\ArchitectureAblationTable` the VSCD underlines sit on a VGGT-Ω row, but π³ is higher in all
  four VSCD columns (97.98/64.39/81.18/50.83 vs 97.89/63.51/80.70/50.01).
- The old site's real-world table used the 8-scene Argos-CD-real numbers; now replaced by the paper's 19-scene numbers.
- CONFIRM: workshop scene uses `out/robot/workshop_0917/t1_similar_backfill` (three t1 variants exist).
- SLAM change labels: unfused `sparse_change_prob` > 0.5 (VGGT-SLAM viewer default).
- Heavy assets (~120 MB of point clouds) are local under `assets/`; move to a Hugging Face dataset repo before
  publishing (set `ASSET_BASE` in `js/main.js`).

## Changelog
- 2026-12-04: outline created; hero video v2 ready. Answers: paper source path, Code button added, SceneDiff
  re-run approved, appendix scene list confirmed, HF hosting preferred. Logo chosen (Visor guardian), white theme chosen, look mock published.
