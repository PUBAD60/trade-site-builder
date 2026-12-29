/** Builds a quote link that pre-fills the form from a price tool. */
export const bucket = (n: number) => (n <= 0 ? '' : n <= 2 ? '1-2' : n <= 5 ? '3-5' : n <= 10 ? '6-10' : n <= 20 ? '11-20' : '20+');
export function quoteLink(windows: number, styles: string[], material?: string, patio = 0) {
  const q = new URLSearchParams();
  if (patio) q.set('door', 'sliding-patio');
  if (patio && !windows) q.set('job', 'doors');
  else { q.set('job', patio ? 'both' : 'replace'); if (bucket(windows)) q.set('count', bucket(windows)); styles.forEach((s) => q.append('styles', s === 'casement-awning' ? 'casement' : s)); if (material) q.set('material', material); }
  q.set('start', ['job', 'count', 'styles', 'material', 'door'].filter((k) => q.has(k)).join(','));
  return `/quote/?${q}`;
}
