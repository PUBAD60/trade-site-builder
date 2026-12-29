/** Shared by the home page yard and the full planner. */
import { mountScene } from '@core/client/scene';
import type { Pick } from '../../content/yard';
import { buildYard } from './scene';
import { pictureYard } from './pictures';
// Without a graphics chip the browser draws WebGL on the processor and the page stutters. Those visitors keep the still pictures.
function hasGpu() {
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return false;
  const x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|basic render/i.test(name);
}
/** Phones never start the live 3D: it ran them out of memory. They get ready-made pictures of the same yard. */
const phone = matchMedia('(max-width:760px)').matches;
export const startYard = async (stage: HTMLElement, pick: () => Pick, dusk: () => boolean) => (phone ? pictureYard(stage, pick(), dusk()) : hasGpu() ? mountScene(stage, { fov: 30, distance: 14.2, height: 1.7, target: [0.45, 1.25, -1.2], startAngle: 0.28, swing: 0.5 }, (k) => buildYard(k, pick(), dusk())) : null);
export const same = (a: Pick, b: Pick) => a.patio === b.patio && a.planting === b.planting && a.trees === b.trees && [...a.lights].sort().join() === [...b.lights].sort().join();
export function scopeLines(cfg: any, p: Pick) {
  const find = (k: string, id: string) => cfg[k].find((o: any) => o.id === id);
  return [find('patio', p.patio).scope, find('planting', p.planting).scope, find('trees', p.trees).scope, ...p.lights.map((l) => find('lights', l).scope), cfg.always].filter(Boolean) as string[];
}
/** Hands the yard to the quote form. Throws if the browser blocks storage, so callers keep the plain link. */
export function savePlan(cfg: any, p: Pick, image: string, extra: string[] = []) {
  sessionStorage.setItem('plan', JSON.stringify({ kind: 'yard', title: 'Your yard plan', lines: [...scopeLines(cfg, p), ...extra], image, set: { job: ['design'] } }));
}
