// Page wiring: section markers, qualitative demo, results tables, Argos-SLAM scenes, BibTeX copy.
import { PointViewer } from "./viewer.js";

// Where heavy assets live. Point this at a Hugging Face dataset repo later, e.g.
// "https://huggingface.co/datasets/<org>/argos-web-assets/resolve/main" (same folder layout).
const ASSET_BASE = "assets";

/* ---------- section markers: five eyes, the coral one travels left -> right through the page ---------- */
{
  const rows = [...document.querySelectorAll(".sh .eyes")].filter((r) => !r.closest("[hidden]"));  // skip hidden sections
  rows.forEach((row, i) => {
    const c = rows.length > 1 ? Math.round((i * 4) / (rows.length - 1)) : 2;
    row.innerHTML = [0, 1, 2, 3, 4].map((k) => `<i${k === c ? ' class="c"' : ""}></i>`).join("");
  });
}

/* ---------- small helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function press(group, btn) { group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn))); }
function lazyViewer(host, bar, label) {
  let v = null;
  return () => {
    if (!v) v = new PointViewer(host, {
      onProgress: (g, t) => {
        const f = t ? Math.min(1, g / t) : 0;
        bar.style.transform = `scaleX(${f})`;
        bar.parentElement.hidden = f >= 1;
        if (label) label.textContent = f >= 1 ? "" : `Loading ${(g / 1e6).toFixed(1)} / ${(t / 1e6).toFixed(1)} MB`;
      },
    });
    return v;
  };
}

/* ---------- 5. qualitative demo: video + change-aware point cloud ---------- */
{
  const SAMPLES = [
    { id: "living_room_17_living_room_18", name: "Sofa", data: "SceneDiff" },
    { id: "bedroom_1_bedroom_2", name: "Bedroom", data: "SceneDiff" },
    { id: "scenediff_table_1_4", name: "Table", data: "SceneDiff · Fig. 4" },
    { id: "lounge_1_lounge_2", name: "Lounge", data: "SceneDiff" },
    { id: "living_room_41_living_room_42", name: "TV corner", data: "SceneDiff" },
    { id: "scenediff_P09_0082_0084", name: "Kitchen", data: "SceneDiff · Fig. 4" },
    { id: "scenesmith_house097", name: "House", data: "SceneSmith (sim) · Fig. 23" },
  ];
  const strip = $("#demo-strip"), video = $("#demo-video"), name = $("#demo-name");
  const getV = lazyViewer($("#demo-3d"), $("#demo-prog i"), $("#demo-load"));
  let current = -1;
  strip.innerHTML = SAMPLES.map((s, i) =>
    `<button aria-pressed="false" data-i="${i}" title="${esc(s.name)} · ${esc(s.data)}"><img src="${ASSET_BASE}/demos/${s.id}/thumb.jpg" alt="" loading="lazy"><span>${esc(s.name)}<small>${esc(s.data)}</small></span></button>`).join("");
  async function select(i) {
    if (i === current) return;
    current = i;
    press(strip, strip.children[i]);
    const s = SAMPLES[i];
    name.textContent = s.name;
    video.src = `${ASSET_BASE}/demos/${s.id}/video.mp4`;
    video.play().catch(() => {});
    try { await getV().load(`${ASSET_BASE}/demos/${s.id}`); } catch (e) { $("#demo-load").textContent = "Could not load the 3D map."; }
  }
  strip.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) select(+b.dataset.i); });
  const modes = $("#demo-modes");
  modes.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; press(modes, b); getV().setMode(b.dataset.mode); });
  $("#demo-reset").addEventListener("click", () => getV().resetView());
  // load the first sample when the section comes into view
  new IntersectionObserver((ents, obs) => { if (ents.some((x) => x.isIntersecting)) { obs.disconnect(); select(0); } }, { rootMargin: "300px" })
    .observe($("#qualitative"));
}

/* ---------- 9. results tables (from the paper source, best / second computed per column) ---------- */
{
  const LEAD = { real: ["", "Method"], video: ["Method"], ablation: ["Backbone", "DPT head", "Cross-attn.", "Camera reader"] };
  const METRICS = ["Static", "Change", "mIoU", "F1"];
  function render(t) {
    const lead = LEAD[t.id], nl = lead.length;
    const ncol = t.rows[0].length;
    const best = [], second = [];
    for (let c = nl; c < ncol; c++) {
      const vals = [...new Set(t.rows.map((r) => parseFloat(r[c])).filter((v) => !isNaN(v)))].sort((a, b) => b - a);
      best[c] = vals[0]; second[c] = vals[1];
    }
    const isOurs = (r) => /^Ours/.test(r[nl - 1]) || (t.id === "ablation" && r[0] === "VGGT-Ω" && r[2] === "✓" && r[3] === "✓");
    let h = `<table><caption>${esc(t.caption)} <b>Bold</b>: best, <u>underline</u>: second best (per column).</caption><thead><tr>`;
    h += lead.map((l) => `<th rowspan="2" scope="col" class="lead">${esc(l)}</th>`).join("");
    h += t.groups.map(([g, n]) => `<th colspan="${n}" scope="colgroup">${esc(g)}</th>`).join("") + "</tr><tr>";
    h += t.groups.map(([, n]) => METRICS.slice(0, n).map((m) => `<th scope="col">${m}</th>`).join("")).join("") + "</tr></thead><tbody>";
    let lastGroup = null;
    for (const r of t.rows) {
      const ours = isOurs(r);
      let cls = ours ? "ours" : "";
      if (t.id === "real" && r[0] && r[0] !== lastGroup && lastGroup !== null) cls += " sep";
      if (t.id === "ablation" && r[0] === "VGGT-Ω" && lastGroup !== "VGGT-Ω") cls += " sep";
      h += `<tr class="${cls.trim()}">`;
      r.forEach((cell, c) => {
        if (c < nl) {
          const txt = t.id === "real" && c === 0 ? (cell || "") : cell;
          h += `<th scope="row" class="lead${c === 0 && t.id === "real" ? " grp" : ""}">${esc(txt)}</th>`;
        } else {
          const v = parseFloat(cell);
          const inner = v === best[c] ? `<b>${esc(cell)}</b>` : v === second[c] ? `<u>${esc(cell)}</u>` : esc(cell);
          h += `<td>${inner}</td>`;
        }
      });
      h += "</tr>";
      lastGroup = t.id === "real" ? (r[0] || lastGroup) : r[0];
    }
    return h + "</tbody></table>";
  }
  fetch("assets/data/tables.json").then((r) => r.json()).then((T) => {
    for (const t of T) { const host = document.getElementById(`table-${t.id}`); if (host) host.innerHTML = render(t); }
  }).catch(() => {});
  const tabs = $("#result-tabs");
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    press(tabs, b);
    document.querySelectorAll(".result-pane").forEach((p) => { p.hidden = p.id !== b.dataset.pane; });
  });
}

/* ---------- 10. Argos-SLAM scenes (load on demand) ---------- */
{
  const SCENES = [
    { id: "large31", name: "Building floor", kind: "Robot · Agilex + D455", note: "large, offline" },
    { id: "home", name: "Apartment", kind: "Human · iPhone", note: "multi-room, offline" },
    { id: "workshop", name: "Workshop", kind: "Robot · Agilex + D455", note: "small, online" },
    { id: "office", name: "Office", kind: "Human · iPhone", note: "small, offline" },
    { id: "atrium", name: "Atrium", kind: "Robot · Agilex + D455", note: "medium, online" },
  ];
  const grid = $("#slam-grid"), title = $("#slam-title"), poster = $("#slam-poster"), btn = $("#slam-loadbtn"), host = $("#slam-3d");
  const getV = lazyViewer(host, $("#slam-prog i"), $("#slam-load"));
  const sizes = {};
  let current = -1;
  grid.innerHTML = SCENES.map((s, i) =>
    `<button data-i="${i}" aria-pressed="false" title="${esc(s.kind)} · ${esc(s.note)}"><img src="${ASSET_BASE}/slam/${s.id}/thumb.jpg" alt="" loading="lazy"><span>${esc(s.name)}</span></button>`).join("");
  Promise.all(SCENES.map((s) => fetch(`${ASSET_BASE}/slam/${s.id}/meta.json`).then((r) => r.json()).catch(() => null)))
    .then((m) => { m.forEach((x, i) => { if (x) sizes[i] = ((x.num_points * 16) / 1e6).toFixed(0); }); if (current >= 0) label(current); });
  const label = (i) => { btn.textContent = `Load 3D map${sizes[i] ? ` · ${sizes[i]} MB` : ""}`; };
  function select(i) {               // show the scene's photo; the 3D map loads only on request
    current = i;
    press(grid, grid.children[i]);
    const s = SCENES[i];
    title.textContent = `${s.name} · ${s.kind} · ${s.note}`;
    poster.src = `${ASSET_BASE}/slam/${s.id}/poster.jpg`;
    poster.hidden = false; btn.hidden = false; host.style.visibility = "hidden";
    label(i);
  }
  async function load() {
    const s = SCENES[current];
    btn.hidden = true;
    try {
      await getV().load(`${ASSET_BASE}/slam/${s.id}`);
      poster.hidden = true; host.style.visibility = "visible";
    } catch (err) { btn.hidden = false; $("#slam-load").textContent = "Could not load the 3D map."; }
  }
  grid.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; select(+b.dataset.i); load(); });
  btn.addEventListener("click", load);
  select(0);
  const modes = $("#slam-modes");
  modes.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; press(modes, b); getV().setMode(b.dataset.mode); });
  $("#slam-reset").addEventListener("click", () => getV().resetView());
}

/* ---------- 11. BibTeX: one line per field in the source; rendered so long values wrap to the box width,
   with continuations aligned after "field = {". Copy always gives the plain entry. ---------- */
const BIB = $("#bib").textContent.trim();
$("#bib").innerHTML = BIB.split("\n").map((line) => {
  const m = line.match(/^(\s*\w+\s*=\s*)(.*)$/);
  return m ? `<span class="bf"><span class="bk">${esc(m[1])}</span><span class="bv">${esc(m[2])}</span></span>`
           : `<span class="bl">${esc(line)}</span>`;
}).join("");
$("#bib-copy").addEventListener("click", async (e) => {
  const txt = BIB;
  try { await navigator.clipboard.writeText(txt); e.currentTarget.textContent = "Copied"; }
  catch { e.currentTarget.textContent = "Select and copy"; }
});
