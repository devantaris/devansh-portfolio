/* Explore view: a system you fly through. Each project is a world in orbit.
   three.js r160 from jsdelivr (see the import map in index.html). */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as G from './shaders.js';
import { STAR, PLANETS, MINOR, COMET } from './worlds.js';

const TAU = Math.PI * 2;
const ORIGIN = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const XAXIS = new THREE.Vector3(1, 0, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const easeInOutQuint = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/* deterministic random so the system is the same on every visit */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function start() {
  const root = document.documentElement;
  const qs = new URLSearchParams(location.search);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  let W = innerWidth;
  let H = innerHeight;
  const forced = qs.get('q');
  let LOW = forced === 'low' || (forced !== 'high' && (coarse || Math.min(W, H) < 600 || (navigator.hardwareConcurrency || 8) <= 4));
  let soft = false;
  const DPR = () => (soft && LOW ? 1 : Math.min(window.devicePixelRatio || 1, LOW ? 1.5 : 1.75));
  const rand = rng(20261210);

  /* ---------------- renderer ---------------- */
  const stage = document.getElementById('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: LOW, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(DPR());
  renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x05060d, 1);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);

  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
    soft = /swiftshader|llvmpipe|software/i.test(String(name));
  } catch (e) { /* ignore */ }
  // software rasterisers get the lite tier: no bloom, 1x pixels
  if (soft && forced !== 'high') { LOW = true; renderer.setPixelRatio(1); }

  const scene = new THREE.Scene();
  const portrait = () => W / H < 0.8;
  const baseFov = () => (portrait() ? 54 : 45);
  const camera = new THREE.PerspectiveCamera(baseFov(), W / H, 0.1, 5000);

  const uTime = { value: 0 };
  const DEF = { OCT: LOW ? 4 : 5 };

  /* ---------------- sky: nebula baked once into a cube map ---------------- */
  {
    const nebScene = new THREE.Scene();
    const nebMat = new THREE.ShaderMaterial({
      vertexShader: G.SKY_VS, fragmentShader: G.NEBULA_FS, side: THREE.BackSide, depthWrite: false, defines: { OCT: 5 },
    });
    nebScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), nebMat));
    const size = LOW || soft ? 512 : 1024;
    const cubeRT = new THREE.WebGLCubeRenderTarget(size, { generateMipmaps: false });
    const cubeCam = new THREE.CubeCamera(1, 1000, cubeRT);
    cubeCam.update(renderer, nebScene);
    nebMat.dispose();
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(3000, 48, 24),
      new THREE.ShaderMaterial({
        vertexShader: G.SKY_VS, fragmentShader: G.SKY_FS, side: THREE.BackSide, depthWrite: false,
        uniforms: { uEnv: { value: cubeRT.texture }, uGain: { value: 1 } },
      }),
    );
    sky.renderOrder = -10;
    sky.name = 'sky';
    scene.add(sky);
  }

  /* ---------------- starfields: three depths, parallax ---------------- */
  const layers = [];
  {
    const pal = [[0.62, 0.71, 1.0], [0.75, 0.82, 1.0], [0.92, 0.94, 1.0], [1, 1, 1], [1, 0.95, 0.88], [1, 0.84, 0.66], [1, 0.74, 0.5]];
    const wts = [0.07, 0.13, 0.22, 0.24, 0.16, 0.11, 0.07];
    const axis = new THREE.Vector3(0, 1, -0.38).normalize();
    const v = new THREE.Vector3();
    const spec = [
      { n: LOW ? 2600 : 7000, r0: 1600, r1: 2400, s0: 0.9, s1: 2.3, b: 0.9, par: 0.004 },
      { n: LOW ? 1000 : 2600, r0: 650, r1: 950, s0: 1.0, s1: 2.8, b: 1.0, par: 0.012 },
      { n: LOW ? 320 : 850, r0: 230, r1: 400, s0: 1.3, s1: 3.6, b: 1.15, par: 0.03 },
    ];
    for (const L of spec) {
      const pos = new Float32Array(L.n * 3);
      const col = new Float32Array(L.n * 3);
      const size = new Float32Array(L.n);
      const seed = new Float32Array(L.n);
      for (let i = 0; i < L.n; i++) {
        const u = rand() * 2 - 1;
        const th = rand() * TAU;
        const s = Math.sqrt(1 - u * u);
        v.set(s * Math.cos(th), u, s * Math.sin(th));
        if (rand() < 0.42) v.addScaledVector(axis, -v.dot(axis) * (0.75 + rand() * 0.22)).normalize();
        v.multiplyScalar(L.r0 + (L.r1 - L.r0) * rand());
        pos.set([v.x, v.y, v.z], i * 3);
        let pick = rand();
        let k = 0;
        while (k < wts.length - 1 && pick > wts[k]) { pick -= wts[k]; k++; }
        col.set(pal[k], i * 3);
        size[i] = L.s0 + (L.s1 - L.s0) * Math.pow(rand(), 3.2);
        seed[i] = rand();
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
      g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
      const m = new THREE.ShaderMaterial({
        vertexShader: G.STARS_VS, fragmentShader: G.STARS_FS,
        uniforms: { uTime, uPR: { value: renderer.getPixelRatio() }, uBright: { value: L.b } },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const pts = new THREE.Points(g, m);
      pts.frustumCulled = false;
      pts.renderOrder = -9;
      const grp = new THREE.Group();
      grp.add(pts);
      grp.userData.par = L.par;
      scene.add(grp);
      layers.push(grp);
    }
  }

  /* ---------------- warp streaks: ride with the camera ---------------- */
  const streak = (() => {
    const n = LOW ? 320 : 900;
    const R = 70;
    const pos = new Float32Array(n * 6);
    const tail = new Float32Array(n * 2);
    const seed = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const u = rand() * 2 - 1;
      const th = rand() * TAU;
      const s = Math.sqrt(1 - u * u);
      const r = R * Math.cbrt(0.04 + rand() * 0.96);
      const x = s * Math.cos(th) * r;
      const y = u * r;
      const z = s * Math.sin(th) * r;
      pos.set([x, y, z, x, y, z], i * 6);
      tail[i * 2] = 0; tail[i * 2 + 1] = 1;
      const sd = rand();
      seed[i * 2] = sd; seed[i * 2 + 1] = sd;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aTail', new THREE.BufferAttribute(tail, 1));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: G.STREAK_VS, fragmentShader: G.STREAK_FS,
      uniforms: {
        uDir: { value: new THREE.Vector3(0, 0, -1) }, uWarp: { value: 0 }, uTravel: { value: 0 },
        uLen: { value: 26 }, uRad: { value: R },
      },
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    });
    const lines = new THREE.LineSegments(g, m);
    lines.frustumCulled = false;
    lines.visible = false;
    lines.renderOrder = 20;
    scene.add(lines);
    return lines;
  })();

  /* ---------------- the star ---------------- */
  const bodies = new Map();
  const hitList = [];
  const hitMat = new THREE.MeshBasicMaterial();
  const sphereLo = new THREE.SphereGeometry(1, 16, 12);
  const sphere = new THREE.SphereGeometry(1, LOW ? 64 : 112, LOW ? 40 : 72);

  function addHit(parent, radius, id) {
    const h = new THREE.Mesh(sphereLo, hitMat);
    h.scale.setScalar(radius);
    h.visible = false;
    h.userData.id = id;
    parent.add(h);
    hitList.push(h);
    return h;
  }

  const billboards = [];
  let haloMesh = null;
  let coronaMesh = null;
  {
    const uHover = { value: 0 };
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1, LOW ? 64 : 96, LOW ? 40 : 64),
      new THREE.ShaderMaterial({ vertexShader: G.BODY_VS, fragmentShader: G.SUN_FS, uniforms: { uTime, uHover }, defines: DEF }),
    );
    sun.scale.setScalar(STAR.r);
    scene.add(sun);
    const plane = new THREE.PlaneGeometry(1, 1);
    const corona = new THREE.Mesh(plane, new THREE.ShaderMaterial({
      vertexShader: G.UV_VS, fragmentShader: G.CORONA_FS, defines: { OCT: 3 },
      uniforms: { uTime, uScale: { value: 5 }, uIntensity: { value: LOW ? 1.15 : 0.8 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    corona.scale.setScalar(STAR.r * 10);
    const halo = new THREE.Mesh(plane, new THREE.ShaderMaterial({
      vertexShader: G.UV_VS, fragmentShader: G.HALO_FS,
      uniforms: { uScale: { value: 16 }, uIntensity: { value: LOW ? 1.15 : 0.75 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    halo.scale.setScalar(STAR.r * 32);
    halo.renderOrder = 5;
    corona.renderOrder = 6;
    scene.add(corona, halo);
    billboards.push(corona, halo);
    halo.userData.base = halo.material.uniforms.uIntensity.value;
    haloMesh = halo;
    corona.userData.base = corona.material.uniforms.uIntensity.value;
    coronaMesh = corona;
    const pivot = new THREE.Group();
    scene.add(pivot);
    addHit(pivot, STAR.r * 1.15, STAR.id);
    bodies.set(STAR.id, {
      id: STAR.id, kind: 'star', name: STAR.name, metric: STAR.metric, hue: STAR.hue, r: STAR.r,
      pos: pivot.position, hover: 0, hoverTarget: 0, uHover, moons: [],
    });
  }

  /* ---------------- planets ---------------- */
  const K = 1.84; // angular speed constant: MARI completes an orbit in about 100 s
  const v3 = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  const moonGeo = new THREE.SphereGeometry(1, 20, 14);

  function orbitMatrix(inc, node) {
    return new THREE.Matrix4().makeRotationY(node).multiply(new THREE.Matrix4().makeRotationX(inc));
  }
  function orbitPos(o, theta, out) {
    out.set(o.a * (Math.cos(theta) - o.e), 0, o.a * Math.sqrt(1 - o.e * o.e) * Math.sin(theta));
    return out.applyMatrix4(o.M);
  }
  function orbitLine(o, color, base) {
    const SEG = 384;
    const pts = new Float32Array(SEG * 3);
    const ts = new Float32Array(SEG);
    for (let i = 0; i < SEG; i++) {
      orbitPos(o, (i / SEG) * TAU, v3);
      pts.set([v3.x, v3.y, v3.z], i * 3);
      ts[i] = i / SEG;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    g.setAttribute('aT', new THREE.BufferAttribute(ts, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: G.ORBIT_VS, fragmentShader: G.ORBIT_FS,
      uniforms: { uPhase: { value: 0 }, uColor: { value: new THREE.Color(color) }, uBase: { value: base }, uHover: { value: 0 }, uDim: { value: 1 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const line = new THREE.LineLoop(g, m);
    line.frustumCulled = false;
    scene.add(line);
    return line;
  }

  function surfaceMaterial(cfg, uHover) {
    return new THREE.ShaderMaterial({
      vertexShader: G.BODY_VS, fragmentShader: G.PLANET_FS, defines: DEF,
      uniforms: {
        uTime, uHover,
        uType: { value: cfg.type },
        uC1: { value: new THREE.Color(cfg.c[0]) },
        uC2: { value: new THREE.Color(cfg.c[1]) },
        uC3: { value: new THREE.Color(cfg.c[2] || cfg.c[1]) },
        uAtmo: { value: new THREE.Color(cfg.atmo) },
        uSeed: { value: cfg.seed },
        uBand: { value: cfg.band || 6 },
        uTurb: { value: cfg.turb || 1 },
        uStorm: { value: cfg.storm ? 1 : 0 },
      },
    });
  }

  for (const cfg of PLANETS) {
    const o = { a: cfg.a, e: cfg.e, M: orbitMatrix(cfg.inc, cfg.node), theta: cfg.phase, w: K * Math.pow(cfg.a, -1.5) };
    const pivot = new THREE.Group();
    scene.add(pivot);
    const tilt = new THREE.Group();
    tilt.rotation.set(cfg.tilt * 0.4, 0, cfg.tilt);
    pivot.add(tilt);
    const uHover = { value: 0 };
    const mat = surfaceMaterial(cfg, uHover);
    const mesh = new THREE.Mesh(sphere, mat);
    mesh.scale.setScalar(cfg.r);
    mesh.rotation.y = cfg.seed;
    tilt.add(mesh);

    const shell = 1.14;
    const atmo = new THREE.Mesh(sphere, new THREE.ShaderMaterial({
      vertexShader: G.BODY_VS, fragmentShader: G.ATMO_FS,
      uniforms: {
        uAtmo: mat.uniforms.uAtmo, uHover, uCenter: { value: pivot.position },
        uStrength: { value: cfg.type === 2 ? 0.8 : 1.15 }, uEdge: { value: Math.sqrt(1 - 1 / (shell * shell)) },
      },
      side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    atmo.scale.setScalar(cfg.r * shell);
    pivot.add(atmo);

    let ringOuter = 0;
    if (cfg.ring) {
      const [ri, ro] = cfg.ring;
      ringOuter = cfg.r * ro;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(cfg.r * ri, cfg.r * ro, 192, 1),
        new THREE.ShaderMaterial({
          vertexShader: G.RING_VS, fragmentShader: G.RING_FS, defines: { OCT: 1 },
          uniforms: {
            uColor: { value: new THREE.Color(cfg.ringColor) }, uInner: { value: cfg.r * ri }, uOuter: { value: cfg.r * ro },
            uCenter: { value: pivot.position }, uR: { value: cfg.r }, uSeed: { value: cfg.seed }, uHover,
          },
          transparent: true, depthWrite: false, side: THREE.DoubleSide,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }

    const moonMat = new THREE.ShaderMaterial({
      vertexShader: G.ROCK_VS, fragmentShader: G.ROCK_FS, defines: { OCT: 1 },
      uniforms: { uColor: { value: new THREE.Color(cfg.moonColor) }, uRim: { value: 0.35 } },
    });
    const start = Math.max(ringOuter, cfg.r * 1.4) + cfg.r * 0.55;
    const moons = cfg.moons.map((name, i) => ({
      name,
      rad: start + i * cfg.r * 0.44,
      size: cfg.r * (0.075 + 0.045 * (((i * 37) % 5) / 4)),
      phase: i * 2.39996 + cfg.seed,
      w: 0.32 / (1 + i * 0.3),
      inc: (((i % 3) - 1) * 0.26) + 0.05 * i,
      world: new THREE.Vector3(),
    }));
    const moonMesh = new THREE.InstancedMesh(moonGeo, moonMat, moons.length);
    moonMesh.frustumCulled = false;
    pivot.add(moonMesh);

    const hit = addHit(pivot, Math.max(cfg.r * 1.7, 1.7), cfg.id);
    const line = orbitLine(o, cfg.atmo, 0.075);
    bodies.set(cfg.id, {
      id: cfg.id, kind: 'planet', name: cfg.name, metric: cfg.metric, hue: cfg.atmo, r: cfg.r,
      ring: ringOuter, cfg, o, pivot, mesh, uHover, moons, moonMesh, line, hit, pos: pivot.position, hover: 0, hoverTarget: 0,
    });
  }

  /* ---------------- minor bodies ---------------- */
  function rockGeometry(seed, squash) {
    let g = new THREE.IcosahedronGeometry(1, LOW ? 3 : 4);
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    g = mergeVertices(g);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v3.fromBufferAttribute(p, i);
      const { x, y, z } = v3;
      const f = 1
        + 0.14 * Math.sin(2.9 * x + seed) * Math.sin(2.3 * y + seed * 2.1) * Math.sin(3.1 * z + seed * 0.7)
        + 0.06 * Math.sin(7.3 * x + seed * 1.3) * Math.sin(6.1 * z + seed)
        + 0.03 * Math.sin(13.0 * y + seed * 3.0);
      v3.multiplyScalar(f);
      v3.set(v3.x * squash[0], v3.y * squash[1], v3.z * squash[2]);
      p.setXYZ(i, v3.x, v3.y, v3.z);
    }
    g.computeVertexNormals();
    return g;
  }
  for (const cfg of MINOR) {
    const o = { a: cfg.a, e: 0.03, M: orbitMatrix((cfg.seed % 1) * 0.08 - 0.04, cfg.seed), theta: cfg.phase, w: K * Math.pow(cfg.a, -1.5) };
    const pivot = new THREE.Group();
    scene.add(pivot);
    const uHover = { value: 0 };
    const mesh = new THREE.Mesh(rockGeometry(cfg.seed, cfg.squash), surfaceMaterial({ ...cfg, type: 4 }, uHover));
    mesh.scale.setScalar(cfg.r);
    mesh.rotation.set(cfg.seed, cfg.seed * 2, 0);
    pivot.add(mesh);
    const hit = addHit(pivot, 1.3, cfg.id);
    bodies.set(cfg.id, {
      id: cfg.id, kind: 'minor', name: cfg.name, metric: cfg.metric, hue: cfg.atmo, r: cfg.r,
      cfg: { ...cfg, spin: 0.25 }, o, pivot, mesh, uHover, moons: [], hit, pos: pivot.position, hover: 0, hoverTarget: 0,
    });
  }

  /* ---------------- asteroid belt (one instanced draw) ---------------- */
  const belt = (() => {
    const n = LOW ? 320 : 900;
    const geo = new THREE.IcosahedronGeometry(1, 0);
    const mat = new THREE.ShaderMaterial({
      vertexShader: G.ROCK_VS, fragmentShader: G.ROCK_FS, defines: { OCT: 1 },
      uniforms: { uColor: { value: new THREE.Color('#8a8072') }, uRim: { value: 0.12 } },
    });
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      const r = 33.5 + 6.5 * ((rand() + rand() + rand()) / 3);
      const th = rand() * TAU;
      dummy.position.set(Math.cos(th) * r, (rand() - 0.5) * 1.6 * (rand() + 0.2), Math.sin(th) * r);
      dummy.rotation.set(rand() * TAU, rand() * TAU, rand() * TAU);
      const s = 0.035 + 0.17 * Math.pow(rand(), 4);
      dummy.scale.set(s * (0.7 + rand() * 0.6), s * (0.6 + rand() * 0.5), s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  })();

  /* ---------------- the uncatalogued object ---------------- */
  const comet = (() => {
    const o = { a: COMET.a, e: COMET.e, M: orbitMatrix(COMET.inc, COMET.node), nu: COMET.nu, n: TAU / COMET.period };
    const pivot = new THREE.Group();
    scene.add(pivot);
    const uHover = { value: 0 };
    const head = new THREE.Mesh(sphereLo, new THREE.ShaderMaterial({
      vertexShader: G.BODY_VS, fragmentShader: G.COMET_HEAD_FS, uniforms: { uHover },
    }));
    head.scale.setScalar(0.2);
    pivot.add(head);
    const n = LOW ? 380 : 1000;
    const aT = new Float32Array(n);
    const aR = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { aT[i] = rand(); aR.set([rand(), rand(), rand()], i * 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
    g.setAttribute('aRnd', new THREE.BufferAttribute(aR, 3));
    const tm = new THREE.ShaderMaterial({
      vertexShader: G.TAIL_VS, fragmentShader: G.TAIL_FS,
      uniforms: {
        uHead: { value: pivot.position }, uAway: { value: new THREE.Vector3(1, 0, 0) }, uSide: { value: new THREE.Vector3(0, 0, 1) },
        uLen: { value: 5 }, uTime, uPR: { value: renderer.getPixelRatio() },
      },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const tail = new THREE.Points(g, tm);
    tail.frustumCulled = false;
    scene.add(tail);
    const hit = addHit(pivot, 1.5, COMET.id);
    const b = {
      id: COMET.id, kind: 'comet', name: COMET.name, metric: COMET.metric, hue: '#bcd6ff', r: 0.4,
      o, pivot, tail, uHover, moons: [], hit, pos: pivot.position, hover: 0, hoverTarget: 0, found: false,
    };
    bodies.set(COMET.id, b);
    return b;
  })();
  const prevComet = new THREE.Vector3();

  function updateComet(dt) {
    const o = comet.o;
    const e = o.e;
    o.nu += (o.n * Math.pow(1 + e * Math.cos(o.nu), 2) / Math.pow(1 - e * e, 1.5)) * dt;
    const r = (o.a * (1 - e * e)) / (1 + e * Math.cos(o.nu));
    prevComet.copy(comet.pos);
    comet.pos.set(r * Math.cos(o.nu), 0, r * Math.sin(o.nu)).applyMatrix4(o.M);
    const u = comet.tail.material.uniforms;
    u.uAway.value.copy(comet.pos).normalize();
    v3.set(-Math.sin(o.nu + 0.02), 0, e + Math.cos(o.nu + 0.02)).transformDirection(o.M).negate();
    v3.addScaledVector(u.uAway.value, -v3.dot(u.uAway.value)).normalize();
    if (v3.lengthSq() > 0.5) u.uSide.value.copy(v3);
    u.uLen.value = clamp(70 / r, 2.2, 8.5);
  }

  /* ---------------- camera, controls ---------------- */
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.8;
  controls.autoRotateSpeed = 0.22;

  const hudWidth = () => (W > 760 ? Math.min(330, W * 0.24) : 0);
  function homeDistance() {
    const vf = THREE.MathUtils.degToRad(baseFov() / 2);
    const tanH = Math.tan(vf) * ((W - hudWidth()) / H);
    const fitR = portrait() ? 21 : 39;
    return clamp(fitR / tanH, 44, 150);
  }
  const HOME_EL = 0.42;
  function homePose(azimuth) {
    const d = homeDistance();
    return new THREE.Vector3(Math.sin(azimuth) * Math.cos(HOME_EL) * d, Math.sin(HOME_EL) * d, Math.cos(azimuth) * Math.cos(HOME_EL) * d);
  }
  function overviewLimits() {
    controls.minDistance = 9;
    controls.maxDistance = homeDistance() * 1.9;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI * 0.64;
  }
  function focusLimits(b) {
    const r = Math.max(b.r, b.ring || 0);
    controls.minDistance = Math.max(r * 1.8, b.r + 0.4);
    controls.maxDistance = b.kind === 'star' ? 60 : Math.max(r * 18, 12);
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI - 0.05;
  }

  /* ---------------- post-processing (desktop tier) ---------------- */
  let composer = null;
  let bloom = null;
  let warpPass = null;
  function buildComposer() {
    const pr = renderer.getPixelRatio();
    const rt = new THREE.WebGLRenderTarget(W * pr, H * pr, { type: THREE.HalfFloatType, samples: soft ? 0 : 4 });
    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(pr);
    composer.setSize(W, H);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.5, 0.82);
    composer.addPass(bloom);
    warpPass = new ShaderPass(G.WARP_PASS);
    warpPass.uniforms.uCenter.value = new THREE.Vector2(0.5, 0.5);
    composer.addPass(warpPass);
    composer.addPass(new OutputPass());
  }
  if (!LOW) {
    try { buildComposer(); } catch (e) { composer = null; }
  }

  /* ---------------- DOM: tags, panel, HUD ---------------- */
  const $ = (s) => document.querySelector(s);
  const tagsEl = $('#tags');
  const dossier = $('#dossier');
  const veil = $('#veil');
  const statusEl = $('#status');
  const liveEl = $('#live');
  const rRange = $('#r-range');
  const rAz = $('#r-az');
  const rEl = $('#r-el');
  const hint = $('#hint');
  const pauseBtn = $('#pause');
  const sheetToggle = $('#sheet-toggle');
  const catalogue = $('#worlds');
  const articles = new Map([...document.querySelectorAll('.world[data-world]')].map((a) => [a.dataset.world, a]));
  const listButtons = [...document.querySelectorAll('[data-go]')];
  const order = listButtons.map((b) => b.dataset.go).filter((id, i, a) => a.indexOf(id) === i && bodies.has(id));

  if (coarse) hint.textContent = 'Drag to orbit · Pinch to zoom · Tap a world';

  function makeTag(b, cls) {
    const el = document.createElement('div');
    el.className = `tag ${cls}`;
    el.style.setProperty('--hue', b.hue);
    el.innerHTML = '<i></i><b></b><em></em>';
    el.querySelector('b').textContent = b.name;
    el.querySelector('em').textContent = b.metric || '';
    el.querySelector('b').addEventListener('click', () => go(b.id));
    el.querySelector('b').addEventListener('pointerenter', () => setHot(b.id, 'tag'));
    el.querySelector('b').addEventListener('pointerleave', () => setHot(null, 'tag'));
    tagsEl.appendChild(el);
    return el;
  }
  for (const b of bodies.values()) {
    b.tag = makeTag(b, b.kind);
    b.tagOn = true;
  }
  const moonTags = [];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.className = 'mtag off';
    tagsEl.appendChild(el);
    moonTags.push({ el, on: false });
  }

  /* ---------------- state ---------------- */
  let mode = 'intro';
  let focusId = null;
  let flight = null;
  let warp = 0;
  let travel = 0;
  const streakDir = new THREE.Vector3(0, 0, -1);
  const lookTarget = new THREE.Vector3();
  const lastFocusPos = new THREE.Vector3();
  let hot = null;
  let hotSource = null;
  let paused = false;
  let lastInteract = -1e9;
  let dragging = false;
  let returnFocusTo = null;
  let shiftX = 0;
  let shiftY = 0;
  let shiftTX = 0;
  let shiftTY = 0;
  let clockT = 0;

  function setStatus(text, announce) {
    statusEl.textContent = text;
    if (announce) liveEl.textContent = announce;
  }

  function setHot(id, source) {
    if (id === null && source && hotSource && source !== hotSource) return;
    if (hot === id) return;
    if (hot && bodies.has(hot)) {
      const b = bodies.get(hot);
      b.hoverTarget = 0;
      b.tag.classList.remove('hot');
    }
    listButtons.forEach((btn) => btn.classList.toggle('hot', btn.dataset.go === id));
    hot = id;
    hotSource = id ? source : null;
    if (id && bodies.has(id)) {
      const b = bodies.get(id);
      b.hoverTarget = 1;
      b.tag.classList.add('hot');
    }
    canvas.style.cursor = id && source === 'canvas' ? 'pointer' : '';
  }

  /* ---------------- flights ---------------- */
  function focusOffset(b) {
    const P = b.pos;
    let away;
    if (b.kind === 'star') away = v3.copy(camera.position).normalize().clone();
    else away = P.clone().normalize();
    const side = new THREE.Vector3().crossVectors(UP, away);
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    if (side.dot(v3.copy(camera.position).sub(P)) < 0) side.negate();
    let dir;
    if (b.kind === 'star') dir = away.clone().multiplyScalar(1).addScaledVector(UP, 0.35).normalize();
    else dir = side.clone().addScaledVector(away, -0.42).addScaledVector(UP, 0.34).normalize();
    const reach = Math.max(b.r, (b.ring || 0) * 0.82);
    let dist;
    if (b.kind === 'star') dist = STAR.r * (portrait() ? 7.5 : 5.6);
    else if (b.kind === 'comet') dist = portrait() ? 9 : 7;
    else if (b.kind === 'minor') dist = b.r * (portrait() ? 9 : 7);
    else dist = reach * (portrait() ? 6.4 : 4.6);
    return dir.multiplyScalar(dist);
  }

  function fly({ body = null, homePos = null, dur, power = 1, onEnd }) {
    const fromPos = camera.position.clone();
    const dest = body ? body.pos.clone().add(body.__offset) : homePos;
    const dist = fromPos.distanceTo(dest);
    flight = {
      t: 0,
      dur: dur || 1.25 + clamp(dist / 70, 0, 1) * 1.0,
      fromPos,
      fromTarget: controls.target.clone(),
      body, homePos,
      power: power * clamp(dist / 40, 0.45, 1),
      arc: clamp(dist * 0.12, 0, 9),
      prev: fromPos.clone(),
      panel: false,
      onEnd,
    };
    mode = 'flying';
    controls.enabled = false;
    root.classList.add('is-flying');
  }

  function updateFlight(dt) {
    const f = flight;
    f.t = Math.min(1, f.t + dt / f.dur);
    const t = f.t;
    const P = f.body ? f.body.pos : ORIGIN;
    const dest = f.body ? v3.copy(P).add(f.body.__offset) : f.homePos;
    const e = easeInOutQuint(t);
    camera.position.lerpVectors(f.fromPos, dest, e);
    camera.position.y += Math.sin(Math.PI * e) * f.arc;
    lookTarget.lerpVectors(f.fromTarget, P, easeOutCubic(Math.min(1, t * 1.7)));
    camera.lookAt(lookTarget);
    warp = Math.pow(Math.sin(Math.PI * t), 2) * f.power;
    const vel = v3.subVectors(camera.position, f.prev);
    if (vel.lengthSq() > 1e-7) streakDir.lerp(vel.normalize(), 0.35).normalize();
    f.prev.copy(camera.position);
    if (f.body && !f.panel && t > 0.56) { f.panel = true; openPanel(); }
    if (t >= 1) {
      flight = null;
      warp = 0;
      root.classList.remove('is-flying');
      controls.target.copy(P);
      controls.enabled = true;
      if (f.body) { focusLimits(f.body); lastFocusPos.copy(P); mode = 'focused'; }
      else { overviewLimits(); mode = 'overview'; }
      controls.update();
      lastInteract = clockT;
      f.onEnd && f.onEnd();
    }
  }

  function cut(apply) {
    veil.classList.add('on');
    setTimeout(() => {
      apply();
      requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove('on')));
    }, 230);
  }

  /* ---------------- panel ---------------- */
  function markCurrent(id) {
    listButtons.forEach((x) => { if (x.dataset.go === id) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
  }
  function activateArticle(id) {
    articles.forEach((a, key) => a.classList.toggle('on', key === id));
    markCurrent(id);
    const i = order.indexOf(id);
    const prev = bodies.get(order[(i - 1 + order.length) % order.length]);
    const next = bodies.get(order[(i + 1) % order.length]);
    $('#prev').setAttribute('aria-label', `Previous: ${displayName(prev)}`);
    $('#next').setAttribute('aria-label', `Next: ${displayName(next)}`);
    $('#dossier-where').textContent = displayName(bodies.get(id));
  }
  function displayName(b) {
    if (!b) return '';
    if (b.kind === 'comet') return b.found ? COMET.found : COMET.name;
    return b.name;
  }
  function openPanel() {
    dossier.classList.add('open');
    dossier.scrollTop = 0;
    const art = articles.get(focusId);
    if (art) {
      art.parentElement.scrollTop = 0;
      art.focus({ preventScroll: true });
      if (!REDUCED) art.querySelectorAll('[data-scramble]').forEach(scramble);
    }
    requestAnimationFrame(updateShiftTarget);
  }
  function closePanel() {
    dossier.classList.remove('open');
    updateShiftTarget();
  }
  function updateShiftTarget() {
    if (!dossier.classList.contains('open')) { shiftTX = focusId ? 0 : -hudWidth() * 0.5; shiftTY = 0; return; }
    const r = dossier.getBoundingClientRect();
    if (W <= 760) { shiftTX = 0; shiftTY = Math.min(r.height, H * 0.62) * 0.5; }
    else { shiftTX = (W - r.left) * 0.5; shiftTY = 0; }
  }
  function scramble(el) {
    const final = el.textContent;
    const chars = [...final];
    const t0 = performance.now();
    const dur = 760;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = chars.map((c, i) => (/\d/.test(c) && i / chars.length >= k ? String(Math.floor(Math.random() * 10)) : c)).join('');
      if (k < 1) requestAnimationFrame(step);
      else el.textContent = final;
    };
    requestAnimationFrame(step);
  }

  /* ---------------- go / home ---------------- */
  function go(id, opts = {}) {
    const b = bodies.get(id);
    if (!b) return;
    if (focusId === id && mode !== 'overview') return;
    if (mode === 'intro' && flight) { flight = null; warp = 0; root.classList.remove('is-flying'); }
    const fromOverview = !focusId;
    if (fromOverview) returnFocusTo = opts.from || null;
    focusId = id;
    setHot(null);
    setSheet(false);
    if (b.kind === 'comet' && !b.found) discoverComet();
    closePanel();
    activateArticle(id);
    root.classList.add('is-focus');
    setStatus(`In transit · ${displayName(b)}`, `Travelling to ${displayName(b)}`);
    b.__offset = focusOffset(b);
    const landed = () => {
      setStatus(`In orbit · ${displayName(b)}`);
      showMoonTags(b);
    };
    hideMoonTags();
    try {
      const url = `${location.pathname}${location.search}#${id}`;
      if (fromOverview && !opts.noHistory) history.pushState({ id }, '', url);
      else history.replaceState({ id }, '', url);
    } catch (e) { /* file:// or sandbox */ }
    if (REDUCED || opts.instant) {
      cut(() => {
        flight = null;
        warp = 0;
        camera.position.copy(b.pos).add(b.__offset);
        controls.target.copy(b.pos);
        lastFocusPos.copy(b.pos);
        focusLimits(b);
        controls.enabled = true;
        controls.update();
        mode = 'focused';
        root.classList.remove('is-flying');
        openPanel();
        landed();
      });
    } else {
      fly({ body: b, onEnd: landed });
    }
  }

  function goHome(opts = {}) {
    if (!focusId) return;
    const b = bodies.get(focusId);
    focusId = null;
    markCurrent(null);
    closePanel();
    updateShiftTarget();
    hideMoonTags();
    root.classList.remove('is-focus');
    setStatus('System view', 'Back to the system view');
    const az = Math.atan2(camera.position.x, camera.position.z);
    const homePos = homePose(az);
    if (!opts.noHistory) {
      try { history.replaceState(null, '', `${location.pathname}${location.search}`); } catch (e) { /* ignore */ }
    }
    const back = returnFocusTo || listButtons.find((x) => x.dataset.go === b.id);
    if (back && (dossier.contains(document.activeElement) || document.activeElement === document.body)) {
      back.focus({ preventScroll: true });
    }
    returnFocusTo = null;
    if (REDUCED) {
      cut(() => {
        camera.position.copy(homePos);
        controls.target.set(0, 0, 0);
        overviewLimits();
        controls.enabled = true;
        controls.update();
        mode = 'overview';
      });
    } else {
      fly({ homePos, dur: 1.9, power: 0.9 });
    }
  }

  function discoverComet() {
    comet.found = true;
    comet.name = COMET.found;
    comet.metric = 'co-authored book';
    comet.tag.querySelector('b').textContent = COMET.found;
    comet.tag.querySelector('em').textContent = comet.metric;
    listButtons.filter((x) => x.dataset.go === 'comet').forEach((x) => x.classList.add('found'));
  }

  /* ---------------- moon labels ---------------- */
  let moonBody = null;
  function showMoonTags(b) {
    moonBody = b;
    moonTags.forEach((m, i) => {
      const moon = b.moons[i];
      if (moon) { m.el.textContent = moon.name; m.el.style.setProperty('--hue', b.hue); }
    });
  }
  function hideMoonTags() {
    moonBody = null;
    moonTags.forEach((m) => { if (m.on) { m.el.classList.add('off'); m.on = false; } });
  }

  /* ---------------- input ---------------- */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let pointerDirty = false;
  let pointerMouse = false;
  let px = 0;
  let py = 0;
  let down = null;

  function pick(cx, cy) {
    ndc.set((cx / W) * 2 - 1, -(cy / H) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitList, false);
    if (!hits.length) return null;
    // prefer the smallest body among overlapping hit spheres near the front
    const first = hits[0];
    return first.object.userData.id;
  }

  canvas.addEventListener('pointermove', (e) => {
    pointerMouse = e.pointerType === 'mouse';
    px = (e.clientX / W) * 2 - 1;
    py = -(e.clientY / H) * 2 + 1;
    pointerDirty = true;
  });
  canvas.addEventListener('pointerleave', () => setHot(null, 'canvas'));
  canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  canvas.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const dt = performance.now() - down.t;
    down = null;
    if (moved < 7 && dt < 550 && mode !== 'flying') {
      const id = pick(e.clientX, e.clientY);
      if (id) go(id);
    }
  });
  controls.addEventListener('start', () => { dragging = true; lastInteract = clockT; root.classList.add('touched'); });
  controls.addEventListener('end', () => { dragging = false; lastInteract = clockT; });

  listButtons.forEach((btn) => {
    btn.addEventListener('click', () => go(btn.dataset.go, { from: btn }));
    btn.addEventListener('pointerenter', () => setHot(btn.dataset.go, 'list'));
    btn.addEventListener('pointerleave', () => setHot(null, 'list'));
    btn.addEventListener('focus', () => { if (mode !== 'flying') setHot(btn.dataset.go, 'list'); });
    btn.addEventListener('blur', () => setHot(null, 'list'));
  });
  $('#back').addEventListener('click', () => goHome());
  const stepTo = (d) => {
    const i = order.indexOf(focusId);
    go(order[(i + d + order.length) % order.length]);
  };
  $('#prev').addEventListener('click', () => stepTo(-1));
  $('#next').addEventListener('click', () => stepTo(1));

  let sheetOpen = false;
  function setSheet(open) {
    sheetOpen = open;
    catalogue.classList.toggle('open', open);
    sheetToggle.setAttribute('aria-expanded', String(open));
  }
  sheetToggle.addEventListener('click', () => setSheet(!sheetOpen));

  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.querySelector('span').textContent = paused ? 'Resume motion' : 'Pause motion';
  });

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (sheetOpen) { setSheet(false); sheetToggle.focus(); return; }
      if (focusId) { e.preventDefault(); goHome(); }
    }
  });

  addEventListener('popstate', () => {
    const id = location.hash.slice(1);
    if (id && bodies.has(id)) go(id, { noHistory: true });
    else if (focusId) goHome({ noHistory: true });
  });

  /* ---------------- resize ---------------- */
  function onResize() {
    W = innerWidth;
    H = innerHeight;
    renderer.setPixelRatio(DPR());
    renderer.setSize(W, H);
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(W, H); }
    camera.aspect = W / H;
    camera.fov = baseFov();
    camera.updateProjectionMatrix();
    if (mode === 'overview') overviewLimits();
    updateShiftTarget();
  }
  addEventListener('resize', onResize);

  /* ---------------- per-frame ---------------- */
  const proj = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  let readoutAcc = 0;

  function place(el, world, radius, occlude, below) {
    proj.copy(world).project(camera);
    let vis = proj.z < 1 && proj.z > -1 && Math.abs(proj.x) < 1.1 && Math.abs(proj.y) < 1.1;
    if (vis && occlude) {
      // hide if the star sits in front of it
      const toB = v3.copy(world).sub(camera.position);
      const dB = toB.length();
      toB.divideScalar(dB);
      const tS = -camera.position.dot(toB);
      if (tS > 0 && tS < dB) {
        const miss = fwd.copy(camera.position).addScaledVector(toB, tS).length();
        if (miss < STAR.r * 1.05) vis = false;
      }
    }
    if (!vis) return false;
    const x = (proj.x * 0.5 + 0.5) * W;
    const y = (-proj.y * 0.5 + 0.5) * H;
    const dist = camera.position.distanceTo(world);
    const pr = (radius / (dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * (H / 2);
    el.style.transform = below
      ? `translate3d(${x.toFixed(1)}px,${(y + pr * 1.25 + 6).toFixed(1)}px,0) translateX(-50%)`
      : `translate3d(${(x + pr * 0.74 + 3).toFixed(1)}px,${(y - pr * 0.74 - 3).toFixed(1)}px,0)`;
    return true;
  }
  function setOn(obj, on) {
    if (obj.tagOn === on) return;
    obj.tagOn = on;
    obj.tag.classList.toggle('off', !on);
  }

  function frame(dt, realDt = dt) {
    clockT += dt;
    const motion = paused ? 0 : 1;
    const orbitRate = REDUCED ? 0.12 : 1;
    const dtSim = dt * motion * orbitRate;
    uTime.value += dt * motion * (REDUCED ? 0.35 : 1);

    // orbits
    for (const b of bodies.values()) {
      if (b.kind === 'planet' || b.kind === 'minor') {
        b.o.theta += b.o.w * dtSim;
        orbitPos(b.o, b.o.theta, b.pivot.position);
        b.mesh.rotation.y += b.cfg.spin * dtSim * 1.2;
        if (b.line) b.line.material.uniforms.uPhase.value = (((b.o.theta % TAU) + TAU) % TAU) / TAU;
        if (b.moonMesh) {
          b.moons.forEach((m, i) => {
            m.phase += m.w * dtSim;
            dummy.position.set(Math.cos(m.phase) * m.rad, 0, Math.sin(m.phase) * m.rad);
            dummy.position.applyAxisAngle(XAXIS, m.inc);
            dummy.scale.setScalar(m.size);
            dummy.rotation.set(0, m.phase, 0);
            dummy.updateMatrix();
            b.moonMesh.setMatrixAt(i, dummy.matrix);
            m.world.copy(dummy.position).add(b.pivot.position);
          });
          b.moonMesh.instanceMatrix.needsUpdate = true;
        }
      }
      b.hover = damp(b.hover, b.hoverTarget, 10, dt);
      b.uHover.value = b.hover;
      if (b.line) {
        const u = b.line.material.uniforms;
        u.uHover.value = b.hover;
        u.uDim.value = damp(u.uDim.value, focusId && focusId !== b.id ? 0.45 : 1, 4, dt);
      }
    }
    belt.rotation.y -= K * Math.pow(37, -1.5) * dtSim;
    updateComet(dtSim);

    // camera
    if (mode === 'flying' || (mode === 'intro' && flight)) {
      updateFlight(realDt);
    } else {
      if (mode === 'focused' && focusId) {
        const b = bodies.get(focusId);
        v3.subVectors(b.pos, lastFocusPos);
        camera.position.add(v3);
        controls.target.add(v3);
        lastFocusPos.copy(b.pos);
      }
      controls.autoRotate = !REDUCED && !paused && !dragging && clockT - lastInteract > 9;
      controls.autoRotateSpeed = mode === 'focused' ? 0.5 : 0.22;
      controls.update(dt);
    }

    // FOV kick and view offset for the panel
    camera.fov = baseFov() + 30 * warp;
    shiftX = damp(shiftX, shiftTX, 5, dt);
    shiftY = damp(shiftY, shiftTY, 5, dt);
    if (Math.abs(shiftX) > 0.5 || Math.abs(shiftY) > 0.5) camera.setViewOffset(W, H, shiftX, shiftY, W, H);
    else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix();

    // billboards face the camera
    for (const bb of billboards) bb.quaternion.copy(camera.quaternion);
    // the wide halo reads as glare from afar and as a wash up close: fade it in
    const camR = camera.position.length();
    haloMesh.material.uniforms.uIntensity.value = haloMesh.userData.base * clamp((camR - 8) / 34, 0.18, 1);
    coronaMesh.material.uniforms.uIntensity.value = coronaMesh.userData.base * clamp((camR - 6) / 26, 0.3, 1);

    // parallax: deeper layers barely move, near layer follows the pointer
    for (const L of layers) {
      const k = L.userData.par;
      L.rotation.y = damp(L.rotation.y, px * k, 2.5, dt);
      L.rotation.x = damp(L.rotation.x, -py * k * 0.6, 2.5, dt);
    }

    // warp streaks
    streak.visible = warp > 0.004;
    if (streak.visible) {
      travel += dt * (40 + 220 * warp);
      streak.position.copy(camera.position);
      const u = streak.material.uniforms;
      u.uDir.value.copy(streakDir);
      u.uWarp.value = warp;
      u.uTravel.value = travel;
    }

    // hover picking (mouse only, not while dragging)
    if (pointerDirty && pointerMouse && !dragging && mode !== 'flying' && !(mode === 'intro' && flight)) {
      pointerDirty = false;
      const id = pick((px * 0.5 + 0.5) * W, (-py * 0.5 + 0.5) * H);
      if (id) setHot(id, 'canvas');
      else if (hotSource === 'canvas') setHot(null, 'canvas');
    }

    // labels
    const showTags = mode === 'overview' || (mode === 'intro' && !flight);
    for (const b of bodies.values()) {
      const on = showTags && place(b.tag, b.pos, b.r * (b.kind === 'planet' && b.ring ? 1.3 : 1), b.kind !== 'star', b.kind === 'star');
      setOn(b, on);
    }
    moonTags.forEach((m, i) => {
      const moon = moonBody && mode === 'focused' ? moonBody.moons[i] : null;
      const on = !!moon && place(m.el, moon.world, moon.size, true);
      if (on !== m.on) { m.on = on; m.el.classList.toggle('off', !on); }
    });

    // readout
    readoutAcc += dt;
    if (readoutAcc > 0.12) {
      readoutAcc = 0;
      const off = v3.subVectors(camera.position, controls.target);
      const r = off.length();
      const az = (THREE.MathUtils.radToDeg(Math.atan2(off.x, off.z)) + 360) % 360;
      const el = THREE.MathUtils.radToDeg(Math.asin(clamp(off.y / r, -1, 1)));
      rRange.textContent = r.toFixed(1);
      rAz.textContent = `${az.toFixed(0).padStart(3, '0')}°`;
      rEl.textContent = `${el >= 0 ? '+' : '−'}${Math.abs(el).toFixed(0).padStart(2, '0')}°`;
    }

    // render
    if (composer) {
      fwd.set(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(10).add(camera.position).project(camera);
      warpPass.uniforms.uWarp.value = warp;
      warpPass.uniforms.uCenter.value.set(fwd.x * 0.5 + 0.5, fwd.y * 0.5 + 0.5);
      warpPass.uniforms.uAspect.value = W / H;
      bloom.strength = 0.55 + warp * 0.45;
      composer.render(dt);
    } else {
      renderer.render(scene, camera);
    }
  }

  /* ---------------- adaptive quality ---------------- */
  let perfFrames = 0;
  let perfTime = 0;
  let perfDone = forced === 'high' || LOW;
  function watchPerf(dt) {
    if (perfDone) return;
    perfFrames++;
    if (perfFrames < 40) return;
    perfTime += dt;
    if (perfFrames >= 160) {
      perfDone = true;
      const avg = perfTime / 120;
      if (avg > 1 / 30) {
        composer = null;
        renderer.setPixelRatio(1);
        renderer.setSize(W, H);
        root.classList.add('lite');
      }
    }
  }

  /* ---------------- loop, visibility ---------------- */
  const clock = new THREE.Clock();
  let raf = 0;
  let running = false;
  function loop() {
    raf = requestAnimationFrame(loop);
    const raw = clock.getDelta();
    const dt = Math.min(raw, 1 / 20);
    watchPerf(dt);
    // flights run on wall-clock time so a slow device still lands on schedule
    frame(dt, Math.min(raw, 0.5));
  }
  function run() {
    if (running) return;
    running = true;
    clock.getDelta();
    loop();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); running = false; }
    else run();
  });

  /* ---------------- opening ---------------- */
  overviewLimits();
  updateShiftTarget();
  shiftX = shiftTX;
  const az0 = 0.62;
  const home = homePose(az0);
  const initial = location.hash.slice(1);
  controls.target.set(0, 0, 0);
  if (REDUCED || (initial && bodies.has(initial))) {
    camera.position.copy(home);
    camera.lookAt(ORIGIN);
    controls.update();
    mode = 'overview';
    root.classList.add('arrived');
    if (initial && bodies.has(initial)) {
      returnFocusTo = listButtons.find((x) => x.dataset.go === initial) || null;
      setTimeout(() => go(initial, { noHistory: true }), REDUCED ? 0 : 450);
    }
  } else {
    // arrive from deep space at the edge of the system
    camera.position.copy(home).multiplyScalar(3.6).add(new THREE.Vector3(-30, 70, 0));
    camera.lookAt(ORIGIN);
    fly({ homePos: home, dur: 3.1, power: 1, onEnd: () => root.classList.add('arrived') });
    mode = 'intro';
  }
  setStatus('System view');

  if (!document.hidden) run();
  root.classList.add('gl-ready');
  if (soft) root.classList.add('soft');
  window.__cosmos = { bodies, go, goHome, get mode() { return mode; }, get warp() { return warp; }, LOW, soft, renderer };
}
