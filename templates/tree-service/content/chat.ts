import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  quick: ['A tree fell on my house', 'What does removal cost?'],
  urgent: [
    { words: ['power line', 'powerline', 'wire', 'electric line', 'utility line', 'live line', 'cable+down'], answer: 'Stay well away from the tree, the wire and anything they touch, including fences and puddles. Treat every wire as live, even a quiet one. Call 911, then your electric utility. We can only start once the utility says the line is dead.', business: false },
    { words: ['hurt', 'injured', 'trapped', 'stuck+inside', 'pinned', 'smell+gas'], answer: 'Call 911 now and stay on the line with them. Stay away from the tree and from the rooms under it.', business: false },
    { words: ['fell+house', 'fell+roof', 'fallen+house', 'fallen+roof', 'tree+on+house', 'tree+on+roof', 'through+roof', 'landed on'], answer: 'Get everyone out of the rooms below it and stay out. If anyone is hurt or a wire is down, call 911 and then your electric utility. If everyone is clear, call us. {emergency}.' },
    { words: ['tree+fell', 'tree+fallen', 'tree down', 'uprooted', 'hanging limb', 'limb+hanging', 'branch+hanging', 'storm'], answer: 'Keep people and pets well back and do not go under it to look. Do not cut a trunk or limb that is bent or pinned, because it can spring back. If anyone is hurt or a wire is down, call 911 first. If everyone is clear, call us. {emergency}.', call911: false },
  ],
  topics: [
    { words: ['removal', 'remove', 'cut down', 'take down', 'dead tree', 'removal+cost'], faq: 'How much does it cost to remove a tree', job: 'remove', link: { label: 'Get a range', href: '/cost-guide/' } },
    { words: ['prun*', 'trim*', 'deadwood', 'thin', 'overgrown', 'overhang*', 'branch', 'limb', 'topping'], answer: 'We take dead limbs out, clear the roof and driveway, and let light through. We never top trees.', job: 'prune', link: { label: 'About pruning', href: '/services/pruning/' } },
    { words: ['stump', 'grind*', 'haul', 'wood', 'firewood', 'chips'], faq: 'Are stump grinding and haul-away included', job: 'stump', link: { label: 'About stump grinding', href: '/services/stump-grinding/' } },
    { words: ['lean*', 'dangerous', 'crack', 'roots', 'is it safe', 'worried'], faq: 'Is my leaning tree dangerous', job: 'health' },
    { words: ['sick', 'disease', 'dying', 'health', 'fungus', 'mushroom', 'bugs', 'inspect*', 'check'], answer: 'For a tree that worries you, an arborist looks at it and tells you what they found in writing.', job: 'health', link: { label: 'About health checks', href: '/services/tree-health/' } },
    { words: ['cabling', 'bracing', 'split', 'fork'], answer: 'We fit steel support for a split or heavy fork in a tree worth keeping. It is priced after a visit.', job: 'cabling', link: { label: 'About cabling', href: '/services/cabling-bracing/' } },
    { words: ['clear lot', 'lot', 'lot clearing', 'land clearing', 'brush'], answer: 'We clear overgrown corners, new driveways and building lots, and keep the good trees.', job: 'clearing', link: { label: 'About lot clearing', href: '/services/lot-clearing/' } },
    { words: ['permit', 'hoa'], faq: 'Do I need a permit' },
    { words: ['insured', 'insurance certificate', 'liability', 'workers comp', 'your insurance'], faq: 'Are you insured', link: { label: 'Credentials', href: '/credentials/' } },
    { words: ['arborist', 'isa', 'certified'], faq: 'Do you have an ISA', link: { label: 'Credentials', href: '/credentials/' } },
    { words: ['homeowners insurance', 'insurance+pay', 'insurance+cover', 'claim', 'deductible'], faq: 'Will my homeowners insurance pay' },
    { words: ['neighbor', 'neighbors tree', 'property line'], faq: 'My neighbor' },
    { words: ['lawn', 'damage+lawn', 'yard damage', 'ruts'], faq: 'Will you damage my lawn' },
  ],
};
