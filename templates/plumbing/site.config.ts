import { defineSite } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';

/** Everything a client changes lives here. Sample business: replace every fact, then set demo to false. */
const PHONE = '(602) 555-0142';
const TEL = '+16025550142';

/** Your real rates. The bill builder, the plan answers and the pricing page all read these. */
export const rates = {
  tripFee: 75,
  hourly: 95,
  /** Evenings, weekends and holidays: labor is multiplied by this. */
  afterHoursMultiply: 1.5,
  afterHoursLabel: 'evenings, weekends and holidays',
  /** Flat-price jobs. Anything not listed says "Priced after a visit". Keyed by service slug. */
  flat: { 'drain-cleaning': { low: 100, high: 400, label: 'Clearing one drain' } } as Record<string, { low: number; high: number; label: string }>,
  /** Hours the bill builder offers. */
  hours: { min: 1, max: 6, start: 2 },
  source: { text: 'Sample figures sit inside the US ranges published by Modernize, updated December 10, 2026: trip fee $50 to $100, hourly rate $45 to $200, after-hours work 50 to 100 percent more, drain clearing $100 to $400.', url: 'https://modernize.com/plumbing/plumber-cost-per-hour' },
};

/** Who to call about gas. Change for the client's town. */
export const gas = {
  utility: 'Southwest Gas', phone: '877-860-6020', tel: '+18778606020',
  also: 'Some Mesa homes get gas from the City of Mesa instead. Its gas emergency line is 480-644-4277.',
};

export default defineSite({
  demo: true,
  url: 'https://trade-plumbing.pages.dev',
  trade: 'plumbing',
  schemaType: 'Plumber',
  brand: { name: 'Copperway Plumbing', short: 'Copperway' },
  contact: {
    phone: PHONE, tel: TEL, email: 'office@copperway-plumbing.example.com',
    city: 'Phoenix', region: 'AZ',
    hours: [{ days: 'Monday to Friday', time: '7am to 6pm' }, { days: 'Saturday', time: '8am to 2pm' }],
    emergency: 'Urgent calls are answered outside these hours at the after-hours rate.',
  },
  trust: {
    licences: [{ label: 'Arizona ROC license', number: '000000 (sample)' }],
    insurer: '', warranty: '', memberships: [],
    proof: { rating: 4.8, count: 186, source: 'Google', since: 2011 }, // demo figures
  },
  theme: {
    colors: { bg: '#ffffff', surface: '#e9f2f6', ink: '#14202a', muted: '#3b4851', line: '#c9d8e0', primary: '#d2301c', accent: '#a9d3e4', dark: '#10212c' },
    fonts: { display: { name: 'Plus Jakarta Sans', weights: [700] }, body: { name: 'Plus Jakarta Sans', weights: [400, 600] } },
    radius: { sm: '8px', md: '14px', lg: '26px' },
  },
  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'Prices', href: '/pricing/' },
    { label: 'Our work', href: '/work/' },
    { label: 'Reviews', href: '/reviews/' },
    { label: 'About', href: '/about/' },
    { label: 'Emergency', href: '/emergency/' },
  ],
  cta: { label: 'Get a quote', href: '/quote/' },

  /** problem / where are values from the quote form below. Remove a service here and its page and links go too. */
  services: [
    { slug: 'drain-cleaning', name: 'Drain cleaning', short: 'Water that drains slowly, gurgles or backs up. Sinks, showers, tubs and floor drains cleared, and the cause found.', image: 'sinkhands', problem: 'clog' },
    { slug: 'leak-repair', name: 'Leak repair', short: 'Stains, a musty smell or a bill that jumped. Leaks under sinks, in walls, under the slab and out in the yard.', image: 'steel', problem: 'leak' },
    { slug: 'water-heaters', name: 'Water heaters', short: 'No hot water, rumbling or a wet floor by the tank. Repair or replacement of gas and electric tank heaters.', image: 'heater', problem: 'nohot' },
    { slug: 'tankless', name: 'Tankless water heaters', short: 'New installs, swaps from a tank, and descaling for hard water.', image: 'boiler', problem: 'planned' },
    { slug: 'toilets', name: 'Toilet repair', short: 'Running, rocking, leaking or overflowing toilets, and new ones fitted.', image: 'toilet', problem: 'toilet' },
    { slug: 'faucets-fixtures', name: 'Faucets and fixtures', short: 'Faucets, shower valves, disposals and hose bibs, repaired or replaced.', image: 'faucet', problem: 'fixture' },
    { slug: 'sewer-lines', name: 'Sewer lines', short: 'Several drains backing up at once, or a wet patch in the yard. Camera inspection, clearing and repair of the main line.', image: 'trench', problem: 'sewage' },
    { slug: 'repiping', name: 'Repiping', short: 'Rusty water, weak pressure or leaks that keep coming back. New water lines for homes with pipes that keep failing.', image: 'copper', problem: 'planned' },
  ],

  areas: [
    { slug: 'phoenix', name: 'Phoenix', zips: ['85003', '85004', '85006', '85007', '85008', '85012', '85013', '85014', '85015', '85016', '85018', '85020', '85021', '85022', '85023', '85024', '85027', '85028', '85029', '85032', '85041', '85042', '85044', '85048', '85050', '85051', '85054'] },
    { slug: 'scottsdale', name: 'Scottsdale', zips: ['85250', '85251', '85254', '85255', '85257', '85258', '85259', '85260'] },
    { slug: 'tempe', name: 'Tempe', zips: ['85281', '85282', '85283', '85284'] },
    { slug: 'mesa', name: 'Mesa', zips: ['85201', '85202', '85203', '85204', '85205', '85206', '85207', '85208', '85209', '85210', '85212', '85213', '85215'] },
    { slug: 'chandler', name: 'Chandler', zips: ['85224', '85225', '85226', '85248', '85249', '85286'] },
    { slug: 'glendale', name: 'Glendale', zips: ['85301', '85302', '85303', '85304', '85305', '85306', '85308', '85310'] },
  ],

  /** SAMPLES. Replace with real reviews you can prove, each with a source link. */
  reviews: [
    { name: 'Sample customer A', place: 'Phoenix', rating: 5, job: 'Kitchen drain', text: 'Told me the trip fee on the phone, cleared the line, and the bill matched the paper I signed. That is all I wanted.' },
    { name: 'Sample customer B', place: 'Tempe', rating: 5, job: 'Water heater', text: 'The old tank was leaking into the garage. They talked me through shutting it off, then gave me two written options.' },
    { name: 'Sample customer C', place: 'Mesa', rating: 4, job: 'Running toilet', text: 'Came at the end of the time window, but fixed it in one visit and showed me which part had worn out.' },
    { name: 'Sample customer D', place: 'Chandler', rating: 5, job: 'Shower valve', text: 'Put drop cloths down, kept the wall opening small, and took the old valve away with them.' },
  ],

  faq: [
    { q: 'What should I do if I smell gas?', a: `Leave the house with everyone in it. Do not touch switches, lighters or appliances on the way out, and leave the door open. From outside, call 911 or ${gas.utility} at ${gas.phone}. Call a plumber only after the utility says it is safe to go back in.` },
    { q: 'How do I shut off the water to my house?', a: 'Find the main valve, usually on an outside wall where the water line comes in, or in the meter box near the street. A lever goes a quarter turn until it sits across the pipe. A round wheel turns clockwise until it stops.' },
    { q: 'Is there a trip fee?', a: `Yes. It is $${rates.tripFee} per visit and it is its own line on your bill. It pays for the drive and for looking at the problem.` },
    { q: 'Do you charge more after hours?', a: `Yes. For ${rates.afterHoursLabel}, labor is ${rates.afterHoursMultiply} times the normal rate. We say so on the phone before anyone drives out.` },
    { q: 'Do I get a written price before work starts?', a: 'Yes. We look at the problem, write down the price, and start when you have signed it. If we find something new, we stop and write a new price.' },
    { q: 'How much does a new water heater cost?', a: 'We price it after a visit. Tank size, fuel, venting, and whether your setup meets current code all change the number, so a price over the phone would be a guess.' },
    { q: 'Should I repair or replace my water heater?', a: 'A heater with a bad element, thermostat or valve can often be repaired. A tank that leaks from its own body has to be replaced. In between, age decides: past about ten years, most of the money is better spent on a new one.' },
    { q: 'How long does a water heater last?', a: 'Plan on 8 to 12 years for a tank. Hard water leaves scale inside, which can shorten that. Flushing the tank once a year helps.' },
    { q: 'Do I need a licensed plumber?', a: 'Rules differ by state and by job. In Arizona, plumbing contractors are licensed by the Registrar of Contractors, and you can look up any license number on its website before you hire.' },
    { q: 'Why does my drain keep backing up?', a: 'One slow drain is usually a clog close to that fixture. Several slow drains together point to the main line. Stop using water and call, because the lowest drain in the house is where it will come up.' },
  ],

  quote: {
    endpoint: '',
    submitLabel: 'Send my request',
    success: { title: 'Got it. We will call you.', body: `If water is running right now, do not wait for us: shut the main valve, then call ${PHONE}.` },
    smsConsent: 'You can text me about this request. Message and data rates may apply. Message frequency varies. Reply STOP to opt out.',
    steps: [
      { id: 'problem', question: 'What is going wrong?', type: 'choice', options: [
        { value: 'flood', label: 'Water is pouring out', hint: 'Burst pipe or a leak you cannot stop' },
        { value: 'gas', label: 'I smell gas', stop: { title: 'Leave the house now. Then call 911.', body: `Get everyone out. Do not touch switches, lighters or your phone until you are outside. From outside, call 911 or ${gas.utility} at ${gas.phone}. Once the utility says it is safe, come back here or call us and we can look at the gas line.`, call: { label: 'Call 911', tel: '911' } } },
        { value: 'sewage', label: 'Sewage is backing up', hint: 'Or several drains at once' },
        { value: 'nohot', label: 'A water heater problem', hint: 'No hot water, a leak, noise or rust' },
        { value: 'leak', label: 'A leak', hint: 'Slow, or not sure where from' },
        { value: 'clog', label: 'A slow or blocked drain' },
        { value: 'toilet', label: 'A toilet problem' },
        { value: 'fixture', label: 'A faucet, shower or disposal' },
        { value: 'supply', label: 'Weak pressure or brown water' },
        { value: 'planned', label: 'I am planning a job', hint: 'New fixture, heater, repipe' },
      ] },
      { id: 'water_off', question: 'Is the water shut off?', hint: 'The main valve is usually on an outside wall or in the meter box by the street. Turn a lever until it sits across the pipe, or turn a wheel clockwise until it stops.', type: 'choice', showIf: { problem: ['flood'] }, options: [
        { value: 'yes', label: 'Yes, it is off' }, { value: 'no', label: 'No, still running' }, { value: 'cant_find', label: 'I cannot find the valve' },
      ] },
      { id: 'electric', question: 'Is water near outlets, cords or the electrical panel?', type: 'choice', showIf: { problem: ['flood', 'sewage'] }, options: [
        { value: 'no', label: 'No' },
        { value: 'yes', label: 'Yes, or I am not sure', stop: { title: 'Stay out of that room and call us.', body: 'Do not step into the water or reach for switches. If the panel itself is wet or you see sparks, get out and call 911. Otherwise call us and we will talk you through the next step.', call: { label: `Call ${PHONE}`, tel: TEL } } },
      ] },
      { id: 'where', question: 'Where is it?', type: 'choice', showIf: { problem: ['flood', 'sewage', 'leak', 'clog', 'fixture'] }, options: [
        { value: 'kitchen', label: 'Kitchen' }, { value: 'bath', label: 'Bathroom' }, { value: 'laundry', label: 'Laundry' }, { value: 'heater', label: 'Water heater' }, { value: 'yard', label: 'Yard or main line' }, { value: 'whole', label: 'All over the house' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'toilet_what', question: 'What is the toilet doing?', type: 'multi', showIf: { problem: ['toilet'] }, options: [
        { value: 'overflow', label: 'Overflowing or blocked' }, { value: 'runs', label: 'Keeps running' }, { value: 'base', label: 'Leaking at the floor' }, { value: 'rocks', label: 'Rocks or feels loose' }, { value: 'new', label: 'I want a new one' },
      ] },
      { id: 'job', question: 'What are you planning?', type: 'multi', showIf: { problem: ['planned'] }, options: [
        { value: 'fixture', label: 'Faucet, shower or sink' }, { value: 'tank', label: 'New tank water heater' }, { value: 'tankless', label: 'Tankless water heater' }, { value: 'repipe', label: 'Repiping' }, { value: 'sewer', label: 'Sewer camera or repair' }, { value: 'gasline', label: 'Gas line work' }, { value: 'other', label: 'Something else' },
      ] },
      { id: 'heater_fuel', question: 'Which kind of heater is it?', type: 'choice', showIf: { problem: ['nohot'] }, options: [
        { value: 'gas_tank', label: 'Gas, with a tank' }, { value: 'electric_tank', label: 'Electric, with a tank' }, { value: 'tankless', label: 'Tankless' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'heater_age', question: 'How old is it, roughly?', hint: 'The label on the side often shows the year it was made.', type: 'choice', showIf: { problem: ['nohot'] }, options: [
        { value: 'under6', label: 'Under 6 years' }, { value: '6to10', label: '6 to 10 years' }, { value: 'over10', label: 'Over 10 years' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'timing', question: 'When do you need us?', type: 'choice', options: [
        { value: 'now', label: 'As soon as possible', hint: 'After-hours rate may apply' }, { value: 'today', label: 'Today or tomorrow' }, { value: 'week', label: 'This week' }, { value: 'plan', label: 'No rush, just planning' },
      ] },
      { id: 'photos', question: 'Got a photo of it?', hint: 'Up to five. A picture of the leak or the heater label saves time.', type: 'photo', optional: true },
      { id: 'notes', question: 'Anything else we should know?', hint: 'Gate codes, pets, what you have tried.', type: 'longtext', optional: true },
      { id: 'zip', question: 'What ZIP code is the house in?', type: 'zip' },
      { id: 'contact', question: 'Who should we call back?', hint: 'We only use this to answer your request.', type: 'contact' },
    ],
  },

  /** Hero, about and work copy a client will want to change without touching pages. */
  extra: {
    chat,
    headline: 'The price in writing before we pick up a tool.',
    intro: 'Leaks, drains, water heaters and sewer lines. Tell us what is going wrong and get a straight answer now.',
    heroPhoto: 'top',
    // Opening: title, text, the tiles of the first quote question (value must be a `problem` option, icon from src/content/icons.ts) and four short proofs.
    hero: { title: 'Plumbers for Phoenix homes', text: 'A leak, a slow drain or no hot water? Tell us what is going wrong. You get a written price before we start.' },
    picks: [
      { value: 'flood', label: 'Water pouring out', icon: 'burst' }, { value: 'nohot', label: 'No hot water', icon: 'cold' }, { value: 'leak', label: 'A leak', icon: 'leak' }, { value: 'clog', label: 'Blocked drain', icon: 'drain' },
      { value: 'toilet', label: 'Toilet', icon: 'toilet' }, { value: 'fixture', label: 'Faucet or shower', icon: 'fixture' }, { value: 'supply', label: 'Low pressure', icon: 'supply' }, { value: 'planned', label: 'Planning a job', icon: 'planned' },
    ],
    facts: [ // demo figures
      { icon: 'clock', title: 'Since 2011', text: 'fixing pipes around Phoenix' }, { icon: 'google', title: '4.8 on Google', text: 'from 186 reviews', href: '/reviews/' },
      { icon: 'paper', title: 'Written price', text: 'before any work starts' }, { icon: 'shield', title: 'Arizona ROC licensed', text: 'check our number', href: '/about/' },
    ],
    /** Water in the house plan and the valve. Leave empty to use theme.colors.accent; set a blue if your accent is not one. */
    waterColor: '',
    about: [
      'Most people call a plumber on a bad day. They cannot see the problem, they do not know what it should cost, and they are worried about being talked into something.',
      'So we keep the rules simple. You hear the trip fee on the phone. You see the problem, or a photo of it. You get a price on paper. Then we start.',
    ],
    responsePromise: '',
    shortcuts: [
      { label: 'Water is pouring out', id: 'whole-burst' },
      { label: 'Drain is blocked', id: 'kitchen-slow' },
      { label: 'No hot water', id: 'heater-cold' },
      { label: 'Toilet overflowing', id: 'bath-overflow' },
      { label: 'Leak under the sink', id: 'kitchen-leak' },
      { label: 'Sewage smell or backup', id: 'whole-backup' },
      { label: 'I smell gas', id: 'whole-gas' },
    ],
  },
});
