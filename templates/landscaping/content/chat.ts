import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  quick: ['What does a visit cost?', 'How soon can you start?'],
  urgent: [
    { words: ['power line', 'powerline', 'wire+down', 'wire+tree', 'downed line', 'electric line'], answer: 'Stay well away and call 911. Keep everyone at least 35 feet back, and do not touch anything the line is touching, including a fence or wet ground. The power company has to make it safe before any crew can work.', business: false },
    { words: ['smell+gas', 'gas leak', 'hit+gas line', 'gas line+broke*', 'rotten egg'], answer: 'Get everyone away from the area now and do not start any engine or switch. Once you are well away, call 911 or your gas utility. No yard work can start until they say it is safe.', business: false },
    { words: ['wall+moving', 'wall+collaps*', 'wall+falling', 'tree+fell', 'tree+fallen', 'tree down', 'branch+fell', 'branch down'], answer: 'Keep people and pets away from it and do not stand below it. If anyone is hurt or a wire is involved, call 911 first. If everyone is clear, call us.', call911: false },
    { words: ['wont stop+water', 'water+running+stop', 'sprinkler+wont turn off', 'pipe+burst', 'flooding'], answer: 'Turn off the sprinkler supply valve if you know where it is and can reach it safely. Then call us and say what is running.', call911: false },
  ],
  topics: [
    { words: ['visit+cost', 'visit fee', 'design visit', 'come out', 'consultation', 'site visit'], faq: 'What does it cost to have you out', link: { label: 'See prices', href: '/pricing/' } },
    { words: ['patio', 'walkway', 'paver', 'flagstone', 'path', 'brick', 'gravel'], answer: 'We build patios and walkways in flagstone, pavers, brick or gravel, on a base that suits clay soil. Slope, soil, access and drainage move the price, so you get a fixed written scope after a visit.', job: 'patio', link: { label: 'About patios', href: '/services/patios-walkways/' } },
    { words: ['retaining wall', 'wall', 'boulder', 'slope', 'terrace'], answer: 'We build block, boulder and dry-stack walls with drainage behind them. Taller walls need a deeper base, and many cities ask for an engineer and a permit above a set height.', job: 'wall', link: { label: 'About walls', href: '/services/retaining-walls/' } },
    { words: ['plant*', 'garden bed', 'flower', 'shrub', 'mulch', 'xeriscap*', 'native', 'bed'], answer: 'We plant beds that suit dry summers, with mulch, edging and drip.', job: 'planting', link: { label: 'About planting', href: '/services/planting-garden-beds/' } },
    { words: ['sprinkler', 'irrigation', 'drip', 'blowout', 'winteriz*', 'spring start up', 'zone'], answer: 'We put in new zones, make repairs, and do the spring start-up and the fall blowout.', job: 'irrigation', link: { label: 'About sprinklers', href: '/services/sprinklers-drip/' } },
    { words: ['light', 'lighting'], answer: 'We fit low-voltage path, step and tree lights, and aim them by eye after dark.', job: 'lighting', link: { label: 'About lighting', href: '/services/landscape-lighting/' } },
    { words: ['sod', 'lawn', 'new lawn', 'seed*', 'grass', 'turf', 'bare patch'], answer: 'We lay sod and seed new lawns, fix worn patches, and can make a lawn smaller so it needs less water.', job: 'lawn', link: { label: 'About lawns', href: '/services/sod-seeding/' } },
    { words: ['mow*', 'upkeep', 'maintenance', 'weekly', 'biweekly', 'monthly', 'aerat*', 'fertiliz*', 'lawn care'], answer: 'We look after lawns and gardens weekly, every two weeks or monthly, and can add aeration and feeding.', job: 'upkeep', link: { label: 'See an upkeep range', href: '/pricing/' } },
    { words: ['contract', 'commitment', 'cancel'], faq: 'Do I have to sign a long contract', job: 'upkeep' },
    { words: ['cleanup', 'clean up', 'leaves', 'leaf', 'debris', 'haul'], answer: 'Spring and fall cleanups cover leaves, cutbacks, edging and mulch, hauled away the same day. Many can be priced from photos.', job: 'cleanup', link: { label: 'About cleanups', href: '/services/spring-fall-cleanups/' } },
    { words: ['whole yard', 'design', 'landscape plan', 'backyard', 'front yard', 'redo'], answer: 'We draw one plan for the whole yard first, and the same crew then builds it.', job: 'design', link: { label: 'Try ideas in 3D', href: '/design-your-yard/' } },
    { words: ['stage', 'phase', 'budget', 'bit by bit', 'at once'], faq: 'Can I do the yard in stages', job: 'design' },
    { words: ['permit', 'hoa', 'approval'], faq: 'Do you handle permits' },
    { words: ['how soon', 'start', 'schedule', 'availab*', 'book', 'wait'], faq: 'How soon can you start' },
    { words: ['811', 'dig', 'digging', 'utility lines'], faq: 'Do you call before you dig' },
  ],
};
