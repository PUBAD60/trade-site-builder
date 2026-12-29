import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  step: 'problem',
  quick: ['Water is pouring out', 'What is the trip fee?'],
  urgent: [
    { words: ['smell+gas', 'gas leak', 'gas odor', 'rotten egg', 'leaking gas', 'hissing+gas'], answer: 'Leave the house now with everyone in it. Do not touch switches, lighters or appliances on the way out, and leave the door open. From outside, well away from the house, call 911 or your gas utility. Call a plumber only after the utility says it is safe to go back in.', business: false, link: { label: 'Gas utility numbers', href: '/emergency/' } },
    { words: ['carbon monoxide', 'co alarm', 'co detector', 'monoxide'], answer: 'Get everyone outside to fresh air now, then call 911. Do not go back in to look for the cause.', business: false },
    { words: ['water+outlet', 'water+panel', 'water+electric*', 'panel+wet', 'spark'], answer: 'Stay out of that room. Do not step into the water or reach for switches. If the panel is wet or you see sparks, get out and call 911. Otherwise call us and we will talk you through the next step.' },
    { words: ['burst', 'pouring', 'flood', 'flooding', 'flooded', 'gushing', 'water everywhere', 'pipe+broke*', 'spraying', 'wont stop+water', 'cant shut+water'], answer: 'Shut the main valve first. It is usually on an outside wall where the water line comes in, or in the meter box near the street. Turn a lever until it sits across the pipe, or a round wheel clockwise until it stops. Stay out of water near outlets, cords or the panel. Then call us.', call911: false },
    { words: ['sewage', 'sewer+backing', 'sewer+backed', 'sewer backup'], answer: 'Stop using water: no flushing, showers, dishwasher or washer. Keep everyone away from it, close the door to the room and leave the cleanout cap on. Then call us and say which drain it came up first.', call911: false },
  ],
  topics: [
    { words: ['trip fee', 'service call', 'come out', 'visit fee', 'visit+cost'], faq: 'Is there a trip fee', link: { label: 'See all fees', href: '/pricing/' } },
    { words: ['after hours+charge', 'after hours+cost', 'weekend+charge', 'weekend+cost', 'night+cost', 'holiday+charge', 'charge more', 'overtime'], faq: 'Do you charge more after hours', link: { label: 'See all fees', href: '/pricing/' } },
    { words: ['emergency', 'urgent', 'right now', 'after hours'], answer: 'If water is running, shut the main valve first, then call. {emergency}', link: { label: 'What to do first', href: '/emergency/' } },
    { words: ['shut off', 'shutoff', 'main valve', 'turn off+water', 'water off'], faq: 'How do I shut off the water', link: { label: 'See the steps', href: '/emergency/' } },
    { words: ['drain', 'clog*', 'slow drain', 'blocked', 'backing up', 'backed up', 'snake'], faq: 'Why does my drain keep backing up', job: 'clog', link: { label: 'About drains', href: '/services/drain-cleaning/' } },
    { words: ['new water heater', 'water heater+cost', 'heater+price'], faq: 'How much does a new water heater cost', job: 'nohot', link: { label: 'About water heaters', href: '/services/water-heaters/' } },
    { words: ['water heater', 'hot water', 'no hot water', 'heater', 'pilot'], faq: 'Should I repair or replace my water heater', job: 'nohot', link: { label: 'About water heaters', href: '/services/water-heaters/' } },
    { words: ['tankless', 'descal*'], answer: 'We fit new tankless heaters, swap from a tank, and descale them for hard water.', job: 'nohot', link: { label: 'About tankless', href: '/services/tankless/' } },
    { words: ['leak', 'leaking', 'drip', 'dripping', 'slab leak', 'wet spot'], answer: 'We repair leaks under sinks, in walls, under the slab and out in the yard. If you cannot stop it, shut the main valve first.', job: 'leak', link: { label: 'About leaks', href: '/services/leak-repair/' } },
    { words: ['toilet', 'running toilet', 'overflow*'], answer: 'We fix running, rocking, leaking or overflowing toilets, and fit new ones. If it is overflowing, turn the small valve behind it clockwise.', job: 'toilet', link: { label: 'About toilets', href: '/services/toilets/' } },
    { words: ['faucet', 'shower', 'disposal', 'hose bib', 'tap', 'sink'], answer: 'We repair or replace faucets, shower valves, disposals and hose bibs.', job: 'fixture', link: { label: 'About fixtures', href: '/services/faucets-fixtures/' } },
    { words: ['sewer', 'main line', 'camera'], answer: 'We inspect the main line with a camera, then clear or repair it out to the street.', job: 'planned', link: { label: 'About sewer lines', href: '/services/sewer-lines/' } },
    { words: ['repip*', 'old pipes', 'galvanized', 'brown water', 'low pressure', 'weak pressure'], answer: 'Weak pressure or brown water can have more than one cause, so we look first. For pipes that keep failing, we fit new water lines.', job: 'supply', link: { label: 'About repiping', href: '/services/repiping/' } },
    { words: ['written price', 'upfront price', 'before you start'], faq: 'Do I get a written price' },
    { words: ['need+licensed', 'need+license', 'roc'], faq: 'Do I need a licensed plumber' },
  ],
};
