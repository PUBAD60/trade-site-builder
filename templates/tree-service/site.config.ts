import { defineSite } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';
import { heightDrawing } from './src/lib/drawings.ts';
/* Everything a new client changes is in this file. See README.md. */
const colors = { bg: '#e9f3fa', surface: '#ffffff', ink: '#1c1613', muted: '#3c4349', line: '#c3d5e1', primary: '#241a15', accent: '#c8f031', dark: '#1f1713' };
const planned = ['remove', 'prune', 'stump', 'health', 'cabling', 'clearing', 'unsure'];
const treeJobs = ['remove', 'prune', 'cabling', 'unsure'];
const pic = (h: 0 | 1 | 2 | 3) => heightDrawing(h, colors);
const phone = '(919) 555-0142', tel = '+19195550142';

export default defineSite({
  demo: true,
  url: 'https://trade-tree-service.pages.dev',
  trade: 'tree-service',
  schemaType: 'HomeAndConstructionBusiness',
  brand: { name: 'Highcrown Tree Care', short: 'Highcrown' },
  contact: { phone, tel, email: 'office@example.com', street: '', city: 'Raleigh', region: 'NC', postal: '', hours: [{ days: 'Monday to Friday', time: '7:30am to 5:30pm' }, { days: 'Saturday', time: '8am to 1pm' }], emergency: 'Storm calls answered day and night' },
  trust: { licences: [{ label: 'City business license', number: 'SAMPLE-0000' }], insurer: 'Sample Mutual Insurance', warranty: '', memberships: [],
    proof: { rating: 4.9, count: 176, source: 'Google', since: 2010, jobs: 3200, jobsLabel: 'Trees worked on' } }, // demo figures
  theme: {
    colors,
    fonts: { display: { name: 'Onest', weights: [700, 800], fallbacks: ['Arial', 'sans-serif'] }, body: { name: 'Onest', weights: [400, 600], fallbacks: ['Arial', 'sans-serif'] } },
    radius: { sm: '10px', md: '14px', lg: '22px' },
  },
  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'Prices', href: '/cost-guide/' },
    { label: 'Our work', href: '/our-work/' },
    { label: 'Reviews', href: '/reviews/' },
    { label: 'About', href: '/about/' },
  ],
  cta: { label: 'Get a quote', href: '/quote/' },

  services: [
    { slug: 'tree-removal', name: 'Tree removal', job: 'remove', image: 'ground', price: 'From $300', short: 'A hollow trunk, a new lean or a dead crown. We take it down in sections on ropes, away from the roof, and clear up the same day.',
      intro: 'Most trees near a house cannot simply be felled. We take them down from the top in sections, lower the heavy pieces on ropes, and keep the lawn, roof and fence out of the drop zone.',
      includes: ['Climber or bucket truck, whichever suits your yard', 'Limbs and trunk sections lowered on ropes near buildings', 'Brush chipped and hauled away', 'Lawn raked, driveway blown clean'],
      extra: ['Stump grinding, priced as its own line', 'Crane rental, only when a tree is too weak or boxed in to climb', 'Splitting logs into firewood lengths if you want to keep them'],
      blockTitle: 'Does it really have to come down?', block: ['We would rather prune a good tree than remove it, and we will say so on the visit. A tree usually has to go when the trunk is hollow or cracked through, the roots have lifted on one side, or more than about half the crown has died.', 'A lean on its own is not a reason. Many trees grow at an angle for decades. A lean that is new, with soil heaving on the far side, is a reason to call today.'],
      faq: [['How long does a removal take?', 'A single medium tree is normally one day with a three or four person crew. Very large trees, or trees over a roof, can take two.'], ['Will a truck fit in my yard?', 'Often it does not need to. We can climb, lower by rope and carry brush out by hand through a gate. It takes longer, so tell us about access in the form.'], ['Can I keep the wood?', 'Yes. Ask for logs cut to length and stacked, and we will leave them where you want them.']] },
    { slug: 'pruning', name: 'Pruning', job: 'prune', image: 'prune', price: 'From $150', short: 'Dead limbs, branches on the roof or a yard in deep shade. The right cuts deal with all three and leave the tree its shape. Never topped.',
      intro: 'Good pruning is hard to spot afterward. The tree keeps its shape, the roof gets its clearance and the dead wood is gone. Pick a cut in the 3D tree below to see what each one does.',
      includes: ['Cuts made at a side branch or the branch collar, so they can close', 'No climbing spikes on a tree that is staying', 'All cut wood chipped and hauled away', 'A note of anything we find up there, with a photo'],
      extra: ['Wire from a tree to your house: your utility handles its own lines', 'Trimming hedges and shrubs, added to the same visit if you ask'],
      blockTitle: 'When should it be done?', block: ['Dead, broken or rubbing limbs can come out at any time. Bigger live cuts are best in late winter, when most trees are dormant and the structure is easy to see.', 'We avoid heavy cuts in spring while leaves are coming out, because the tree has just spent its stored energy on them.'],
      faq: [['How often should a big shade tree be pruned?', 'For a mature tree, every three to five years is typical. Young trees gain more from small cuts every couple of years.'], ['How much can you safely take off?', 'We stay near or below a quarter of the live crown in one season, and take less from an old tree.'], ['Why will you not top my tree?', 'Topping leaves stubs that decay and pushes out weak, fast shoots. The tree ends up more likely to drop limbs. Reduction gets the height down without that.']] },
    { slug: 'stump-grinding', name: 'Stump grinding', job: 'stump', image: 'grinder', price: 'From $150', short: 'Old stumps sprout, draw insects and catch the mower. A grinder takes them below the lawn, so you can seed or mow over the spot.',
      intro: 'A grinder turns the stump into chips below ground level. The hole is filled with those chips, and you can seed over it once it settles.',
      includes: ['Grinding to about 6 to 8 inches below the grass', 'Surface roots close to the stump', 'Chips raked back into the hole', 'Screens up to protect windows and cars'],
      extra: ['Hauling the chips away and filling with topsoil', 'Deeper grinding if you plan to build or replant in the same spot'],
      blockTitle: 'Before we grind', blockImage: 'stump', block: ['Buried lines have to be marked first. We place the free 811 request, and the utilities come out to mark their lines, usually within a few working days.', '811 does not mark private lines. If you have an irrigation system, a dog fence or lighting cable near the stump, tell us and we will work around it.'],
      faq: [['Will it fit through my gate?', 'Our small grinder needs a 36 inch opening. For anything narrower we would grind by hand or suggest leaving the stump.'], ['Will the tree grow back?', 'Some species send up shoots from the leftover roots. Mowing them off for a season normally finishes it.'], ['Can I plant another tree there?', 'Move over a few feet if you can. The old hole is mostly chips, which are poor soil until they rot down.']] },
    { slug: 'tree-health', name: 'Tree health check', job: 'health', image: 'torn', price: '$150 visit', short: 'Mushrooms at the base, bare branches up top or a crack in the trunk. An arborist looks at it and tells you in writing what they found.',
      intro: 'You get an hour with an arborist, not a salesperson. They look at the roots, trunk and crown, tell you what they see, and email it to you with photos.',
      includes: ['Base, trunk and crown inspected from the ground', 'Photos of anything that matters', 'A short written note: leave it, watch it, prune it or remove it', 'The visit fee comes off the bill if you book work from it'],
      extra: ['A formal risk report for an insurer, HOA or permit', 'Climbing inspection or decay testing', 'Soil or root treatment, quoted after the visit'],
      blockTitle: 'Signs worth a visit', signs: true, block: ['None of these proves a tree is about to fall. They mean someone who knows trees should look at it soon.'],
      faq: [['Can you tell me my tree is safe?', 'Nobody honestly can. We can tell you what we see, how likely a failure looks and what would lower the odds.'], ['Do you sell treatments on the visit?', 'No. If a treatment would help we quote it afterward, in writing, and you decide.'], ['Is the visit free if I just want a quote?', 'Quotes are free. The fee is for an inspection and a written opinion.']] },
    { slug: 'cabling-bracing', name: 'Cabling and bracing', job: 'cabling', image: 'crown', price: 'Priced after a visit', short: 'Two trunks with a tight fork between them can split in a storm. A steel cable high in the crown limits how far they pull apart.',
      intro: 'Some trees grow with two trunks and a weak join between them. A cable high in the crown limits how far they can pull apart in a storm.',
      includes: ['Inspection of the join before anything is drilled', 'Steel cable sized and set about two thirds of the way up', 'Light pruning to take weight off the weak side', 'A dated record of what was installed and where'],
      extra: ['Threaded brace rods through a split that has already started', 'Follow-up inspections, which every cable needs'],
      blockTitle: 'What a cable cannot do', blockImage: 'split', block: ['It lowers the odds of a split. It does not remove them, and it does not fix decay. If the wood at the join is rotten we will recommend removal instead.', 'Cables need checking. Plan on a look every couple of years and after any big storm.'],
      faq: [['Will I see the cable?', 'Barely. It sits high in the crown and is thinner than a pencil.'], ['How long does it last?', 'Many years if it is inspected. The tree grows around the hardware, so it may need moving as the tree gets bigger.'], ['Does it hurt the tree?', 'Drilling makes a small wound, which a healthy tree copes with. A split trunk is a far bigger one.']] },
    { slug: 'lot-clearing', name: 'Lot clearing', job: 'clearing', image: 'clearing', price: 'Priced after a visit', short: 'Brush, vines and crowded trees, cleared for a driveway, a build or a yard you can use. The good trees are marked first and kept.',
      intro: 'Tell us what has to go and what you want to keep. We tape the keepers, protect their roots and clear the rest down to a surface you can work on.',
      includes: ['A walk around with you to mark every tree that stays', 'Trees, brush and vines cut and chipped', 'Root zones of kept trees fenced off', 'Chips left as mulch or hauled away, your choice'],
      extra: ['Stump grinding across the lot', 'Grading and soil work, which your builder arranges'],
      blockTitle: 'Check the rules first', blockImage: 'street', block: ['Some towns, HOAs and new-construction lots limit which trees can be cut. Call your planning office before you book. We can supply a tree list with sizes to go with an application.', 'Keeping a few mature trees is worth the trouble. They shade the house from day one, and nothing you plant will catch up for decades.'],
      faq: [['Can you quote from photos?', 'We can say whether it is a one day or one week job. The price needs a walk around.'], ['Do you take out the roots?', 'We grind stumps. Digging out roots for a foundation is excavation work for your builder.'], ['How soon can the builder start?', 'Normally the day after we finish. We leave the ground clear and tell them where the kept roots run.']] },
  ],

  areas: [
    { slug: 'raleigh', name: 'Raleigh', zips: ['27601', '27603', '27604', '27605', '27606', '27607', '27608', '27609', '27610', '27612', '27613', '27614', '27615', '27616', '27617'], trees: 'Willow oaks, water oaks, loblolly pines', text: 'Inside the Beltline, big willow oaks and water oaks stand close to older houses, over narrow drives and under street lines. Most of our work here is roped down by hand because a truck cannot get beside the tree.', jobs: 'Reducing oaks off rooflines, taking deadwood out over parking, removing pines near extensions.' },
    { slug: 'cary', name: 'Cary', zips: ['27511', '27513', '27518', '27519'], trees: 'Loblolly pines, sweetgums, red maples', text: 'Many Cary neighborhoods were built among existing pines. Decades later those pines are tall, thin and close to the back deck. HOA approval is common, so ask for a written note you can attach to the request.', jobs: 'Removing single pines from tight back yards, clearing limbs over decks, paperwork for HOA requests.' },
    { slug: 'apex', name: 'Apex', zips: ['27502', '27523', '27539'], trees: 'Young maples, Bradford pears, pines at the lot line', text: 'Newer streets here have young trees that were planted in a hurry. A few small cuts now save a large bill later. Bradford pears are the exception: they tend to split at the fork as they age.', jobs: 'Shaping young street trees, replacing split pears, grinding builder-left stumps.' },
    { slug: 'wake-forest', name: 'Wake Forest', zips: ['27587'], trees: 'Mature oaks, hickories, tulip poplars', text: 'Larger lots mean larger trees and more of them, often with woods starting at the back fence. We usually walk the whole edge once and list which trees can reach the house.', jobs: 'Checking trees along the wood line, deadwood over play areas, clearing after wind.' },
    { slug: 'garner', name: 'Garner', zips: ['27529'], trees: 'Pines, sweetgums, pecans', text: 'Older lots with good truck access, which keeps the price of a removal down. Pecans drop limbs without much warning in summer, so we look hard at any branch over a seating area.', jobs: 'Pine removals with a bucket truck, pecan pruning, several stumps in one visit.' },
  ],
  reviews: [
    { name: 'Sample customer, Raleigh', place: 'Raleigh', job: 'Pruning', rating: 5, text: 'They talked me out of removing the oak. Took the weight off the roof side and left it looking like nobody had been there.' },
    { name: 'Sample customer, Cary', place: 'Cary', job: 'Tree removal', rating: 5, text: 'Two pines behind the deck, no truck access. Everything came out through a side gate and the price matched the quote.' },
    { name: 'Sample customer, Garner', place: 'Garner', job: 'Storm damage', rating: 5, text: 'Limb through the carport at night. They made it stable, covered the hole and came back in daylight for the rest.' },
    { name: 'Sample customer, Apex', place: 'Apex', job: 'Stump grinding', rating: 4, text: 'Had to wait three days for the lines to be marked. The grinding itself took an hour and the lawn was raked after.' },
  ],
  faq: [
    { q: 'How much does it cost to remove a tree?', a: 'A small tree with easy access starts around $300. A very tall one over a house can pass $2,000. Height, access and what is underneath set the price. The cost guide gives you a range in under a minute.' },
    { q: 'Are you insured, and can I see the certificate?', a: 'Yes. Ask and our insurer will email the certificate to you directly, showing liability and workers compensation coverage and the dates.' },
    { q: 'Do you have an ISA Certified Arborist?', a: 'The credential belongs to a person, never to a company. Our arborist is named on the insurance and credentials page with an ID you can look up.' },
    { q: 'Do I need a permit to remove a tree?', a: 'It depends on your town, your lot and your HOA. Call your local planning office before you book. We can give you the tree size and species in writing for the request.' },
    { q: 'A tree fell on my house. What do I do first?', a: 'Get everyone out of the rooms below it and stay out. If anyone is hurt or a wire is down, call 911 and then your electric utility. Then call us.' },
    { q: 'Will my homeowners insurance pay?', a: 'That depends on your policy and what caused it, so we cannot promise anything. Photograph the damage before it is moved and call your insurer early. We give you an itemized invoice to send them.' },
    { q: 'My neighbor\'s tree fell on my property. Who pays?', a: 'Often each owner starts with their own insurer, even when the tree came from next door. It can differ if the neighbor knew the tree was failing. Your insurer or a lawyer can tell you for sure.' },
    { q: 'Is my leaning tree dangerous?', a: 'An old, steady lean is often fine. A new lean, cracked soil or lifted roots is not. Keep people away from the side it leans toward and call us.' },
    { q: 'Are stump grinding and haul-away included?', a: 'Haul-away is in every removal and pruning quote. Stump grinding is a separate line, so you can leave it out.' },
    { q: 'Will you damage my lawn?', a: 'We use ground mats under wheels and lower heavy pieces on ropes. Wet ground can still mark. If it is too soft we will say so and move the date.' },
  ],

  quote: {
    endpoint: '', submitLabel: 'Send my request',
    success: { title: 'Got it. We have your request.', body: `We will call within one working day to set a time or ask for a photo. If anything changes and it cannot wait, call ${phone}.` },
    smsConsent: 'Text me about this request. Message and data rates may apply. Reply STOP to opt out. You do not have to tick this to get a quote.',
    steps: [
      { id: 'job', question: 'What do you need?', type: 'choice', options: [
        { value: 'remove', label: 'Remove a tree' }, { value: 'prune', label: 'Prune a tree' }, { value: 'stump', label: 'Grind a stump' }, { value: 'storm', label: 'Storm damage or a fallen tree' }, { value: 'health', label: 'Check a tree that worries me' }, { value: 'cabling', label: 'Support a split or heavy fork' }, { value: 'clearing', label: 'Clear a lot' }, { value: 'unsure', label: 'Not sure yet' }] },
      // Storm branch: hazard first, no price anywhere.
      { id: 'hazard', question: 'Is anyone hurt, or is a wire down or touching the tree?', hint: 'If so, call 911 first, then your electric utility. Keep everyone well back. A wire on the ground can be live even when it is quiet.', type: 'choice', showIf: { job: ['storm'] }, options: [
        { value: 'yes', label: 'Yes, or I am not sure', stop: { title: 'Call 911 now, then your electric utility.', body: 'Stay far away from the tree, the wire and anything they touch, including fences and puddles. Do not go back for belongings. We can only start once the utility says the line is dead.', call: { label: 'Call 911', tel: '911' } } },
        { value: 'clear', label: 'No, everyone is clear and there are no wires' }] },
      { id: 'exit', question: 'Can everyone get out of the house?', type: 'choice', showIf: { hazard: ['clear'] }, options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No, someone is stuck', stop: { title: 'Call 911 now.', body: 'The fire department gets people out. Stay on the line with them and stay away from the rooms under the tree.', call: { label: 'Call 911', tel: '911' } } }] },
      { id: 'hit', question: 'What did it land on?', type: 'multi', showIf: { hazard: ['clear'] }, options: [{ value: 'house', label: 'The house' }, { value: 'car', label: 'A car' }, { value: 'driveway', label: 'It blocks the driveway' }, { value: 'hanging', label: 'A limb is still hanging' }, { value: 'other', label: 'Something else' }] },
      { id: 'claim', question: 'Will you be making an insurance claim?', hint: 'We only ask so we take the right photos and itemize the invoice. Your insurer decides what is covered.', type: 'choice', showIf: { hazard: ['clear'] }, options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }, { value: 'unsure', label: 'Not sure' }] },
      // Planned work
      { id: 'cut', question: 'Which kind of pruning?', hint: 'Not sure is fine. The arborist will tell you what the tree needs.', type: 'choice', showIf: { job: ['prune'] }, options: [{ value: 'deadwood', label: 'Take the dead limbs out' }, { value: 'thin', label: 'Thin it to let light through' }, { value: 'raise', label: 'Raise it off the drive or lawn' }, { value: 'reduce', label: 'Bring it back from the roof' }, { value: 'unsure', label: 'Not sure' }] },
      { id: 'when', question: 'How soon?', type: 'choice', showIf: { job: planned }, options: [{ value: 'now', label: 'It cannot wait', stop: { title: 'Then please call us.', body: 'If a wire is down or anyone is hurt, call 911 and your electric utility first. For anything else that cannot wait, a call is faster than this form.', call: { label: `Call ${phone}`, tel } } }, { value: 'week', label: 'This week' }, { value: 'month', label: 'In the next month' }, { value: 'pricing', label: 'Just getting a price' }] },
      { id: 'count', question: 'How many?', type: 'choice', showIf: { job: ['remove', 'prune', 'stump', 'cabling', 'unsure'] }, options: [{ value: '1', label: 'One' }, { value: '2', label: 'Two' }, { value: '3', label: 'Three' }, { value: '4', label: 'Four or more' }] },
      { id: 'height', question: 'How tall is it, next to a two-story house?', type: 'choice', showIf: { job: treeJobs }, options: [{ value: 'under30', label: 'Up to the roof', hint: 'Under 30 ft', image: pic(0) }, { value: 'h30_60', label: 'Up to twice the roof', hint: '30 to 60 ft', image: pic(1) }, { value: 'h60_80', label: 'Much taller', hint: '60 to 80 ft', image: pic(2) }, { value: 'over80', label: 'Huge', hint: 'Over 80 ft', image: pic(3) }, { value: 'unsure', label: 'Not sure' }] },
      { id: 'nearby', question: 'What is under it or beside it?', type: 'multi', showIf: { job: treeJobs }, options: [{ value: 'open', label: 'Open yard' }, { value: 'house', label: 'House' }, { value: 'garage', label: 'Garage or shed' }, { value: 'fence', label: 'Fence' }, { value: 'drive', label: 'Driveway or road' }, { value: 'neighbor', label: 'Neighbor\'s side' }, { value: 'lines', label: 'Power lines', hint: 'Work within 10 ft belongs to line-clearance crews. We will tell you who to call.' }] },
      { id: 'access', question: 'Can equipment reach it?', type: 'choice', showIf: { job: ['remove', 'prune', 'stump', 'clearing', 'unsure'] }, options: [{ value: 'truck', label: 'A truck can get close' }, { value: 'gate', label: 'Through a gate' }, { value: 'foot', label: 'Only on foot' }, { value: 'unsure', label: 'Not sure' }] },
      { id: 'grind', question: 'Grind the stump too?', type: 'choice', showIf: { job: ['remove'] }, options: [{ value: 'yes', label: 'Yes, grind it' }, { value: 'no', label: 'No, leave it' }, { value: 'unsure', label: 'Tell me the price first' }] },
      { id: 'wood', question: 'What should happen to the wood?', type: 'choice', showIf: { job: ['remove'] }, options: [{ value: 'haul', label: 'Haul it all away' }, { value: 'logs', label: 'Leave logs for firewood' }, { value: 'unsure', label: 'Decide later' }] },
      { id: 'photo', question: 'Add up to five photos if you can', hint: 'The whole tree with the house in view, the base, and the part that worries you. Do not stand under it or near wires.', type: 'photo', optional: true },
      { id: 'address', question: 'What is the street address?', hint: 'Optional for now. We only use it to look at access before we call.', type: 'text', optional: true },
      { id: 'zip', question: 'Which ZIP is it in?', type: 'zip' },
      { id: 'notes', question: 'Anything else we should know?', hint: 'Dogs, gate codes, the best time to call, or whether you prefer a call or a text.', type: 'longtext', optional: true },
      { id: 'contact', question: 'Who should we call?', type: 'contact' },
    ],
  },

  extra: {
    chat,
    hero: { title: 'Tree removal and pruning in {city}', text: 'Too close to the house, dead or just overgrown? An arborist looks at the tree and gives you one written price.' },
    // Tiles in the hero form. `job` must match a value of the first quote step. `pic` is a raw photo turned into public/photos/t-<job>-200.webp by tree-tool/thumbs.mjs.
    picker: [
      { job: 'remove', label: 'Remove a tree', pic: 'pole' }, { job: 'prune', label: 'Prune a tree', pic: 'prune' }, { job: 'stump', label: 'Grind a stump', pic: 'grinder' }, { job: 'storm', label: 'Storm damage', pic: 'uproot' },
      { job: 'health', label: 'Tree health check', pic: 'torn' }, { job: 'cabling', label: 'Cable a split', pic: 'split' }, { job: 'clearing', label: 'Clear a lot', pic: 'clearing' }, { job: 'unsure', label: 'Not sure yet', pic: 'leafy' },
    ],
    // Four short proofs under the hero. Keep only what is true for the business.
    facts: [
      { icon: 'clock', title: 'Since 2010', text: 'caring for Raleigh trees' }, { icon: 'google', title: '4.9 on Google', text: 'from 176 reviews', href: '/reviews/' },
      { icon: 'shield', title: 'Certified arborist', text: 'quotes every job, ID you can check', href: '/credentials/' }, { icon: 'paper', title: 'Pay after', text: 'nothing up front, ever' },
    ],
    since: '', // for example '2009'. Empty hides it.
    utilityPhone: '', // your electric utility's outage number. Empty shows "the number is on your bill".
    arborists: [{ name: 'Dana Whitlock', role: 'Arborist, does the quotes', credential: 'ISA Certified Arborist', id: 'SO-0000A', photo: '' }],
    crew: [{ name: 'Dana Whitlock', role: 'Arborist. Looks at your tree and writes the quote.' }, { name: 'Marcus Bell', role: 'Lead climber. Runs the ropes and the plan for the day.' }, { name: 'Ruth Okafor', role: 'Office. Answers the phone, books the date, sends the paperwork.' }],
    stormDone: `If the tree is on a building or could still move, call ${phone} now. Storm calls are answered day and night. If anyone is hurt or a wire is down, call 911 first, then your electric utility.`,
    creditVisitFee: true,
    // National typical ranges, for the owner to replace with their own. Sources are in research/tree-service.md.
    cost: {
      roundTo: 50, minimumJob: 150, extraTree: 0.85,
      heights: [{ id: 'under30', label: 'Up to the roof', hint: 'Under 30 ft', remove: [285, 435], prune: [150, 800] }, { id: 'h30_60', label: 'Up to twice the roof', hint: '30 to 60 ft', remove: [435, 870], prune: [150, 800] }, { id: 'h60_80', label: 'Much taller', hint: '60 to 80 ft', remove: [870, 1160], prune: [300, 1800] }, { id: 'over80', label: 'Huge', hint: 'Over 80 ft', remove: [1160, 2000], prune: [300, 1800] }],
      access: [{ id: 'truck', label: 'Truck gets close', x: 1 }, { id: 'gate', label: 'Through a gate', x: 1.25 }, { id: 'foot', label: 'Only on foot', x: 1.5 }],
      target: 1.2, stump: { small: [150, 250], wide: [200, 400], each: [50, 75], start: 18, from: 6, to: 48 },
      disclaimer: 'Typical range, not a quote. Decay, lean and what is underneath can move it either way, so the real price comes after we have seen the tree.',
    },
    costTable: [['Tree removal', '$300 to $2,000', 'Height, access, what is underneath'], ['Pruning', '$150 to $1,800', 'Size, how much comes out, access'], ['Stump grinding', '$150 to $400', 'Width at the ground, roots, access'], ['Extra stump, same visit', '$50 to $75', 'Width at the ground'], ['Tree health check', '$150', 'Set fee, taken off booked work'], ['Crane, if needed', '$250 to $600 a day', 'Reach and weight'], ['Cabling and bracing', 'After a visit', 'Number of cables, height, state of the join'], ['Lot clearing', 'After a visit', 'Density, slope, stumps, what stays'], ['Storm damage', 'After we see it', 'We make it stable first and put the rest in writing']],
    work: [
      { slug: 'oak-off-the-roof', no: '1042', title: 'Oak limbs over a brick roof', service: 'pruning', town: 'Raleigh', tree: 'Live oak, about 45 ft', gear: 'Two climbers, ropes, chipper', time: 'One day', photo: 'roof', problem: 'Limbs were rubbing the shingles and filling the gutters. The owner had been told to remove the tree.', did: ['Shortened the roof-side limbs back to side branches', 'Took out dead wood over the front walk', 'Left the street side alone'], result: 'Clear air between the crown and the roof, and the tree still shades the front rooms.', mode: 'reduce' },
      { slug: 'pine-in-sections', no: '1037', title: 'Tall pine, taken down in sections', service: 'tree-removal', town: 'Cary', tree: 'Pine, about 70 ft', gear: 'Climber, lowering line, chipper', time: 'One day', photo: 'pole', problem: 'The pine stood between a deck and a fence with no room to fell it and no way in for a truck.', did: ['Stripped the limbs and lowered them on a line', 'Cut the trunk into short lengths from the top', 'Carried everything out through the side gate'], result: 'Deck and fence untouched. The stump was left for a separate visit at the owner\'s request.', mode: 'remove' },
      { slug: 'evergreens-at-the-curb', no: '1029', title: 'Overgrown evergreens, gone by lunch', service: 'tree-removal', town: 'Raleigh', tree: 'Three small conifers', gear: 'Ground crew, chipper, cones', time: 'Half a day', photo: 'street', problem: 'Three conifers had been planted too close together and were pushing over the front walk.', did: ['Closed off the parking lane the evening before', 'Cut the trees low and dragged them straight to the chipper', 'Swept the road and the front walk'], result: 'Open frontage and one truckload of chips. The owner kept half for the flower beds.', mode: '' },
      { slug: 'stump-by-the-fence', no: '1024', title: 'Stump beside a board fence', service: 'stump-grinding', town: 'Garner', tree: 'Hardwood stump, 26 inches across', gear: 'Tracked grinder, screens', time: 'Two hours', photo: 'grinder', problem: 'Old stump a few feet from a fence, sprouting every spring and in the way of the mower.', did: ['Had the buried lines marked through 811 first', 'Ground it below the grass and chased the surface roots', 'Raked the chips back into the hole'], result: 'Level ground, ready for seed once the chips settle.', mode: 'remove' },
      { slug: 'oak-deadwood', no: '1018', title: 'Dead wood out of an old oak', service: 'pruning', town: 'Wake Forest', tree: 'Oak, about 50 ft', gear: 'One climber, one ground worker', time: 'Half a day', photo: 'prune', problem: 'Small dead limbs had been dropping on a patio after every windy night.', did: ['Climbed on ropes, no spikes', 'Removed dead and broken limbs down to about an inch thick', 'Checked an old wound and sent the owner a photo'], result: 'Patio back in use. Next look suggested in three years.', mode: 'deadwood' },
      { slug: 'uprooted-after-wind', no: '1011', title: 'Tree uprooted across a lawn', service: 'storm-damage', town: 'Apex', tree: 'Conifer, about 40 ft', gear: 'Ground crew, chipper, grinder', time: 'One day', photo: 'uproot', problem: 'Wet ground and wind lifted the whole root plate. The trunk was still under tension.', did: ['Kept everyone back and cut the trunk free of the root plate in stages', 'Chipped the crown on site', 'Ground the root plate down and filled the hole'], result: 'Lawn passable the same evening, with an itemized invoice for the owner\'s insurer.', mode: '' },
    ],
  },
});
