/** Long copy for each service page. Business facts and prices come from site.config.ts. Blocks render in the order given, so every page has its own shape. */
export type Block =
  | { type: 'signs'; title: string; body?: string; items: string[]; image?: string; plain?: boolean }
  | { type: 'table'; title: string; body?: string; head: string[]; rows: string[][]; grey?: boolean }
  | { type: 'steps'; title: string; body?: string; items: [string, string][]; image?: string }
  | { type: 'text'; title: string; body: string[]; link?: { label: string; href: string }; image?: string; grey?: boolean }
  | { type: 'lighting' } | { type: 'transfer' };
export interface Page { h1: string; lead: string; desc: string; blocks: Block[]; faq: { q: string; a: string }[]; end: { title: string; body: string; href?: string; label?: string } }

export const pages: Record<string, Page> = {
  'troubleshooting': {
    h1: 'Find the fault. Fix the fault.',
    lead: 'Breakers that trip, lights that flicker, outlets that quit. We test until we know the cause, show you, and give you a price before we fix it.',
    desc: 'Electrical troubleshooting and repair for tripping breakers, dead outlets, flickering lights and buzzing switches.',
    blocks: [
      { type: 'table', title: 'What it could be, and how soon to call', head: ['What you notice', 'Common cause', 'How soon'], rows: [
        ['Burning smell, heat, sparks', 'A loose or failing connection', 'Now. Get out and call 911, then us'],
        ['Lights dim or surge in several rooms', 'A loose main or neutral connection', 'Now. Unplug electronics, then call us and your utility'],
        ['Breaker trips with everything unplugged', 'Damaged cable or a bad connection', 'This week, and leave it off until then'],
        ['Buzzing switch or outlet', 'A worn device or loose wire', 'Today. Switch that breaker off first'],
        ['Breaker trips when the heater is on', 'Too much on one circuit', 'When it suits you'],
        ['One dead outlet', 'A tripped GFCI somewhere else, or a worn outlet', 'When it suits you'],
      ] },
      { type: 'text', title: 'Try these three things first', image: 'outlets', body: ['Press reset on every GFCI outlet, the kind with two small buttons. One in the garage or basement can switch off an outlet two rooms away.', 'Find the breaker that sits slightly out of line. Push it fully off, then on. Do this once only.', 'If the whole house is out, check your utility\'s outage map before you pay anyone to visit.'] },
      { type: 'steps', title: 'How the visit goes', items: [['We ask what changed', 'New appliance, new light, a storm, a leak. Most faults have a story.'], ['We test the circuit', 'We work from the panel out and open as few boxes as we can.'], ['You see the cause', 'We show you the part and explain it without the jargon.'], ['You get a price, then decide', 'If you would rather wait, you pay the visit fee and nothing else.']] },
    ],
    faq: [{ q: 'What does the visit fee cover?', a: 'The trip, the first hour and the diagnosis. If the fix is quick, it is often done inside that hour and you only pay for parts on top.' }, { q: 'Can I keep resetting the breaker?', a: 'No. Once is fine. A breaker that trips again is doing its job, and forcing it can heat up damaged wiring.' }],
    end: { title: 'Tell us what it is doing', body: 'A few taps and we will know what to bring.' },
  },
  'panel-upgrades': {
    h1: 'A panel with room, and labels you can read',
    lead: 'We replace old, full and undersized panels. First we check that you need one, because plenty of people who are quoted a new panel do not.',
    desc: 'Breaker panel replacement and service upgrades to 150 or 200 amps, with the permit, inspection and clear circuit labels.',
    blocks: [
      { type: 'signs', title: 'Good reasons to replace a panel', plain: true, body: 'If none of these fit, ask us about a subpanel or a load management device first. Both cost less.', items: ['It has fuses, or breakers that no longer hold', 'Rust, scorch marks or a panel that feels warm', 'The brand is Federal Pacific or Zinsco', 'You are adding a car charger, heat pump or range and the load calculation says no', 'An insurer or home inspector has asked for it'] },
      { type: 'table', title: 'Three jobs people call a panel upgrade', grey: true, head: ['Job', 'What changes', 'Power off'], rows: [
        ['Panel swap', 'New panel and breakers. Same size supply from the street.', 'Most of a working day'],
        ['Service upgrade', 'New panel, meter base, heavier cable and grounding. The utility is involved.', 'A full day, booked with the utility'],
        ['Subpanel', 'A second small panel to add open spaces. The main one stays.', 'An hour or two'],
      ] },
      { type: 'steps', title: 'From first look to final inspection', image: 'meters', items: [['Load calculation', 'We add up what the house really uses. This decides the size, or whether to leave it alone.'], ['Written price and permit', 'One number, with the permit in it. We file it.'], ['Changeover day', 'Power goes off in the morning and back on the same day. We tell you the hours.'], ['Labels and inspection', 'Every circuit gets traced and named in plain words. Then the inspector signs it off.']] },
    ],
    faq: [{ q: 'Why no price range here?', a: 'Because it would be a guess. The meter, the grounding, the mast on the roof and the utility\'s rules can change the price by thousands. We look first, then write it down.' }, { q: 'Will my fridge be alright?', a: 'Yes, if you keep the doors shut. A closed fridge holds for about four hours and a full freezer for about two days. For longer days we can run a cord to it.' }, { q: 'Do I have to be home?', a: 'At the start and the end, yes. In between, most people go out for the day.' }],
    end: { title: 'Not sure you need one?', body: 'Use the planner, then let us check it properly.', href: '/panel-planner/', label: 'Open the panel planner' },
  },
  'ev-chargers': {
    h1: 'Charge at home, overnight',
    lead: 'We fit your charger on its own circuit, set it to what your panel can handle, and test it with your car plugged in.',
    desc: 'Home EV charger installation: load calculation, permit, wiring, setup and a test with your car.',
    blocks: [
      { type: 'text', title: 'Your panel decides how fast', image: 'evcar', body: ['A bigger charger is not always better. Most people drive under 40 miles a day, and even a modest 240-volt charger puts that back in two or three hours.', 'If your panel is close to its limit, we can turn the charger down or add a device that pauses it while the dryer or oven is running. That often avoids a new panel.'], link: { label: 'Check your panel in the planner', href: '/panel-planner/?add=ev' } },
      { type: 'table', title: 'Pick a speed', grey: true, body: 'Rough figures for a typical electric car. Yours may take less than the charger can give.', head: ['Circuit', 'Charger setting', 'Miles added per hour'], rows: [['Regular outlet', '12 amps, 120 volts', '3 to 4'], ['30 amps', '24 amps, 240 volts', '15 to 20'], ['50 amps', '40 amps, 240 volts', '25 to 35'], ['60 amps', '48 amps, 240 volts', '30 to 40']] },
      { type: 'signs', title: 'What moves the price', plain: true, items: ['How far the cable runs from the panel to the car', 'Indoors along a wall, or outside and underground', 'A plug-in charger or one wired straight in', 'Whether the panel has two open spaces'] },
      { type: 'steps', title: 'What we do', items: [['Load calculation', 'Before anything else, so nobody buys a charger the house cannot feed.'], ['Permit and install', 'Neat conduit, the right size cable, and the charger at a height that suits you.'], ['Set up and test', 'We set the current limit, connect it to your car and watch it charge.']] },
    ],
    faq: [{ q: 'Which charger should I buy?', a: 'Any UL-listed one that suits your car\'s plug. Tell us what you drive and we will suggest two or three. We do not mark them up.' }, { q: 'Can you fit it outside?', a: 'Yes. Most chargers are rated for outdoors. We mount it away from downspouts and out of the car\'s way.' }, { q: 'Is a 240-volt outlet cheaper than a wired charger?', a: 'Sometimes a little. But a car pulls hard for hours, so it needs a heavy-duty outlet and a GFCI breaker, which eats most of the saving.' }],
    end: { title: 'Get a range before you order the charger', body: 'Tell us where the panel is and where you park.' },
  },
  'lighting-and-fans': {
    h1: 'Light where you need it',
    lead: 'Recessed lights, pendants, fans, dimmers and outdoor lighting, laid out for how you use the room.',
    desc: 'Recessed lighting, pendants, ceiling fans, dimmers and outdoor lighting, planned and fitted at home.',
    blocks: [
      { type: 'lighting' },
      { type: 'table', title: 'Pick the right warmth', body: 'The number is on the box, in kelvin (K). Lower is warmer. Keep one number per room.', head: ['Number', 'Looks like', 'Good for'], rows: [['2700K', 'Lamp light, golden', 'Living rooms, bedrooms'], ['3000K', 'Warm white', 'Kitchens, baths, halls'], ['4000K', 'Neutral white', 'Garages, laundry, workshops'], ['5000K', 'Daylight, slightly blue', 'Detail work. Harsh in a living room']] },
      { type: 'text', title: 'Fans need a stronger box', image: 'beams', grey: true, body: ['A ceiling box that holds a light is not made to hold a fan. The weight and the movement work it loose. We fit a fan-rated brace between the joists first, then balance the blades.', 'If you want the light and the fan on separate switches, tell us early. It can mean one extra cable.'], link: { label: 'Price a fan', href: '/pricing/?job=fan' } },
      { type: 'signs', title: 'Small choices that make a big difference', image: 'garden', items: ['Lights go over the counter edge, not the walkway, so you are not in your own shadow', 'Dimmers are matched to the bulbs, or they hum and flicker', 'Under-cabinet lights get their own switch', 'Outdoor lights point down, light the steps first and run on a timer'] },
    ],
    faq: [{ q: 'How many recessed lights do I need?', a: 'A common starting point is one for every 25 square feet or so, then adjust for ceiling height and what you do in the room. We mark them on the ceiling with tape before we cut.' }, { q: 'Will you have to cut the ceiling?', a: 'With an attic above, only the holes for the lights. With a finished floor above, sometimes a few small patches. We tell you which before you say yes.' }, { q: 'Can I supply my own lights?', a: 'Yes. Send us the model first so we can check it fits the box and the dimmer.' }],
    end: { title: 'Tell us about the room', body: 'How many lights, and what is above the ceiling.' },
  },
  'outlets-and-switches': {
    h1: 'More outlets. Fewer power strips.',
    lead: 'New outlets where you need them, GFCI near water, USB by the bed, and 240 volts for the big stuff.',
    desc: 'New, moved and replaced outlets and switches, GFCI protection, USB outlets, 240-volt outlets and smart switches.',
    blocks: [
      { type: 'table', title: 'Which one do you need?', head: ['Type', 'What it is for', 'Good to know'], rows: [
        ['Standard, tamper-resistant', 'Everyday outlets', 'Little shutters stop kids poking things in. New ones must have them in most rooms'],
        ['GFCI', 'Kitchens, baths, garages, outside', 'Cuts the power fast if current leaks to water or a person'],
        ['USB combo', 'Bedside, desk, kitchen counter', 'Needs a slightly deeper box in some older walls'],
        ['240-volt', 'Dryer, range, welder, some heaters', 'Needs its own circuit and two open spaces in the panel'],
        ['Smart switch', 'Timers, voice control, three-way halls', 'Most need a neutral wire. Older homes may not have one at the switch'],
      ] },
      { type: 'text', title: 'Two-prong outlets in an older house', image: 'brick', grey: true, body: ['Two holes and no third means that circuit has no ground. An adapter does not add one.', 'We can run a new grounded cable, or protect the circuit with a GFCI and label it "no equipment ground". The second option is allowed by code and costs much less, but it will not suit every appliance. We will tell you which rooms need which.'] },
      { type: 'signs', title: 'Replace an outlet if', plain: true, items: ['Plugs fall out of it', 'It is warm, buzzing or discolored', 'It is painted over or cracked', 'It is near a sink and has no test and reset buttons'] },
    ],
    faq: [{ q: 'Is it cheaper to do several at once?', a: 'Yes. Most of the cost of one outlet is the trip and the setup. Make a list as you walk round the house.' }, { q: 'Can you add an outlet without opening the wall?', a: 'Often. If there is an outlet nearby, a basement below or an attic above, we can usually fish the cable through.' }],
    end: { title: 'Walk round, make a list', body: 'Send it over and we will do them in one visit.' },
  },
  'generators': {
    h1: 'Keep the fridge cold and the sump pump running',
    lead: 'From a simple plug-in point for a portable generator to a standby unit that starts on its own.',
    desc: 'Portable generator inlets, interlock kits, transfer switches and standby generators for home backup power.',
    blocks: [
      { type: 'transfer' },
      { type: 'table', title: 'Three ways to do it', grey: true, head: ['Setup', 'What it runs', 'What you do in an outage'], rows: [
        ['Inlet and interlock', 'A few circuits at a time, from a portable generator', 'Wheel it out, plug it in, switch over by hand'],
        ['Manual transfer switch', 'Six to ten chosen circuits', 'Plug in, then flip the chosen circuits across'],
        ['Standby generator', 'Chosen circuits or the whole house', 'Nothing. It senses the outage and starts itself'],
      ] },
      { type: 'signs', title: 'Things nobody mentions until later', plain: true, items: ['Never run a portable generator in a garage, even with the door open. Carbon monoxide kills', 'Never plug a generator into a wall outlet. It can electrocute a lineworker', 'A standby unit needs a gas line, clear space from windows, and a service every year', 'Some towns and associations have rules about noise and placement'] },
      { type: 'steps', title: 'How we size it', items: [['List what must run', 'Usually the fridge, furnace fan, sump pump, internet and a few lights.'], ['Measure starting power', 'Motors pull extra when they start. We measure yours instead of guessing.'], ['Choose the smallest that works', 'Oversized generators cost more to buy, run and maintain.']] },
    ],
    faq: [{ q: 'I already own a portable generator. Can you make it easy to use?', a: 'Yes. An outdoor inlet and an interlock on the panel is a small job, and you will not need cords through the window any more.' }, { q: 'Do you do the gas line?', a: 'A licensed plumber or gas fitter does that part. We line it up and put it in the same written price.' }],
    end: { title: 'What do you want to keep on?', body: 'Start there. We will tell you the simplest way to do it.' },
  },
  'rewiring': {
    h1: 'New wiring, with as few holes as we can manage',
    lead: 'We replace knob-and-tube, ungrounded and damaged wiring. Often that means part of the house, not all of it.',
    desc: 'Whole-home and partial rewiring: knob-and-tube, aluminum branch wiring and ungrounded circuits.',
    blocks: [
      { type: 'table', title: 'What is in your walls?', head: ['Built', 'You may find', 'What it means'], rows: [
        ['Before 1950', 'Knob-and-tube: single wires on white ceramic knobs', 'No ground. Trouble if it is buried in insulation or has been added to'],
        ['1940s to early 1960s', 'Two-wire cable with cloth covering', 'No ground, and the insulation gets brittle'],
        ['About 1965 to 1973', 'Aluminum branch wiring, marked AL', 'The connections are the weak point. They can often be repaired without a rewire'],
        ['Later', 'Modern grounded cable', 'Usually fine. The problems tend to be in later additions'],
      ] },
      { type: 'steps', title: 'Living through it', image: 'site', items: [['Walk-through', 'We agree every outlet, switch and light with you and mark them on the wall.'], ['One area at a time', 'You keep power in the rest of the house each night.'], ['Rough inspection', 'The inspector sees the cable before anything is closed.'], ['Patching', 'We tell you up front who patches and paints, and it is in the price or it is not.'], ['Finish and label', 'Devices on, everything tested, panel labeled.']] },
      { type: 'text', title: 'Do it while the walls are open', grey: true, body: ['If you are remodeling, that is the cheap time. Running cable through open studs takes hours. Fishing it through finished walls takes days.', 'Even if you only need two rooms now, ask us to leave an empty conduit from the basement to the attic. It makes the next job far easier.'] },
    ],
    faq: [{ q: 'Do I have to rewire the whole house?', a: 'Not always. We check which circuits are bad and price them separately, so you can do the worst first.' }, { q: 'Will my insurer cover knob-and-tube?', a: 'Some will not, and some set conditions. Ask them in writing. We can give you a report on the condition and on what we replaced.' }],
    end: { title: 'Find out what you have', body: 'We look in the basement and attic, open a few boxes and tell you straight.' },
  },
  'safety-inspections': {
    h1: 'A straight report on your wiring',
    lead: 'For buyers, sellers, insurers and anyone who has opened the panel door and closed it again quickly.',
    desc: 'Home electrical safety inspection with a written report, photos and a list sorted by urgency.',
    blocks: [
      { type: 'signs', title: 'What we check', image: 'meter', items: ['The panel: condition, breaker sizes, heat, labels, open spaces', 'Grounding and bonding, including the water and gas pipes', 'A sample of outlets, switches and lights in every room', 'GFCI and AFCI protection where it should be', 'Visible wiring in the basement, attic, crawl space and garage', 'Smoke and carbon monoxide alarms, and how old they are'] },
      { type: 'steps', title: 'The report has three lists', body: 'So you know what to do on Monday and what can wait for spring.', items: [['Fix now', 'Anything that could shock someone or start a fire. We show you before we leave.'], ['Fix soon', 'Worn, overloaded or not to code in a way that matters.'], ['Good to know', 'Old but working. No rush, and we say so.']] },
      { type: 'text', title: 'The report is yours', grey: true, body: ['It has photos, room names and plain descriptions. Take it to any electrician you like for prices.', 'If you hire us for the repairs, we price each item on its own line so you can choose.'] },
    ],
    faq: [{ q: 'How long does it take?', a: 'About two hours for a typical house. Longer for big or older homes.' }, { q: 'Is it the same as a home inspection?', a: 'No. A home inspector looks at everything briefly. We only look at the electrics, and we open the panel and a sample of boxes.' }, { q: 'Will you find everything?', a: 'No one can see inside finished walls. We say in the report what we could not check.' }],
    end: { title: 'Buying soon?', body: 'Tell us your deadline and we will try to fit it.' },
  },
};
