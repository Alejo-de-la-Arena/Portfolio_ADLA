import { COTA_T, placeCota, type Cota } from "./elevation-geometry";

/* Isometric view of a cabinet defined in millimeters, ported from Don Teófilo's site (src/lib/iso.js and
   src/data/muebleIso.js, the hero of «Cómo trabajamos»). Same pieces, same drawing groups, same rule for the
   three hidden edges. Two changes: the view can turn around the vertical axis (yaw), so the drawing can rotate
   a little with the scroll, and the scale is fitted once for the whole range of turns, so the cabinet keeps its
   size while it turns. Model axes: x width, y depth (wall 0 → front), z height (floor 0 → up). */

export type IsoFront = { x: number; z: number; ancho: number; alto: number; frente: "cajon" } |
  { x: number; z: number; ancho: number; alto: number; frente: "puerta"; bisagra: "izquierda" | "derecha" };
export type IsoCabinet = { ancho: number; alto: number; profundidad: number; zocalo: number; luz: number; huecos: readonly IsoFront[] };
export type IsoGroup = "casco" | "oculto" | "divisiones" | "frentes" | "tiradores";

type P3 = readonly [number, number, number];

// The client's base cabinet, unchanged: a generic illustration, not a product.
const ANCHO = 1200, ALTO = 860, PROF = 580, PLACA = 18, ZOCALO = 100, CAJON = 180;
const piso = ZOCALO + PLACA;
const techo = ALTO - PLACA;
const travesano = techo - CAJON - PLACA;
const mitad = ANCHO / 2;
export const baseCabinet: IsoCabinet = {
  ancho: ANCHO, alto: ALTO, profundidad: PROF, zocalo: ZOCALO, luz: 3,
  huecos: [
    { x: PLACA, z: techo - CAJON, ancho: ANCHO - 2 * PLACA, alto: CAJON, frente: "cajon" },
    { x: PLACA, z: piso, ancho: mitad - PLACA * 1.5, alto: travesano - piso, frente: "puerta", bisagra: "izquierda" },
    { x: mitad + PLACA / 2, z: piso, ancho: mitad - PLACA * 1.5, alto: travesano - piso, frente: "puerta", bisagra: "derecha" },
  ],
};

/* At yaw 45° this is exactly the client's iso(): [(x − y)·cos30°, (x + y)·sin30° − z]. */
const A = Math.SQRT2 * Math.cos(Math.PI / 6);
const B = Math.SQRT2 * Math.sin(Math.PI / 6);
const project = (yaw: number) => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return ([x, y, z]: P3): [number, number] => [(x * c - y * s) * A, (x * s + y * c) * B - z];
};
const unit = ([x, y]: [number, number]): [number, number] => { const l = Math.hypot(x, y); return [x / l, y / l]; };
const axes = (yaw: number) => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const x = unit([c * A, s * B]), y = unit([-s * A, c * B]);
  return { x, y, z: [0, -1] as [number, number] };
};

const COTA_GAP = 14;
const EXT_FROM = 3;
const LUZ_MIN_PX = 1.75;
const r = (v: number) => Math.round(v * 2) / 2;

const rectFrente = (prof: number, x: number, z: number, w: number, h: number): P3[] =>
  [[x, prof, z], [x + w, prof, z], [x + w, prof, z + h], [x, prof, z + h], [x, prof, z]];

function pieces(def: IsoCabinet, luz: number): { g: IsoGroup; pts: P3[] }[] {
  const { ancho: W, alto: H, profundidad: D } = def;
  const out: { g: IsoGroup; pts: P3[] }[] = [];
  const seg = (g: IsoGroup, a: P3, b: P3) => out.push({ g, pts: [a, b] });
  // Carcass: the nine visible edges (top, front, side), then the three hidden ones from the back corner.
  out.push({ g: "casco", pts: [[0, 0, H], [W, 0, H], [W, D, H], [0, D, H], [0, 0, H]] });
  seg("casco", [0, D, H], [0, D, 0]);
  seg("casco", [0, D, 0], [W, D, 0]);
  seg("casco", [W, D, 0], [W, D, H]);
  seg("casco", [W, D, 0], [W, 0, 0]);
  seg("casco", [W, 0, 0], [W, 0, H]);
  seg("oculto", [0, 0, 0], [W, 0, 0]);
  seg("oculto", [0, 0, 0], [0, D, 0]);
  seg("oculto", [0, 0, 0], [0, 0, H]);
  seg("divisiones", [0, D, def.zocalo], [W, D, def.zocalo]);
  def.huecos.forEach((h) => out.push({ g: "divisiones", pts: rectFrente(D, h.x, h.z, h.ancho, h.alto) }));
  def.huecos.forEach((h) => {
    const x = h.x + luz, z = h.z + luz, w = h.ancho - 2 * luz, alto = h.alto - 2 * luz;
    out.push({ g: "frentes", pts: rectFrente(D, x, z, w, alto) });
    if (h.frente === "cajon") {
      const largo = Math.min(240, w * 0.25);
      const tz = z + alto * 0.55;
      seg("tiradores", [x + w / 2 - largo / 2, D, tz], [x + w / 2 + largo / 2, D, tz]);
    } else {
      const largo = Math.min(140, alto * 0.3);
      const tx = h.bisagra === "izquierda" ? x + w - 45 : x + 45;
      const top = z + alto - 60;
      seg("tiradores", [tx, D, top - largo], [tx, D, top]);
    }
  });
  return out;
}

type Dim = { key: "ancho" | "profundidad" | "alto"; from: P3; to: P3; along: [number, number]; out: [number, number]; mm: number };
function dims(def: IsoCabinet, yaw: number): Dim[] {
  const { ancho: W, alto: H, profundidad: D } = def;
  const e = axes(yaw);
  const neg = ([a, b]: [number, number]): [number, number] => [-a, -b];
  return [
    { key: "ancho", from: [0, D, 0], to: [W, D, 0], along: e.x, out: e.y, mm: W },
    { key: "profundidad", from: [W, 0, 0], to: [W, D, 0], along: e.y, out: e.x, mm: D },
    { key: "alto", from: [0, D, 0], to: [0, D, H], along: e.z, out: neg(e.x), mm: H },
  ];
}

function bounds(def: IsoCabinet, yaw: number, S: number) {
  const P = project(yaw);
  const pts: [number, number][] = [];
  for (const x of [0, def.ancho]) for (const y of [0, def.profundidad]) for (const z of [0, def.alto]) pts.push(P([x, y, z]).map((c) => c * S) as [number, number]);
  for (const d of dims(def, yaw)) for (const p of [d.from, d.to]) {
    const [px, py] = P(p).map((k) => k * S);
    const off = COTA_GAP + COTA_T;
    pts.push([px + d.out[0] * off, py + d.out[1] * off]);
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

export type IsoLayout = {
  strokes: { g: IsoGroup; d: string }[];
  cotas: (Cota & { key: Dim["key"]; text: string; angle: number })[];
  ext: string[];
};

const DEG = Math.PI / 180;
/** Range the view may turn through, in degrees around the client's 45°. */
export const YAW_RANGE = [36, 54] as const;

/** The drawing in px for a w × h box, seen at yawDeg (45 is the client's isometric view). */
export function layoutIso(def: IsoCabinet, w: number, h: number, yawDeg: number, formatMm: (mm: number) => string): IsoLayout | null {
  if (!(w > 0 && h > 0)) return null;
  // One scale for every yaw in the range, found by bisection like the original: the cabinet does not breathe.
  const fits = (S: number) => [YAW_RANGE[0], 45, YAW_RANGE[1]].every((deg) => {
    const e = bounds(def, deg * DEG, S);
    return e.maxX - e.minX <= w - 2 && e.maxY - e.minY <= h - 2;
  });
  let lo = 0, hi = 1;
  for (let i = 0; i < 32; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
  const S = lo;
  if (!(S > 0)) return null;
  const yaw = yawDeg * DEG;
  const e = bounds(def, yaw, S);
  const ox = (w - (e.maxX - e.minX)) / 2 - e.minX;
  const oy = (h - (e.maxY - e.minY)) / 2 - e.minY;
  const proj = project(yaw);
  const P = (p: P3): [number, number] => { const [x, y] = proj(p); return [ox + x * S, oy + y * S]; };
  const path = (pts: P3[]) => pts.map((p, i) => `${i ? "L" : "M"} ${P(p).map(r).join(" ")}`).join(" ");

  const luz = Math.max(def.luz, LUZ_MIN_PX / S);
  const strokes = pieces(def, luz).map((t) => ({ g: t.g, d: path(t.pts) }));
  const cotas: IsoLayout["cotas"] = [];
  const ext: string[] = [];
  for (const d of dims(def, yaw)) {
    const a = P(d.from), b = P(d.to);
    const [vx, vy] = d.out;
    const text = formatMm(d.mm);
    let angle = (Math.atan2(d.along[1], d.along[0]) * 180) / Math.PI;
    if (angle > 90.01) angle -= 180;
    if (angle < -90.01) angle += 180;
    cotas.push({ key: d.key, text, angle, ...placeCota({ x: a[0] + vx * COTA_GAP, y: a[1] + vy * COTA_GAP, u: d.along, v: d.out, length: d.mm * S, label: text }) });
    const tope = COTA_GAP + COTA_T / 2;
    for (const [x, y] of [a, b]) ext.push(`M ${r(x + vx * EXT_FROM)} ${r(y + vy * EXT_FROM)} L ${r(x + vx * tope)} ${r(y + vy * tope)}`);
  }
  return { strokes, cotas, ext };
}

export type FrontLayout = { strokes: { g: IsoGroup; d: string }[]; cotas: (Cota & { key: "ancho" | "alto"; text: string; angle: number })[]; ext: string[] };

/** The same cabinet as a front elevation (the plan of the second stage): the front face only, x across and z
    up, with its width below and its height on the right, like the catalog plans. */
export function layoutFront(def: IsoCabinet, w: number, h: number, formatMm: (mm: number) => string): FrontLayout | null {
  const pad = COTA_GAP + COTA_T;
  const S = Math.min((w - pad - 2) / def.ancho, (h - pad - 2) / def.alto);
  if (!(S > 0)) return null;
  const W = def.ancho * S, H = def.alto * S;
  const ox = r((w - (W + pad)) / 2), oy = r((h - (H + pad)) / 2);
  const X = (x: number) => r(ox + x * S), Y = (z: number) => r(oy + H - z * S);
  const rect = (x: number, z: number, rw: number, rh: number) => `M ${X(x)} ${Y(z)} L ${X(x + rw)} ${Y(z)} L ${X(x + rw)} ${Y(z + rh)} L ${X(x)} ${Y(z + rh)} Z`;
  const line = (x0: number, z0: number, x1: number, z1: number) => `M ${X(x0)} ${Y(z0)} L ${X(x1)} ${Y(z1)}`;
  const luz = Math.max(def.luz, LUZ_MIN_PX / S);
  const strokes: FrontLayout["strokes"] = [{ g: "casco", d: rect(0, 0, def.ancho, def.alto) }, { g: "divisiones", d: line(0, def.zocalo, def.ancho, def.zocalo) }];
  def.huecos.forEach((hh) => strokes.push({ g: "divisiones", d: rect(hh.x, hh.z, hh.ancho, hh.alto) }));
  def.huecos.forEach((hh) => {
    const x = hh.x + luz, z = hh.z + luz, fw = hh.ancho - 2 * luz, fh = hh.alto - 2 * luz;
    strokes.push({ g: "frentes", d: rect(x, z, fw, fh) });
    if (hh.frente === "cajon") {
      const largo = Math.min(240, fw * 0.25), tz = z + fh * 0.55;
      strokes.push({ g: "tiradores", d: line(x + fw / 2 - largo / 2, tz, x + fw / 2 + largo / 2, tz) });
    } else {
      const largo = Math.min(140, fh * 0.3), tx = hh.bisagra === "izquierda" ? x + fw - 45 : x + 45, top = z + fh - 60;
      strokes.push({ g: "tiradores", d: line(tx, top - largo, tx, top) });
    }
  });
  const widthText = formatMm(def.ancho), heightText = formatMm(def.alto);
  const bottom = oy + H, right = ox + W;
  const cotas: FrontLayout["cotas"] = [
    { key: "ancho", text: widthText, angle: 0, ...placeCota({ x: ox, y: bottom + COTA_GAP, u: [1, 0], v: [0, 1], length: W, label: widthText }) },
    { key: "alto", text: heightText, angle: 90, ...placeCota({ x: right + COTA_GAP, y: oy, u: [0, 1], v: [1, 0], length: H, label: heightText }) },
  ];
  const ext = [
    `M ${r(ox)} ${r(bottom + 3)} L ${r(ox)} ${r(bottom + COTA_GAP + COTA_T / 2)}`,
    `M ${r(right)} ${r(bottom + 3)} L ${r(right)} ${r(bottom + COTA_GAP + COTA_T / 2)}`,
    `M ${r(right + 3)} ${r(oy)} L ${r(right + COTA_GAP + COTA_T / 2)} ${r(oy)}`,
    `M ${r(right + 3)} ${r(bottom)} L ${r(right + COTA_GAP + COTA_T / 2)} ${r(bottom)}`,
  ];
  return { strokes, cotas, ext };
}
