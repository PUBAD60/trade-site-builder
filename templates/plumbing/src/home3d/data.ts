/** What the 3D house knows about each fixture. Facts come from content/finder.ts and the services in site.config.ts; prices from content/price.ts.
 *  No three.js here, so the page, the panel and the phone pictures can all read it. */
export type FixtureId = 'toilet' | 'vanity' | 'shower' | 'kitchen' | 'washer' | 'heater' | 'main';
export interface Fixture {
  id: FixtureId; label: string; room: string;
  /** service slug for the price line */ service: string;
  /** one or two short lines: what usually fails */ fails: string;
  /** quote form answers this fixture sets */ quote: Record<string, string>;
  /** camera: move right, move up, zoom (below 1 is closer) */ focus: [number, number, number];
}
export const fixtures: Fixture[] = [
  { id: 'toilet', label: 'Toilet', room: 'Upstairs bathroom', service: 'toilets', fails: 'A worn flapper or fill valve keeps it running. Water at the base is usually the wax seal under it.', quote: { problem: 'toilet' }, focus: [-3.2, 0.5, 0.14] },
  { id: 'vanity', label: 'Bath sink', room: 'Upstairs bathroom', service: 'drain-cleaning', fails: 'A worn cartridge makes the faucet drip. Hair and soap in the trap slow the drain.', quote: { problem: 'fixture', where: 'bath' }, focus: [-4.3, 0.55, 0.14] },
  { id: 'shower', label: 'Shower', room: 'Upstairs bathroom', service: 'faucets-fixtures', fails: 'If only this shower runs cold, the valve behind the tile is the likely fault, not the heater.', quote: { problem: 'fixture', where: 'bath' }, focus: [-5.5, 0.75, 0.15] },
  { id: 'kitchen', label: 'Kitchen sink', room: 'Kitchen', service: 'drain-cleaning', fails: 'Grease and food in the trap slow it down. Water under the sink is often a loose joint or a worn supply hose.', quote: { problem: 'clog', where: 'kitchen' }, focus: [-3.6, -1.75, 0.15] },
  { id: 'washer', label: 'Washer', room: 'Laundry', service: 'leak-repair', fails: 'Washer hoses are under full pressure all day and split with age. Lint clogs the standpipe behind it.', quote: { problem: 'leak', where: 'laundry' }, focus: [-0.9, -1.75, 0.15] },
  { id: 'heater', label: 'Water heater', room: 'Garage', service: 'water-heaters', fails: 'A tank lasts 8 to 12 years. Scale makes it rumble, and a leak from the tank body means a new heater.', quote: { problem: 'nohot' }, focus: [4.4, -1.9, 0.16] },
  { id: 'main', label: 'Main shut-off', room: 'Garage wall', service: 'leak-repair', fails: 'Shutting this one valve stops almost any leak in the house. Old valves stick, so try yours while the floor is dry.', quote: { problem: 'leak', where: 'yard' }, focus: [5.4, -2.1, 0.12] },
];
export const shutSteps = ['Find it where the water comes in: an outside wall near the hose tap, or the garage wall.', 'Turn the lever a quarter turn, until it sits across the pipe. A wheel turns clockwise until it stops.', 'Open a low tap to drain what is left in the pipes. Then call.'];
export const view = { fov: 30, distance: 21.5, height: 0.9, target: [0, 3.35, -3] as [number, number, number], startAngle: 0, swing: 0.3, shadows: true };
/** Close-ups: where the camera stands and what it frames, per fixture.
 *  aim = the point in the middle of the picture, cam = [camera height, camera z], frame = metres of height in view at the aim. */
const close: Record<FixtureId, { aim: [number, number, number]; cam: [number, number]; frame: number }> = {
  toilet: { aim: [-3.15, 3.45, -5.5], cam: [3.95, -1.6], frame: 1.55 },
  vanity: { aim: [-4.3, 3.62, -5.7], cam: [4.1, -1.6], frame: 1.95 },
  shower: { aim: [-5.55, 4.2, -5.6], cam: [4.4, -1.6], frame: 2.45 },
  kitchen: { aim: [-4.2, 0.66, -5.75], cam: [1.1, -2.0], frame: 1.65 },
  washer: { aim: [-0.85, 0.8, -5.7], cam: [1.2, -2.0], frame: 2.0 },
  heater: { aim: [4.05, 1.28, -5.55], cam: [1.5, -2.2], frame: 2.45 },
  main: { aim: [5.8, 1.05, -5.88], cam: [1.3, -2.2], frame: 1.9 },
};
/** The camera for one close-up: focus for scene:focus, plus the lens (field of view) and camera height the scene sets.
 *  The shared camera always looks at a point on z = target z, so the numbers are solved for that. */
export function shot(id: FixtureId, aspect: number) {
  const { aim, cam: [yc, zc], frame } = close[id], d = zc - view.target[2], D = zc - aim[2];
  const ty = yc + ((aim[1] - yc) * d) / D;
  return { focus: [aim[0], ty - view.target[1], d / (view.distance * Math.max(1, 1.15 / aspect))] as [number, number, number], height: yc - ty, fov: (2 * Math.atan(frame / 2 / D) * 180) / Math.PI };
}
/** Turn buttons step this far, in data-turn units (scene.ts multiplies by 0.5). */
export const TURN = 0.6;
/** Phone pictures: every view at three angles. */
export const pictureViews = ['all', ...fixtures.map((f) => f.id), 'main-shut'] as const;
export const pictureOf = (v: string, angle: number) => `/home3d/${v}-${angle}.webp`;
