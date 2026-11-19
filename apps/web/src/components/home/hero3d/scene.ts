// The homepage's first picture, in 3D: a real NCERT book lies open on a desk at the page about resistors in series.
// A pencil line sweeps across the right-hand page and behind it the page is alive: the real recording of that lesson
// plays on the paper. The view leans a little with the pointer or the phone's tilt, and rises as the reader scrolls.
//
// Built from the shared toolkit (three/). This file pulls in three.js: it is loaded with import() only after the first
// paint, and only on a device that can draw it (see Hero.tsx). Its first frame is the same picture as the still that
// stands in for it until then (public/home/hero-3d-*.webp, made from this file with ?still).
import { CanvasTexture, ConeGeometry, CylinderGeometry, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial, Vector3, Vector4, VideoTexture } from 'three';
import { BoxBatch } from '../../../three/boxes';
import { BookModel } from '../../../three/book/model';
import { BOARD, INSIDE, OVERHANG, SKIN, type BookLook } from '../../../three/book/layout';
import { drawSkin } from '../../../three/book/skin';
import { clamp, ease, follow, lerp } from '../../../three/motion';
import { PATTERN, paperMaterial } from '../../../three/paper';
import { makeCanvas } from '../../../three/pencil';
import { PictureLoader, type Picture } from '../../../three/pictures';
import { createStage, type Stage } from '../../../three/stage';
import type { Tier } from '../../../three/support';
import { earthOf, mixRgb, rgb, type Rgb } from '../../../three/theme';

/** The spread the lesson was recorded on: Science, class 10, chapter 11 (Electricity), pages 183 and 184. */
const PAGES = '/api/lib/files/books/jesc1/ch11/';
const LEFT = 'p013', RIGHT = 'p014';
const BOOK = { w: 0.2, h: 0.2 / 0.734, t: 0.034 };
/** The part of the recording that is the page (below the app's bar, above the tutor's words), as shares of its frame. */
const CLIP = { top: 0.06, bottom: 0.86 };
/** Where the recorded page lies on the printed one, as shares of the page (left, top, right, bottom). */
const ON_PAGE = [0.035, 0.035, 0.965, 0.9] as const;

export type HeroScene = {
  /** 0 at the top of the page, 1 when the hero has scrolled away */
  setScroll(k: number): void;
  /** where the pointer is over the picture, -1..1 each way (0, 0: the middle) */
  setPointer(x: number, y: number): void;
  /** the picture is on screen and may move (false: it holds still and the recording pauses) */
  setAwake(on: boolean): void;
  dispose(): void;
};
export type HeroOptions = {
  tier: Tier; still: boolean; onReady(): void; onLost(): void;
  /** the book starts closed, wearing its real cover, and opens when it comes into view (the closing call) */
  opening?: boolean;
};

const WIPE_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// the recording, shown behind a pencil line that sweeps from the left; the uv is cropped to the page in the frame
const WIPE_FRAG = /* glsl */ `
uniform sampler2D map;
uniform float uWipe;
uniform vec3 uPencil;
uniform vec4 uCrop;
varying vec2 vUv;
void main() {
  vec2 uv = vec2(mix(uCrop.x, uCrop.z, vUv.x), mix(uCrop.y, uCrop.w, vUv.y));
  vec3 col = texture2D(map, uv).rgb;
  float edge = uWipe * 1.12 - 0.06 + sin(vUv.y * 23.0) * 0.006;   // the line wanders a little, like a hand
  float shown = 1.0 - smoothstep(edge - 0.012, edge, vUv.x);
  float line = (1.0 - smoothstep(0.0, 0.006, abs(vUv.x - edge))) * step(0.001, uWipe) * step(uWipe, 0.999);
  gl_FragColor = vec4(mix(col, uPencil, line * 0.85), max(shown, line));
}`;

export function mountHero(host: HTMLElement, o: HeroOptions): HeroScene {
  const stage: Stage = createStage(host, { tier: o.tier, fov: 30, touch: 'pan-y', onLost: o.onLost });
  const { scene, camera, shared } = stage;
  const t = stage.theme;
  const earth = earthOf(t), deep = rgb(t.paperDeep), pencil = rgb(t.pencil);
  const stain = (k: number, dark: number): Rgb => mixRgb(mixRgb(deep, earth, k), pencil, dark);
  const disposers: (() => void)[] = [];

  // ---- the desk, the book's shadow on it, a pencil beside it
  const desk = new BoxBatch(shared);
  desk.add({ at: [0, -0.02, 0], size: [4, 0.04, 3], color: stain(0.38, 0.06), style: PATTERN.grain });
  const deskMesh = desk.build();
  scene.add(deskMesh.mesh);
  disposers.push(deskMesh.dispose);
  const shade = new BoxBatch(shared, { flat: true, transparent: true, shaded: false });
  shade.add({ at: [0.006, 0.0008, 0.012], size: [BOOK.w * 2 + 0.07, BOOK.h + 0.07, 1], rx: -Math.PI / 2, color: pencil, style: PATTERN.soft });
  const shadeMesh = shade.build(); shadeMesh.mesh.renderOrder = 1;
  scene.add(shadeMesh.mesh);
  disposers.push(shadeMesh.dispose);

  const pencilGroup = new Group();
  {
    const body = new CylinderGeometry(0.0042, 0.0042, 0.16, 6), tip = new ConeGeometry(0.0042, 0.016, 6), lead = new ConeGeometry(0.0014, 0.005, 6);
    const yellow = paperMaterial({ shared, color: mixRgb(rgb(t.postit), earth, 0.35) });
    const wood = paperMaterial({ shared, color: stain(0.2, 0) }), graphite = paperMaterial({ shared, color: pencil });
    const a = new Mesh(body, yellow), b = new Mesh(tip, wood), c = new Mesh(lead, graphite);
    b.position.y = 0.088; c.position.y = 0.0945;
    pencilGroup.add(a, b, c);
    pencilGroup.rotation.set(Math.PI / 2, 0, -0.5);
    pencilGroup.position.set(BOOK.w + 0.075, 0.0042, 0.02);
    scene.add(pencilGroup);
    disposers.push(() => { body.dispose(); tip.dispose(); lead.dispose(); yellow.dispose(); wood.dispose(); graphite.dispose(); });
  }

  // ---- the book, open at the spread. Its own space: spine foot at the origin, pages facing +z; laid on its back.
  const book = new BookModel(shared, 0);
  book.setBook(BOOK);
  book.setSkin(null, rgb('#feb018')); // the cover's own yellow shows only on the edges of its boards
  book.setInside(null, rgb(t.white));
  book.setOpen(o.opening ? 0 : 1);
  const lie = new Group();
  lie.rotation.x = -Math.PI / 2;
  lie.position.set(0, 0, BOOK.h / 2);
  lie.add(book.group);
  const spread = new Group();
  spread.rotation.y = -0.1;
  spread.add(lie);
  scene.add(spread);
  // the cover of a real book lies a little raised when it is open flat on a desk; the toolkit opens it to 164 degrees
  disposers.push(() => book.dispose());

  // ---- the living page: the recording over the printed right-hand page
  const pw = BOOK.w - OVERHANG - BOARD, ph = BOOK.h - 2 * OVERHANG;
  const video = document.createElement('video');
  video.src = '/home/hero.mp4'; video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto'; video.crossOrigin = 'anonymous';
  video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
  const vtex = new VideoTexture(video);
  vtex.minFilter = LinearFilter; vtex.magFilter = LinearFilter; vtex.generateMipmaps = false;
  const wipe = new ShaderMaterial({
    vertexShader: WIPE_VERT, fragmentShader: WIPE_FRAG, transparent: true, depthWrite: false,
    uniforms: { map: { value: vtex }, uWipe: { value: 0 }, uPencil: shared.uPencil, uCrop: { value: new Vector4(0, 1 - CLIP.bottom, 1, 1 - CLIP.top) } },
  });
  const [l, tp, r, bt] = ON_PAGE, liveW = pw * (r - l), liveH = ph * (bt - tp);
  const live = new Mesh(new PlaneGeometry(liveW, liveH), wipe);
  live.position.set(BOARD + pw * (l + r) / 2, OVERHANG + ph * (1 - (tp + bt) / 2), BOOK.t / 2 - BOARD + 0.0007);
  live.renderOrder = 2;
  live.visible = false;
  book.group.add(live);
  disposers.push(() => { live.geometry.dispose(); wipe.dispose(); vtex.dispose(); video.pause(); video.removeAttribute('src'); video.load(); });

  // ---- the printed spread, painted on the inside picture (the inside of the cover is the left-hand page here)
  const pictures = new PictureLoader(2);
  disposers.push(() => pictures.dispose());
  const insideCanvas = makeCanvas(8, 8);
  let insideTex: CanvasTexture | null = null;
  const paintSpread = (left: Picture | null, right: Picture | null) => {
    const k = 2.4;
    insideCanvas.width = Math.round(INSIDE.W * k); insideCanvas.height = Math.round(INSIDE.H * k);
    const ctx = insideCanvas.getContext('2d')!;
    ctx.fillStyle = t.white; ctx.fillRect(0, 0, insideCanvas.width, insideCanvas.height);
    ctx.imageSmoothingQuality = 'high';
    const put = (pic: Picture | null, r: { x: number; y: number; w: number; h: number }, gutterLeft: boolean) => {
      if (pic) ctx.drawImage(pic, r.x * k, r.y * k, r.w * k, r.h * k);
      // the page curves into the gutter: a little shade along the spine side
      const x0 = gutterLeft ? r.x * k : (r.x + r.w) * k, x1 = gutterLeft ? (r.x + r.w * 0.1) * k : (r.x + r.w * 0.9) * k;
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, `rgba(${pencil.map((v) => Math.round(v * 255)).join(',')},0.2)`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(r.x * k, r.y * k, r.w * k, r.h * k);
    };
    put(left, INSIDE.endpaper, false);
    put(right, INSIDE.page, true);
    insideTex?.dispose();
    insideTex = new CanvasTexture(insideCanvas);
    insideTex.generateMipmaps = true; insideTex.minFilter = LinearMipmapLinearFilter; insideTex.magFilter = LinearFilter;
    insideTex.anisotropy = Math.min(8, stage.renderer.capabilities.getMaxAnisotropy());
    book.setInside(insideTex, rgb(t.white));
    stage.loop.invalidate();
  };
  disposers.push(() => insideTex?.dispose());

  // ---- the eye
  const view = { scroll: 0, px: 0, py: 0, tx: 0, ty: 0, time: 0 };
  const target = new Vector3(0.012, 0, 0.012), eye = new Vector3();
  const place = () => {
    const s = ease.inOut(clamp(view.scroll));
    const elev = (o.opening ? 1.12 : lerp(0.95, 1.2, s)) + view.py * 0.05 + Math.sin(view.time * 0.6) * 0.006;
    const az = -0.06 + view.px * 0.08 + Math.sin(view.time * 0.37) * 0.008;
    const dist = o.opening ? 0.66 : lerp(0.72, 0.62, s);
    eye.set(Math.sin(az) * Math.cos(elev) * dist, Math.sin(elev) * dist, Math.cos(az) * Math.cos(elev) * dist).add(target);
    camera.position.copy(eye);
    camera.lookAt(target.x, target.y - s * 0.02, target.z - s * 0.03);
    shared.uFog.value.set(dist * 1.15, dist * 2.6, 0.55);
    shared.uPool.value.set(0, 0, 0.6, 1);
  };
  place();
  stage.onResize.add(() => { place(); stage.loop.invalidate(); });

  // ---- time: the sweep, the recording, the drift
  let awake = false, ready = false, disposed = false, wiping = 0, opened = o.opening ? 0 : 1;
  const offTick = stage.loop.add((dt) => {
    let moving = false;
    if (Math.abs(view.tx - view.px) > 0.002 || Math.abs(view.ty - view.py) > 0.002) { view.px = follow(view.px, view.tx, 5, dt); view.py = follow(view.py, view.ty, 5, dt); moving = true; }
    if (awake && !o.still) {
      view.time += dt;
      // the cover swings open, then the page comes alive
      if (opened > 0 && opened < 1) { opened = Math.min(1, opened + dt / 1.3); book.setOpen(ease.inOut(opened)); if (opened >= 1) startLive(); }
      if (wiping > 0 && wiping < 1) { wiping = Math.min(1, wiping + dt / 1.5); wipe.uniforms.uWipe!.value = ease.inOut(wiping); }
      moving = true;
    }
    if (moving) place();
    return moving;
  });

  // the first frame waits for both printed pages, so it is the same picture as the still
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const big = host.clientWidth * 0.36 * dpr > 360; // a page shown wider than the small picture: the large one
  const pic = (name: string) => pictures.load(`${PAGES}${name}${big ? '.jpg' : '.t.webp'}`, big ? 720 : 360).catch(() => null);
  const cover = o.opening ? pictures.load('/api/lib/files/books/jesc1/cover.jpg', 600).catch(() => null) : Promise.resolve(null);
  void Promise.all([pic(LEFT), pic(RIGHT), cover]).then(([a, b, c]) => {
    if (disposed) return;
    paintSpread(a, b);
    if (c) {
      const look: BookLook = { id: 'jesc1', title: 'Science', state: 'ready', colors: { main: '#feb018', dark: '#684b12', light: '#f2ead9' } };
      const skin = makeCanvas(8, 8);
      drawSkin(skin, { look, theme: t, cover: c, scale: Math.min(2.4, Math.max(1, c.width / SKIN.front.w)), aspect: BOOK.w / BOOK.h });
      const tex = new CanvasTexture(skin);
      tex.generateMipmaps = true; tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter;
      book.setSkin(tex, rgb('#feb018'));
      disposers.push(() => tex.dispose());
    }
    stage.renderer.compile(scene, camera);
    requestAnimationFrame(() => { if (disposed) return; ready = true; o.onReady(); if (awake) start(); });
  });
  const start = () => {
    if (o.still || !ready) return;
    if (opened === 0) { opened = 0.0001; stage.loop.invalidate(); return; }
    if (opened >= 1) startLive();
  };
  const startLive = () => {
    live.visible = true;
    void video.play().then(() => { if (!wiping) wiping = 0.0001; }, () => { /* autoplay refused: the printed page stays, as on paper */ });
    stage.loop.invalidate();
  };

  return {
    setScroll(k) { if (Math.abs(k - view.scroll) < 0.001) return; view.scroll = k; place(); stage.loop.invalidate(); },
    setPointer(x, y) { view.tx = clamp(x, -1, 1); view.ty = clamp(y, -1, 1); stage.loop.invalidate(); },
    setAwake(on) {
      if (on === awake) return;
      awake = on;
      if (on) start(); else video.pause();
      stage.loop.invalidate();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      offTick();
      for (const d of disposers.splice(0)) d();
      stage.dispose();
    },
  };
}
