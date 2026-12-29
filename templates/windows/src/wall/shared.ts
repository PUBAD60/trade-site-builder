/** How the home page wall starts: live 3D on computers with a real GPU, ready-made pictures of the same scene everywhere else. */
import type { Design, Hex } from '../lib/wall';
export interface WallView { set(d: Design, c: Hex, open: boolean): void }
/** Phone pictures: one per side, angle, window style, grid and open/shut; all three windows show that style. Colors are painted on in the page. */
export const ANGLES = 3, PIC_W = 960;
export const pictureOf = (side: 'out' | 'in', angle: number, style: string, grid: string, open: boolean) => `/wall/p/${side}-${angle}-${style}-${grid}-${open && style !== 'picture' ? 'open' : 'shut'}.webp`;
/** Alpha values in the pictures mark the parts that take a color. */
export const CODE = { siding: 254, trim: 253, out: 252, in: 251 } as const;
function hasGpu() {
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return false;
  const x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|basic render/i.test(name);
}
/** Phones never start WebGL: on a slowed phone the 3D wall blocked the page for over 3 seconds. */
export const phone = () => matchMedia('(max-width:760px)').matches;
export async function startWall(stage: HTMLElement, d: Design, c: Hex, open: boolean): Promise<WallView | null> {
  if (phone() || !hasGpu()) { const { pictureWall } = await import('./pictures'); return pictureWall(stage, d, c, open); }
  const { mount } = await import('./scene'); return mount(stage, d, c, open);
}
