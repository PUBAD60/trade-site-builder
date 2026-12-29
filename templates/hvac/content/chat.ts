import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  step: 'need',
  quick: ['My AC is not cooling', 'What does a visit cost?'],
  urgent: [
    { words: ['smell+gas', 'gas leak', 'gas odor', 'rotten egg', 'leaking gas'], answer: 'Leave the house now and get everyone outside first. Do not flip switches, light anything or start a car in the garage. Once you are well away, call 911 or your gas utility’s emergency line. We can look at the equipment after they say it is clear.', business: false },
    { words: ['carbon monoxide', 'co alarm', 'co detector', 'monoxide', 'co+beep*'], answer: 'Get everyone outside to fresh air now, then call 911. Do not go back in to look for the cause. Tell 911 if anyone has a headache, or feels dizzy or sick. We can look at the equipment after they say it is clear.', business: false },
    { words: ['smoke', 'smoking', 'fire', 'spark'], not: ['smoke+install', 'fire pit'], answer: 'Any smoke means leave and call 911 from outside. Call us once the fire department says it is clear.' },
    { words: ['heat stroke', 'faint*', 'passed out', 'confus*+heat'], answer: 'Confusion, fainting or very hot skin can be heat stroke. Call 911 now and move them somewhere cooler while you wait.' },
    { words: ['burn+smell', 'burnt+smell', 'smell+electrical'], answer: 'Turn the system off at the thermostat and switch off its breaker too. Any smoke means leave and call 911. If there is no smoke, leave it off and call us.', call911: false },
  ],
  topics: [
    { words: ['not cooling', 'ac+cool', 'warm air', 'ac', 'air conditioner', 'ac repair', 'ac+running'], faq: 'Why is my AC running but not cooling', job: 'repair', link: { label: 'Urgent repair', href: '/emergency/' } },
    { words: ['cold air', 'no heat', 'furnace+cold', 'furnace', 'not heating', 'furnace+shut*'], faq: 'Why is my furnace blowing cold air', job: 'repair', link: { label: 'About heating repair', href: '/services/heating-repair/' } },
    { words: ['leak', 'leaking water', 'ice', 'frozen', 'dripping'], answer: 'Turn the system off at the thermostat and put towels and a pan under the leak. If you see ice, turn cooling off and set the fan to On. Then call us.', job: 'repair' },
    { words: ['service call', 'visit+cost', 'visit fee', 'come out', 'diagnos*', 'how much+visit'], faq: 'How much is a service call', job: 'repair', link: { label: 'See prices', href: '/pricing/' } },
    { words: ['replace', 'repair or replace', 'old system', 'worth fixing', 'too old'], faq: 'Should I repair or replace', link: { label: 'Compare the two', href: '/repair-or-replace/' }, job: 'new' },
    { words: ['new system', 'new ac', 'new furnace', 'install*', 'new unit', 'new air conditioner'], answer: 'New system quotes are free. We visit, measure and send three options, each with a written price.', job: 'new', link: { label: 'See the options', href: '/new-system/' } },
    { words: ['size system', 'what size', 'how many tons', 'tonnage', 'load calculation', 'btu'], faq: 'What size system do I need', job: 'new' },
    { words: ['heat pump', 'dual fuel'], faq: 'Is a heat pump enough', job: 'new', link: { label: 'About heat pumps', href: '/services/heat-pumps/' } },
    { words: ['mini split', 'minisplit', 'ductless', 'addition', 'no ducts'], answer: 'Ductless mini-splits suit additions, attics and houses that never had ducts.', job: 'new', link: { label: 'About ductless', href: '/services/ductless/' } },
    { words: ['tune up', 'tuneup', 'maintenance', 'plan', 'maintenance plan', 'service plan'], answer: 'A tune-up is a proper check before the season, with the readings written down. The plan covers a cooling check in spring and a heating check in fall.', job: 'maintenance', link: { label: 'See the plan', href: '/maintenance-plan/' } },
    { words: ['duct', 'dust', 'humid*', 'air quality', 'uneven', 'weak room', 'filtration'], answer: 'We work on weak rooms, leaky ducts, dust and humidity. The price comes after a visit.', job: 'air', link: { label: 'About ducts and air', href: '/services/ducts-air-quality/' } },
    { words: ['filter', 'change+filter'], faq: 'How often should I change the filter' },
    { words: ['financ*', 'monthly payment', 'payment', 'payment plan', 'loan'], answer: 'The financing page shows an example with the monthly figure, the number of payments and the total side by side. Credit is subject to approval.', link: { label: 'Financing and rebates', href: '/financing/' } },
    { words: ['rebate', 'tax credit', 'incentive'], faq: 'Are there rebates', link: { label: 'Financing and rebates', href: '/financing/' } },
    { words: ['permit'], faq: 'Do you handle the permit' },
    { words: ['r 410a', 'r410a', 'refrigerant', 'freon'], faq: 'Can my older R-410A' },
  ],
};
