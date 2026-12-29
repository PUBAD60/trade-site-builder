/** Resolves on the visitor's first move, touch, key or scroll, so a hero's 3D never slows the first paint. */
export const awake = () => new Promise<void>((go) => {
  if (scrollY > 0) return go();
  const on = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'scroll'], run = () => { on.forEach((e) => removeEventListener(e, run)); go(); };
  on.forEach((e) => addEventListener(e, run, { passive: true }));
});
