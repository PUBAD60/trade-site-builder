/** UK roofers: slate and tile instead of asphalt shingle, lofts, battens, underlay and leadwork, the excess instead of the deductible, no US licensing or hail claims. UK spelling. */
export function gb(ctx, { x, quote, faq, services, sub, I }) {
  // Pictures of asphalt shingles do not show a UK roof.
  const img = { 'roof-replacement': 'tile', 'leak-repair': 'drip', 'storm-damage': 'clouds' }, short = { 'roof-replacement': 'Slipped slates, brittle underlay or a new leak every winter. The old covering comes off, the timber gets checked and every layer goes back new.',
    'leak-repair': 'The stain on the ceiling is rarely under the hole. We trace it back, usually to leadwork, a valley or a slipped slate.',
    'storm-damage': 'Wind shifts ridge tiles and slips slates, and the gaps are hard to see from the ground. Each slope needs a look up close.',
    'emergency-tarp': 'A tarpaulin over the ridge keeps rain out of the loft and ceilings, so the repair can wait for a dry day.',
    'roof-inspection': 'Leadwork, ridges, valleys and the loft, looked at before a sale or after a storm, so you know what needs doing and what can wait.',
    gutters: 'Water over the front edge means a blocked, sagging or undersized gutter. New runs slope to the downpipe and drain away from the walls.' };
  for (const s of services) { if (img[s.slug] && !String(s.image).startsWith('own_')) s.image = img[s.slug]; if (short[s.slug]) s.short = short[s.slug]; }
  ctx.overlay('roofing/gb/src', 'src');
  ctx.sub('src/data/services.ts', "faq: [1, 6, 7], second: 'drip' }", "faq: [1, 6, 7], second: 'gear' }");

  // The 3D house: slate in place of shingle (the house draws it with the same shapes), tile, metal; UK walls.
  const v = x.visual, m = (k) => v.materials.find((a) => a.value === k);
  Object.assign(m('arch'), { label: 'Slate', long: 'slate', colors: [{ name: 'Blue-grey', hex: '#4d5560' }, { name: 'Dark grey', hex: '#3b3d40' }, { name: 'Green-grey', hex: '#5b645e' }, { name: 'Heather', hex: '#5a5361' }, { name: 'Black', hex: '#2a2c2f' }, { name: 'Light grey', hex: '#7a7e82' }] });
  Object.assign(m('tile'), { label: 'Tile', long: 'tile', colors: [{ name: 'Terracotta', hex: '#b2603c' }, { name: 'Red', hex: '#93492f' }, { name: 'Brown', hex: '#6c4b3a' }, { name: 'Grey concrete', hex: '#6f7072' }, { name: 'Antique red', hex: '#8a4a3a' }, { name: 'Charcoal', hex: '#3e3f41' }] });
  Object.assign(m('metal'), { label: 'Metal', long: 'metal' });
  v.materials = [m('arch'), m('tile'), m('metal')];
  v.walls = [{ name: 'Red brick', kind: 'brick', hex: '#96523f' }, { name: 'Blonde sandstone', kind: 'brick', hex: '#c9a878' }, { name: 'Red sandstone', kind: 'brick', hex: '#9a5a48' }, { name: 'Painted brick', kind: 'brick', hex: '#e9e6df' }, { name: 'Grey brick', kind: 'brick', hex: '#8b8a86' }, { name: 'Dark brick', kind: 'brick', hex: '#5b3d33' }];
  const L = Object.fromEntries(v.layers.map((l) => [l.id, l]));
  Object.assign(L.shingles, { name: 'Slates or tiles', text: 'The part you see: each slate or tile fixed to the battens, with a ridge along the top.' });
  Object.assign(L.vent, { text: 'A vented ridge lets warm, damp loft air out, so the timbers stay dry.' });
  Object.assign(L.flashing, { name: 'Leadwork', text: 'Lead where the roof meets the chimney. Old lead under a new roof is where many leaks begin.' });
  Object.assign(L.underlayment, { name: 'Underlay', text: 'A breathable membrane over the whole roof that keeps water out if a slate ever slips.' });
  Object.assign(L.ice, { name: 'Valley lining', text: 'Lead or a preformed liner in the valleys and around chimneys, where water piles up.' });
  Object.assign(L.decking, { name: 'Sarking and battens', text: 'The timber everything is fixed to. It gets checked once the old roof is off, and only bad lengths are replaced.' });

  // The form.
  const st = (id) => quote.steps.find((s) => s.id === id), relabel = (id, map) => { const s = st(id); if (s) for (const o of s.options) if (map[o.value]) o.label = map[o.value]; };
  relabel('job', { storm: 'Storm damage', tarp: 'An emergency cover' });
  if (st('roofnow')) st('roofnow').options = [{ value: 'slate', label: 'Slate' }, { value: 'tile', label: 'Tiles' }, { value: 'flat', label: 'Flat roof' }, { value: 'metal', label: 'Metal' }, { value: 'unsure', label: 'Not sure' }];
  if (st('material')) st('material').options = [{ value: 'arch', label: 'Slate' }, { value: 'tile', label: 'Concrete or clay tile' }, { value: 'metal', label: 'Metal' }, { value: 'flat', label: 'Flat roof' }, { value: 'advise', label: 'Advise me' }];
  if (st('stories')) st('stories').question = 'How many storeys?';
  if (st('look')) st('look').question = 'Any colour in mind?';
  relabel('size', { s: 'Under 140 m²', m: '140 to 230 m²', l: '230 to 325 m²', xl: 'Over 325 m²' });
  if (st('claim')) st('claim').hint = 'It changes the paperwork you need. It does not change the price.';
  for (const p of x.picker) p.label = { storm: 'Storm damage', tarp: 'Emergency cover' }[p.job] ?? p.label;

  // Questions, in the same places.
  faq[1].a = 'If the damage is in one place, a repair is usually enough. If slates or tiles are slipping on more than one slope, the underlay has failed, or leaks keep moving, it is time to price a new roof.';
  faq[2] = { q: 'Can new slates or tiles go over the old ones?', a: 'No. Slates and tiles are fixed to battens, so the old covering has to come off. That is also the chance to check the timber and the underlay.' };
  faq[3] = { q: 'How long does a new roof take?', a: 'Often a few days for a house, longer for a larger or steeper roof. Scaffolding goes up first, and rain moves the dates.' };
  faq[4] = { q: 'Will my home insurance pay for storm damage?', a: 'It depends on your policy and on what your insurer finds. Wear and tear is not usually covered. You make the claim, and your insurer makes the decision.' };
  faq[5] = { q: 'Do I still pay the excess?', a: 'Yes. The excess is set in your policy and is yours to pay. Be careful with anyone who offers a way around it.' };
  faq[6] = { q: 'What if the timber underneath is rotten?', a: 'Rotten sarking or battens have to be replaced before the new roof goes on. Ask for that price on your quote, so you know the cost before work starts.' };
  faq[7] = { q: 'What do the two guarantees cover?', a: 'The manufacturer covers defects in the slates, tiles or membrane. A workmanship guarantee covers how they were fitted. Ask any roofer to put the second one in writing, with the number of years.' };
  faq[8] = { q: 'How is my garden protected, and who clears up?', a: 'Ask before work starts. Scaffolding, sheets over windows and beds, and a skip for the old roof are the usual way.' };
  faq[9] = { q: 'How do I check a roofer?', a: 'Ask to see their public liability insurance, and whether they belong to a trade body. Look at roofs they have done nearby, and get the quote in writing.' };

  x.warranties = {
    ours: { title: 'The roofer guarantees the work', points: ['Leaks caused by how the roof was fitted', 'Leadwork, ridges, valleys and fixings', 'How many years, in writing'], not: 'It does not cover storms or falling branches.' },
    maker: { title: 'The manufacturer covers the materials', points: ['Defects in the slates, tiles or membrane', 'Length and terms depend on the product', 'Ask for the paperwork when the job is done'], not: 'It does not cover poor fitting.' },
  };
  x.roofDay = [
    { time: '01', title: 'Scaffolding goes up', text: 'Edge protection goes on, and windows and beds are covered before anything comes off.', photo: 'protect' },
    { time: '02', title: 'Old roof off', text: 'Slates or tiles, battens and underlay come off. Only as much is opened as can be covered again.', photo: 'tearoff' },
    { time: '03', title: 'The timber gets checked', text: 'With the roof bare, rotten sarking or rafters show. Ask to see photos before they are replaced.' },
    { time: '04', title: 'Underlay and battens', text: 'A breathable membrane and new battens go on. From here, rain is a nuisance and not a problem.', photo: 'historic' },
    { time: '05', title: 'Slates or tiles, ridge and lead', text: 'Each piece is fixed to the battens, the ridge goes on, and the leadwork is dressed in.', photo: 'tile' },
    { time: '06', title: 'Clear-up and a last look', text: 'The skip goes, the garden is cleared, and the roof is checked before the scaffolding comes down.' },
  ];
  x.stormDisclosure.default = { title: 'Before you make a claim', large: false, points: ['You pay the excess in your policy.', 'Your insurer decides what is covered.'] };

  if (!ctx.f('story')) x.about.story = ['Roof work goes wrong when someone quotes before they look. We start with the stain, the loft and the leadwork, so you know what has failed before you pay to fix it.'];

  // Words on the pages.
  sub(I, ['<li>New flashing listed, not assumed</li><li>Barrier and underlayment by name</li><li>A price per sheet for bad decking</li>', '<li>New leadwork listed, not assumed</li><li>Underlay and battens by name</li><li>A price for any bad timber</li>'],
    ['<Pic id="chimney" class="sample-pic"', '<Pic id="tileclose" class="sample-pic"'], ['<Pic id="nailing" class="photo svc-pic"', '<Pic id="tile" class="photo svc-pic"'],
    ['<h2>Two warranties, two jobs</h2>', '<h2>Two guarantees, two jobs</h2>'], ['Try shingle, metal or tile in any color, against your walls.', 'Try slate, tile or metal in any colour, against your walls.']);
  sub('src/components/RoofDay.astro', ['What usually happens on a one-day replacement, in order.', 'What usually happens on a roof replacement, in order.']);
  sub('src/components/RoofTool.astro', ['alt="Sample house with a charcoal shingle roof and red brick walls"', 'alt="Sample house with a dark slate roof and red brick walls"'], ['Shown with architectural shingle.', 'Shown with slate.'], ['<legend>Roof color <b', '<legend>Roof colour <b'], ['aria-pressed="true">Color</button>', 'aria-pressed="true">Colour</button>'], ['Screens shift color.', 'Screens shift colour.'], ['change the colors and lift', 'change the colours and lift'], ['{["Material", "Color", "Walls", "Layers"].map(', '{["Material", "Colour", "Walls", "Layers"].map('], ['data-tab={n.toLowerCase()}', "data-tab={n.toLowerCase().replace('colour', 'color')}"]);
  sub('src/pages/services/[slug].astro', ["{slug === 'storm-damage' && <section class=\"wrap after\"><Hail /></section>}", '']);
  sub('src/pages/see-your-roof/index.astro', ['<li>Check whether your HOA has a list</li>', '<li>Check whether you are in a conservation area</li>'], ['<li>Darker roofs run hotter. Good attic airflow matters more with them</li>', '<li>Good loft airflow matters with any roof</li>'], ['Try shingle, metal and tile colors', 'Try slate, tile and metal colours'], ['Before you fall for a color', 'Before you fall for a colour'], ['See your roof in 3D: colors and layers', 'See your roof in 3D: colours and layers'], ['comparing materials and colors quickly, and for seeing what sits under the shingles', 'comparing materials and colours quickly, and for seeing what sits under the slates']);
  const M = 'src/pages/materials/index.astro';
  ctx.sub(M, /const list = \[[\s\S]*?\n\];/, `const list = [
  { id: 'slate', n: 'Slate and tile', ph: 'tileclose', price: '', good: 'Most houses in the UK. Natural slate lasts for generations and suits steep roofs. Concrete and clay tiles cost less and come in many shapes and colours.', think: 'Both are fixed to battens over an underlay. A few slipped or cracked pieces are usually a repair, not a new roof.', q: 'arch' },
  { id: 'metal', n: 'Metal', ph: 'metal', price: '', good: 'Low pitches, extensions and modern designs. Standing seam panels run from ridge to eave with hidden fixings.', think: 'Rain is louder on metal, and the edges and fixings need care. Check with the council if you are in a conservation area.', q: 'metal' },
  { id: 'flat', n: 'Flat roofs', ph: 'flat', price: '', good: 'Extensions, garages and dormers where the pitch is too low for slate or tile.', think: 'Felt, rubber and fibreglass all work. The edges and the drainage matter more than the middle.', q: 'advise' },
];`);
  sub(M, ['title="Roofing materials compared" description="Asphalt shingle, standing seam metal, tile and flat roofing:', 'title="Roofing materials compared" description="Slate, tile, metal and flat roofing:'], ['<Title title="Shingle, metal, tile or flat"', '<Title title="Slate, tile, metal or flat"'], ['how long you plan to stay.', 'how long you plan to stay. And in a conservation area, on what the council allows.']);
  sub('src/pages/about/index.astro', ['<li><b>General liability.</b> It pays if we damage your house. Ask for the certificate, sent by the insurance agent.</li><li><b>Workers’ compensation.</b> It pays if someone gets hurt on your roof. Not every state requires it, so ask.</li><li><b>City registration.</b> Some cities register roofing contractors even when the state does not license them.</li>', '<li><b>Public liability insurance.</b> It pays if a roofer damages your house. Ask to see the certificate.</li><li><b>Employers’ liability insurance.</b> The law requires it when a roofer employs staff. Ask to see it.</li><li><b>Trade bodies.</b> Some roofers belong to one. Ask which, and check with the body itself.</li>'], ['photo="crew"', 'photo="ladder"']);
  sub('src/pages/terms/index.astro', ['Colors differ between screens', 'Colours differ between screens']);
  sub('src/pages/thank-you/index.astro', ['Try colors on the 3D house', 'Try colours on the 3D house']);
  sub('src/pages/privacy/index.astro', ['warranty records as long as the law and the warranty require', 'guarantee records as long as the law and the guarantee require'], ['Some states give you further rights, and we follow the law where you live.', 'UK data protection law gives you rights over your details, and we follow it.']);
}
