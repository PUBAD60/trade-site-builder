import { defineSite } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';

/* Everything a new client changes is in this file. Prices, reviews and projects below are SAMPLES. */
const phone = '(214) 555-0142', tel = '+12145550142';

export default defineSite({
  demo: true,
  url: 'https://trade-roofing.pages.dev',
  trade: 'roofing',
  schemaType: 'RoofingContractor',

  brand: { name: 'Evencourse Roofing', short: 'Evencourse' }, // add logo: '/logo.svg' and logoOnDark: '/logo-light.svg' to replace the built-in mark
  contact: {
    phone, tel, email: 'office@example.com',
    city: 'Dallas', region: 'TX',
    hours: [{ days: 'Monday to Friday', time: '7am to 6pm' }, { days: 'Saturday', time: '8am to 2pm' }],
    emergency: 'Active leaks: call any time, day or night.',
  },
  // Empty values stay hidden. Texas has no state roofing license; add a city registration or another state's license here,
  // e.g. licences: [{ label: 'CSLB C-39 license', number: '000000' }], insurer: 'Name of carrier'
  trust: { licences: [], insurer: '', warranty: '10-year workmanship warranty', memberships: [],
    proof: { rating: 4.8, count: 163, source: 'Google', since: 2009, jobs: 2100, jobsLabel: 'Roofs done' } }, // demo figures

  theme: {
    colors: { bg: '#fbfbf9', surface: '#f0f0ec', ink: '#15181a', muted: '#424648', line: '#d3d4ce', primary: '#f26100', accent: '#ad4200', dark: '#15181a' },
    fonts: { display: { name: 'Archivo', weights: [600] }, body: { name: 'Archivo', weights: [400, 600] } },
    radius: { sm: '8px', md: '12px', lg: '18px' },
  },

  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'See your roof', href: '/see-your-roof/' },
    { label: 'Prices', href: '/cost/' },
    { label: 'Our work', href: '/projects/' },
    { label: 'Reviews', href: '/reviews/' },
    { label: 'About', href: '/about/' },
  ],
  cta: { label: 'Get a quote', href: '/quote/' },

  services: [
    { slug: 'roof-replacement', name: 'Roof replacement', short: 'Curling shingles, bald patches or a new leak every year. The old roof comes off, the wood gets checked and every layer goes back new.', price: 'From $425 per square', image: 'nailing', job: 'replace' },
    { slug: 'leak-repair', name: 'Leak and roof repair', short: 'The stain on the ceiling is rarely under the hole. We trace it back, usually to flashing, a valley or a cracked pipe boot.', price: '$150 to $1,500', image: 'chimney', job: 'leak' },
    { slug: 'storm-damage', name: 'Storm and hail damage', short: 'Hail bruises shingles and wind creases them, and neither shows well from the yard. You get photos of every slope and a report to keep.', price: '$195 inspection, credited to any work', image: 'hail', job: 'storm' },
    { slug: 'emergency-tarp', name: 'Emergency tarp', short: 'A tarp over the ridge keeps rain out of the attic and ceilings, so the repair can wait for a dry day.', price: 'Priced on the call', image: 'historic', job: 'tarp' },
    { slug: 'roof-inspection', name: 'Roof inspection', short: 'Flashing, vents, valleys and the attic, looked at before a sale or after a storm, so you know what needs doing and what can wait.', price: '$195, credited to any work', image: 'ladder', job: 'inspect' },
    { slug: 'gutters', name: 'Gutters', short: 'Water over the front edge means a blocked, sagging or undersized gutter. New runs slope to the downspout and empty away from the house.', price: '$8 to $15 per foot', image: 'ranch2', job: 'gutters' },
  ],

  areas: [
    { slug: 'lakewood', name: 'Lakewood', zips: ['75206', '75214', '75218'], note: 'Steep Tudor gables, old plank decking and mature trees.' },
    { slug: 'lake-highlands', name: 'Lake Highlands', zips: ['75231', '75238', '75243'], note: 'Low, wide ranch roofs where valleys and vents do the leaking.' },
    { slug: 'oak-cliff', name: 'Oak Cliff', zips: ['75203', '75208', '75211', '75224'], note: 'Craftsman bungalows, often with more than one layer up there.' },
    { slug: 'richardson', name: 'Richardson', zips: ['75080', '75081', '75082'], note: 'Mid-century ranches with shallow pitches and big overhangs.' },
    { slug: 'plano', name: 'Plano', zips: ['75023', '75024', '75025', '75074', '75075', '75093'], note: 'Two-story brick homes with many hips, valleys and chimneys.' },
    { slug: 'garland', name: 'Garland', zips: ['75040', '75041', '75042', '75043', '75044'], note: 'Post-war single-story homes, most of them simple to price.' },
  ],

  // SAMPLES. Replace with real reviews (name, job, link to the source) or empty the list to hide the section.
  reviews: [
    { name: 'Sample customer A', place: 'Lakewood', job: 'Roof replacement', rating: 5, text: 'Two sheets of decking were rotten. They sent me photos before they changed them, and the price per sheet was already on the quote.' },
    { name: 'Sample customer B', place: 'Plano', job: 'Leak repair', rating: 5, text: 'Another company wanted to sell me a roof. These folks replaced the flashing around the chimney and it has been dry since.' },
    { name: 'Sample customer C', place: 'Richardson', job: 'Storm inspection', rating: 4, text: 'They told me the hail had not done enough to bother with. I kept the report and the photos.' },
    { name: 'Sample customer D', place: 'Garland', job: 'Roof replacement', rating: 5, text: 'Plywood over the windows, tarps on the roses, and a magnet over the driveway twice. The dog has not found a nail yet.' },
  ],

  faq: [
    { q: 'How much does a new roof cost here?', a: 'Most single-family homes land between $13,000 and $30,000 in architectural shingle. Roof area, steepness, height and old layers move the price. Our estimator shows a range in a minute, and the written quote follows a visit.' },
    { q: 'Repair or replace: how do I know?', a: 'If the damage is in one place and the shingles around it still bend without cracking, repair. If granules are filling the gutters, shingles are curling on more than one slope, or leaks keep moving, it is time to price a replacement. We show you photos and you decide.' },
    { q: 'Can you put new shingles over old ones?', a: 'Sometimes code allows one extra layer. We do not do it, because nobody can check the decking or replace the flashing underneath.' },
    { q: 'How long does replacement take?', a: 'One day for most single-story homes, two for larger or steeper roofs. Rain moves the date. We never open more roof than we can close the same day.' },
    { q: 'Will insurance pay for hail or wind damage?', a: 'It depends on your policy and on what the adjuster finds. We document the roof and give you the report. You file the claim, and your insurer makes the decision.' },
    { q: 'Do I still pay my deductible?', a: 'Yes. It is part of your policy, and Texas law says you have to pay it. Be careful with any roofer who offers a way around that.' },
    { q: 'What if you find rotten decking?', a: 'We stop, photograph it and send you the picture. The price per sheet is printed on your quote, so you know the cost before we start.' },
    { q: 'What do the two warranties cover?', a: 'The manufacturer covers defects in the shingles. Our workmanship warranty covers how we put them on. Ask any roofer to put the second one in writing, with the number of years.' },
    { q: 'How do you protect my yard and pick up nails?', a: 'Plywood over windows and AC units, tarps on beds, a trailer for debris. We sweep with a rolling magnet at the end of each day and again before the final walk.' },
    { q: 'Are you insured, and can I check?', a: 'Ask for our certificates of general liability and workers’ compensation insurance. We have the insurance agent send them to you directly, which is how you should get them from any roofer. Texas does not license roofers at state level, so insurance matters more here.' },
  ],

  quote: {
    endpoint: '', // your form address (Formspree, Basin, a Worker...). Empty = demo, nothing is sent.
    submitLabel: 'Send my request',
    success: { title: 'Got it. Your request is in.', body: 'We call back the same working day. If water is coming in, please phone us now.' },
    smsConsent: 'Text me about this request. This is optional. Message frequency varies, message and data rates may apply. Reply STOP to opt out or HELP for help.',
    steps: [
      { id: 'job', question: 'What is going on?', type: 'choice', options: [
        { value: 'leak', label: 'It is leaking' }, { value: 'storm', label: 'Storm or hail damage' }, { value: 'replace', label: 'I want a new roof' },
        { value: 'repair', label: 'A repair, not urgent' }, { value: 'inspect', label: 'An inspection' }, { value: 'tarp', label: 'An emergency tarp' }, { value: 'gutters', label: 'Gutters' }, { value: 'unsure', label: 'Not sure yet' } ] },

      { id: 'inside', question: 'Is water coming inside right now?', type: 'choice', showIf: { job: ['leak', 'storm', 'tarp'] }, options: [
        { value: 'yes', label: 'Yes, right now', stop: { title: 'Call us now. Do not go on the roof.', body: 'Put a bucket under the drip and move what you can. If water is near lights or outlets, switch off that circuit at the breaker, but only if you can reach the panel without standing in water. Cannot call? Press Back and pick “It comes and goes” to send a request instead.', call: { label: `Call ${phone}`, tel } } },
        { value: 'onoff', label: 'It comes and goes' }, { value: 'no', label: 'No water inside' } ] },
      { id: 'started', question: 'When did it start?', type: 'choice', showIf: { job: ['leak', 'storm', 'tarp'] }, options: [
        { value: 'today', label: 'Today' }, { value: 'week', label: 'This week' }, { value: 'storm', label: 'After a storm' }, { value: 'longer', label: 'Longer ago' } ] },
      { id: 'claim', question: 'Have you talked to your insurer?', hint: 'It changes the paperwork you need from us. It does not change the price.', type: 'choice', showIf: { job: ['storm'] }, options: [
        { value: 'filed', label: 'I have filed a claim' }, { value: 'thinking', label: 'Thinking about it' }, { value: 'no', label: 'No' }, { value: 'unsure', label: 'Not sure' } ] },

      { id: 'roofnow', question: 'What is on the roof today?', type: 'choice', showIf: { job: ['replace', 'repair', 'inspect'] }, options: [
        { value: 'shingle', label: 'Shingles' }, { value: 'metal', label: 'Metal' }, { value: 'tile', label: 'Tile' }, { value: 'flat', label: 'Flat roof' }, { value: 'unsure', label: 'Not sure' } ] },
      { id: 'stories', question: 'How many stories?', type: 'choice', showIf: { job: ['replace'] }, options: [
        { value: '1', label: 'One' }, { value: '2', label: 'Two' }, { value: '3', label: 'Three or more' } ] },
      { id: 'pitch', question: 'How steep is it?', type: 'choice', showIf: { job: ['replace'] }, options: [
        { value: 'low', label: 'Low', hint: 'Easy to walk on', image: '/pitch/low.svg' }, { value: 'medium', label: 'Medium', hint: 'Most homes', image: '/pitch/medium.svg' }, { value: 'steep', label: 'Steep', hint: 'Nobody walks on it', image: '/pitch/steep.svg' }, { value: 'unsure', label: 'Not sure', hint: 'We will measure', image: '/pitch/unsure.svg' } ] },
      { id: 'size', question: 'How big is the home?', hint: 'Living area, all floors. A guess is fine.', type: 'choice', showIf: { job: ['replace'] }, options: [
        { value: 's', label: 'Under 1,500 sq ft' }, { value: 'm', label: '1,500 to 2,500' }, { value: 'l', label: '2,500 to 3,500' }, { value: 'xl', label: 'Over 3,500' } ] },
      { id: 'material', question: 'What would you like up there?', type: 'choice', showIf: { job: ['replace'] }, options: [
        { value: 'arch', label: 'Architectural shingle', hint: 'What most homes have' }, { value: 'threetab', label: '3-tab shingle', hint: 'Lowest price' }, { value: 'metal', label: 'Standing seam metal' }, { value: 'tile', label: 'Tile' }, { value: 'advise', label: 'Advise me' } ] },
      { id: 'look', question: 'Any color in mind?', hint: 'If you used the 3D house, your pick is already here.', type: 'text', optional: true, showIf: { job: ['replace'] } },
      { id: 'when', question: 'When would you like it done?', type: 'choice', showIf: { job: ['replace', 'repair', 'inspect', 'gutters'] }, options: [
        { value: 'asap', label: 'As soon as you can' }, { value: 'q', label: 'In 1 to 3 months' }, { value: 'later', label: 'Later' }, { value: 'pricing', label: 'Just pricing' } ] },

      { id: 'zip', question: 'Where is the house?', hint: 'The ZIP code is enough for now.', type: 'zip' },
      { id: 'photos', question: 'Got any photos?', hint: 'Up to 5, from the ground or from inside. Please do not climb up for them.', type: 'photo', optional: true },
      { id: 'contact', question: 'Who should we call?', type: 'contact' },
    ],
  },

  extra: {
    chat,
    hero: { title: 'Roof repairs and new roofs in {city}', text: 'A leak, missing shingles or a roof near the end of its life? We come and look, then price every layer in writing.' },
    // Tiles in the hero form. `job` must match a value of the first quote step. `icon` is 24-grid line path data.
    picker: [
      { job: 'leak', label: 'It is leaking', icon: 'M3 10l9-6 9 6 M12 11.5s-3.5 4-3.5 6.5a3.5 3.5 0 0 0 7 0c0-2.500-3.500-6.500-3.500-6.500z' },
      { job: 'storm', label: 'Storm or hail', icon: 'M7 14.5a4 4 0 0 1-.4-8A5.500 5.500 0 0 1 17 7a3.700 3.700 0 0 1 .3 7.500z M8 18.500v.01 M12 18v.01 M16 18.500v.01 M10 21.500v.01 M14 21.500v.01' },
      { job: 'tarp', label: 'Emergency tarp', icon: 'M3 13l9-7 9 7 M6 11.500l6-4.500 6 4.500 M5 13v7h14v-7 M12 7v13' },
      { job: 'repair', label: 'A repair', icon: 'M14 6a4 4 0 0 1 5-1l-3 3 1 2 2 1 3-3a4.500 4.500 0 0 1-6 5l-8 8-3-3 8-8a4.500 4.500 0 0 1 1-4z' },
      { job: 'replace', label: 'A new roof', icon: 'M2 12l10-8 10 8 M5 10v10h14V10 M9 20v-5h6v5' },
      { job: 'inspect', label: 'An inspection', icon: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13z M15.300 15.300L21 21 M7.500 11l2 2 3.500-4' },
      { job: 'gutters', label: 'Gutters', icon: 'M3 7h18l-2 5H5z M7 12v3a2 2 0 0 0 2 2h0 M18 12v8' },
      { job: 'unsure', label: 'Not sure yet', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.600.300-1 .800-1 1.500v.700 M12 17v.01' },
    ],
    // Four short proofs under the hero. Keep only what is true for the business.
    facts: [
      { icon: 'clock', title: 'Since 2009', text: 'roofing Dallas homes' }, { icon: 'google', title: '4.8 on Google', text: 'from 163 reviews', href: '/reviews/' },
      { icon: 'paper', title: 'Every layer priced', text: 'decking rate on the quote' }, { icon: 'shield', title: '10-year warranty', text: 'on our workmanship', href: '/warranty/' },
    ],
    /** Planned replacement only. Rates are dollars per square (100 sq ft of roof), first tear-off included. */
    estimator: {
      waste: 1.1, roundTo: 500,
      start: { sqft: 2000, stories: '1', garage: 'two', pitch: 'medium', material: 'arch', layers: '1' },
      sqft: { min: 800, max: 5000, step: 100 },
      stories: [{ value: '1', label: 'One', divide: 1, factor: 1 }, { value: '2', label: 'Two', divide: 2, factor: 1.08 }, { value: '3', label: 'Three', divide: 3, factor: 1.15 }],
      garage: [{ value: 'none', label: 'None', sqft: 0 }, { value: 'one', label: 'One car', sqft: 280 }, { value: 'two', label: 'Two cars', sqft: 450 }],
      pitch: [{ value: 'low', label: 'Low', factor: 1.054 }, { value: 'medium', label: 'Medium', factor: 1.118 }, { value: 'steep', label: 'Steep', factor: 1.3 }],
      materials: [
        { value: 'threetab', label: '3-tab shingle', low: 425, high: 650 }, { value: 'arch', label: 'Architectural shingle', low: 500, high: 750 },
        { value: 'metal', label: 'Standing seam metal', low: 950, high: 1600 }, { value: 'tile', label: 'Tile', low: 900, high: 1700 } ],
      layers: [{ value: '1', label: 'One layer', extra: 0 }, { value: '2', label: 'Two', extra: 1 }, { value: '3', label: 'Three', extra: 2 }],
      tearoff: { low: 100, high: 150 },
      disclaimer: 'A planning range, not a quote. It leaves out decking repairs. We confirm the real price after measuring your roof.',
    },

    /** Sample quote sheet. `layer` ties a line to a layer in the 3D house. */
    sampleQuote: {
      job: 'Single-story brick home, 30 squares, medium pitch',
      lines: [
        { name: 'Tear off one layer and haul it away', qty: 30, unit: 'sq', rate: 95, text: 'Every old shingle comes off, down to the wood, and leaves in our trailer.' },
        { name: 'Ice-and-water barrier, valleys and chimney', qty: 4, unit: 'rolls', rate: 110, layer: 'ice' },
        { name: 'Synthetic underlayment', qty: 30, unit: 'sq', rate: 28, layer: 'underlayment' },
        { name: 'Drip edge, all eaves and rakes', qty: 240, unit: 'ft', rate: 3.25, text: 'A bent metal edge that sends water into the gutter and off the wood behind it.' },
        { name: 'New chimney and wall flashing', qty: 1, unit: 'set', rate: 650, layer: 'flashing' },
        { name: 'Pipe boots', qty: 4, unit: 'each', rate: 75, text: 'Collars that seal around each plumbing pipe. They crack before shingles do, so we fit new ones.' },
        { name: 'Architectural shingles, starter and ridge caps', qty: 33, unit: 'sq', rate: 345, layer: 'shingles' },
        { name: 'Ridge vent', qty: 42, unit: 'ft', rate: 14, layer: 'vent' },
        { name: 'Yard protection, trailer and magnet sweep', qty: 1, unit: 'job', rate: 480, text: 'Plywood, tarps, the trailer, and two passes with a rolling magnet for nails.' },
        { name: 'City permit', qty: 1, unit: 'each', rate: 200, text: 'We pull it. The fee is set by the city, so it changes with your address.' },
      ],
      decking: { name: 'New decking, only if we find rot', rate: 95, unit: 'sheet', max: 12 },
      terms: 'Deposit on material delivery, balance after the final walk. Nothing is due when you sign.',
    },

    visual: {
      materials: [
        { value: 'arch', label: 'Shingle', long: 'architectural shingle', colors: [
          { name: 'Charcoal', hex: '#3b3d40' }, { name: 'Pewter', hex: '#73777a' }, { name: 'Weathered wood', hex: '#7b6a57' }, { name: 'Driftwood', hex: '#978a78' }, { name: 'Chestnut', hex: '#66473a' }, { name: 'Slate blue', hex: '#4d5b69' } ] },
        { value: 'metal', label: 'Standing seam', long: 'standing seam metal', colors: [
          { name: 'Black', hex: '#25272a' }, { name: 'Galvalume', hex: '#b4b9bb' }, { name: 'Bronze', hex: '#4c4036' }, { name: 'Dove gray', hex: '#8b8f90' }, { name: 'Forest', hex: '#34483e' }, { name: 'Barn red', hex: '#7a2f27' } ] },
        { value: 'tile', label: 'Tile', long: 'tile', colors: [
          { name: 'Terracotta', hex: '#b2603c' }, { name: 'Adobe', hex: '#c08a62' }, { name: 'Walnut', hex: '#6c4b3a' }, { name: 'Sandstone', hex: '#c7ab85' }, { name: 'Ash', hex: '#7d7a75' }, { name: 'Old clay', hex: '#93492f' } ] },
      ],
      walls: [
        { name: 'Red brick', kind: 'brick', hex: '#96523f' }, { name: 'White brick', kind: 'brick', hex: '#e9e6df' }, { name: 'White siding', kind: 'lap', hex: '#efeeea' },
        { name: 'Greige siding', kind: 'lap', hex: '#b9b0a2' }, { name: 'Blue-gray siding', kind: 'lap', hex: '#6d7d88' }, { name: 'Charcoal siding', kind: 'lap', hex: '#45494d' },
      ],
      layers: [
        { id: 'shingles', name: 'Shingles', text: 'The part you see: laminated shingles with six nails each, a starter row at the edge and caps along the ridge.' },
        { id: 'vent', name: 'Ridge vent', text: 'A slot along the peak lets hot attic air out, so the shingles do not cook from below.' },
        { id: 'flashing', name: 'Flashing', text: 'Bent metal where the roof meets the chimney. We fit new pieces, because old flashing under new shingles is where many leaks begin.' },
        { id: 'underlayment', name: 'Underlayment', text: 'A tough sheet over the whole roof that keeps water out if wind ever takes a shingle.' },
        { id: 'ice', name: 'Ice-and-water barrier', text: 'A sticky membrane that seals around nails, used in valleys and around chimneys where water piles up.' },
        { id: 'decking', name: 'Decking', text: 'The wood sheets everything is nailed to. We photograph them once the old roof is off, and swap a sheet only if it is soft or split.' },
      ],
    },

    roofDay: [
      { time: '7:00', title: 'We cover the house first', text: 'Plywood goes over windows and the AC unit. Tarps go on flower beds. The trailer sits on boards, not on your drive.', photo: 'protect' },
      { time: '8:00', title: 'Old roof off', text: 'Everything comes off down to the wood. We only open what we can close before the end of the day.', photo: 'tearoff' },
      { time: '10:30', title: 'You see your decking', text: 'We photograph every bare slope and text or email you the pictures. Soft sheets are marked and changed at the price on your quote.' },
      { time: '11:30', title: 'Dry before lunch', text: 'Barrier, underlayment and flashing go on. From here, rain is a nuisance and not a problem.', photo: 'historic' },
      { time: '1:00', title: 'Shingles, vents and caps', text: 'Six nails to a shingle, in the nail line. The foreman checks each slope before the ladder moves.', photo: 'nailing' },
      { time: '5:00', title: 'Magnet sweep and a walk with you', text: 'Two passes with a rolling magnet over lawn, beds and drive. Then we walk the house together, and only then ask for the balance.' },
    ],

    // SAMPLES with stock photos. Replace with your own jobs; add before/after pairs only from the same house and angle.
    projects: [
      { slug: 'two-story-brick-plano', title: 'Two-story brick, Plano', area: 'plano', photo: 'brick2', material: 'Architectural shingle, Pewter', squares: 38, days: 2, reason: 'Granules in the gutters and three separate leaks in two years.', found: 'Four soft sheets of decking under the main valley, where old flashing had been reused.', did: 'Full tear-off, new valley barrier, new wall flashing and a continuous ridge vent in place of six box vents.' },
      { slug: 'painted-ranch-richardson', title: 'Painted brick ranch, Richardson', area: 'richardson', photo: 'ranch', extra: ['ranch2'], material: 'Architectural shingle, Charcoal', squares: 24, days: 1, reason: 'Selling the house, and the inspector had flagged curled shingles.', found: 'Decking was sound. One bathroom fan was venting into the attic.', did: 'One-day replacement, fan ducted through the roof with its own boot, new black gutters.' },
      { slug: 'blue-single-story-garland', title: 'Single-story hip roof, Garland', area: 'garland', photo: 'blue', material: 'Architectural shingle, Weathered wood', squares: 27, days: 1, reason: 'Two layers of shingles, the lower one from before the current owners.', found: 'Two layers as expected, plus nails that had missed the rafters along one eave.', did: 'Both layers off, eave re-nailed, wood-tone shingle picked in the 3D house and checked against a real sample.' },
      { slug: 'dormers-lake-highlands', title: 'Brick with dormers, Lake Highlands', area: 'lake-highlands', photo: 'dormer', material: 'Architectural shingle, Charcoal', squares: 31, days: 2, reason: 'A stain on the bedroom ceiling below the left dormer.', found: 'Step flashing on both dormers had been caulked instead of replaced.', did: 'Full replacement, with new step flashing woven into each course around both dormers.' },
      { slug: 'steep-gables-lakewood', title: 'Steep gables, Lakewood', area: 'lakewood', photo: 'craftsman', material: 'Architectural shingle, Weathered wood', squares: 42, days: 3, reason: 'Wind had lifted shingles on the west gable twice in one spring.', found: 'Original plank decking with gaps too wide for modern nails.', did: 'New decking laid over the planks on two slopes, six-nail pattern throughout, ropes and harnesses for the whole job.' },
    ],

    warranties: {
      maker: { title: 'The manufacturer covers the shingles', points: ['Defects in the product itself', 'Length and terms depend on the shingle you pick', 'You get the registration and the paper copy'], not: 'It does not cover bad installation.' },
      ours: { title: 'We cover the work', points: ['Leaks caused by how we installed it', 'Flashing, vents, boots and nailing', 'Moves to the next owner once, in writing'], not: 'It does not cover storms, falling limbs or other trades walking on the roof.' },
    },

    /** Shown on storm and claim pages for contact.region. Have a lawyer check it, and paste the exact wording a state requires.
     *  large: true sets the text to half of the page title or 12pt, whichever is bigger (Florida asks for this). */
    stormDisclosure: {
      TX: { title: 'Texas: what the law says', large: false, points: ['You must pay the deductible in your policy. A roofer may not waive it, pay it or rebate it.', 'A roofer may not act as a public adjuster on a roof they are working on, or advertise that they will negotiate or settle your claim.', 'Your insurer may ask for proof that you paid your deductible.'], link: { label: 'Texas Department of Insurance: roofing and insurance', href: 'https://www.tdi.texas.gov/Consumer/storms/roofing-and-insurance-know-the-law.html' } },
      FL: { title: 'Florida: please read before you contact us about a roof claim', large: true, points: ['The consumer is responsible for payment of any insurance deductible.', 'It is insurance fraud, punishable as a felony of the third degree, for a contractor to pay, waive or rebate all or part of a deductible with intent to defraud.', 'It is insurance fraud, punishable as a felony of the third degree, to intentionally file a claim with false, incomplete or misleading information.'], link: { label: 'Florida Statutes 489.147', href: 'https://m.flsenate.gov/statutes/489.147' } },
      CO: { title: 'Colorado: what the law says', large: false, points: ['A roofer may not pay, waive or rebate any part of your insurance deductible, or promise to.'], link: { label: 'Colorado Revised Statutes 6-22-105', href: 'https://colorado.public.law/statutes/crs_6-22-105' } },
      VA: { title: 'Virginia: what the law says', large: false, points: ['A contractor may not promise to pay, waive or rebate your insurance deductible as a reason to hire them.'], link: { label: 'Code of Virginia 59.1-618', href: 'https://law.lis.virginia.gov/vacode/title59.1/chapter17/section59.1-618/' } },
      default: { title: 'Before you file a claim', large: false, points: ['You are responsible for the deductible in your policy.', 'Your insurer decides what is covered. We document the roof; we do not negotiate claims.'] },
    },

    about: { since: '', story: ['We repair and replace roofs on ordinary houses. We do not sell solar or siding, so a small repair is worth our time.', 'The name comes from the trade. A course is one row of shingles. If the first course is straight and even, the rest of the roof follows it. If it is not, no amount of caulk will save you.'] },
  },
});
