/** Dev only: draws one mode for tree-tool/stills.mjs to photograph. */
import { mountScene } from '@core/client/scene';
import { buildTree, FRAME, type Mode } from './tree';
const el = document.getElementById('still')!, tall = innerHeight > innerWidth;
const api = await mountScene(el, FRAME[tall ? 'tall' : 'wide'], buildTree);
Object.assign(window, { shot: (m: Mode, cuts = false) => { api!.set(m, cuts, true); return new Promise((r) => setTimeout(r, 900)); }, ready: !!api });
