import { defineSite } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';

/**
 * Everything a new client changes is in this file. See README.md for the five steps.
 * Everything below is SAMPLE data while demo is true: business, prices, reviews, projects.
 */
export default defineSite({
  demo: true,
  url: 'https://trade-electrical.pages.dev',
  trade: 'electrical',
  schemaType: 'Electrician',

  // logo: '/logo.svg' (put the file in public/),
  brand: { name: 'Evenload Electric', short: 'Evenload', logo: '', logoOnDark: '' },

  contact: {
    phone: '(614) 555-0142',
    tel: '+16145550142',
    email: 'hello@example.com',
    city: 'Columbus',
    region: 'OH',
    hours: [
      { days: 'Monday to Friday', time: '7am to 6pm' },
      { days: 'Saturday', time: '8am to 2pm' },
    ],
    emergency: 'Nights and Sundays: call, and the on-call electrician rings you back.',
  },

  // Leave a value out and the site hides it. Many states require the license number in advertising.
  trust: { licences: [], insurer: '', warranty: '2-year warranty on our work', memberships: [],
    proof: { rating: 4.9, count: 186, source: 'Google', since: 2009 }, // demo figures
  },

  theme: {
    colors: {
      bg: '#ffffff',
      surface: '#eef1f5',
      ink: '#12161d',
      muted: '#3e4651',
      line: '#d2d9e2',
      primary: '#1747d1',
      accent: '#f5a70a',
      dark: '#161c26',
    },
    fonts: {
      display: { name: 'Geist', weights: [600] },
      body: { name: 'Geist', weights: [400, 600] },
    },
    radius: { sm: '8px', md: '12px', lg: '18px' },
  },

  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'Panel planner', href: '/panel-planner/' },
    { label: 'Prices', href: '/pricing/' },
    { label: 'Our work', href: '/projects/' },
    { label: 'Reviews', href: '/reviews/' },
    { label: 'About', href: '/about/' },
  ],
  cta: { label: 'Get a quote', href: '/quote/' },

  // price: shown as typed. Use "After a visit" for anything you will not price unseen.
  services: [
    { slug: 'troubleshooting', name: 'Troubleshooting and repair', short: 'Tripping breakers, dead outlets, flicker and buzzing usually trace to one loose connection or an overloaded circuit.', price: '$129 visit', image: 'meter', job: 'trouble', circuit: '15A' },
    { slug: 'panel-upgrades', name: 'Panel upgrades', short: 'Fuses, scorch marks or a panel that runs warm are reasons to look. Old, full or undersized panels replaced and labeled.', price: 'After a visit', image: 'hero', job: 'panel', circuit: '200A' },
    { slug: 'ev-chargers', name: 'EV chargers', short: 'A home charger on its own circuit, set for your car. Whether the panel can carry it decides the job.', price: '$800 to $3,000', image: 'ev', job: 'ev', circuit: '60A' },
    { slug: 'lighting-and-fans', name: 'Lighting and fans', short: 'Recessed lights, pendants, fans, dimmers and outdoor lights, for dim rooms and tired fixtures.', price: '$150 to $250 a light', image: 'kitchen2', job: 'lighting', circuit: '15A' },
    { slug: 'outlets-and-switches', name: 'Outlets and switches', short: 'Warm covers, loose plugs and two-prong outlets are worth replacing. Standard, GFCI and USB. New 240-volt outlets are priced separately.', price: '$150 to $350 each', image: 'outlets', job: 'outlets', circuit: '20A' },
    { slug: 'generators', name: 'Generator hookups', short: 'Portable inlets, interlocks and whole-home standby, wired so power cannot feed back onto the utility lines.', price: 'After a visit', image: 'street', job: 'generator', circuit: '30A' },
    { slug: 'rewiring', name: 'Rewiring', short: 'Knob-and-tube, aluminum and tired cable replaced, common in older houses with frequent trips or dimming.', price: 'After a visit', image: 'studs', job: 'rewire', circuit: '15A' },
    { slug: 'safety-inspections', name: 'Safety inspections', short: 'Buying a house, or unsure about the wiring? A written report with photos, sorted by urgency.', price: '$249 flat', image: 'meters', job: 'inspection', circuit: '' },
  ],

  areas: [
    { slug: 'clintonville', name: 'Clintonville', zips: ['43202', '43214'] },
    { slug: 'german-village', name: 'German Village', zips: ['43206', '43215'] },
    { slug: 'upper-arlington', name: 'Upper Arlington', zips: ['43220', '43221'] },
    { slug: 'westerville', name: 'Westerville', zips: ['43081', '43082'] },
    { slug: 'dublin', name: 'Dublin', zips: ['43016', '43017'] },
    { slug: 'worthington', name: 'Worthington', zips: ['43085', '43235'] },
  ],

  // Samples. Replace with real reviews and link each one to where it was posted.
  reviews: [
    { name: 'Dana R.', place: 'Clintonville', rating: 5, job: 'Troubleshooting', text: 'The kitchen breaker had been tripping for a month. It was one bad outlet behind the fridge. They showed me the burnt wire, fixed it, and did not try to sell me a panel.' },
    { name: 'Marcus T.', place: 'Dublin', rating: 5, job: 'EV charger', text: 'Quote in writing the same day. The final bill matched it. The conduit across the garage wall is dead straight.' },
    { name: 'Priya S.', place: 'Upper Arlington', rating: 5, job: 'Panel upgrade', text: 'Power was off from about nine to three, like they said it would be. Every breaker is labeled in plain words now.' },
    { name: 'Joan and Bill K.', place: 'Westerville', rating: 4, job: 'Recessed lighting', text: 'Eight lights in the kitchen in one day. One dimmer hummed, and they came back that week to swap it.' },
    { name: 'Andre W.', place: 'German Village', rating: 5, job: 'Rewiring', text: 'Old brick house with knob-and-tube upstairs. They told us exactly which walls they would open and patched every hole themselves.' },
  ],

  faq: [
    { q: 'Why does my breaker keep tripping?', a: 'Usually one of three things: too much plugged into one circuit, a fault in something you plugged in, or a fault in the wiring. Unplug everything on that circuit and reset it once. If it trips again with nothing plugged in, leave it off and call us.' },
    { q: 'Is a burning smell from an outlet an emergency?', a: 'Yes. If you can still smell it, or you see smoke or sparks, get everyone out and call 911. If the smell has gone and nothing is hot, leave that circuit off, do not use the outlet, and call us right away.' },
    { q: 'Do I need a new panel for an EV charger?', a: 'Often not. It depends on your main breaker size and what else in the house runs on electricity. A load calculation gives the real answer. A smaller charger or a load management device can sometimes avoid the upgrade.' },
    { q: 'Can I stay on 100 amps?', a: 'Many homes with gas heat, gas cooking and a gas water heater do fine on 100 amps. It gets tight when you add a car charger, a heat pump or an electric range.' },
    { q: 'Are Federal Pacific and Zinsco panels a problem?', a: 'Both brands have a long record of breakers that may not trip when they should. If you have one, have an electrician look at it. Many electricians and home inspectors recommend replacing them.' },
    { q: 'What does a panel upgrade cost?', a: 'We price panels after a visit, because the meter, the grounding, the utility and the permit change the number a lot. You get one written price before any work starts.' },
    { q: 'Do I need a permit, and who pulls it?', a: 'Panels, new circuits, EV chargers and generators usually need one. We pull the permit and meet the inspector. Swapping a light or an outlet like for like often does not need one.' },
    { q: 'How long will my power be off?', a: 'For most repairs, only the circuit we are working on. For a panel replacement, plan on most of a working day. We tell you the hours before we book it.' },
    { q: 'Do you charge to come out?', a: 'For a fault, yes: the visit fee covers the first hour and the diagnosis. For planned work such as a charger, panel or lighting, the quote visit is free.' },
    { q: 'Is aluminum or knob-and-tube wiring a problem?', a: 'It can be, and insurers often ask about it. It does not always mean a full rewire. We check the connections, tell you what condition they are in, and give you the options in writing.' },
  ],

  quote: {
    endpoint: '', // Where the form posts. Empty = demo mode, nothing is sent.
    submitLabel: 'Send my request',
    success: { title: 'Got it. We will call you.', body: 'We read every request during working hours and call back to book a visit or give you a range. If you get smoke, sparks or a burning smell before then, get out and call 911.' },
    smsConsent: 'Text me about this request. Message and data rates may apply. Message frequency varies. Reply STOP to opt out, HELP for help. Not required to get a quote.',
    steps: [
      { id: 'hot', question: 'Is anything hot, smoking, sparking or smelling burnt right now?', type: 'choice', options: [
        { value: 'no', label: 'No, nothing like that' },
        { value: 'yes', label: 'Yes', hint: 'We will tell you what to do first', stop: { title: 'Get everyone out and call 911.', body: 'Smoke, sparks or a burning smell can mean a fire inside the wall. Do not touch the panel or the outlet. Call 911 from outside. Once the fire department says it is clear, call us about the repair.', call: { label: 'Call 911', tel: '911' } } },
      ] },
      { id: 'job', question: 'What do you need?', type: 'choice', options: [
        { value: 'trouble', label: 'Something is not working' },
        { value: 'panel', label: 'Breaker panel' },
        { value: 'ev', label: 'EV charger' },
        { value: 'lighting', label: 'Lights or fans' },
        { value: 'outlets', label: 'Outlets or switches' },
        { value: 'generator', label: 'Generator hookup' },
        { value: 'rewire', label: 'Rewiring' },
        { value: 'inspection', label: 'Safety inspection' },
        { value: 'other', label: 'Something else' },
      ] },
      { id: 'scope', question: 'How much of the house is affected?', type: 'choice', showIf: { job: ['trouble'] }, options: [
        { value: 'item', label: 'One light, outlet or switch' },
        { value: 'room', label: 'One room or one breaker' },
        { value: 'house', label: 'The whole house', hint: 'Check your utility\'s outage map first' },
      ] },
      { id: 'trips', question: 'Does the breaker trip again when you reset it?', hint: 'Try it once only. If it trips again, leave it off.', type: 'choice', showIf: { job: ['trouble'] }, options: [
        { value: 'yes', label: 'Yes, it trips again' }, { value: 'no', label: 'No, it holds' }, { value: 'none', label: 'No breaker has tripped' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'why', question: 'What is prompting the panel work?', type: 'choice', showIf: { job: ['panel'] }, options: [
        { value: 'adding', label: 'I am adding something big' }, { value: 'old', label: 'It is old, full or damaged' }, { value: 'flag', label: 'An insurer or inspector flagged it' }, { value: 'unsure', label: 'I am not sure I need one' },
      ] },
      { id: 'amps', question: 'What number is on your main breaker?', hint: 'It is the big switch at the top or bottom of the panel. Do not take the cover off.', type: 'choice', showIf: { job: ['panel', 'ev', 'generator'] }, options: [
        { value: '100', label: '100' }, { value: '150', label: '150' }, { value: '200', label: '200' }, { value: 'unsure', label: 'Another number, or not sure' },
      ] },
      { id: 'charger', question: 'Do you have the charger yet?', type: 'choice', showIf: { job: ['ev'] }, options: [
        { value: 'yes', label: 'Yes, I have it' }, { value: 'no', label: 'No, tell me what to buy' },
      ] },
      { id: 'distance', question: 'Where will the car park, compared with the panel?', type: 'choice', showIf: { job: ['ev'] }, options: [
        { value: 'same', label: 'Same wall or just through it' }, { value: 'across', label: 'Across the garage or basement' }, { value: 'far', label: 'Other side of the house, or outside' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'fixtures', question: 'What would you like fitted?', hint: 'Pick all that apply.', type: 'multi', showIf: { job: ['lighting'] }, options: [
        { value: 'recessed', label: 'Recessed lights' }, { value: 'fan', label: 'Ceiling fan' }, { value: 'pendant', label: 'Pendant or chandelier' }, { value: 'sconce', label: 'Wall lights' }, { value: 'outdoor', label: 'Outdoor lights' }, { value: 'dimmer', label: 'Dimmers or smart switches' },
      ] },
      { id: 'above', question: 'What is above that ceiling?', type: 'choice', showIf: { job: ['lighting'] }, options: [
        { value: 'attic', label: 'An attic' }, { value: 'floor', label: 'Another finished floor' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'outletjob', question: 'What do the outlets need?', hint: 'Pick all that apply.', type: 'multi', showIf: { job: ['outlets'] }, options: [
        { value: 'dead', label: 'One has stopped working' }, { value: 'add', label: 'Add new ones' }, { value: 'gfci', label: 'GFCI for kitchen, bath or outside' }, { value: '240', label: 'A 240-volt outlet' }, { value: 'swap', label: 'Replace old or two-prong ones' },
      ] },
      { id: 'backup', question: 'What do you want to keep running in an outage?', type: 'choice', showIf: { job: ['generator'] }, options: [
        { value: 'essentials', label: 'The essentials', hint: 'Fridge, furnace, sump pump, a few lights' }, { value: 'whole', label: 'The whole house' }, { value: 'unsure', label: 'Not sure yet' },
      ] },
      { id: 'fuel', question: 'What fuel do you have at the house?', type: 'choice', showIf: { job: ['generator'] }, options: [
        { value: 'gas', label: 'Natural gas' }, { value: 'propane', label: 'Propane' }, { value: 'neither', label: 'Neither' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'flag', question: 'Why now?', type: 'choice', showIf: { job: ['rewire', 'inspection'] }, options: [
        { value: 'buying', label: 'Buying or selling' }, { value: 'insurance', label: 'My insurer asked' }, { value: 'remodel', label: 'We are remodeling' }, { value: 'worried', label: 'The wiring worries me' },
      ] },
      { id: 'home', question: 'What kind of home is it?', type: 'choice', options: [
        { value: 'house', label: 'House' }, { value: 'town', label: 'Townhouse' }, { value: 'condo', label: 'Condo or apartment' }, { value: 'mobile', label: 'Manufactured home' },
      ] },
      { id: 'age', question: 'Roughly when was it built?', type: 'choice', options: [
        { value: 'pre1960', label: 'Before 1960' }, { value: '1960-89', label: '1960 to 1989' }, { value: '1990+', label: '1990 or later' }, { value: 'unsure', label: 'Not sure' },
      ] },
      { id: 'photos', question: 'Got a photo? It helps.', hint: 'The panel with its door open, the label inside the door, or the spot for the new work. Never take off the metal cover behind the door. Up to four photos.', type: 'photo', optional: true },
      { id: 'details', question: 'Anything else we should know?', type: 'longtext', optional: true },
      { id: 'when', question: 'When do you need it done?', type: 'choice', options: [
        { value: 'today', label: 'Today if possible' }, { value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }, { value: 'planning', label: 'Just planning' },
      ] },
      { id: 'zip', question: 'What is your ZIP code?', type: 'zip' },
      { id: 'contact', question: 'Who should we call back?', type: 'contact' },
    ],
  },

  // Only jobs that can be priced without a visit. All numbers are samples: set your own.
  estimator: {
    roundTo: 50,
    disclaimer: 'A guide range, not a quote. Your written price comes after we have seen the job. If the load check shows the panel is full, panel work is priced separately.',
    jobs: [
      { id: 'ev', label: 'EV charger', low: 800, high: 1700, note: 'Installation only. The charger itself is extra.' },
      { id: 'recessed', label: 'Recessed lights', low: 0, high: 0, unit: { label: 'How many lights?', min: 2, max: 16, start: 6, perLow: 150, perHigh: 200 }, note: 'Includes the light and one dimmer on an existing circuit.' },
      { id: 'fan', label: 'Ceiling fans', low: 0, high: 0, unit: { label: 'How many fans?', min: 1, max: 5, start: 1, perLow: 150, perHigh: 350 }, note: 'You supply the fan. We supply a fan-rated box.' },
      { id: 'outlets', label: 'Outlets', low: 0, high: 0, unit: { label: 'How many outlets?', min: 1, max: 12, start: 2, perLow: 150, perHigh: 350 }, note: 'Standard, USB or GFCI outlets.' },
    ],
    factors: [
      { id: 'run', label: 'Panel to parking spot', options: [{ value: 'same', label: 'Same wall' }, { value: 'across', label: 'Across the garage', add: 450 }, { value: 'far', label: 'Other side of the house', add: 1300 }] },
      { id: 'ceiling', label: 'Above the ceiling', options: [{ value: 'attic', label: 'Attic' }, { value: 'floor', label: 'Finished floor', multiply: 1.25 }] },
      { id: 'wiring', label: 'Wiring already there?', options: [{ value: 'yes', label: 'Yes, a light or box is there' }, { value: 'no', label: 'No, new wiring', add: 250 }] },
      { id: 'circuit', label: 'New circuit needed?', options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes, back to the panel', add: 350 }] },
    ],
  },

  extra: {
    chat,
    monoFont: { name: 'IBM Plex Mono', weights: [500] },
    year: 2026,
    visitFee: '$129',
    visitFeeNote: 'covers the trip, the first hour and the diagnosis',
    /** Which questions go with which estimator job, and which form answers they fill in. */
    estimatorQuestions: { ev: ['run'], recessed: ['ceiling'], fan: ['wiring'], outlets: ['circuit'] },
    estimatorToForm: { ev: { job: 'ev' }, recessed: { job: 'lighting', fixtures: ['recessed'] }, fan: { job: 'lighting', fixtures: ['fan'] }, outlets: { job: 'outlets', outletjob: ['add'] } },

    /**
     * PANEL PLANNER. READ THIS BEFORE GOING LIVE.
     * A licensed electrician at the client's company must check and sign off every number here.
     * It is a rough sorting guide. It is NOT a load calculation and the site must never call it one.
     *
     * How it decides: baseline for the home size + weights of the big loads, divided by the main breaker size.
     *   up to `fits`   -> "Likely fits"
     *   up to `check`  -> "Needs a load calculation"
     *   above `check`  -> "Upgrade likely"
     * An unknown main breaker never gets "Likely fits".
     */
    // ZIP codes you cover that do not have their own area page.
    moreZips: ['43201', '43203', '43204', '43205', '43207', '43209', '43210', '43211', '43212', '43213', '43219', '43222', '43223', '43224', '43227', '43228', '43229', '43231', '43232'],
    planner: {
      signedOffBy: '', // Name, license number and date. Shown nowhere; the README asks for it.
      limits: { fits: 0.65, check: 1 },
      mains: [
        { value: '100', label: '100', amps: 100, spaces: 20 },
        { value: '150', label: '150', amps: 150, spaces: 26 },
        { value: '200', label: '200', amps: 200, spaces: 32 },
        { value: 'unsure', label: 'Not sure', amps: 150, spaces: 26 },
      ],
      sizes: [
        { value: 's', label: 'Under 1,500 sq ft', weight: 26, circuits: 7 },
        { value: 'm', label: '1,500 to 2,500', weight: 34, circuits: 9 },
        { value: 'l', label: '2,500 to 3,500', weight: 42, circuits: 11 },
        { value: 'xl', label: 'Over 3,500', weight: 52, circuits: 12 },
      ],
      // The small breakers in the drawing: name and amps. The home size decides how many are shown.
      circuits: [['Kitchen 1', 20], ['Kitchen 2', 20], ['Laundry', 20], ['Bath', 20], ['Bedrooms', 15], ['Living room', 15], ['Lights', 15], ['Fridge', 20], ['Furnace fan', 15], ['Garage', 20], ['Basement', 15], ['Dishwasher', 20]],
      existing: [
        { value: 'range', label: 'Electric range', tag: 'Range', weight: 16, breaker: 50, on: true },
        { value: 'dryer', label: 'Electric dryer', tag: 'Dryer', weight: 10, breaker: 30, on: true },
        { value: 'ac', label: 'Central AC', tag: 'AC', weight: 20, breaker: 40, on: true },
        { value: 'water', label: 'Electric water heater', tag: 'Water htr', weight: 9, breaker: 30 },
        { value: 'heat', label: 'Electric heat', tag: 'Heat', weight: 40, breaker: 60 },
      ],
      // replaces: the old appliance comes out when this goes in, so it is not counted twice.
      additions: [
        { value: 'ev', label: 'EV charger', tag: 'EV', weight: 40, breaker: 60 },
        { value: 'heatpump', label: 'Heat pump', tag: 'Heat pump', weight: 30, breaker: 50, replaces: 'ac' },
        { value: 'induction', label: 'Induction range', tag: 'Induction', weight: 18, breaker: 50, replaces: 'range' },
        { value: 'hottub', label: 'Hot tub', tag: 'Hot tub', weight: 24, breaker: 50 },
      ],
      results: {
        none: { title: 'Switch on what you want to add', body: 'Set your main breaker and what the house runs today, then add something new. The panel fills up as you go.' },
        fits: { title: 'Likely fits', body: 'Homes like this usually have room for it. We still check the panel, the wiring and the open spaces before we give you a price.' },
        check: { title: 'Needs a load calculation', body: 'It could go either way. We do the calculation at the visit. A smaller charger or a load management device often avoids a new panel.' },
        upgrade: { title: 'Upgrade likely', body: 'That is a lot for this main breaker. Expect to talk about a bigger panel or service, or a device that shares the power between big loads. We will show you both.' },
      },
      unsureNote: 'You are not sure of the main breaker size, so this can only be a rough steer. The number is on the big switch in the panel.',
      replaceNote: 'This assumes the {new} takes the place of the {old}.',
      heatNote: 'If the heat pump also replaces your electric heat, there may be more room than this shows.',
      spaceNote: 'It also looks short on open spaces. A small subpanel can fix that.',
      disclaimer: 'A rough guide from your answers. It is not a load calculation and not a design. An electrician has to check your home before anything is added.',
    },

    /** The panel in the hero. tone: 'stop' = 911, 'fault' = trips, 'new' = switches on. */
    switchPanel: {
      idle: { title: 'Flip the switch that sounds like your house', body: 'You will get a straight answer and the next step.' },
      wrong: [
        { label: 'Breaker keeps tripping', amps: 20, tone: 'fault', title: 'Reset it once. Then leave it off.', body: 'If it trips again with everything unplugged, the fault is in the wiring. That needs a visit.', action: { label: 'Book a repair visit', href: '/quote/?job=trouble&start=job' } },
        { label: 'Lights flicker', amps: 15, tone: 'fault', title: 'One light, or the whole house?', body: 'One light is often a loose bulb or switch. Several rooms at once can be a loose main connection. Call about that today.', action: { label: 'Book a repair visit', href: '/quote/?job=trouble&start=job' } },
        { label: 'Outlet is dead', amps: 20, tone: 'fault', title: 'Look for a GFCI outlet first', body: 'Press reset on the outlets in the kitchen, baths, garage and outside. One of them may feed the dead one.', action: { label: 'Still dead? Book a visit', href: '/quote/?job=trouble&start=job' } },
        { label: 'Burning smell', amps: 15, tone: 'stop', title: 'Still smell it? Get out and call 911.', body: 'The same goes for smoke or sparks. If the smell has gone and nothing is hot, leave that circuit off and call us now.', action: { label: 'What to do right now', href: '/emergency/' } },
      ],
      fresh: [
        { label: 'EV charger', job: 'ev', amps: 60, tone: 'new', title: 'Usually $800 to $3,000 to install', body: 'The distance from the panel to the car sets the price. The panel size decides if it fits.', action: { label: 'See if your panel can take it', href: '/panel-planner/?add=ev' } },
        { label: 'Lights or a fan', job: 'lighting', amps: 15, tone: 'new', title: 'Usually $150 to $250 a light', body: 'An attic above makes it quicker. A finished floor above takes longer.', action: { label: 'Price my lights', href: '/pricing/?job=recessed' } },
        { label: 'Backup power', job: 'generator', amps: 30, tone: 'new', title: 'Start with what must stay on', body: 'Fridge, furnace and sump pump is a small job. The whole house is a big one.', action: { label: 'Compare the options', href: '/services/generators/' } },
        { label: 'New panel', job: 'panel', amps: 200, tone: 'new', title: 'Check if you need one first', body: 'Plenty of people who are quoted a panel do not need it. Two minutes with the planner will tell you more.', action: { label: 'Open the panel planner', href: '/panel-planner/' } },
      ],
    },

    /** Samples. Use one real job per entry with your own photos. Never pair two different homes as a before and after. */
    projects: [
      { slug: 'kitchen-lights-upper-arlington', title: 'Eight recessed lights and two pendants', place: 'Upper Arlington', service: 'lighting-and-fans', image: 'kitchen', time: '1 day', permit: 'Pulled and passed', ask: 'The kitchen had one light in the middle of the ceiling, and the counters were always in shadow.', did: ['Laid out the lights over the counter edge, so you do not stand in your own light', 'Fished cable from the attic, so the only holes are for the lights', 'Put the pendants, ceiling lights and under-cabinet strip on three separate dimmers'], result: 'Three switches by the door: cooking, eating, and just enough to find the fridge at night.' },
      { slug: 'garage-ev-charger-dublin', title: 'Driveway charger on a new 60-amp circuit', place: 'Dublin', service: 'ev-chargers', image: 'ev', time: 'Half a day', permit: 'Pulled and passed', ask: 'The owners were charging from a regular outlet and waking up to a half-full car.', did: ['Did the load calculation first: the 200-amp panel had room', 'Ran conduit along the garage wall and out to the driveway side', 'Set the charger to 48 amps and tested it with the car plugged in'], result: 'The car charges overnight, and the panel did not need replacing.' },
      { slug: 'outdoor-lights-clintonville', title: 'Low garden lights on a timer', place: 'Clintonville', service: 'lighting-and-fans', image: 'garden', time: '1 day', permit: 'Pulled and passed', ask: 'A dark back path with two steps that guests kept missing.', did: ['Added a weatherproof GFCI outlet and a low-voltage transformer', 'Ran cable along the beds and lit the steps first', 'Set the timer to follow sunset'], result: 'The steps are easy to see, and nobody has to remember a switch.' },
      { slug: 'rewire-during-remodel-worthington', title: 'New wiring while the walls were open', place: 'Worthington', service: 'rewiring', image: 'studs', time: '6 days over two visits', permit: 'Pulled, with rough and final inspections', ask: 'A remodel exposed old two-wire cable with no ground on the whole first floor.', did: ['Agreed outlet and switch positions room by room, marked on the studs', 'Pulled new grounded circuits and boxed them for inspection', 'Came back after drywall to fit devices and label the panel'], result: 'The first floor is fully grounded, and the wall work was already in the remodel budget.' },
      { slug: 'bedroom-fan-westerville', title: 'Bedroom fan where a light used to be', place: 'Westerville', service: 'lighting-and-fans', image: 'fan', time: '2 hours', permit: 'Pulled and passed', ask: 'The owner had a fan in a box and a ceiling box that was only rated for a light.', did: ['Swapped the box for a fan-rated brace, fixed to the joists', 'Hung and balanced the fan', 'Split the light and the fan onto separate wall controls'], result: 'No wobble, no hum, and the light can stay off while the fan runs.' },
    ],

    /** One entry per area above. Keep each one true and specific, or remove the area. */
    areaDetails: {
      'clintonville': { image: 'porch', homes: 'Most homes here went up between about 1910 and 1950, so we see plaster walls, small panels and wiring from several decades in one house.', jobs: ['Replacing knob-and-tube upstairs while the first floor stays in use', 'Adding grounded outlets to rooms that have two-prong ones', 'Making room in a full 100-amp panel for a mini split or a car charger'], permit: 'Permits go through the City of Columbus Department of Building and Zoning Services.', tip: 'Before you book, look inside the panel door. If there are fuses, or two brands of breaker, send us a photo.' },
      'german-village': { image: 'brick', homes: 'Brick cottages from the 1800s, close together, often with stone basements. There is little space inside the walls, so the route matters as much as the wiring.', jobs: ['Running new circuits through basements and closets to avoid cutting brick or plaster', 'Moving or replacing outdoor meter and service equipment', 'Quiet, warm lighting for low ceilings'], permit: 'Permits go through the City of Columbus. German Village is a historic district, so changes you can see from outside may also need commission approval.', tip: 'Planning an outside light, meter or conduit? Ask us before you choose where it goes. The approval can take longer than the work.' },
      'upper-arlington': { image: 'aerial', homes: 'A mix of 1920s to 1960s houses, many with later additions. Additions are often where the wiring gets confusing.', jobs: ['Kitchen lighting and dedicated appliance circuits during a remodel', 'Tracing which breaker feeds what after two or three additions', 'Panel upgrades ahead of heat pumps and car chargers'], permit: 'Upper Arlington has its own building department, and we file there.', tip: 'If you are remodeling, bring us in before the cabinets are ordered. Outlet positions are cheap to move on paper.' },
      'westerville': { image: 'beams', homes: 'Lots of houses from the 1970s onward, plus older streets around Uptown. Panels are often big enough but full.', jobs: ['Ceiling fans and recessed lights with attic access', 'Hot tub and patio circuits', 'Subpanels where there are no open spaces left'], permit: 'Westerville issues its own permits. The city also runs its own electric utility, so a service upgrade is arranged with them.', tip: 'Some homes from the late 1960s and early 1970s have aluminum branch wiring. Look for "AL" printed on the cable in the basement.' },
      'dublin': { image: 'evcar', homes: 'Mostly newer houses with 200-amp panels and attached garages, which makes EV chargers one of the simpler jobs here.', jobs: ['EV chargers in two and three-car garages', 'Standby generators and transfer switches', 'Outdoor kitchens, landscape lighting and patio heaters'], permit: 'Permits go through the City of Dublin. Many neighborhoods also have an association that wants to see where outdoor equipment will sit.', tip: 'For a generator, check your association\'s rules on placement and screening before you pick a spot.' },
      'worthington': { image: 'kitchen2', homes: 'Older homes near the village green and a lot of mid-century ranches. The ranches often have good attic or crawl space access.', jobs: ['Lighting for low mid-century ceilings', 'Replacing original panels in 1950s and 1960s ranches', 'Safety inspections for buyers'], permit: 'The City of Worthington handles permits here. In the older district, visible outside changes may need review first.', tip: 'Buying a ranch? Ask for the brand name on the panel door. It tells us a lot before we visit.' },
    },
  },
});
