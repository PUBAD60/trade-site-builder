import { range, show } from './cost';
const at = { height: 'h30_60', count: 1, access: 'truck', near: 'near', inches: 24 } as const;
const prune = `${show(range({ ...at, job: 'prune', stump: false })!)}`, remove = `${show(range({ ...at, job: 'remove', stump: true })!)}`;
/** The seven views of the tree. `still` alt text describes what the picture shows. */
export const modes = [
  { id: 'now', name: 'As it is now', cut: '', job: '', price: '', cuts: false, text: 'An oak about 40 feet tall, never pruned. Dead limbs in the crown, low branches over the lawn, and the right side hanging over the roof.', alt: '3D model of a full oak beside a white house, with branches over the roof' },
  { id: 'deadwood', name: 'Dead limbs out', cut: 'deadwood', job: 'prune', price: prune, cuts: true, text: 'Only dead and broken limbs come off. From the ground the tree looks the same, which is the point. The bits that drop in a storm are gone.', alt: 'The same oak with the dead limbs taken out' },
  { id: 'thin', name: 'Thinned', cut: 'thin', job: 'prune', price: prune, cuts: true, text: 'Small limbs are taken evenly through the crown, about a fifth of the leaves. More light reaches the lawn and the outline stays the same.', alt: 'The same oak with a lighter crown and sky showing through' },
  { id: 'raise', name: 'Raised', cut: 'raise', job: 'prune', price: prune, cuts: true, text: 'The lowest limbs come off so you can walk, park or mow under the tree. The upper crown is left alone.', alt: 'The same oak with its lowest limbs removed and clear space under it' },
  { id: 'reduce', name: 'Back from the roof', cut: 'reduce', job: 'prune', price: prune, cuts: true, text: 'The roof side and the top are shortened, each cut made at a side branch that can take over. The tree gets smaller and still looks like a tree.', alt: 'The same oak cut back from the house, with clear air above the roof' },
  { id: 'remove', name: 'Removed, stump ground', cut: '', job: 'remove', price: remove, cuts: false, text: 'The tree comes down in pieces and the stump is ground below the grass. What is left is a patch of chips you can seed once it settles.', alt: 'The yard after the oak is removed, with a patch of wood chips where it stood' },
  { id: 'top', name: 'Topped', cut: '', job: '', price: '', cuts: false, text: 'We do not do this. Topping starves the tree, the stubs rot, and the shoots that grow back are weakly attached. In a few years it is taller and more likely to drop limbs.', alt: 'The same oak after topping, reduced to bare stubs with no leaves' },
];
