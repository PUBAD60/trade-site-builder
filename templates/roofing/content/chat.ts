import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  quick: ['My roof is leaking', 'Repair or replace?'],
  urgent: [
    { words: ['smoke', 'fire', 'spark', 'power line', 'wire+down'], not: ['fire rated', 'fire rating'], answer: 'Get everyone out and well away, then call 911. Do not go near the roof or any wire.', business: false },
    { words: ['fell off', 'fell from', 'hurt', 'injured', 'ceiling+fell', 'ceiling+collaps*', 'roof+collaps*', 'cave* in'], answer: 'Get everyone out from under it. If anyone is hurt or the ceiling or roof is giving way, call 911 first. Do not go on the roof. Call us once everyone is safe.' },
    { words: ['leak', 'leaking', 'leaks', 'dripping', 'water+coming', 'water+ceiling', 'water inside', 'tarp', 'hole+roof'], not: ['leak+cost', 'leak+price', 'leak+how much', 'leak repair'], answer: 'Stay off the roof. Put a bucket under the drip and move what you can. If water is near lights or outlets, switch off that circuit at the breaker, but only if you can reach the panel without standing in water. Then call us. {emergency}', call911: false },
  ],
  topics: [
    { words: ['leak repair', 'leak+cost', 'leak+price', 'leak+how much', 'patch'], answer: 'We trace the leak to its source and fix that, not just the stain. Stay off the roof. If water is coming in now, call instead of using the form.', job: 'leak', link: { label: 'About leak repair', href: '/services/leak-repair/' } },
    { words: ['new roof', 'roof+cost', 'replacement+cost', 'replacement', 'how much+roof', 'square'], faq: 'How much does a new roof cost', job: 'replace', link: { label: 'Get a range', href: '/cost/' } },
    { words: ['repair or replace', 'replace', 'worth repairing', 'old roof', 'curling', 'granules'], faq: 'Repair or replace', job: 'inspect' },
    { words: ['hail', 'wind', 'storm', 'storm damage', 'missing shingle'], answer: 'We take photos of every slope and give you a written report you keep. Stay off the roof and take any photos from the ground.', job: 'storm', link: { label: 'About storm damage', href: '/services/storm-damage/' } },
    { words: ['insurance', 'insurance claim', 'claim', 'adjuster', 'insurance+pay', 'insurance+cover'], faq: 'Will insurance pay', job: 'storm', link: { label: 'How claims work', href: '/insurance-claims/' } },
    { words: ['deductible'], faq: 'Do I still pay my deductible' },
    { words: ['warranty', 'warranties', 'guarantee'], faq: 'What do the two warranties cover', link: { label: 'Our warranty', href: '/warranty/' } },
    { words: ['how long', 'how many days', 'days'], faq: 'How long does replacement take' },
    { words: ['layer', 'over old', 'over+shingles', 'overlay'], faq: 'Can you put new shingles over' },
    { words: ['decking', 'rot', 'rotten', 'plywood'], faq: 'What if you find rotten decking', link: { label: 'See a sample quote', href: '/sample-quote/' } },
    { words: ['shingle', 'metal', 'tile', 'material', 'color', 'standing seam'], answer: 'We quote architectural shingle, 3-tab, standing seam metal and tile. You can compare them side by side and try colors on a house.', job: 'replace', link: { label: 'Compare materials', href: '/materials/' } },
    { words: ['inspection', 'inspect', 'buying a house', 'selling'], answer: 'A roof inspection is for buyers, sellers and anyone who wants a straight answer. The fee is credited to any work.', job: 'inspect', link: { label: 'About inspections', href: '/services/roof-inspection/' } },
    { words: ['gutter', 'downspout'], answer: 'We fit seamless aluminum gutters, sized for heavy rain.', job: 'repair', link: { label: 'About gutters', href: '/services/gutters/' } },
    { words: ['nail', 'cleanup', 'clean up', 'protect', 'landscaping', 'mess'], faq: 'How do you protect my yard' },
    { words: ['insured', 'licensed', 'license', 'liability', 'workers comp', 'your insurance'], faq: 'Are you insured' },
  ],
};
