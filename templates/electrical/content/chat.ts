import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  quick: ['My breaker keeps tripping', 'Do I need a new panel?'],
  urgent: [
    { words: ['shock', 'shocked', 'electrocut*', 'zapped'], answer: 'Do not touch anyone who is still in contact with the power. Call 911. Switch off the main breaker only if you can reach it without going near them. If it was a small shock and it is over, leave that outlet or switch alone and see a doctor if you feel unwell, then call us.' },
    { words: ['spark', 'smoke', 'smoking', 'smoky', 'fire', 'flame', 'burn+smell', 'burnt+smell', 'burning', 'smell+electrical', 'melt*', 'scorch*'], not: ['smoke+install', 'smoke+replace', 'smoke detector+cost', 'add+smoke', 'smoke detectors'], answer: 'Leave the outlet and the panel alone, get everyone out and call 911 from outside. A burning smell or sparks can mean a fire inside the wall. If it has fully stopped and nothing is hot, do not use it, and switch off that breaker or the main only if the panel is dry, cool and safe to reach. Then call us.' },
    { words: ['power line', 'powerline', 'wire+down', 'line down', 'downed'], answer: 'Stay at least 35 feet away and treat it as live. Call 911, then your electric utility.', business: false },
    { words: ['water+panel', 'water+outlet', 'flood*+basement', 'wet+panel', 'wet+outlet'], answer: 'Do not step into the water. Call us, and call your utility to cut the power from outside. If you see smoke or sparks, get out and call 911.', call911: false },
    { words: ['hot outlet', 'outlet+hot', 'buzz*+outlet', 'outlet+warm', 'buzz*+panel', 'hot+panel', 'switch+hot'], answer: 'Do not use it. If it is hot, smoking or smells burnt right now, get everyone out and call 911. If it has stopped, switch off that breaker only if the panel is dry and cool. Then call us.' },
  ],
  topics: [
    { words: ['breaker', 'tripping', 'trip', 'trips', 'reset'], faq: 'Why does my breaker keep tripping', job: 'trouble' },
    { words: ['no power', 'power out', 'outage', 'whole house+dark', 'lights out', 'lost power'], answer: 'Look at the neighbors’ windows and your utility’s outage map. If only your house is out, call us.', link: { label: 'What to do first', href: '/emergency/' } },
    { words: ['dead outlet', 'flicker*', 'not working', 'stopped working', 'troubleshoot*', 'repair'], answer: 'We find the cause, show you, and price the repair before we start. Tell us how much of the house is affected.', job: 'trouble', link: { label: 'About repairs', href: '/services/troubleshooting/' } },
    { words: ['panel', 'new panel', 'panel upgrade', 'fuse box', 'breaker box', '200 amp'], faq: 'What does a panel upgrade cost', job: 'panel', link: { label: 'Check your panel', href: '/panel-planner/' } },
    { words: ['100 amp', '100 amps'], faq: 'Can I stay on 100 amps', job: 'panel', link: { label: 'Check your panel', href: '/panel-planner/' } },
    { words: ['federal pacific', 'zinsco', 'stab lok'], faq: 'Are Federal Pacific and Zinsco', job: 'panel' },
    { words: ['ev', 'ev charger', 'car charger', 'charger', 'tesla', 'electric car', 'electric vehicle'], faq: 'Do I need a new panel for an EV charger', job: 'ev', link: { label: 'About EV chargers', href: '/services/ev-chargers/' } },
    { words: ['light', 'lighting', 'fan', 'ceiling fan', 'recessed', 'chandelier', 'pendant', 'dimmer'], answer: 'We fit recessed lights, pendants, fans, dimmers and outdoor lights. It helps to know what is above the ceiling.', job: 'lighting', link: { label: 'About lighting', href: '/services/lighting-and-fans/' } },
    { words: ['outlet', 'gfci', 'usb', '240 volt', '240v', 'switch', 'switches', 'two prong'], answer: 'We add and replace standard, GFCI and USB outlets, and switches. A new 240-volt outlet is priced separately.', job: 'outlets', link: { label: 'About outlets', href: '/services/outlets-and-switches/' } },
    { words: ['generator', 'backup power', 'standby', 'interlock', 'transfer switch'], answer: 'We hook up portable generators with an inlet and interlock, and whole-home standby units. Never run a generator indoors or in a garage.', job: 'generator', link: { label: 'About generators', href: '/services/generators/' } },
    { words: ['rewir*', 'knob and tube', 'knob', 'aluminum', 'old wiring'], faq: 'Is aluminum or knob-and-tube', job: 'rewire', link: { label: 'About rewiring', href: '/services/rewiring/' } },
    { words: ['inspection', 'inspect', 'home inspector', 'safety check'], answer: 'A safety inspection gives you a written report with photos, sorted by urgency.', job: 'inspection', link: { label: 'About inspections', href: '/services/safety-inspections/' } },
    { words: ['permit'], faq: 'Do I need a permit' },
    { words: ['come out', 'service call', 'visit fee', 'charge+visit', 'visit+cost', 'diagnos*'], faq: 'Do you charge to come out', link: { label: 'See prices', href: '/pricing/' } },
  ],
};
