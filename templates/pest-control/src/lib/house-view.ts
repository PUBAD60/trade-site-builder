/** Camera, tap points and room openings for the cutaway house. No three.js here, so the still picture can use it too. */
type V3 = [number, number, number];
// Straight on with normal perspective; the turn buttons and a drag go to about 20 degrees each way.
export const view = { fov: 25, distance: 21, height: 1.6, target: [0.55, 3.5, 0] as V3, startAngle: 0, swing: 0.35, shadows: true };
export const ASPECT = 1.2;
export const CUT = 2.1;
export const anchors: Record<string, V3> = {
  attic: [-0.8, 6.35, 1.2], bedroom: [-2.0, 4.75, 1.7], bathroom: [1.15, 4.75, 1.7], kitchen: [-2.35, 2.3, 1.7], walls: [-0.75, 1.55, 2.1],
  living: [1.05, 2.05, 1.7], garage: [3.95, 1.75, 1.7], crawl: [-1.9, 0.27, 2.1], yard: [4.3, 0.05, 3.4],
};
/** x1, x2, y1, y2 on the cut face */
export const frames: Record<string, [number, number, number, number]> = {
  attic: [-4.05, 2.45, 5.82, 7.6], bedroom: [-4, -0.12, 3.36, 5.62], bathroom: [0.12, 2.4, 3.36, 5.62], walls: [-0.92, -0.58, 0.72, 3.08], kitchen: [-4, -0.92, 0.72, 3.08], living: [-0.58, 2.4, 0.72, 3.08], garage: [2.62, 5.3, 0.14, 2.62], crawl: [-4, 2.4, 0.02, 0.5],
};
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a: V3): V3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
export const startEye = (): V3 => [view.target[0] + Math.sin(view.startAngle) * view.distance, view.target[1] + view.height, view.target[2] + Math.cos(view.startAngle) * view.distance];
const basis = (eye: V3) => { const f = norm(sub(view.target, eye)), r = norm(cross(f, [0, 1, 0])); return { f, r, u: cross(r, f), t: Math.tan((view.fov * Math.PI) / 360) }; };
/** Scene point to percent of the picture */
export function project(p: V3, eye = startEye()) { const { f, r, u, t } = basis(eye), d = sub(p, eye), z = dot(d, f); return { x: 50 + (dot(d, r) / (z * t * ASPECT)) * 50, y: 50 - (dot(d, u) / (z * t)) * 50 }; }
/** Which room was tapped? x and y in percent of the picture */
export function roomAt(x: number, y: number, eye = startEye()): string | null {
  const { f, r, u, t } = basis(eye), a = ((x - 50) / 50) * t * ASPECT, b = ((50 - y) / 50) * t;
  const ray: V3 = [f[0] + r[0] * a + u[0] * b, f[1] + r[1] * a + u[1] * b, f[2] + r[2] * a + u[2] * b], k = (CUT - eye[2]) / ray[2], px = eye[0] + ray[0] * k, py = eye[1] + ray[1] * k;
  for (const pad of [0, 0.12]) for (const [id, [x1, x2, y1, y2]] of Object.entries(frames)) if (px >= x1 - pad && px <= x2 + pad && py >= y1 - pad && py <= y2 + pad) return id;
  return py < 0.1 && px > -7 && px < 7.5 ? 'yard' : null;
}
