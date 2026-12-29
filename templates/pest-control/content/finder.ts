import type { RoomId } from './rooms.ts';
export const signs = [
  { id: 'droppings', name: 'Droppings', hint: 'Or specks and dark spots' },
  { id: 'wings', name: 'Wings', hint: 'On sills, or flying' },
  { id: 'bites', name: 'Bites', hint: 'On people or pets' },
  { id: 'noise', name: 'Noise', hint: 'Scratching, buzzing' },
  { id: 'seen', name: 'Live bugs', hint: 'You saw one' },
  { id: 'animal', name: 'A live animal', hint: 'You saw one' },
  { id: 'damage', name: 'Damage or a nest', hint: 'Holes, tubes, mounds' },
] as const;
export type SignId = (typeof signs)[number]['id'];
export type Urgency = 'now' | 'week' | 'routine';
export const urgencyText: Record<Urgency, { label: string; note: string }> = {
  now: { label: 'Call today', note: 'This one should not wait for a form.' },
  week: { label: 'Book this week', note: 'It tends to get worse, but slowly.' },
  routine: { label: 'Can wait for a normal visit', note: 'Annoying more than urgent.' },
};
export interface Culprit {
  id: string; name: string; /** answer in the quote form */ quote: string; href: string;
  /** 0 to 3: how often this pest turns up in that room, and leaves that sign */
  rooms: Partial<Record<RoomId, number>>; signs: Partial<Record<SignId, number>>;
  why: Partial<Record<SignId, string>>; urgency: Urgency; urgent?: Partial<Record<SignId, Urgency>>;
  check: string; todo: string; avoid: string;
}
export const culprits: Culprit[] = [
  { id: 'roaches', name: 'Roaches', quote: 'roaches', href: '/pests/cockroaches/',
    rooms: { kitchen: 3, bathroom: 3, garage: 2, crawl: 2, walls: 2, living: 1, bedroom: 1, yard: 2 }, signs: { droppings: 3, seen: 3 },
    why: { droppings: 'Pepper-like specks, or smears along a cabinet edge.', seen: 'Quick, flat and brown. Small tan ones indoors are the kind that breed inside.' }, urgency: 'week',
    check: 'Cabinet hinges, behind the fridge, under sinks and the pipe gaps.', todo: 'Fix drips and keep food sealed overnight. Note where you see them after dark.', avoid: 'Skip the store fogger. It drives roaches deeper into the walls.' },
  { id: 'rodents', name: 'Mice or rats', quote: 'rodents', href: '/pests/mice-and-rats/',
    rooms: { attic: 3, walls: 3, kitchen: 3, garage: 3, crawl: 2, yard: 2, living: 2, bedroom: 2, bathroom: 1 }, signs: { droppings: 3, noise: 3, damage: 3, animal: 2 },
    why: { droppings: 'Dark pellets. Rice-sized points to mice, bean-sized to rats.', noise: 'Scratching or scurrying, mostly after dark.', damage: 'Gnawed wood, wires or food bags, and greasy rub marks.', animal: 'One in daylight usually means more out of sight.' }, urgency: 'week', urgent: { animal: 'now' },
    check: 'Roof edges, vents, pipe gaps and garage seals, then where they travel.', todo: 'Put food, pet food and birdseed in hard containers. Wet droppings with disinfectant and wipe up with gloves on.', avoid: 'Do not sweep or vacuum droppings dry. Do not seal holes yet, or you may trap them inside.' },
  { id: 'termites', name: 'Termites', quote: 'termites', href: '/pests/termites/',
    rooms: { walls: 3, crawl: 3, living: 3, attic: 2, bedroom: 2, bathroom: 2, garage: 2, yard: 2, kitchen: 1 }, signs: { wings: 3, damage: 3, droppings: 2 },
    why: { wings: 'A pile of equal-length wings on a sill or floor.', damage: 'Pencil-wide mud tubes, or wood that sounds hollow.', droppings: 'Tiny six-sided pellets in a small heap, like coarse sand.' }, urgency: 'week',
    check: 'Sills, baseboards, the slab edge, the attic and any wood touching soil.', todo: 'Keep some wings or pellets in a bag and take a photo of where they were.', avoid: 'Do not spray it or break open the tubes. We need to see where they lead.' },
  { id: 'flying-ants', name: 'Flying ants', quote: 'ants', href: '/pests/ants/',
    rooms: { yard: 2, kitchen: 1, living: 1, garage: 1, bathroom: 1, bedroom: 1, attic: 1, crawl: 1, walls: 1 }, signs: { wings: 2 },
    why: { wings: 'Pinched waist, bent feelers, and front wings longer than the back ones.' }, urgency: 'routine',
    check: 'Which insect it is, then where the colony sits.', todo: 'Catch one on clear tape. It settles the ant or termite question fast.', avoid: 'Do not spray before we have seen one.' },
  { id: 'ants', name: 'Ants', quote: 'ants', href: '/pests/ants/',
    rooms: { kitchen: 3, bathroom: 3, living: 2, garage: 2, yard: 2, bedroom: 1, walls: 1, crawl: 1 }, signs: { seen: 3 },
    why: { seen: 'A line of small ants running to water or food.' }, urgency: 'routine',
    check: 'The trail, the way in and the nest it leads to.', todo: 'Wipe the trail with soapy water and note which way they were heading.', avoid: 'Do not spray the trail. Some ants split into several nests when you do.' },
  { id: 'fire-ants', name: 'Fire ants', quote: 'ants', href: '/pests/ants/',
    rooms: { yard: 3, garage: 1 }, signs: { bites: 3, damage: 3, seen: 2 },
    why: { bites: 'Burning stings on feet and ankles that turn into small white blisters.', damage: 'Loose dirt mounds with no hole on top.', seen: 'They boil out when the mound is touched.' }, urgency: 'week', urgent: { bites: 'now' },
    check: 'Every mound in the yard, plus the slab edge and AC pad.', todo: 'Trouble breathing, or a swollen face or throat: call 911. Otherwise keep children and pets off that part of the yard and mark the mounds.', avoid: 'Do not kick or flood a mound.' },
  { id: 'carpenter-ants', name: 'Carpenter ants', quote: 'ants', href: '/pests/ants/',
    rooms: { walls: 2, bathroom: 2, attic: 2, crawl: 2, living: 1, kitchen: 1, garage: 1 }, signs: { damage: 2, wings: 2, noise: 1, seen: 2 },
    why: { damage: 'Smooth tunnels in damp wood, with sawdust below.', wings: 'Large winged ants indoors, often from damp wood.', noise: 'A faint rustle inside a damp wall.', seen: 'Big ants, up to half an inch, mostly at night.' }, urgency: 'week',
    check: 'Leaks and damp framing first. That is where they nest.', todo: 'Look for a leak near the spot and photograph any sawdust.', avoid: 'Do not patch the wood until the nest is found.' },
  { id: 'bed-bugs', name: 'Bed bugs', quote: 'bedbugs', href: '/pests/bed-bugs/',
    rooms: { bedroom: 3, living: 2 }, signs: { bites: 3, droppings: 3, seen: 3 },
    why: { bites: 'Itchy marks on skin that was bare overnight, often in a row.', droppings: 'Ink-like dots along mattress seams.', seen: 'Flat, reddish and the size of an apple seed.' }, urgency: 'week',
    check: 'Mattress seams, bed frame joints, headboard and the outlets beside it.', todo: 'Wash bedding hot and dry it on high for 30 minutes. Leave the bed where it is.', avoid: 'Do not move to another room or drag the mattress out. That spreads them.' },
  { id: 'fleas', name: 'Fleas', quote: 'fleas', href: '/services/one-time-visit/',
    rooms: { living: 3, bedroom: 2, yard: 2, crawl: 2, garage: 1 }, signs: { bites: 3, seen: 1 },
    why: { bites: 'Small red dots around the ankles, often in a home with pets.', seen: 'Tiny, dark and gone in one jump.' }, urgency: 'week',
    check: 'Pet beds, rugs, shaded soil and anything living under the house.', todo: 'Vacuum daily, empty it outside, and ask your vet about the pets.', avoid: 'Do not use yard products on an animal.' },
  { id: 'mosquitoes', name: 'Mosquitoes', quote: 'yard', href: '/pests/mosquitoes/',
    rooms: { yard: 3, living: 2, bedroom: 2, garage: 2, bathroom: 1 }, signs: { bites: 2, seen: 1 },
    why: { bites: 'Raised itchy bumps, usually after dusk or time outside.', seen: 'They rest on shaded walls during the day.' }, urgency: 'routine',
    check: 'Standing water, gutters and shaded planting.', todo: 'Tip out anything holding water. A bottle cap is enough for them.', avoid: 'Do not treat ponds or drains yourself.' },
  { id: 'spiders', name: 'Spiders', quote: 'spiders', href: '/pests/spiders/',
    rooms: { garage: 3, crawl: 3, attic: 2, bathroom: 2, yard: 2, bedroom: 1, living: 1 }, signs: { seen: 2, bites: 1 },
    why: { seen: 'In webs near corners and doors, where other bugs collect.', bites: 'Possible, but less common than people think.' }, urgency: 'routine',
    check: 'Messy webs low down, and what the spiders are feeding on.', todo: 'Wear gloves when you move boxes, and knock out old shoes.', avoid: 'Do not reach into dark gaps by hand.' },
  { id: 'wasps', name: 'Wasps or bees', quote: 'stinging', href: '/pests/wasps-and-bees/',
    rooms: { yard: 3, attic: 2, garage: 2, walls: 2 }, signs: { damage: 2, noise: 2, seen: 2, bites: 1 },
    why: { damage: 'A papery nest under an eave, or a steady stream into one gap.', noise: 'A steady buzz or hum, louder in the heat of the day.', seen: 'Flying back and forth to the same spot.', bites: 'A sharp sting you feel at once.' }, urgency: 'week', urgent: { bites: 'now', noise: 'now' },
    check: 'What species it is and where the nest is. Honey bees are often moved, not killed.', todo: 'Keep people and pets away from the flight path. Trouble breathing after a sting means 911.', avoid: 'Do not plug the hole or spray it at night.' },
  { id: 'squirrels', name: 'Squirrels', quote: 'wildlife', href: '/services/wildlife-removal/',
    rooms: { attic: 3, walls: 1, kitchen: 1, bathroom: 1, yard: 1 }, signs: { noise: 3, damage: 2, droppings: 1, animal: 2 },
    why: { noise: 'Running and rolling sounds in the morning and late afternoon.', damage: 'A chewed hole at the roof edge, about the size of a fist.', droppings: 'Larger, rounded pellets, often near insulation.', animal: 'Going in and out at the roof edge.' }, urgency: 'week',
    check: 'The roof edge, vents and branches close to the roof.', todo: 'Write down the times you hear it. Daytime noise points to squirrels.', avoid: 'Do not close the hole. There may be young inside.' },
  { id: 'bats', name: 'Bats', quote: 'wildlife', href: '/urgent/#bats',
    rooms: { attic: 3, bedroom: 1, living: 1, walls: 1, kitchen: 1, bathroom: 1 }, signs: { noise: 2, droppings: 2, animal: 3 },
    why: { noise: 'Light fluttering or squeaks around dusk.', droppings: 'Dark crumbs that fall apart, below one spot.', animal: 'Leaving the roof at dusk, or loose in a room.' }, urgency: 'week', urgent: { animal: 'now' },
    check: 'Gaps along the roof edge, and whether it is a time of year when they can be shut out.', todo: 'If one is in a room, clear the room, shut the door and call your health department.', avoid: 'Do not touch it or let it out. Bitten, scratched or woke up with one in the room? Get medical help.' },
  { id: 'raccoon', name: 'Raccoon or opossum', quote: 'wildlife', href: '/services/wildlife-removal/',
    rooms: { crawl: 3, attic: 2, yard: 2, garage: 1 }, signs: { noise: 2, damage: 2, droppings: 2, animal: 2 },
    why: { noise: 'Heavy, slow thumps at night.', damage: 'Torn screens, bent vents or pushed-in crawl space covers.', droppings: 'Dog-sized droppings, often in one place.', animal: 'Out at night around bins and under the house.' }, urgency: 'week',
    check: 'Vents and crawl space covers, and whether there are young inside.', todo: 'Bring in pet food and close the bins.', avoid: 'Do not corner it or block the way out.' },
  { id: 'silverfish', name: 'Silverfish', quote: 'notsure', href: '/services/general-pest-control/',
    rooms: { bathroom: 2, bedroom: 2, attic: 1, living: 1 }, signs: { seen: 1 },
    why: { seen: 'Small, silver and quick, in damp rooms and old paper.' }, urgency: 'routine',
    check: 'Damp spots and stored paper.', todo: 'Run the bathroom fan and move cardboard off the floor.', avoid: 'No need to throw anything out.' },
];
export function find(room: RoomId, sign: SignId) {
  const list = culprits.map((c) => ({ c, score: (c.rooms[room] ?? 0) * (c.signs[sign] ?? 0) })).filter((x) => x.score > 1).sort((a, b) => b.score - a.score).slice(0, 3).map((x) => x.c);
  return { list, bat: list.some((c) => c.id === 'bats') };
}
export const urgencyOf = (c: Culprit, sign: SignId): Urgency => c.urgent?.[sign] ?? c.urgency;
export const signsFor = (room: RoomId) => signs.filter((s) => find(room, s.id).list.length > 1);
