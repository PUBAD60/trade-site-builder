import { estimate, usd } from '../../core/lib/estimate.ts';
import type { EstimatorConfig } from '../../core/lib/config';
import { defineSite, type Step } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';

/* ------------------------------------------------------------------
   SAMPLE BUSINESS. Everything in this file is demo data.
   Replace it with the client's own facts, then set demo to false.
------------------------------------------------------------------- */

const name = 'Tandem Air';
const tel = '+18165550142';
const phone = '(816) 555-0142';

const leaveTheHouse = {
  title: 'Leave the house now.',
  body: 'Get everyone outside first. Do not flip switches, light anything or start a car in the garage. Once you are well away, call 911 or your gas utility’s emergency line. We can look at the equipment after they say it is clear.',
  call: { label: 'Call 911', tel: '911' },
};

const problems = [
  { value: 'cooling', label: 'No cooling', hint: 'Warm air, or nothing at all' },
  { value: 'heat', label: 'No heat' },
  { value: 'noise', label: 'Strange noise' },
  { value: 'leak', label: 'Water leak' },
  { value: 'smell', label: 'Burning or musty smell', hint: 'If you see smoke, leave and call 911' },
  { value: 'thermostat', label: 'Thermostat trouble' },
  { value: 'other', label: 'Something else' },
];
const danger = [
  { value: 'gas', label: 'I smell gas', hint: 'Rotten egg smell', stop: leaveTheHouse },
  { value: 'co', label: 'A CO alarm is going off', stop: leaveTheHouse },
];

const steps: Step[] = [
  // The home hero shows the first eight as tiles. cooling, heat, noise, leak and thermostat are repairs that already say what is wrong.
  { id: 'need', question: 'What do you need?', type: 'choice', options: [
    { value: 'cooling', label: 'No cooling', hint: 'Warm air, or nothing at all' },
    { value: 'heat', label: 'No heat' },
    { value: 'noise', label: 'Strange noise' },
    { value: 'leak', label: 'Water leaking' },
    { value: 'thermostat', label: 'Thermostat trouble' },
    { value: 'new', label: 'A new system', hint: 'Replacing or adding one' },
    { value: 'maintenance', label: 'A tune-up or plan' },
    { value: 'air', label: 'Ducts or air quality' },
    { value: 'repair', label: 'Another repair', hint: 'Something else stopped working' },
  ] },
  { id: 'zip', question: 'What ZIP code is the home in?', type: 'zip' },
  // Repair
  { id: 'problem', question: 'What is happening?', type: 'choice', showIf: { need: ['repair'] }, options: [...danger, ...problems] },
  // The gas and CO stop for repairs picked from a tile, where the furnace may be involved.
  { id: 'safe', question: 'Do you smell gas, or is a CO alarm going off?', type: 'choice', showIf: { need: ['heat', 'noise'] }, options: [...danger, { value: 'no', label: 'No, neither' }] },
  { id: 'running', question: 'Is the system running at all?', type: 'choice', showIf: { need: ['repair', 'cooling', 'heat', 'noise', 'leak', 'thermostat'] }, options: [
    { value: 'yes', label: 'Yes, but not right' }, { value: 'partly', label: 'It starts, then stops' }, { value: 'no', label: 'No, it is dead' }, { value: 'unsure', label: 'Not sure' } ] },
  { id: 'risk', question: 'Is anyone at home at risk from the heat or cold?', hint: 'A baby, an older adult, or someone who is ill.', type: 'choice', showIf: { need: ['repair', 'cooling', 'heat', 'noise', 'leak', 'thermostat'] }, options: [
    { value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' } ] },
  { id: 'soon', question: 'How soon do you need someone?', type: 'choice', showIf: { need: ['repair', 'cooling', 'heat', 'noise', 'leak', 'thermostat'] }, options: [
    { value: 'today', label: 'Today' }, { value: 'days', label: 'In the next day or two' }, { value: 'week', label: 'This week is fine' } ] },
  // New system
  { id: 'interest', question: 'Which system are you thinking about?', type: 'choice', showIf: { need: ['new'] }, options: [
    { value: 'advise', label: 'Not sure, advise me' },
    { value: 'ac-furnace', label: 'AC and furnace' }, { value: 'heat-pump', label: 'Heat pump' }, { value: 'dual-fuel', label: 'Dual fuel' }, { value: 'ductless', label: 'Ductless' },
    { value: 'ac', label: 'AC only' }, { value: 'furnace', label: 'Furnace only' } ] },
  { id: 'tier', question: 'Which options should we quote?', hint: 'We can put all three in writing.', type: 'choice', showIf: { need: ['new'] }, options: [
    { value: 'all', label: 'Show me all three' }, { value: 'good', label: 'Good' }, { value: 'better', label: 'Better' }, { value: 'best', label: 'Best' } ] },
  { id: 'rooms', question: 'How many rooms need heating and cooling?', type: 'choice', showIf: { need: ['new'], interest: ['ductless'] }, options: [
    { value: '1', label: 'One' }, { value: '2', label: 'Two' }, { value: '3', label: 'Three' }, { value: '4', label: 'Four' }, { value: '5', label: 'Five or more' } ] },
  { id: 'size', question: 'Roughly how big is the home?', hint: 'This only narrows the price range. We measure before we choose equipment.', type: 'choice', showIf: { need: ['new'], interest: ['advise', 'ac-furnace', 'heat-pump', 'dual-fuel', 'ac', 'furnace'] }, options: [
    { value: 'xs', label: 'Under 1,200 sq ft' }, { value: 's', label: '1,200 to 1,800 sq ft' }, { value: 'm', label: '1,800 to 2,500 sq ft' }, { value: 'l', label: '2,500 to 3,500 sq ft' }, { value: 'xl', label: 'Over 3,500 sq ft' } ] },
  { id: 'age', question: 'How old is the system you have now?', type: 'choice', showIf: { need: ['new'] }, options: [
    { value: 'under10', label: 'Under 10 years' }, { value: '10to15', label: '10 to 15 years' }, { value: 'over15', label: 'Over 15 years' }, { value: 'none', label: 'There isn’t one' }, { value: 'unsure', label: 'Not sure' } ] },
  { id: 'ducts', question: 'Does the home have ducts?', type: 'choice', showIf: { need: ['new'], interest: ['advise', 'ac-furnace', 'heat-pump', 'dual-fuel', 'ac', 'furnace'] }, options: [
    { value: 'ok', label: 'Yes, and they seem fine' }, { value: 'tired', label: 'Yes, but some rooms get little air' }, { value: 'none', label: 'No ducts' }, { value: 'unsure', label: 'Not sure' } ] },
  { id: 'timing', question: 'When would you like it done?', type: 'choice', showIf: { need: ['new'] }, options: [
    { value: 'now', label: 'As soon as possible' }, { value: 'soon', label: 'In 1 to 3 months' }, { value: 'later', label: 'Just researching' } ] },
  // Maintenance
  { id: 'systems', question: 'How many systems do you have?', hint: 'An AC with a furnace counts as one.', type: 'choice', showIf: { need: ['maintenance'] }, options: [
    { value: '1', label: 'One' }, { value: '2', label: 'Two' }, { value: '3', label: 'Three or more' } ] },
  // Air
  { id: 'air', question: 'What would you like fixed?', hint: 'Pick any that fit.', type: 'multi', showIf: { need: ['air'] }, options: [
    { value: 'uneven', label: 'Rooms that never feel right' }, { value: 'dust', label: 'A lot of dust' }, { value: 'clean', label: 'Duct cleaning' }, { value: 'humidity', label: 'Air too dry or too damp' }, { value: 'filter', label: 'Better filtration' } ] },
  { id: 'window', question: 'What time of day suits you?', type: 'choice', showIf: { need: ['maintenance', 'air'] }, options: [
    { value: 'morning', label: 'Morning' }, { value: 'afternoon', label: 'Afternoon' }, { value: 'any', label: 'Any time' } ] },
  // Everyone
  { id: 'own', question: 'Do you own the home?', type: 'choice', showIf: { need: ['repair', 'cooling', 'heat', 'noise', 'leak', 'thermostat', 'new'] }, options: [
    { value: 'own', label: 'Yes, I own it' }, { value: 'rent', label: 'No, I rent', hint: 'We will need the owner’s okay before any work' } ] },
  { id: 'photo', question: 'Got a photo of the unit or its label?', hint: 'It helps us bring the right parts. Skip it if it is a hassle.', type: 'photo', optional: true, showIf: { need: ['repair', 'cooling', 'heat', 'noise', 'leak', 'thermostat', 'new'] } },
  { id: 'contact', question: 'Where can we reach you?', type: 'contact' },
];

const smsConsent = `Yes, ${name} may text me about this request and my appointment, usually 1 to 4 messages per job. Message and data rates may apply. Reply STOP to opt out or HELP for help. We do not share numbers with third parties for marketing. Not required to get service.`;

// Put the owner's real installed prices here. Every "From" price and range on the site is worked out from this.
const estimator: EstimatorConfig = {
  roundTo: 500,
  disclaimer: 'This is a range, not a quote. We confirm the price after a home visit and a load calculation.',
  jobs: [
    { id: 'ac-furnace', label: 'AC and furnace', low: 9500, high: 12500 },
    { id: 'heat-pump', label: 'Heat pump', low: 10000, high: 13500 },
    { id: 'dual-fuel', label: 'Dual fuel', low: 11500, high: 15500 },
    { id: 'ductless', label: 'Ductless', low: 0, high: 0, unit: { label: 'Rooms to heat and cool', min: 1, max: 5, start: 3, perLow: 3500, perHigh: 4700 } },
    { id: 'ac', label: 'AC only', low: 5500, high: 7500 },
    { id: 'furnace', label: 'Furnace only', low: 4500, high: 6000 },
  ],
  factors: [
    { id: 'size', label: 'Size of the home', options: [
      { value: 'xs', label: 'Under 1,200 sq ft', multiply: 0.85 }, { value: 's', label: '1,200 to 1,800', multiply: 0.95 }, { value: 'm', label: '1,800 to 2,500', multiply: 1 }, { value: 'l', label: '2,500 to 3,500', multiply: 1.15 }, { value: 'xl', label: 'Over 3,500', multiply: 1.3 } ] },
    { id: 'ducts', label: 'The ducts', options: [
      { value: 'ok', label: 'Seem fine', add: 0 }, { value: 'tired', label: 'Some weak rooms', add: 1500 }, { value: 'none', label: 'No ducts yet', add: 5000 }, { value: 'unsure', label: 'Not sure', add: 0 } ] },
    { id: 'tier', label: 'Option', options: [ { value: 'good', label: 'Good', multiply: 1 }, { value: 'better', label: 'Better', multiply: 1.2 }, { value: 'best', label: 'Best', multiply: 1.45 } ] },
  ],
};
/** Lowest price we show for a system: the "good" option in the smallest home, or one room for ductless. */
const from = (job: string) => usd(estimate(estimator, job, 1, estimator.jobs.find((j) => j.id === job)?.unit ? { tier: 'good' } : { size: 'xs', ducts: 'ok', tier: 'good' }).low);

export default defineSite({
  demo: true,
  url: 'https://trade-hvac.pages.dev',
  trade: 'heating and cooling',
  schemaType: 'HVACBusiness',
  // Add logo: '/logo.svg' (and logoOnDark) to replace the name set in type.
  brand: { name },
  contact: {
    phone, tel, email: 'office@example.com', city: 'Kansas City', region: 'MO',
    hours: [{ days: 'Monday to Friday', time: '7am to 7pm' }, { days: 'Saturday', time: '8am to 4pm' }, { days: 'Sunday', time: 'Urgent calls only' }],
    emergency: 'Urgent calls answered 24 hours',
  },
  trust: {
    licences: [{ label: 'Mechanical contractor license', number: 'SAMPLE-0000' }],
    insurer: '',
    warranty: 'One year on our repair labor, two years on new system installs. Parts carry the manufacturer’s own warranty, which we register for you.',
    memberships: [],
    proof: { rating: 4.9, count: 287, source: 'Google', since: 2008, jobs: 6400, jobsLabel: 'Homes served' }, // demo figures
  },
  theme: {
    colors: { bg: '#edf2f1', surface: '#ffffff', ink: '#10262a', muted: '#3b4b4d', line: '#cfdad9', primary: '#0b5e60', accent: '#f0a22e', dark: '#0a3338' },
    fonts: {
      display: { name: 'Wix Madefor Display', weights: [700] },
      body: { name: 'Wix Madefor Text', weights: [400, 600] },
    },
    radius: { sm: '10px', md: '16px', lg: '26px' },
  },
  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'New system', href: '/new-system/' },
    { label: 'Prices', href: '/pricing/' },
    { label: 'Our work', href: '/work/' },
    { label: 'Reviews', href: '/reviews/' },
    { label: 'About', href: '/about/' },
  ],
  cta: { label: 'Get a quote', href: '/quote/' },
  // Long page copy for each slug lives in src/content/services.ts
  services: [
    { slug: 'ac-repair', name: 'AC repair', short: 'Warm air, short cycling, leaks and units that will not start.', price: 'Visit $89, then a written price', image: 'gauges', group: 'fix' },
    { slug: 'heating-repair', name: 'Heating repair', short: 'No heat, cold air from the vents, a furnace that keeps shutting off.', price: 'Visit $89, then a written price', image: 'furnace', group: 'fix' },
    { slug: 'ac-installation', name: 'AC installation', short: 'A new outdoor unit and coil, matched to the ducts you have.', price: `From ${from('ac')} installed`, image: 'tech', group: 'replace' },
    { slug: 'furnace-installation', name: 'Furnace installation', short: 'Old, loud or failing furnaces replaced, sized to the house, then vented and tested the right way.', price: `From ${from('furnace')} installed`, image: 'basement', group: 'replace' },
    { slug: 'heat-pumps', name: 'Heat pumps', short: 'One system for heating and cooling, with or without gas backup.', price: `From ${from('heat-pump')} installed`, image: 'heatpump', group: 'replace' },
    { slug: 'ductless', name: 'Ductless mini-splits', short: 'For additions, attics and houses that never had ducts.', price: `From ${from('ductless')} for one room`, image: 'head', group: 'replace' },
    { slug: 'maintenance', name: 'Tune-ups', short: 'A proper check before the season, with the readings written down.', price: '$129 a visit, less on the plan', image: 'meter', group: 'care' },
    { slug: 'ducts-air-quality', name: 'Ducts and air quality', short: 'Weak rooms, leaky ducts, dust and humidity.', price: 'Priced after a visit', image: 'register', group: 'care' },
  ],
  areas: [
    { slug: 'brookside-waldo', name: 'Brookside and Waldo', zips: ['64113', '64114', '64131'], note: 'Older two-story homes and bungalows' },
    { slug: 'midtown-westport', name: 'Midtown and Westport', zips: ['64108', '64109', '64110', '64111', '64112'], note: 'Shirtwaists, duplexes and apartments' },
    { slug: 'northland', name: 'The Northland', zips: ['64116', '64118', '64119', '64151', '64152', '64153', '64154', '64155', '64156', '64157'], note: 'Newer two-story homes and split-levels' },
    { slug: 'overland-park', name: 'Overland Park', zips: ['66204', '66207', '66210', '66212', '66213', '66214', '66221', '66223'], note: 'Ranches and larger two-story homes' },
    { slug: 'lees-summit', name: 'Lee’s Summit', zips: ['64063', '64064', '64081', '64082', '64086'], note: 'Big two-story homes, often with two systems' },
    { slug: 'independence', name: 'Independence', zips: ['64050', '64052', '64055', '64056', '64057'], note: 'Postwar ranches and historic homes' },
  ],
  // Replace with real, checkable reviews. Give the source and link for each.
  reviews: [
    { name: 'Sample reviewer A', place: 'Brookside', rating: 5, job: 'AC repair', source: 'Sample', text: 'I was sure we needed a new unit. The tech showed me the reading on his meter, changed one part and said to call back in a few years.' },
    { name: 'Sample reviewer B', place: 'Lee’s Summit', rating: 5, job: 'Heat pump and furnace', source: 'Sample', text: 'We got three options on one page with the same start date. Nobody called every day to push us into the big one.' },
    { name: 'Sample reviewer C', place: 'Independence', rating: 4, job: 'Furnace repair', source: 'Sample', text: 'They came at the back end of the time window, but they texted first. The bill was the number on the quote.' },
    { name: 'Sample reviewer D', place: 'Overland Park', rating: 5, job: 'Ductless', source: 'Sample', text: 'The room over the garage was useless in July. Now it is the office. They patched the siding neatly too.' },
    { name: 'Sample reviewer E', place: 'The Northland', rating: 5, job: 'Maintenance plan', source: 'Sample', text: 'I like that they write the readings down each visit, so I can see it for myself.' },
  ],
  faq: [
    { q: 'How much is a service call?', a: 'A weekday visit is $89 and includes finding the fault. If you go ahead with the repair, we take the $89 off the bill. After-hours visits are $149, and that comes off too.' },
    { q: 'Why is my AC running but not cooling?', a: 'Start with the filter and check that the outdoor unit is running. If the filter is clean and the outdoor unit is silent, a failed capacitor is one common cause. If you see ice, turn cooling off, set the fan to On and call us.' },
    { q: 'Why is my furnace blowing cold air?', a: 'First check that the thermostat fan is on Auto, not On. A clogged filter can also make a furnace shut its burner off to protect itself. If both are fine, the burner is probably not staying lit and needs a visit.' },
    { q: 'Should I repair or replace?', a: 'Age, the price of the repair and how often it has broken down matter most. We write down both prices so you can compare them, and we are happy for you to get a second opinion.' },
    { q: 'What size system do I need?', a: 'Nobody can tell you that from a website, including us. The right size comes from a load calculation that uses your walls, windows, insulation and ducts. We do one before we quote a final price.' },
    { q: 'Is a heat pump enough for our winters?', a: 'It depends on the model and on the house. Cold-climate heat pumps keep working well below freezing, and many Kansas City homes pair one with a gas furnace for the coldest nights. That is called dual fuel.' },
    { q: 'Can my older R-410A system still be serviced?', a: 'Yes. New equipment uses different refrigerants, but systems that run on R-410A can still be repaired. The change is not a reason to replace a working unit.' },
    { q: 'Are there rebates right now?', a: 'They change through the year. We list the ones we have checked, with the date they end, on the financing page. Your electric and gas utilities can confirm what applies to you.' },
    { q: 'How often should I change the filter?', a: 'Look at it once a month. Thin one-inch filters often need changing every one to three months, and thicker ones last longer. Pets and remodeling shorten that.' },
    { q: 'Do you handle the permit?', a: 'Yes. When a job needs a permit we apply for it and meet the inspector. The cost is included in our installed prices, and your quote says so.' },
  ],
  quote: {
    endpoint: '',
    submitLabel: 'Send my request',
    success: { title: 'Thanks. That is everything we need.', body: 'Someone from the office will call to confirm a time. If it gets worse before then, call us.' },
    smsConsent,
    steps,
  },
  /* Installed prices for a mid-size home. Put the owner's real numbers here. */
  estimator,
  extra: {
    chat,
    hero: { title: 'Heating and cooling for {city} homes', text: 'Too hot, too cold or making a new noise? We show you what we found and what it costs, then you decide.' },
    // Tiles in the hero form. `job` must match a value of the first quote step (need). `icon` is 24-grid line path data.
    picker: [
      { job: 'cooling', label: 'No cooling', icon: 'M12 3v18 M4.200 7.500l15.600 9 M4.200 16.500l15.600-9 M9.500 4.500L12 6l2.500-1.500 M9.500 19.500L12 18l2.500 1.500' },
      { job: 'heat', label: 'No heat', icon: 'M12 21c3.900 0 6.500-2.600 6.500-6.200 0-3.800-3-6.300-4.200-9.800-2.400 1.600-3.600 3.700-3.400 6.300-1.200-.700-1.900-1.900-2-3.300C7.300 9.700 5.500 12 5.500 14.800 5.500 18.400 8.100 21 12 21z' },
      { job: 'noise', label: 'Strange noise', icon: 'M4 9.500h3l4-3.500v12l-4-3.500H4z M15 9a4 4 0 0 1 0 6 M17.500 6.500a7.500 7.500 0 0 1 0 11' },
      { job: 'leak', label: 'Water leaking', icon: 'M12 3.500s-6 6.500-6 10.500a6 6 0 0 0 12 0c0-4-6-10.500-6-10.500z M9.500 15a2.500 2.500 0 0 0 2.500 2.500' },
      { job: 'thermostat', label: 'Thermostat', icon: 'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M9 18.500h6' },
      { job: 'new', label: 'New system', icon: 'M3 9h18v11H3z M7 14.500a5 5 0 0 1 10 0 M12 14.500l2.500-2.500 M3 6h18' },
      { job: 'maintenance', label: 'Tune-up', icon: 'M14 6a4 4 0 0 1 5-1l-3 3 1 2 2 1 3-3a4.500 4.500 0 0 1-6 5l-8 8-3-3 8-8a4.500 4.500 0 0 1 1-4z' },
      { job: 'air', label: 'Ducts and air', icon: 'M3 8h10.500a2.500 2.500 0 1 0-2.500-2.500 M3 12h15.500a2.500 2.500 0 1 1-2.500 2.500 M3 16h7' },
    ],
    // Four short proofs under the hero. Keep only what is true for the business.
    facts: [
      { icon: 'clock', title: 'Since 2008', text: 'heating and cooling Kansas City' }, { icon: 'google', title: '4.9 on Google', text: 'from 287 reviews', href: '/reviews/' },
      { icon: 'paper', title: 'Price before work', text: '$89 visit, off the repair bill', href: '/pricing/' }, { icon: 'phone', title: '24-hour urgent line', text: 'for no heat or no cooling', href: '/emergency/' },
    ],
    fees: { visit: 89, afterHours: 149, tuneUp: 129, credited: true },
    /* Shown on the home, pricing and service pages. */
    repairs: [
      { id: 'capacitor', part: 'Capacitor', plain: 'Gives the motors their starting kick', low: 150, high: 350, system: 'ac' },
      { id: 'contactor', part: 'Contactor', plain: 'The switch that turns the outdoor unit on', low: 180, high: 400, system: 'ac' },
      { id: 'fan-motor', part: 'Outdoor fan motor', plain: 'Pulls air through the outdoor unit', low: 400, high: 900, system: 'ac' },
      { id: 'coil', part: 'Evaporator coil', plain: 'The cold coil inside, above the furnace', low: 1200, high: 3500, system: 'ac' },
      { id: 'compressor', part: 'Compressor', plain: 'The pump in the outdoor unit', low: 1200, high: 2900, system: 'ac' },
      { id: 'flame-sensor', part: 'Flame sensor', plain: 'Tells the furnace the burner is lit', low: 130, high: 280, system: 'heat' },
      { id: 'igniter', part: 'Igniter', plain: 'Lights the burner', low: 180, high: 400, system: 'heat' },
      { id: 'pressure-switch', part: 'Pressure switch', plain: 'Proves the exhaust is venting', low: 180, high: 380, system: 'heat' },
      { id: 'blower-motor', part: 'Blower motor', plain: 'Moves air through the house', low: 500, high: 1200, system: 'heat' },
      { id: 'thermostat', part: 'Thermostat', plain: 'Part and installation, basic to smart', low: 150, high: 450, system: 'both' },
      { id: 'drain', part: 'Blocked drain line', plain: 'Usually why water shows up by the furnace', low: 120, high: 280, system: 'ac' },
    ],
    tiers: [
      { id: 'good', name: 'Good', line: 'Solid, simple equipment', points: ['Runs at one speed', 'Standard thermostat', 'Meets current efficiency rules'],
        only: { ductless: ['Variable speed, like most ductless units', 'Wall unit with a remote', 'Meets current efficiency rules'], furnace: ['Burner runs at one level', 'Standard thermostat', 'Meets current efficiency rules'] } },
      { id: 'better', name: 'Better', line: 'Steadier and quieter', points: ['Two speeds, so it idles on mild days', 'Smart thermostat', 'Better humidity control in summer'],
        only: { ductless: ['Holds its output on colder days', 'Phone control', 'Quieter indoor unit'], furnace: ['Two burner levels, so it runs gently on mild days', 'Smart thermostat', 'Quieter blower'] } },
      { id: 'best', name: 'Best', line: 'The most even comfort', points: ['Variable speed, runs low and slow', 'Smart thermostat with zoning ready', 'The quietest outdoor unit we install'],
        only: { ductless: ['Made for cold climates', 'Choice of wall, floor or ceiling units', 'The quietest units we install'], furnace: ['Burner adjusts in small steps', 'Variable-speed blower, so rooms stay even', 'Smart thermostat with zoning ready'] } },
    ],
    plan: { name: 'Two-Season Plan', price: 219, per: 'year', extraSystem: 129, points: ['Cooling check in spring and heating check in fall', 'Readings written down and sent to you each time', 'Standard one-inch filters included', 'No after-hours charge on urgent visits', '10% off repairs'] },
    /* The financing block only renders when every field below is filled in.
       Use the lender's own wording and numbers. */
    financing: { lender: 'Sample lender', amount: 12000, apr: 9.99, payments: 60, monthly: 254.91, total: 15294.6, down: 0, note: 'Subject to credit approval.' },
    /* Example entry: { name: '', amount: '', ends: '2027-06-30', url: '' }. Past dates hide themselves. */
    rebates: [],
    emergencyQuote: {
      endpoint: '',
      submitLabel: 'Ask for an urgent call back',
      success: { title: 'We have your request.', body: 'We call urgent requests back first. If you can, call us now. It is faster.' },
      smsConsent,
      steps: [
        { id: 'problem', question: 'What is wrong?', type: 'choice', options: [...danger, ...problems.slice(0, 5), problems[6]] },
        { id: 'zip', question: 'What ZIP code is the home in?', type: 'zip' },
        { id: 'contact', question: 'Who do we call back?', type: 'contact' },
      ],
    },
  },
});
