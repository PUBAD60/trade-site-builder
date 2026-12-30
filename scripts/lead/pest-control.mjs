/** Pest control leads: the pest-control template without its Tampa pests and seasons, plans, prices, guarantee, visit reports, sample reviews and Florida rules. */
import { heroCopy } from './hero-copy.mjs';
import fs from 'node:fs';
const GENERAL = ['general-pest-control', 'one-time-visit'];
// Each answer to "What are you seeing?" and the services that treat it. null = always asked.
const FOR = { ants: GENERAL, roaches: GENERAL, spiders: GENERAL, stinging: GENERAL, fleas: GENERAL, notsure: null, rodents: ['rodent-exclusion'], termites: ['termite-treatment'], bedbugs: ['bed-bug-treatment'], yard: ['mosquito-control'], wildlife: ['wildlife-removal'] };

// Service pages. Plain trade advice that is true anywhere in the US: no prices, no promised visits, no state rules.
const SVC = {
  'general-pest-control': { name: 'General pest control', short: 'Ants in the kitchen, roaches under the sink, spiders in the garage. We find where they get in and treat that, not every surface.', image: 'technician', kind: 'plan', pest: 'notsure',
    lead: 'Bugs come in for food, water or shelter, often through a gap at a pipe, a door or the foundation. Treating the gap and the nest does more than spraying every surface.',
    includes: ['A look outside and in the rooms where you have seen them', 'Treatment where the pests travel and hide', 'The small gaps they use, pointed out', 'What you can do to keep them out'],
    excludes: ['Termites, bed bugs and wildlife, which need their own visit'],
    movers: ['The size of the home', 'Which pest, and how far it has spread', 'One visit, or regular visits through the year'],
    steps: [['Look', 'Outside first, then the rooms where you have seen something.'], ['Treat', 'Bait and treatment go where pests travel, not across every surface.'], ['Close up', 'Small gaps around pipes and doors let them in. We show you where they are.'], ['Follow up', 'If you still see them after a couple of weeks, tell us.']],
    faq: [['Will I see more bugs at first?', 'Sometimes, for a week or two, as bait and treated gaps bring them out. If it is still going after that, call us.'], ['Do I need to leave the house?', 'Usually not for an outside treatment. For rooms we treat inside, stay out until it has dried. We tell you the time before we leave.']] },
  'one-time-visit': { name: 'One-time visit', short: 'A wasp nest by the door, a fresh ant trail or a few strays from outside. We treat the pest you called about, with no ongoing plan.', image: 'sprayer', kind: 'once', pest: 'notsure',
    lead: 'For a trail of ants, a wasp nest by the door or a few roaches that came in from outside.',
    includes: ['A look at the problem and where it comes from', 'Treatment for the pest you called about', 'Tips to stop it coming back'],
    excludes: ['Termites, bed bugs and wildlife', 'Ongoing visits'],
    movers: ['Which pest', 'The size of the home', 'Inside, outside or both'],
    steps: [['Tell us what it is', 'A photo helps us know what to bring.'], ['We come out', 'We look first, then treat.'], ['Call if it returns', 'Tell us what you see and we will talk about what to do next.']],
    faq: [['Is one visit enough?', 'For a single nest or a fresh ant trail, often yes. Pests that breed indoors, such as German roaches and fleas, usually need more than one visit.'], ['Should I get regular visits instead?', 'If the same bugs come back every year, regular visits can make sense. Ask us and we will tell you what we think.']] },
  'termite-treatment': { name: 'Termite treatment', short: 'Wings on a sill, mud tubes or wood that sounds hollow. We find out which termite it is first, because the treatment depends on it.', image: 'wood', kind: 'range', pest: 'termites',
    lead: 'Termites eat wood from the inside, so damage often hides behind paint and trim. Some come up from the soil and some live in the wood itself, so the inspection comes first.',
    includes: ['A look at the rooms, the attic, the crawl space or slab edge and the outside walls', 'Which termite it is, and where it is active', 'The treatment options that fit your house'],
    excludes: ['Repairing damaged wood'],
    movers: ['The size and shape of the house', 'Slab, crawl space or basement', 'The kind of termite and the treatment chosen', 'How many spots are active'],
    steps: [['Inspect', 'We need to get to the attic, garage, closets and the outside walls.'], ['Name it', 'We show you the wings, mud tubes or damage and tell you which termite it is.'], ['Choose', 'You hear each option and what it involves before anything starts.'], ['Treat', 'Then we do the work you picked.']],
    faq: [['How fast do termites do damage?', 'Slowly, over months and years. You have time to get a second opinion.'], ['Can I treat termites myself?', 'Store products rarely reach the colony. Spraying the ones you can see leaves the rest of the colony at work.']] },
  'rodent-exclusion': { name: 'Rodent trapping and closing up', short: 'Scratching overhead at night often means a gap at the roof edge or a pipe. We trap what is inside, then close the ways in.', image: 'eaves', kind: 'range', pest: 'rodents',
    lead: 'Traps alone only thin them out. The job is done when the gaps are closed.',
    includes: ['Roof edge, vents, pipes and garage door seals checked', 'Traps set where they travel', 'Gaps closed once they are gone'],
    excludes: ['Roof, soffit or siding repairs'],
    movers: ['How many gaps, and how high', 'How long they have been in', 'Whether droppings need clearing'],
    steps: [['Find the way in', 'A gap the width of a thumb is enough for a rat. A mouse needs less.'], ['Trap', 'Traps go in the attic and along the paths they use.'], ['Close', 'The last gaps are shut once the traps stay empty.']],
    faq: [['Can you just put down poison?', 'Poison indoors can leave an animal dying where you cannot reach it. Closing the gaps is what stops them coming back.'], ['How long does it take?', 'Often a few weeks from the first trap to the last gap.']] },
  'bed-bug-treatment': { name: 'Bed bug treatment', short: 'Dots along the mattress seam or bites in a row. We confirm it is bed bugs first, then treat the bed, the frame and the room around it.', image: 'bedroom', kind: 'range', pest: 'bedbugs',
    lead: 'It happens to clean homes and after good hotels. Tell us early, leave the bed where it is, and do not throw anything out yet.',
    includes: ['A look at beds, sofas and the rooms next door', 'Treatment of seams, frames, cracks and joints', 'What to wash and bag before we come'],
    excludes: ['Laundry, which you do before the visit'],
    movers: ['Number of rooms', 'How much is stored under beds', 'How long it has been going on'],
    steps: [['Confirm it', 'Bites alone are not proof. We look for the bugs, dots and shed skins first.'], ['Prepare', 'You wash and hot-dry bedding and clothes.'], ['Treat', 'Beds, furniture, cracks and baseboards in the rooms that have them.'], ['Check again', 'Eggs can hatch after a treatment, so a second look matters.']],
    faq: [['Do I have to throw out my mattress?', 'Usually not. Most can be treated.'], ['I rent. Who pays?', 'It depends on your lease and local rules. Tell your landlord in writing right away.']] },
  'mosquito-control': { name: 'Mosquito control', short: 'They rest in shade by day and breed in standing water. We treat the shaded plants and find the saucers, gutters and tarps holding water.', image: 'patio', kind: 'plan', pest: 'yard',
    lead: 'Mosquitoes rest in shade and breed in standing water. Treating one without the other does not last. Expect fewer, not none.',
    includes: ['Standing water found and emptied or treated', 'Shaded plants, fences and the underside of decks'],
    excludes: ['Ponds, lakes and anything past your property line'],
    movers: ['The size of the yard', 'How much shade and standing water there is', 'One treatment or repeat visits in season'],
    steps: [['Walk the yard', 'Saucers, toys, tarps and gutters. Most yards have a few spots.'], ['Treat the shade', 'Where they rest during the day.'], ['Repeat in season', 'Treatments wear off, so warm, wet months need more than one.']],
    faq: [['When can we use the yard again?', 'Once everything has dried. We tell you the time from the product label.'], ['What about my pond?', 'Tell us first. Spray stays away from ponds.']] },
  'wildlife-removal': { name: 'Bats, squirrels and raccoons', short: 'Rolling in the attic by morning or fluttering at dusk. We get them out, check for young, then close the hole they came in by.', image: 'atticroom', kind: 'range', pest: 'wildlife',
    lead: 'Animals come in to nest. Shut the hole at the wrong time and young can be trapped inside, so timing matters.',
    includes: ['A look at the roof edge, attic and crawl space', 'One-way doors or traps, depending on the animal and local rules', 'Holes closed once they are out'],
    excludes: ['Pets and farm animals'],
    movers: ['Which animal', 'How high the hole is', 'Whether there are young', 'How much needs cleaning'],
    steps: [['Identify', 'Time of day, sound and droppings tell us most of it.'], ['Check the timing', '{batSeason}'], ['Move them out', 'One-way doors let them leave and stop them coming back.'], ['Close up', 'The hole is closed so they cannot get back in.']],
    faq: [['There is a bat in my bedroom. What now?', 'Leave the room, shut the door and call your local health department before anyone lets it out. Our urgent page has the steps.'], ['Will they come back?', 'They try. That is why closing the hole is part of the job.']] },
};

// Pest pages, written for anywhere in the US: no fire ants, palmetto bugs, drywood termites, Florida spiders or Tampa months.
const PESTS = [
  { slug: 'ants', name: 'Ants', quote: 'ants', photo: 'kitchen', line: 'Trails in the kitchen and nests by the walls.', when: 'Spring and summer in most places', urgency: 'Can wait for a normal visit.',
    signs: [['A moving line', 'Small ants following the same path to water, crumbs or pet food.'], ['Small piles of soil', 'Along cracks in a path or at the edge of the slab.'], ['Large ants at night', 'Up to half an inch long, near damp wood. Often carpenter ants.'], ['Winged ants', 'Pinched waist, bent feelers. Easy to confuse with termites.']],
    mixup: { q: 'Ant or termite?', a: 'A winged ant has a narrow waist and front wings longer than the back pair. A termite is the same width all the way down and its four wings match. Stick one on clear tape and send us a photo.' },
    do: ['Wipe the trail with soapy water', 'Note which way they were heading', 'Keep pet food sealed between meals'], dont: ['Spray the trail. Some kinds split into several nests', 'Put bait and spray in the same spot'],
    we: 'We follow the trail to the nest and use bait the ants carry home. Carpenter ants mean finding the damp wood first.' },
  { slug: 'cockroaches', name: 'Roaches', quote: 'roaches', photo: 'cabinets', line: 'Some wander in from outside. Others move in.', when: 'All year', urgency: 'Small tan roaches indoors: book this week. One large one: a normal visit is fine.',
    signs: [['Pepper-like specks', 'In drawer corners and on cabinet hinges.'], ['Small tan roaches', 'Half an inch, two dark stripes behind the head. German roaches, and they breed indoors.'], ['Large dark roaches', 'Often in from the yard, a drain or the garage.'], ['Egg cases', 'Small brown capsules stuck behind appliances.']],
    mixup: { q: 'Outdoor roach or German roach?', a: 'Go by size. A big one is often an outdoor roach that wandered in. Half an inch with two stripes behind the head is most likely a German roach, and those rarely come alone.' },
    do: ['Fix dripping faucets and dry the sink at night', 'Seal food, including pet food', 'Take cardboard boxes out to recycling'], dont: ['Set off a fogger. It spreads them through the walls', 'Wipe away bait as soon as it is put down'],
    we: 'Outdoor roaches: we treat outside and point out the gaps at doors and pipes. German roaches: bait in hinges and behind appliances, then another look, because eggs hatch later.' },
  { slug: 'mice-and-rats', name: 'Mice and rats', quote: 'rodents', photo: 'eaves', line: 'Scratching overhead at night is the usual first call.', when: 'Most often fall and winter, as nights get colder', urgency: 'Book this week. A rat in the living space: call today.',
    signs: [['Noise after dark', 'Scratching or running in the ceiling or walls.'], ['Droppings', 'Rice-sized for mice, bean-sized for rats.'], ['Rub marks', 'Greasy smears along beams, pipes and holes.'], ['Gnawing', 'Wires, food bags, garage door seals, even plastic pipe.']],
    mixup: { q: 'Rat, squirrel or bat?', a: 'Listen to the clock. Running at night is usually rats or mice. Rolling and running in the morning is often squirrels. Fluttering at dusk points to bats.' },
    do: ['Put food, pet food and birdseed in hard containers', 'Trim branches back from the roof', 'Wet droppings with disinfectant and wipe up wearing gloves'], dont: ['Sweep or vacuum droppings dry', 'Seal the hole before they are out'],
    we: 'We look for the gaps first, trap what is inside, then close the gaps.' },
  { slug: 'termites', name: 'Termites', quote: 'termites', photo: 'wood', line: 'Slow, quiet and worth a proper look.', when: 'Swarms are most common in spring', urgency: 'Book this week. Damage builds over months, not days.',
    signs: [['A pile of wings', 'All the same length, on a sill or by a door.'], ['Mud tubes', 'Pencil-wide, running up from the soil or slab.'], ['Damaged wood', 'Tunnels along the grain, often lined with soil.'], ['Hollow wood', 'Baseboard or trim that sounds papery when tapped.']],
    mixup: { q: 'Termite or flying ant?', a: 'A termite is the same width all the way down and its four wings are the same length. A flying ant has a pinched waist and bent feelers. Keep one on clear tape so we can see it.' },
    do: ['Bag some wings', 'Photograph where you found them', 'Move firewood and mulch away from the wall'], dont: ['Break open the mud tubes', 'Spray the swarm. The colony is somewhere else'],
    we: 'We inspect, find where they are active and tell you which termite it is. Then you hear the treatment options before anything starts.' },
  { slug: 'bed-bugs', name: 'Bed bugs', quote: 'bedbugs', photo: 'bedroom', line: 'Not a sign of a dirty home. They travel in luggage.', when: 'Any time, often after travel', urgency: 'Book this week. Every week makes it a bigger job.',
    signs: [['Dots on the mattress', 'Like a felt-tip pen, along seams and corners.'], ['The bugs', 'Flat, reddish brown, the size of an apple seed.'], ['Shed skins', 'Pale, papery shells near the headboard.'], ['Bites in a row', 'On skin left bare at night. Some people do not react at all.']],
    mixup: { q: 'Bed bug, flea or mosquito bite?', a: 'You cannot tell from the bite alone. Fleas go for ankles, mosquitoes leave single bumps, bed bugs often leave a line. Look for dots on the mattress seam before you decide.' },
    do: ['Wash bedding hot, then dry on high for 30 minutes', 'Bag clean clothes and keep them closed', 'Keep sleeping in the same room'], dont: ['Drag the mattress through the house', 'Use a fogger, or alcohol on the bed. Alcohol catches fire'],
    we: 'We confirm it first, then treat bed frames, seams, outlets and baseboards. Eggs hatch later, so a second look matters.' },
  { slug: 'wasps-and-bees', name: 'Wasps and bees', quote: 'stinging', photo: 'nest', line: 'Tell us how high, and how close to the door.', when: 'Late spring to fall', urgency: 'Near a door, a play area or someone with an allergy: call today.',
    signs: [['A papery nest', 'Open cells under an eave: paper wasps. A closed ball: hornets or yellowjackets.'], ['Steady traffic to one gap', 'A nest inside a wall or in the ground.'], ['A hanging cluster', 'Usually honey bees resting. Often gone within two days.'], ['A humming wall', 'A bigger colony inside. Do not plug the hole.']],
    mixup: { q: 'Wasp or honey bee?', a: 'Honey bees are fuzzy and golden brown. Wasps are smooth with a thin waist. Healthy honey bees are worth saving, so ask about a local beekeeper first.' },
    do: ['Keep people and pets away from the flight path', 'Note the height and the nearest door', 'Take a photo from a distance'], dont: ['Plug the hole', 'Knock it down, burn it or hose it'],
    we: 'We tell you what it is before we do anything to it. Nests we can reach are usually dealt with in one visit. Nests inside walls take longer.', bite: 'Trouble breathing, a swollen face or throat, or dizziness after a sting means 911, right away.' },
  { slug: 'mosquitoes', name: 'Mosquitoes', quote: 'yard', photo: 'patio', line: 'If the yard is unusable by evening, start with the water.', when: 'Warm, wet months', urgency: 'Can wait for a normal visit.',
    signs: [['Bites at dusk', 'Worst near shade, hedges and still air.'], ['Bites in the house', 'One got in. Check the screens and doors.'], ['Wrigglers', 'Tiny commas moving in a saucer or bucket.'], ['A shady wall', 'They rest there all day and lift off when you walk past.']],
    mixup: { q: 'Mosquito or midge?', a: 'If the bite came from something you could barely see near the water, it was probably a biting midge. Yard treatment helps less with those, and we will tell you that first.' },
    do: ['Empty saucers, buckets and toys every few days', 'Clear the gutters', 'Run a fan on the porch. They are weak fliers'], dont: ['Treat a pond or storm drain yourself', 'Rely on zappers. They mostly catch other insects'],
    we: 'We treat the shade where they rest and deal with standing water. Flowering plants are left out so bees are not caught up in it.' },
  { slug: 'spiders', name: 'Spiders', quote: 'spiders', photo: 'garage', line: 'Most do no harm. A few are worth a call.', when: 'All year, most seen in late summer and fall', urgency: 'Can wait for a normal visit.',
    signs: [['Messy low webs', 'In garages, meter boxes and under patio chairs. Check before you reach.'], ['Round webs outside', 'Garden and orb spiders. They eat pests and rarely come in.'], ['Webs that come back fast', 'There is a food supply. Treat the insects and the spiders move on.'], ['Egg sacs', 'Small silk balls in corners. Removing them stops the next batch.']],
    mixup: { q: 'Should I worry about it?', a: 'Most spiders are harmless. Widow spiders live in much of the country, usually in dry, sheltered corners outside. Take a photo from a step back and send it to us.' },
    do: ['Shake out shoes and gloves left in the garage', 'Switch porch lights to warm bulbs, which draw fewer bugs', 'Move storage off the floor'], dont: ['Reach into dark gaps with bare hands', 'Kill every garden spider. They help'],
    we: 'We knock down webs and egg sacs, treat the corners they use and cut down the insects they feed on.', bite: 'For a bite that is very painful, spreading, or on a child, get medical care and call Poison Control at 1-800-222-1222.' },
];

// House check suspects and the service each one needs. Fire ants are left out: they live in the South only.
const SUSPECT = { roaches: 'g', rodents: 'rodent-exclusion', termites: 'termite-treatment', 'flying-ants': 'g', ants: 'g', 'carpenter-ants': 'g', 'bed-bugs': 'bed-bug-treatment', fleas: 'g', mosquitoes: 'mosquito-control', spiders: 'g', wasps: 'g', squirrels: 'wildlife-removal', bats: 'wildlife-removal', raccoon: 'wildlife-removal', silverfish: 'g' };

export default {
  base: 'pest-control', layout: 'src/layouts/Base.astro', workRoute: '/our-work/',
  traces: ['Perimeter Pest', 'Tampa', 'Seminole Heights', 'South Tampa', 'Carrollwood', 'Brandon', 'Riverview', 'Hillsborough', 'Florida', 'FDACS', 'palmetto', 'fire ant', 'drywood', 'brown widow', 'brown recluse', 'salt marsh', 'citrus', 'Dana R.', 'Marcus T.', 'Elena V.', 'Joel P.', 'Priya S.', 'visit note', 'visit report', 'no minimum term', 'first-visit fee', 'at no charge', 'quarterly plan', 'within a couple of hours', 'April 16', 'August 14', 'Plain vans', 'alligator', '2 business days', 'business days', 'sample reviews'],
  dropAlways: ['/plans/', '/guarantee/'],
  css: '@media(min-width:761px){.top .brand img{height:58px}}.lead-work-one{display:grid;gap:24px}.lead-work-one .card img{aspect-ratio:auto;max-height:520px}@media(min-width:900px){.lead-work-one{grid-template-columns:5fr 7fr;gap:64px;align-items:center}}.reviews.is-1{grid-template-columns:minmax(0,1fr);max-width:720px}',
  async build(ctx) {
    const { brief, base, f } = ctx, city = f('city'), name = f('name'), x = structuredClone(base.extra);
    const keys = new Set(brief.services.map((s) => s.key)), has = (k) => keys.has(k), general = GENERAL.find(has);
    const offers = (v) => FOR[v] === null || (FOR[v] ?? []).some(has);
    const services = brief.services.filter((b) => SVC[b.key]).map((b) => ({ slug: b.key, ...structuredClone(SVC[b.key]), price: '' }));
    if (services.length < 2) throw new Error('brief.json needs at least two services with a known key. Keys: ' + Object.keys(SVC).join(', '));
    // Their own photo for a service, where the brief says so.
    for (const p of brief.photos) for (const u of p.use ?? []) if (p.own && u.startsWith('service:')) { const s = services.find((s) => s.slug === u.slice(8)), id = `own_s_${u.slice(8).replace(/-/g, '_')}`; if (s && s.image !== id) { await ctx.photo(id, p, 1600); s.image = id; } }

    // The quote form asks only about pests they treat.
    const quote = structuredClone(base.quote), step = quote.steps.find((s) => s.id === 'pest');
    step.options = step.options.filter((o) => offers(o.value)); const pests = new Set(step.options.map((o) => o.value));
    quote.steps = quote.steps.filter((s) => !s.showIf?.pest || s.showIf.pest.some((v) => pests.has(v))).map((s) => (s.showIf?.pest ? { ...s, showIf: { ...s.showIf, pest: s.showIf.pest.filter((v) => pests.has(v)) } } : s));
    // A report for a home sale is a claim of its own, which no listing proves.
    const tw = quote.steps.find((s) => s.id === 'termite_why'); if (tw) tw.options = tw.options.filter((o) => o.value !== 'sale');
    const visit = quote.steps.find((s) => s.id === 'visit'); if (visit) visit.options = [{ value: 'once', label: 'One visit' }, { value: 'regular', label: 'Regular visits' }, { value: 'advise', label: 'Tell me what I need' }];
    const size = quote.steps.find((s) => s.id === 'size'); if (size) size.hint = 'A rough guess is fine.';
    quote.success = { ...quote.success, body: 'We will call you back. If it cannot wait, call us.' };

    // Pests and house check suspects, only for work they do.
    const pestList = PESTS.filter((p) => offers(p.quote)).map((p) => ({ ...p, service: FOR[p.quote] === GENERAL ? general : FOR[p.quote][0], price: '' }));
    const pestSlugs = new Set(pestList.map((p) => p.slug)), svc = (k) => (k === 'g' ? general : k);
    ctx.write('content/pests.ts', `// Made by scripts/lead/pest-control.mjs.\nexport const pests = ${JSON.stringify(pestList, null, 1)};\n`);
    const keep = Object.keys(SUSPECT).filter((k) => has(svc(SUSPECT[k])));
    const href = (h, k) => { const m = h.match(/^\/pests\/([^/]+)\//); if (m) return pestSlugs.has(m[1]) ? h : `/services/${svc(SUSPECT[k])}/`; if (h.startsWith('/services/')) return SUSPECT[k] === 'g' ? `/services/${general}/` : h; return h; };
    // Each kept suspect links to a page that exists here.
    // The others are taken out of the file, so no word of them reaches the page scripts.
    const F = 'content/finder.ts', src = fs.readFileSync(`${ctx.dir}/${F}`, 'utf8'), head = 'export const culprits: Culprit[] = [\n', a = src.indexOf(head) + head.length, b = src.indexOf('\n];\nexport function find');
    if (a < head.length || b < a) throw new Error(`pest-control/${F} has changed. Update scripts/lead/pest-control.mjs.`);
    const blocks = src.slice(a, b).split(/\n(?=  \{ id: ')/).filter((t) => keep.includes(t.match(/\{ id: '([a-z-]+)'/)?.[1]));
    ctx.write(F, src.slice(0, a) + blocks.map((t) => t.replace(/\{ id: '([a-z-]+)', name: '([^']*)', quote: '([^']*)', href: '([^']*)'/, (m, id, nm, q, h) => `{ id: '${id}', name: '${nm}', quote: '${q}', href: '${href(h, id)}'`)).join('\n') + src.slice(b));
    ctx.sub('src/components/HouseCheck.astro', 'Shaded band: the strip along the foundation we treat on a plan visit.', 'Shaded band: the strip along the foundation where an outside treatment usually goes.');

    // Facts for the opening: four true ones.
    const rating = f('rating') && f('reviewCount');
    const why = brief.why; // optional: what the owner says sets them apart, each with its source in the brief
    const facts = [rating && { icon: 'google', title: `${Number(f('rating')).toFixed(1)} on Google`, text: `from ${f('reviewCount')} reviews`, href: '/reviews/' }, ...(why?.facts ?? []), f('since') && { icon: 'clock', title: `Since ${f('since')}`, text: `based in ${city}` },
      f('credentials') && { icon: 'shield', title: f('credentials').split(',')[0].trim(), text: f('credentials').split(',').slice(1).join(' and').trim() || `in ${city}` },
      { icon: 'pin', title: `Based in ${city}`, text: [f('street'), f('postal')].filter(Boolean).join(', ') || f('state') || f('region') }, { icon: 'phone', title: 'Call us', text: f('phone'), href: `tel:+1${f('phone').replace(/\D/g, '')}` },
      { icon: 'turn', title: 'House check', text: 'see what it probably is', href: '#house' }].filter(Boolean).slice(0, 4);
    const picks = x.picks.filter((p) => pests.has(p.value)), shown = picks.slice(0, picks.length >= 8 ? 8 : picks.length >= 4 ? 4 : picks.length);

    // Their own photos.
    const own = (u) => brief.photos.find((p) => p.own && p.use?.includes(u));
    const aboutPic = own('about'); if (aboutPic) await ctx.photo('about_own', aboutPic, 1600);
    if (why?.photo) await ctx.photo('why_own', why.photo, 1200);
    // Town cards say their photos are stock, so their own photos stay out of them.
    const stockAreas = ['brandon', 'bungalow', 'patio', 'porch', 'eaves'], areaPhoto = Object.fromEntries(ctx.areas.map((a, i) => [a.slug, stockAreas[i % stockAreas.length]]));
    const areaNote = Object.fromEntries(ctx.areas.map((a) => [a.slug, a.name === city ? 'Where we are based' : `Near ${city}`]));
    const story = f('story') || '';
    Object.assign(x, {
      hero: { title: f('headline') || heroCopy('pest-control', city, brief.services.map((s) => s.key)).title, text: f('intro') || heroCopy('pest-control', city, brief.services.map((s) => s.key)).text },
      ...(why ? { why: { title: why.title, lead: why.lead, items: why.items, caption: why.photo?.caption ?? '', photo: why.photo ? 'why_own' : '', logo: Boolean(why.photo?.logo), price: why.price ?? '' } } : {}),
      picks: shown, facts, projects: [], team: [], reentry: 'until the product has dried', inspection: '',
      plans: { items: [], returnWindow: '', responseTime: '', recommended: '' },
      local: { healthDept: 'Your local health department', healthDeptUrl: '', batAdviceUrl: base.extra.local.batAdviceUrl, regulator: '', regulatorUrl: '', wdo: 'wood-destroying insect report', batSeason: 'Bats are not shut out while their young cannot fly, usually in early summer. Some states set dates for this.', seasons: [] },
      lead: { work: ctx.work, story, aboutText: story || 'Most pest problems come down to a way in, something to eat and somewhere damp. We look for those first, so the treatment goes where it does some good.', aboutPhoto: aboutPic ? 'about_own' : 'porch', areaPhoto, areaNote },
    });

    // Questions: true anywhere, and only about work they do.
    const faq = [
      ...(why?.faq ?? []),
      ...(why?.faq?.some((x) => x.q === 'How much does pest control cost?') ? [] : [{ q: 'How much does pest control cost?', a: 'It depends on the pest, the size of the home and how far it has spread. Call {phone} or send the form with a photo, and we will tell you what we think it needs.' }]),
      { q: 'Is one treatment enough, or do I need regular visits?', a: 'One visit is often enough for a single nest or a fresh ant trail. If the same bugs come back every year, regular visits can make more sense. We will tell you which we think fits.' },
      { q: 'When can children and pets go back in?', a: 'When treated areas are dry, and not before the time on the product label. We tell you the time for the product we use.' },
      ...(has('termite-treatment') ? [{ q: 'How do I know if it is termites or flying ants?', a: 'Look at the waist and the wings. Ants have a narrow waist and uneven wings. Termites have a straight body and four equal wings. Keep one on clear tape and send a photo.' }] : []),
      ...(has('rodent-exclusion') || has('wildlife-removal') ? [{ q: 'What is scratching in my walls at night?', a: 'Most often mice or rats. Running sounds in the morning point to squirrels, and fluttering at dusk points to bats. Use the house check to narrow it down.' }] : []),
      { q: 'How do I prepare for a visit?', a: 'Clear under the sinks, pick up toys and pet bowls, and cover fish tanks. Our getting ready page has a list for each kind of visit.' },
      ...(has('bed-bug-treatment') ? [{ q: 'Can you treat bed bugs without throwing out my mattress?', a: 'Usually, yes. Please do not drag it out before we have seen it, because that spreads them.' }] : []),
      ...(ctx.areas.length < 2 ? [{ q: 'Where do you work?', a: `We are based in ${city}. Send us your ZIP code and we will tell you if we can come.` }] : []),
    ];
    // Same advice as the template, with the times a label sets left to the label.
    const jobs = [
      general && ['General visit', ['Clear under the kitchen and bathroom sinks', 'Pick up toys, pet bowls and litter boxes', 'Cover fish tanks and turn off the air pump', 'Unlock gates and tell us about dogs'], 'Stay off treated areas until the product has dried. We tell you the time from the label.'],
      general && ['Fleas', ['Vacuum every floor and sofa, then empty it outside', 'Wash pet bedding hot', 'Ask your vet about treating the pets at the same time', 'Clear floors, including closets'], 'Everyone, pets included, stays out until the treated floors are dry. Then vacuum daily for two weeks.'],
      has('bed-bug-treatment') && ['Bed bugs', ['Wash bedding and clothes hot, then dry on high for 30 minutes', 'Bag clean things and keep the bags closed', 'Leave beds and furniture where they are', 'Empty the nightstands into bags, not into another room'], 'Plan to be out for a few hours. We tell you the time from the label.'],
      has('rodent-exclusion') && ['Rodents', ['Clear a path to the attic access', 'Put food and pet food in hard containers', 'Tell us where you hear them, and when'], 'No need to leave. Keep children and pets away from traps.'],
      has('termite-treatment') && ['Termites', ['Open access to the attic, garage and closets', 'Move furniture a foot from the outside walls', 'Find any earlier termite papers'], 'It depends on the treatment. We tell you before you agree to it.'],
      has('mosquito-control') && ['Mosquitoes', ['Bring in toys, bowls and laundry', 'Tell us about ponds, bee hives and vegetable beds', 'Mow before we come, not after'], 'Stay out of the yard until everything is dry.'],
    ].filter(Boolean);

    // Home page.
    const I = 'src/pages/index.astro', B = this.layout;
    ctx.sub(I, ' Plan prices online, no minimum term.', '');
    // Four pests in one row leave the form card half empty on wide screens, so they sit in two rows of two.
    if (shown.length <= 4) ctx.sub(I, 'facts={x.facts} />', 'facts={x.facts} />\n  <style is:global>@media(min-width:1001px){.op-form .qf.qf.qf-hero [data-tap] .qf-options{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>');
    if (ctx.ownHero) { const top = own('hero'); await ctx.photo('hero', top, 2400); ctx.sub(I, `photo={shot('technician')} tall={shot('technician-tall')} focus="30% 40%" focusPhone="30% 35%"`, `photo={shot('hero')} focus="${top.focus ?? '50% 50%'}" focusPhone="${top.focusPhone ?? '50% 50%'}"`); }
    else { // a man with a sprayer is wrong at the top of a trapper's or a bee rescue's page
      const named = brief.facts.name?.value ?? '', calm = /wildlife|critter|trapp(er|ing)|animal (control|removal)/i.test(named) ? ['atticroom', '62% 50%', '66% 50%'] : /honey ?bee|bee (rescue|removal|relocation)/i.test(named) ? ['bungalow', '50% 60%', '50% 60%'] : null;
      if (calm) ctx.sub(I, `photo={shot('technician')} tall={shot('technician-tall')} focus="30% 40%" focusPhone="30% 35%"`, `photo={shot('${calm[0]}')} focus="${calm[1]}" focusPhone="${calm[2]}"`);
    }
    ctx.sub(I, /const first: \[string, string\]\[\] = \[[^\n]*\];/, `const first: [string, string][] = ${JSON.stringify([['Walk around with you', 'Outside first, then the rooms where you saw something.'], ['Show you what we found', 'The gap, the nest or the droppings, so you see it too.'], ['Agree on the price', 'Nothing starts until you have said yes.'], ['Treat and close up', 'Treatment where pests travel and hide, and the small gaps pointed out.'], ['Tell you when to go back in', 'The product label sets the time. We tell you before we leave.']])}, work = (x as any).lead.work as any[];`);
    ctx.sub(I, '<p>Allow about an hour. You do not need to clean first. We have seen worse.</p>', '<p>You do not need to clean first. We have seen worse.</p>');
    const zipNo = 'We are not sure about that ZIP. Call and we will tell you straight.';
    ctx.sub(I, '<div class="first-zip"><Coverage site={site} label={`Do we come to your part of ${c.city}?`} button="Check ZIP" yes="Yes, we work in {area}." /></div>', `{site.areas.some((a) => a.zips.length > 0) && <div class="first-zip"><Coverage site={site} label={\`Do we come to your part of \${c.city}?\`} button="Check ZIP" yes="Yes, we work in {area}." no="${zipNo}" /></div>}`);
    ctx.sub(I, '<p>Signs to look for, what to do today, and what it costs.</p>', '<p>Signs to look for, and what to do today.</p>');
    ctx.sub(I, /\s*<section class="sec" id="plans">[\s\S]*?<\/section>/, '');
    ctx.sub(I, /<section class="sec promise">[\s\S]*?<\/section>/, story ? '<section class="sec promise"><div class="wrap promise-in">\n    <div><h2>Who we are</h2><p class="lead">{x.lead.story}</p><p><a class="btn is-accent" href="/about/">More about us</a></p></div>\n    <Photo photos={photos} id={x.lead.aboutPhoto} sizes="(min-width: 900px) 45vw, 100vw" class="promise-photo" />\n  </div></section>' : '');
    ctx.sub(I, 'Stay off treated areas {site.extra!.reentry}. Your visit note has the exact time from the product label.', 'Stay off treated areas {site.extra!.reentry}. The product label sets the exact time, and we tell you before we leave.');
    ctx.sub(I, '<p>Ask for the product label or data sheet and we will send it before we come.</p>', '<p>Ask us for the product label or safety data sheet if you want to read it first.</p>');
    ctx.sub(I, /\s*<section class="sec is-tint"><div class="wrap">\s*<div class="sec-head"><h2>What turns up when around \{c\.city\}[\s\S]*?<\/section>/, '');
    const R = /<section class="sec"><div class="wrap">\s*<div class="sec-head"><h2>From people we have visited<\/h2>[\s\S]*?<\/section>/;
    const n = ctx.reviews.length;
    ctx.sub(I, R, n ? `<section class="sec"><div class="wrap">\n    <div class="sec-head"><h2>From people we have visited</h2></div>\n    <ReviewCards site={site} items={site.reviews.slice(0, 3)} bar />\n    {x.google && <p><a class="link" href={x.google} target="_blank" rel="noopener">Read them all on Google</a></p>}\n  </div></section>` : '');
    // Their own work: three photos in a row, or one beside its heading.
    const workSec = !ctx.work.length ? '' : ctx.work.length === 1
      ? '{work.length > 0 && <section class="sec"><div class="wrap lead-work-one"><div class="sec-head" style="margin:0"><h2>Our work</h2><p>{work[0].title || work[0].alt}. A photo from one of our own jobs.</p></div><div class="card"><Photo photos={photos} id={work[0].id} sizes="(min-width: 900px) 56vw, 100vw" /></div></div></section>}\n  '
      : '{work.length > 0 && <section class="sec"><div class="wrap"><div class="sec-head"><h2>Our work</h2><p>Photos from our own jobs.</p></div><div class="cards">{work.slice(0, 2).map((p: any) => <a class="card is-work" href="/our-work/"><Photo photos={photos} id={p.id} sizes="(min-width: 640px) 46vw, 100vw" /><h3>{p.title || p.alt}</h3></a>)}</div>{work.length > 2 && <p style="margin-top:24px"><a class="link" href="/our-work/">See all our work</a></p>}</div></section>}\n  ';
    ctx.sub(I, '<section class="sec is-ruled"><div class="wrap split"><div class="split-head"><h2>Questions we get on the phone</h2>', `${workSec}<section class="sec is-ruled"><div class="wrap split"><div class="split-head"><h2>Questions we get on the phone</h2>`);
    ctx.sub(I, '</Base>', '  <style is:global>.is-work img{object-position:50% 18%}</style>\n</Base>'); // heads stay in the picture
    ctx.sub(I, '<Faq items={[1, 3, 7, 0, 8].map((i) => site.faq[i])} />', '<Faq items={site.faq.slice(0, 5)} />');

    // Why people pick them: only when the brief has it. After the first visit steps, and again on the about page.
    if (why) {
      const sec = `<section class="sec promise why" id="why"><div class="wrap promise-in">
    <div><h2>{site.extra!.why.title}</h2><p class="lead">{site.extra!.why.lead}</p><dl class="why-list">{site.extra!.why.items.map((w: any) => <div><dt>{w.title}</dt><dd>{w.text}</dd></div>)}</dl></div>
    {site.extra!.why.photo && <figure class:list={["why-pic", site.extra!.why.logo && "is-logo"]}><Photo photos={photos} id={site.extra!.why.photo} sizes="(min-width: 900px) 45vw, 100vw" class="promise-photo" />{site.extra!.why.caption && <figcaption>{site.extra!.why.caption}</figcaption>}</figure>}
  </div></section>
  <style is:global>.why-list{display:grid;gap:0;margin:8px 0 0}.why-list>div{padding:18px 0;border-top:1px solid color-mix(in srgb,var(--on-dark) 28%,transparent)}.why-list dt{font-weight:700;font-size:1.3rem;line-height:1.3}.why-list dd{margin:6px 0 0;line-height:1.5}.why-pic{margin:0}.why-pic.is-logo img{background:none!important;border-radius:0}.why-pic figcaption{margin-top:12px;font-size:1rem}</style>`;
      ctx.sub(I, '  <section class="sec"><AreaMap', `  ${sec}\n\n  <section class="sec"><AreaMap`);
      ctx.sub('src/pages/about.astro', '  <section class="sec"><div class="wrap split"><div class="split-head"><h2>Check us before you book</h2>', `  ${sec}\n  <section class="sec"><div class="wrap split"><div class="split-head"><h2>Check us before you book</h2>`);
    }

    // Footer: no empty email line or hours table.
    if (!f('email')) ctx.sub(B, '<br /><a href={`mailto:${c.email}`}>{c.email}</a>', '');
    if (!f('hours')) { ctx.sub(B, /\s*<table class="hours">[\s\S]*?<\/table>/, ''); ctx.sub('src/components/Quote.astro', /\s*<dl class="quote-hours">[\s\S]*?<\/dl>/, ''); }
    // A logo that is only a mark gets the name beside it.
    if (f('logo') && brief.logoHasName === false) ctx.sub(B, '      <Brand site={site} />', '      <div style="display:flex;align-items:center;gap:10px;min-width:0"><Brand site={site} /><a href="/" class="brand" style="font-size:1.1rem;white-space:normal" aria-hidden="true" tabindex="-1">{site.brand.name}</a></div>');
    ctx.sub('src/components/Quote.astro', /const plans = Object\.fromEntries\([^\n]*\);/, "const plans = { once: 'One visit', regular: 'Regular visits' }, sizes = { s: 'up to 2,000 sq ft', m: '2,000 to 3,000 sq ft', l: 'over 3,000 sq ft' };");

    // About.
    const A = 'src/pages/about.astro';
    ctx.sub(A, 'We would rather close a gap once than spray around it every month. So a visit starts with a walk around the house, not with the sprayer.', '{site.extra!.lead.aboutText}');
    if (aboutPic) { ctx.sub(A, '{site.demo && <p class="fine">Stock photo, not a member of the team.</p>}', ''); ctx.sub(A, '<Photo photos={photos} id="technician"', '<Photo photos={photos} id="about_own"'); }
    ctx.sub(A, /<dl class="rows is-wide">[\s\S]*?<\/dl>/, '<dl class="rows is-wide"><div><dt>Look before pricing</dt><dd>If a job needs a look first, we say so before we give you a number.</dd></div><div><dt>Use less, place it better</dt><dd>Bait and closed gaps first. Treatment where it does a job.</dd></div><div><dt>Tell you what we used</dt><dd>What we found, what we used, and when it is safe to go back in.</dd></div><div><dt>Say when you do not need us</dt><dd>A few garden spiders do not need a treatment.</dd></div></dl>');
    ctx.sub(A, 'Look it up, and ask whoever comes to the door for their ID card.', 'Your state pesticide regulator can tell you if it is current.');
    ctx.sub(A, '<p><a class="link" href={L.regulatorUrl} rel="noopener">{L.regulator}</a></p>', '');

    // Services.
    const SI = 'src/pages/services/index.astro', SS = 'src/pages/services/[slug].astro';
    ctx.sub(SI, 'description="General plans, one-time visits, termites, rodents, bed bugs, mosquitoes and wildlife. What each includes and what it costs."', `description={\`What ${'${site.brand.name}'} does: ${services.map((s) => s.name.toLowerCase()).join(', ')}.\`}`);
    ctx.sub(SI, /<h1>Services and what they cost<\/h1><p class="lead">[\s\S]*?<\/p>/, '<h1>Pick the pest, see how we deal with it</h1><p class="lead">Each page covers what the job involves, what is usually separate and what sets the price. We tell you the price before any work starts.</p>');
    ctx.sub(SI, '<b>{s.price}</b>', '');
    ctx.sub(SS, '`${s.short} ${s.price}. What is included, what is not, and how the visit goes.`', '`${s.short} What it involves, and how the visit goes.`');
    ctx.sub(SS, /<section class="sec is-tint"><div class="wrap price">[\s\S]*?<\/div><\/section>/, '<section class="sec is-tint"><div class="wrap price">\n    <div><h2>What sets the price</h2><p>We tell you the price before any work starts. A photo or a short call is often enough to give you an idea.</p>{site.extra!.why?.price && <p><b>{site.extra!.why.price}</b></p>}</div>\n    <div><h3>It depends on</h3><ul class="ticks">{s.movers.map((x: string) => <li><span>{x}</span></li>)}</ul></div>\n  </div></section>');
    ctx.sub(SS, '<h2>Included</h2>', '<h2>What it involves</h2>'); ctx.sub(SS, '<h2>Not included</h2>', '<h2>Usually a separate job</h2>');
    ctx.sub(SS, 'Tap through a few questions. We call back during business hours, usually within a couple of hours.', 'Tap through a few questions, and we will call you back.');

    // Pests.
    const PI = 'src/pages/pests/index.astro', PS = 'src/pages/pests/[slug].astro';
    ctx.sub(PI, 'description={`Ants, roaches, rats, termites, bed bugs, wasps, mosquitoes and spiders: the signs, how urgent it is and what it costs in ${site.contact.city}.`}', `description="${pestList.map((p) => p.name).join(', ')}: the signs, and how soon to act."`);
    ctx.sub(PI, 'Each page has the signs, the look-alikes, what to do today and what it costs.', 'Each page has the signs, the look-alikes and what to do today.');
    ctx.sub(PI, '<th scope="col">Price</th>', ''); ctx.sub(PI, '<td data-l="Price">{p.price}</td>', '');
    ctx.sub(PS, ': signs, urgency and cost`}', ': signs and urgency`}'); ctx.sub(PS, ' Signs of ${low}, what to do today, what we do and the price.', ' Signs of ${low}, what to do today and what we do.');
    ctx.sub(PS, '<div><dt>Price</dt><dd>{p.price}</dd></div>', '');

    // Areas: their towns, with advice that is true for any of them.
    ctx.write('content/areas.ts', `// Made by scripts/lead/pest-control.mjs.\nexport const areas = ${JSON.stringify(ctx.areas.map((a) => ({ ...a, note: areaNote[a.slug], houses: `Tell us what you are seeing in ${a.name}, and where. We will tell you what we think it is.`, means: [['Ways in', 'Gaps at pipes, vents, doors and the roof edge are how most pests get inside. They are worth checking on any house.'], ['Water', 'Leaks, damp crawl spaces and standing water draw ants, roaches and mosquitoes.'], ['Wood and soil', 'Wood touching soil, and firewood stacked against a wall, draw termites and carpenter ants.']], tip: 'Send a photo with your request. It often tells us what it is before we come.' })), null, 1)};\n`);
    ctx.write('content/projects.ts', '// Made by scripts/lead/pest-control.mjs. A lead has no visit reports.\nexport const projects: any[] = [];\n');
    if (ctx.areas.length > 1) {
      const AI = 'src/pages/areas/index.astro', AS = 'src/pages/areas/[slug].astro', map = "({ 'seminole-heights': 'bungalow', 'south-tampa': 'southtampa', carrollwood: 'brandon', brandon: 'patio' } as any)[a.slug] ?? a.slug";
      ctx.sub(AI, map, '(site.extra as any).lead.areaPhoto[a.slug]'); ctx.sub(AS, map, '(site.extra as any).lead.areaPhoto[a.slug]');
      ctx.sub(AI, 'Different streets, different pests. Pick your area to see what the houses there tend to get.', 'Pick your town to see what we check first.');
      ctx.sub(AI, '<div class="zipbox"><Coverage site={site} label="Check your ZIP code" yes="Yes, we work in {area}." /></div>', `{site.areas.some((a) => a.zips.length > 0) && <div class="zipbox"><Coverage site={site} label="Check your ZIP code" yes="Yes, we work in {area}." no="${zipNo}" /></div>}`);
      ctx.sub(AI, "<p>{a.note}. ZIP {a.zips.join(', ')}</p>", "<p>{(site.extra as any).lead.areaNote[a.slug]}{a.zips.length > 0 && `. ZIP ${a.zips.join(', ')}`}</p>");
      ctx.sub(AS, "description={`${a.note}. What homes in ${a.name} tend to get, and what we check first. ZIP ${a.zips.join(', ')}.`}", 'description={`Pest control in ${a.name} from ${site.brand.name}. What we check first, and how to reach us.`}');
      ctx.sub(AS, 'href={`/quote/?zip=${a.zips[0]}`}', "href={a.zips[0] ? `/quote/?zip=${a.zips[0]}` : '/quote/'}");
      ctx.sub(AS, '<h2>What that means for pests</h2>', '<h2>What we check first</h2>');
      ctx.sub(AS, "<p>We cover ZIP {a.zips.join(', ')}.</p>", "{a.zips.length > 0 && <p>We cover ZIP {a.zips.join(', ')}.</p>}");
    }

    // Getting ready, urgent help and the small pages.
    const PR = 'src/pages/prepare.astro';
    ctx.sub(PR, /const jobs: \[string, string\[\], string\]\[\] = \[[\s\S]*?\n\];/, `const jobs: [string, string[], string][] = ${JSON.stringify(jobs)};`);
    ctx.sub(PR, 'The product label sets how long to stay out. We write the exact time on your visit note. The times here help you plan the day.', 'The product label sets how long to stay out, and we tell you the time. The notes here help you plan the day.');
    ctx.sub(PR, 'the label and the data sheet. We send them before the visit, not after.', 'the label and the safety data sheet, and read them before the visit.');
    const U = 'src/pages/urgent.astro';
    ctx.sub(U, '<a href={L.healthDeptUrl} rel="noopener">{L.healthDept}</a> or animal control can collect it for testing.', 'Your local health department or animal control can tell you how to get it tested.');
    ctx.sub(U, '<p>Bats in the attic but not in your rooms? That is a planned job. {L.batSeason} <a href="/services/wildlife-removal/">How we handle it</a></p>', has('wildlife-removal') ? '<p>Bats in the attic but not in your rooms? That is a planned job. {L.batSeason} <a href="/services/wildlife-removal/">How we handle it</a></p>' : '');
    const urgentItems = [general && '<li><h3>A wasp nest by a door or play area</h3><p>Keep everyone away from the flight path. Do not block the hole or hose it.</p></li>', has('rodent-exclusion') && '<li><h3>A rat in the living space</h3><p>Shut the door to that room and lift food off low shelves. Do not corner it.</p></li>', general && '<li><h3>A humming wall</h3><p>It may be a big colony. Do not drill, tap or seal it.</p></li>'].filter(Boolean);
    ctx.sub(U, /<ul class="signs">[\s\S]*?<\/ul>/, `<ul class="signs">\n    ${urgentItems.join('')}</ul>`);
    if (!f('hours')) ctx.sub(U, /<p class="fine" style="margin-top:14px">We answer during business hours:[\s\S]*?<\/p>/, '<p class="fine" style="margin-top:14px">If nobody answers, leave a message or send the short request.</p>');
    ctx.sub(U, 'It is free and open day and night.', 'It is free and always open.');
    if (Array.isArray(f('hours')) && f('hours').length === 1 && /24 hours/i.test(f('hours')[0].time)) ctx.sub(U, /We answer during business hours: \{[^\n]*?\.join\('\. '\)\}\./, 'We are open 24 hours, Monday to Sunday.');
    ctx.sub('src/pages/thank-you.astro', 'We answer during business hours, usually within a couple of hours. If it cannot wait, call', 'We will call you back. If it cannot wait, call');
    const RV = 'src/pages/reviews.astro';
    ctx.sub(RV, 'say about their visits, by pest and area.', 'say about working with us.');
    ctx.sub(RV, /<p class="lead">Each one says which pest and which part of town\.<\/p>\{site\.demo && <p class="fine">[^<]*<\/p>\}/, '<p class="lead">Short extracts from Google. {site.extra!.google && <a href={site.extra!.google} target="_blank" rel="noopener">Read them all there</a>}</p>');
    if (!n) ctx.sub(RV, /<section style="padding-bottom:clamp\(64px,8vw,112px\)"><div class="wrap"><ReviewCards[\s\S]*?<\/section>/, '');
    ctx.sub('src/pages/faq.astro', 'description="Prices, contracts, pets and children, preparing for a visit, termites, bed bugs and home-sale reports, answered plainly."', 'description="Prices, pets and children, preparing for a visit and more, answered plainly."');
    const TE = 'src/pages/terms.astro';
    ctx.sub(TE, 'The terms for quotes, visits, plans and canceling with', 'The terms for quotes and visits with');
    ctx.sub(TE, 'The written agreement you sign for a job comes first. This page covers everything else.', 'What we agree with you for a job comes first. This page covers the rest.');
    ctx.sub(TE, /<h2>Prices<\/h2><p>[^<]*<\/p>/, '<h2>Prices</h2><p>This site shows no prices. The price that counts is the one we agree with you before work starts.</p>');
    ctx.sub(TE, /\s*<h2>Plans and canceling<\/h2><p>[^\n]*?<\/p>/, '');
    ctx.sub(TE, 'Stay out of treated areas for the time on your visit note', 'Stay out of treated areas for the time we give you');
    ctx.sub(TE, /\s*<h2>Guarantee<\/h2><p>[^\n]*?<\/p>/, '');
    const PV = 'src/pages/privacy.astro';
    ctx.sub(PV, 'your address, visit notes and payment records', 'your address, service records and payment records');
    if (!f('email')) ctx.sub(PV, 'Write to <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> or call', 'Call');

    // Our work: their own photos on one page, without the sample reports.
    ctx.remove('src/pages/our-work/[slug].astro'); ctx.overlay('pest-control/our-work.astro', 'src/pages/our-work/index.astro');

    // Chat, from the same true answers.
    const chat = {
      step: 'pest', quick: ['How much does pest control cost?', 'When can children and pets go back in?'],
      urgent: [
        { words: ['breathing', 'breathe', 'cant breathe', 'swollen face', 'swollen throat', 'throat+swell*', 'face+swell*', 'allergic', 'anaphyla*', 'stung+dizzy', 'stung+faint*', 'many stings', 'stung+many times'], answer: 'Call 911 now. Trouble breathing, a swollen face or throat, dizziness or many stings at once can be a severe allergic reaction. If they carry an epinephrine injector, use it.', link: { label: 'Urgent help', href: '/urgent/' } },
        { words: ['swallow*', 'poisoned', 'poisoning', 'ate+poison', 'ate+bait', 'ate+pellets', 'sprayed+eyes', 'breathed in'], answer: 'If someone has collapsed or cannot breathe, call 911. Otherwise call Poison Control at 1-800-222-1222. It is always open. Have the product label with you. For a pet, call your vet.' },
        { words: ['bat+room', 'bat+bedroom', 'bat+house', 'bat+inside', 'bat+bit', 'bat+bite', 'bat+scratch*'], answer: 'Do not touch the bat or let it out. Get people and pets out of the room and shut the door. Then call your local health department, because it may need to be tested for rabies. If anyone was bitten or scratched, wash it with soap and water and get medical help.', link: { label: 'What to do first', href: '/urgent/#bats' } },
      ],
      topics: [
        { words: ['cost', 'price', 'how much', 'visit+cost'], faq: 'How much does pest control cost' },
        ...(why?.faq ?? []).filter((q) => q.words).map((q) => ({ words: q.words, faq: q.q.replace(/\?$/, '') })),
        { words: ['one treatment', 'plan', 'one time', 'quarterly', 'monthly', 'regular'], faq: 'Is one treatment enough' },
        { words: ['kids', 'children', 'pet', 'dog', 'cat', 'safe', 'baby'], faq: 'When can children and pets' },
        { words: ['prepare', 'prep', 'before you come', 'get ready'], faq: 'How do I prepare', link: { label: 'How to prepare', href: '/prepare/' } },
        { words: ['termite', 'swarm*', 'flying ant', 'mud tube', 'winged'], faq: 'How do I know if it is termites', job: 'termites', link: { label: 'About termites', href: '/pests/termites/' } },
        { words: ['scratching', 'noise+wall', 'noise+attic', 'in my walls'], faq: 'What is scratching in my walls', link: { label: 'Use the house check', href: '/find/' } },
        { words: ['mouse', 'mice', 'rat', 'rodent'], answer: 'We trap what is inside, then close the ways in. If a rat is in the room now, shut the door and do not corner it.', job: 'rodents', link: { label: 'About mice and rats', href: '/pests/mice-and-rats/' } },
        { words: ['bed bug', 'bedbug', 'mattress', 'bites+bed'], faq: 'Can you treat bed bugs', job: 'bedbugs', link: { label: 'About bed bugs', href: '/pests/bed-bugs/' } },
        { words: ['wasp', 'bee', 'bees', 'hornet', 'nest', 'sting', 'stung', 'yellow jacket'], answer: 'Keep everyone away from the flight path. Do not block the hole, hose it, or drill a humming wall. If anyone who was stung has trouble breathing, a swollen face or throat, or dizziness, call 911.', job: 'stinging', link: { label: 'About wasps and bees', href: '/pests/wasps-and-bees/' } },
        { words: ['ant', 'ants'], answer: 'We follow the trail to the nest and treat it. Until then, wipe the trail with soapy water and note where it goes.', job: 'ants', link: { label: 'About ants', href: '/pests/ants/' } },
        { words: ['roach', 'roaches', 'cockroach'], answer: 'We treat roaches inside and out. The page below shows the signs to look for.', job: 'roaches', link: { label: 'About roaches', href: '/pests/cockroaches/' } },
        { words: ['spider', 'spiders', 'web', 'webs'], answer: 'Most spiders do no harm. We treat the corners they use and the insects they feed on.', job: 'spiders', link: { label: 'About spiders', href: '/pests/spiders/' } },
        { words: ['mosquito*'], answer: 'We treat where mosquitoes rest and empty where they breed.', job: 'yard', link: { label: 'About mosquitoes', href: '/pests/mosquitoes/' } },
        { words: ['bat', 'bats', 'squirrel', 'raccoon', 'opossum', 'wildlife', 'attic+animal'], answer: 'We get them out, check for young, then close the hole.', job: 'wildlife', link: { label: 'About wildlife', href: '/services/wildlife-removal/' } },
      ],
    };
    return { services, faq, quote, extra: x, nav: base.nav, estimator: undefined, chat };
  },
};
