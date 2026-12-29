/** The choices in the 3D room, and how a page starts it: live 3D on computers, ready-made pictures on phones. */
export const LIGHTS = [
  { id: 'cans', label: 'Recessed', long: 'Recessed ceiling lights', fixture: 'recessed' },
  { id: 'pendant', label: 'Pendant', long: 'Pendant over the table', fixture: 'pendant' },
  { id: 'sconces', label: 'Wall lights', long: 'Wall lights by the art', fixture: 'sconce' },
] as const;
export const WARMTH = { warm: { label: 'Warm', k: '2700K', hex: '#ffbd7d' }, soft: { label: 'Soft', k: '3000K', hex: '#ffd8ae' }, cool: { label: 'Cool', k: '4000K', hex: '#eef1ff' } } as const;
export const DIM = { low: { label: 'Low', level: 0.3 }, half: { label: 'Half', level: 0.6 }, full: { label: 'Full', level: 1 } } as const;
export type LightId = (typeof LIGHTS)[number]['id'];
export interface Room { lights: LightId[]; warmth: keyof typeof WARMTH; dim: keyof typeof DIM; time: 'night' | 'day' }
export const START: Room = { lights: ['cans', 'sconces'], warmth: 'soft', dim: 'full', time: 'night' };
/** Two camera angles for the phone pictures; the live view turns freely between them. */
export const ANGLES = [-1, 1];
/** One file per combination. With every light off, warmth and dimmer change nothing, so they share one picture. */
export const pictureOf = (r: Room, angle: number) => { const l = LIGHTS.map((x) => x.id).filter((id) => r.lights.includes(id)); return `/room/p/${l.length ? `${l.join('-')}-${r.warmth}-${r.dim}` : 'off'}-${r.time}-${angle}.webp`; };

// Without a graphics chip the browser draws WebGL on the processor and the page stutters. Those visitors keep the still picture.
function hasGpu() {
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return false;
  const x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|basic render/i.test(name);
}
/** Phones never start WebGL: on a slowed phone the live room blocked the page for over 3 seconds. They get pictures of the same room. */
export const phone = () => matchMedia('(max-width:760px)').matches;
export async function startRoom(stage: HTMLElement, first: Room) {
  if (phone()) { const { pictureRoom } = await import('./pictures'); return pictureRoom(stage, first); }
  if (!hasGpu()) return null;
  const [{ mountScene }, { buildRoom }] = await Promise.all([import('@core/client/scene'), import('./scene')]);
  return mountScene(stage, { fov: 46, distance: 4.9, height: 0.25, target: [0.1, 1.22, -0.7], startAngle: 0.1, swing: 0.42 }, (k) => buildRoom(k, first));
}
