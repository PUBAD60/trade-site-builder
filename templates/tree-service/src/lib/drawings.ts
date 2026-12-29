/** Height drawings for the form and the price picker: the 3D oak as a silhouette beside a two-story house, in the site's own colours. */
import type { Colors } from '../../../../core/lib/config.ts';
import { leaves, limbs } from './oak-shape.ts';
// Two-story house: 24 ft to the ridge = 37 units, so 1 unit is about 0.65 ft.
export function heightDrawing(i: 0 | 1 | 2 | 3, c: Colors) {
  const tall = [32, 68, 106, 134][i], s = tall / 100, x = [74, 66, 62, 64][i];
  const win = (a: number, b: number) => `M${a} ${b}h6v8h-6z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><path d="M0 143h200v7H0z" fill="${c.line}"/><path d="M146 143v-25l20-12 20 12v25z" fill="${c.surface}" stroke="${c.ink}" stroke-width="1.6"/><path d="M142 120l24-15 24 15" fill="none" stroke="${c.ink}" stroke-width="2.6"/><path d="${win(152, 121)}${win(163, 121)}${win(174, 121)}${win(152, 133)}${win(174, 133)}M163 132h7v11h-7z" fill="${c.ink}"/><g transform="translate(${x} 143.4) scale(${s})" fill="${c.ink}"><g fill="none" stroke="${c.ink}" stroke-linecap="round" stroke-linejoin="round">${limbs}</g><path d="${leaves}"/></g></svg>`;
  return `data:image/svg+xml,${svg.replace(/[#<>%"]/g, (m) => (m === '"' ? "'" : encodeURIComponent(m)))}`;
}
