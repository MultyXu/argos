// Change-aware point-cloud viewer (three.js). Loads assets written by vggt-omega/scripts/website/export_points.py:
//   <base>/meta.json  {num_points, record_bytes:16, bbox, view:{eye,target,up}}
//   <base>/points.bin f32 x,y,z | u8 r,g,b | u8 flags (bit0 changed, bit1 visit 1)
// Modes follow cd_demo_gradio / visual_util.select_pointcloud_mode and the VGGT-SLAM viewer:
//   joint  = every point of both visits
//   v0     = joint minus visit-1 changed points   (the scene as it was at visit 0)
//   v1     = joint minus visit-0 changed points   (the scene as it is at visit 1)
// Static geometry is identical in v0 and v1; only changed objects differ. Changed points are tinted coral.
import * as THREE from "three";
import { OrbitControls } from "../lib/OrbitControls.js";

const CORAL = new THREE.Color("#ff3b5c");
const MODE = { joint: 0, v0: 1, v1: 2 };

async function fetchWithProgress(url, onProgress) {
  const res = await fetch(url, { cache: "force-cache" });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const total = +res.headers.get("Content-Length") || 0;
  const reader = res.body.getReader();
  const chunks = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    onProgress(got, total);
  }
  const out = new Uint8Array(got); let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out.buffer;
}

export class PointViewer {
  constructor(host, { onProgress } = {}) {
    this.host = host;
    this.onProgress = onProgress || (() => {});
    this.mode = "joint";
    this.cache = new Map();
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0xffffff, 1);
    host.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.01, 1000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.12;
    this.controls.rotateSpeed = 0.5;
    this.controls.zoomSpeed = 0.8;
    this.controls.addEventListener("change", () => this.requestRender());
    this.material = new THREE.ShaderMaterial({
      vertexColors: true,
      uniforms: { uMode: { value: 0 }, uSize: { value: 0.01 }, uPx: { value: 600 }, uCoral: { value: CORAL } },
      vertexShader: /* glsl */ `
        attribute float aFlags;
        uniform float uMode, uSize, uPx;
        uniform vec3 uCoral;
        varying vec3 vCol; varying float vKeep;
        void main() {
          float chg = mod(aFlags, 2.0);
          float s1 = floor(mod(aFlags / 2.0, 2.0));
          float hide = (uMode > 0.5 && uMode < 1.5) ? chg * s1 : (uMode > 1.5 ? chg * (1.0 - s1) : 0.0);
          vKeep = 1.0 - hide;
          vCol = mix(color, mix(color, uCoral, 0.65), chg);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(uSize * uPx / -mv.z, 1.0, 24.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vCol; varying float vKeep;
        void main() {
          if (vKeep < 0.5) discard;
          vec2 d = gl_PointCoord - 0.5;
          if (dot(d, d) > 0.25) discard;
          gl_FragColor = vec4(vCol, 1.0);
        }`,
    });
    this.points = null;
    this._loop = this._loop.bind(this);   // bind before anything can schedule a frame
    this._pending = false;
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(host);
    this.resize();
  }

  resize() {
    const w = this.host.clientWidth || 1, h = this.host.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.material.uniforms.uPx.value = (h * Math.min(window.devicePixelRatio, 2)) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
    this.requestRender();
  }

  requestRender() {
    if (this._pending) return;
    this._pending = true;
    requestAnimationFrame(this._loop);
  }

  _loop() {
    this._pending = false;
    const moving = this.controls.update();
    this.renderer.render(this.scene, this.camera);
    if (moving) this.requestRender();
  }

  setMode(m) {
    this.mode = m;
    this.material.uniforms.uMode.value = MODE[m];
    this.requestRender();
  }

  resetView() {
    if (!this.view) return;
    const { eye, target, up } = this.view;
    this.camera.up.set(...up);
    // OrbitControls caches its orbit frame from camera.up at construction; refresh it for this scene's up axis,
    // otherwise it orbits around the wrong axis (reversed drag, sticking near the poles).
    this.controls._quat.setFromUnitVectors(this.camera.up, new THREE.Vector3(0, 1, 0));
    this.controls._quatInverse.copy(this.controls._quat).invert();
    this.camera.position.set(...eye);
    this.controls.target.set(...target);
    this.controls.update();
    this.requestRender();
  }

  async load(base) {
    const token = (this._token = Symbol());
    let entry = this.cache.get(base);
    if (!entry) {
      const meta = await (await fetch(`${base}/meta.json`, { cache: "force-cache" })).json();
      const buf = await fetchWithProgress(`${base}/points.bin`, (g, t) => this.onProgress(g, t || meta.num_points * 16));
      const n = meta.num_points, dv = new DataView(buf), u8 = new Uint8Array(buf);
      const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3), flg = new Float32Array(n);
      for (let i = 0, o = 0; i < n; i++, o += 16) {
        pos[3 * i] = dv.getFloat32(o, true); pos[3 * i + 1] = dv.getFloat32(o + 4, true); pos[3 * i + 2] = dv.getFloat32(o + 8, true);
        col[3 * i] = u8[o + 12]; col[3 * i + 1] = u8[o + 13]; col[3 * i + 2] = u8[o + 14]; flg[i] = u8[o + 15];
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.BufferAttribute(col, 3, true));
      g.setAttribute("aFlags", new THREE.BufferAttribute(flg, 1));
      entry = { meta, geometry: g };
      this.cache.set(base, entry);
      if (this.cache.size > 3) {                         // keep memory bounded
        const [k, v] = this.cache.entries().next().value; v.geometry.dispose(); this.cache.delete(k);
      }
    }
    if (token !== this._token) return;                  // a newer load won
    if (this.points) this.scene.remove(this.points);
    this.points = new THREE.Points(entry.geometry, this.material);
    this.points.frustumCulled = false;
    this.scene.add(this.points);
    const [lo, hi] = entry.meta.bbox;
    const diag = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
    this.material.uniforms.uSize.value = diag * 0.0026;
    this.camera.near = diag * 0.002; this.camera.far = diag * 20; this.camera.updateProjectionMatrix();
    this.view = entry.meta.view;
    this.resetView();
    this.onProgress(1, 1);
    return entry.meta;
  }
}
