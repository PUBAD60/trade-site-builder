import { defineSite } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';
import { services } from './content/services.ts';
import { projects } from './content/projects.ts';
import { yard } from './content/yard.ts';

const project = ['patio', 'wall', 'planting', 'lighting', 'irrigation', 'lawn', 'design'];

export default defineSite({
  // true = sample business: noindex, "Sample site" footer line, "sample" labels on reviews, projects and prices.
  demo: true,
  url: 'https://trade-landscaping.pages.dev',
  trade: 'landscaping',
  schemaType: 'LocalBusiness', // schema.org has no landscaping type
  brand: { name: 'Stonefield Garden Co.' }, // logo: '/logo.svg', logoOnDark: '/logo-dark.svg', favicon: '/favicon.svg'
  contact: {
    phone: '(303) 555-0142', tel: '+13035550142', email: 'hello@example.com',
    city: 'Denver', region: 'CO',
    hours: [{ days: 'Monday to Friday', time: '7am to 5pm' }, { days: 'Saturday', time: '8am to noon' }],
  },
  // Leave empty until the owner sends proof. Empty items are hidden everywhere.
  trust: {
    proof: { rating: 4.9, count: 214, source: 'Google', since: 2011, jobs: 1400, jobsLabel: 'Yards finished' }, // demo figures
    clients: [ // made-up names for the sample site. Swap in real clients who said yes.
      { name: 'Larkmoor HOA', mark: 'M12 2 2 11h3v10h5v-6h4v6h5V11h3z' },
      { name: 'Union Row Lofts', mark: 'M3 21V7l6-4v18zM11 21V9h10v12zM14 12v2h4v-2zm0 4v2h4v-2z' },
      { name: 'Ferncliff School', mark: 'M12 3 1 9l11 6 11-6zM5 13.500V18c4 3.300 10 3.300 14 0v-4.500l-7 3.800z' },
      { name: 'Cedar & Vine', mark: 'M12 2c6 4 8 8 6 13-1 2.500-3 3.800-5 4v3h-2v-3c-2-.2-4-1.500-5-4C4 10 6 6 12 2z' },
    ],
  },
  theme: {
    colors: { bg: '#ffffff', surface: '#f2f4ee', ink: '#19211b', muted: '#424943', line: '#d3d7cd', primary: '#a4412a', accent: '#5f7238', dark: '#1d2a21' },
    fonts: {
      display: { name: 'Host Grotesk', weights: [500, 600], fallbacks: ['Arial', 'sans-serif'] },
      body: { name: 'Host Grotesk', weights: [400, 600], fallbacks: ['Arial', 'sans-serif'] },
    },
    radius: { sm: '12px', md: '18px', lg: '28px', button: '999px' },
  },
  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'Design your yard', href: '/design-your-yard/' },
    { label: 'Our work', href: '/our-work/' },
    { label: 'Prices', href: '/pricing/' },
    { label: 'Reviews', href: '/reviews/' },
    { label: 'About', href: '/about/' },
  ],
  cta: { label: 'Get a quote', href: '/quote/' },
  services,
  areas: [
    { slug: 'denver', name: 'Denver', zips: ['80202', '80203', '80204', '80205', '80206', '80207', '80209', '80210', '80211', '80212', '80218', '80219', '80220', '80222', '80223', '80224', '80238'], note: 'City lots are often narrow, with the garage on the alley. That is useful: we can usually bring stone and soil in from the back and keep the front walk clear. Trees in the strip by the street belong to the public right-of-way, so planting or removing one needs city permission first.' },
    { slug: 'lakewood', name: 'Lakewood', zips: ['80214', '80215', '80226', '80227', '80228', '80232'], note: 'Yards toward Green Mountain slope more than they look. Walls, steps and drainage come up in most visits here, and we take levels before we talk about materials.' },
    { slug: 'littleton', name: 'Littleton', zips: ['80120', '80122', '80123', '80127', '80128'], note: 'Many neighborhoods have an HOA with its own rules on fences, front beds and tree lists. Send us the design guidelines with your request and we will draw the plan to fit, so you submit it once.' },
    { slug: 'englewood', name: 'Englewood', zips: ['80110', '80113'], note: 'A lot of small post-war houses with good back yards and tight side gates. We measure the gate on the first visit, because it decides whether a machine can help or the work is done by hand.' },
    { slug: 'arvada', name: 'Arvada', zips: ['80002', '80003', '80004', '80005', '80007'], note: 'Older lawns here are often on tired sprinkler systems laid out for more grass than anyone needs now. Shrinking the lawn and moving a zone to drip is a common first job.' },
    { slug: 'wheat-ridge', name: 'Wheat Ridge', zips: ['80033'], note: 'Bigger lots and older trees than most of the metro. We plan patios and trenches around the roots, since cutting a large root can cost you the tree a few years later.' },
  ],
  // Sample reviews. Replace with real ones, each with its source link, before demo goes to false.
  reviews: [
    { name: 'Dana R.', place: 'Denver', rating: 5, job: 'Flagstone patio', text: 'They dug out more clay than I expected and showed me why. Two winters on, nothing has moved. The scope they wrote was the price I paid.' },
    { name: 'Marcus and Lee', place: 'Lakewood', rating: 5, job: 'Terraced walls', text: 'We had two quotes for one big wall. They drew two small ones with a bed between them, and it looks like it was always there.' },
    { name: 'Priya S.', place: 'Littleton', rating: 5, job: 'Front beds', text: 'They laid all the pots out on the ground first and asked me to move anything I wanted. I moved three. Our HOA approved the plan the first time.' },
    { name: 'Tom W.', place: 'Arvada', rating: 4, job: 'Upkeep, every two weeks', text: 'Same two people each time. They missed a visit in a wet week, told me before I noticed, and did not charge for it.' },
    { name: 'Elena G.', place: 'Wheat Ridge', rating: 5, job: 'Path lighting', text: 'They came back after dark to aim the lights and turned two of them down. It is just enough to see the steps.' },
  ],
  faq: [
    { q: 'What does it cost to have you out?', a: 'A design visit has a flat fee, shown on our prices page, and it comes off the job if you go ahead. Upkeep, cleanups and small repairs can often be priced from photos with no visit.' },
    { q: 'Why is there no price for a patio on the site?', a: 'Because the ground decides a lot of it, and we have not seen yours. Slope, soil, access and drainage can move a patio price more than the stone does. You get a fixed written scope after the visit.' },
    { q: 'Do I have to sign a long contract for upkeep?', a: 'No. Upkeep runs month to month through the season.' },
    { q: 'How soon can you start?', a: 'Upkeep and cleanups are usually the quickest to schedule. Building work depends on the season, and spring fills first. We give you a real start window with your scope.' },
    { q: 'Can I do the yard in stages?', a: 'Yes, and most people do. We put the drainage, walls and patio base first, then beds, lights and trees when you are ready.' },
    { q: 'Do you handle permits and HOA approval?', a: 'We tell you what your job needs, prepare the drawing and answer questions from the city or HOA. The approval itself is in the homeowner\'s name.' },
    { q: 'Do you call before you dig?', a: 'Yes. We call Colorado 811 before any digging so the public utility lines are marked. Private lines, such as a gas line to a grill, are not covered by 811, so tell us about those.' },
    { q: 'What if I am not happy with something?', a: 'Tell us at the walk-through or call after. If it is on the scope and it is not right, we come back and put it right.' },
    { q: 'Do I need to be home?', a: 'For the first visit and the final walk-through, yes. For everything between, we only need access and pets kept inside.' },
  ],
  quote: {
    endpoint: '', // paste the client's form endpoint here
    submitLabel: 'Send my request',
    success: { title: 'Thank you. Your request is in.', body: 'We will call you on the next working day to set up a visit or ask for a photo.' },
    smsConsent: 'You may text me about this request. Message and data rates may apply. Reply STOP to opt out. This is optional and not needed to get a quote.',
    steps: [
      { id: 'job', question: 'What does your yard need?', hint: 'Pick one or more.', type: 'multi', options: [
        { value: 'patio', label: 'Patio or path' }, { value: 'wall', label: 'Retaining wall' }, { value: 'planting', label: 'Planting and beds' }, { value: 'lighting', label: 'Garden lighting' },
        { value: 'irrigation', label: 'Sprinklers or drip' }, { value: 'lawn', label: 'New lawn' }, { value: 'design', label: 'The whole yard' },
        { value: 'upkeep', label: 'Regular upkeep' }, { value: 'cleanup', label: 'One-time cleanup' }, { value: 'storm', label: 'Storm or urgent damage', hint: 'We ask fewer questions' } ] },
      { id: 'urgent', question: 'What happened?', type: 'choice', showIf: { job: ['storm'] }, options: [
        { value: 'tree', label: 'A tree or large branch came down' }, { value: 'wall', label: 'A wall or slope is moving' }, { value: 'water', label: 'Water is running and will not stop', hint: 'Shut off the sprinkler supply if you can reach it' }, { value: 'other', label: 'Something else' },
        { value: 'powerline', label: 'Something is touching a power line', stop: { title: 'Stay well away and call 911.', body: 'Keep everyone at least 35 feet back and do not touch anything the line is touching, including a fence or wet ground. The power company has to make it safe before any crew can work.', call: { label: 'Call 911', tel: '911' } } } ] },
      { id: 'property', question: 'What kind of property is it?', type: 'choice', options: [{ value: 'home', label: 'My home' }, { value: 'hoa', label: 'HOA or shared grounds' }, { value: 'commercial', label: 'Business or commercial' }] },
      { id: 'company', question: 'Which organization is this for?', hint: 'Add your role if you like, such as property manager.', type: 'text', showIf: { property: ['hoa', 'commercial'] } },
      { id: 'walk', question: 'Would you like a site walk before we quote?', type: 'choice', showIf: { property: ['hoa', 'commercial'] }, options: [{ value: 'yes', label: 'Yes, please' }, { value: 'no', label: 'No, a written quote is fine' }] },
      { id: 'often', question: 'How often should we come?', type: 'choice', showIf: { job: ['upkeep'] }, options: [{ value: 'weekly', label: 'Every week' }, { value: 'biweekly', label: 'Every two weeks' }, { value: 'monthly', label: 'Once a month' }, { value: 'advise', label: 'Tell me what you suggest' }] },
      { id: 'size', question: 'About how big is the lawn?', hint: 'A tennis court is about 2,800 square feet.', type: 'choice', showIf: { job: ['upkeep', 'lawn', 'cleanup', 'irrigation'] }, options: [{ value: 'small', label: 'Under 5,000 sq ft' }, { value: 'medium', label: '5,000 to 10,000 sq ft' }, { value: 'large', label: 'Over 10,000 sq ft' }, { value: 'unsure', label: 'Not sure' }] },
      { id: 'when', question: 'When would you like it done?', type: 'choice', showIf: { job: [...project, 'cleanup'] }, options: [{ value: 'month', label: 'This month' }, { value: 'quarter', label: 'In the next three months' }, { value: 'later', label: 'I am planning ahead' }] },
      { id: 'scope', question: 'What should we know about the job?', hint: 'If you made a yard plan or an upkeep estimate, it is already here. Change anything you like.', type: 'longtext', optional: true },
      { id: 'photos', question: 'Got a photo of the yard?', hint: 'Up to five. One from the back door is a good start.', type: 'photo', optional: true },
      { id: 'zip', question: 'Where is the property?', type: 'zip' },
      { id: 'contact', question: 'How do we reach you?', type: 'contact' },
    ],
  },
  // DEMO RATES. The owner sets low/high (base per month) and perLow/perHigh (per 1,000 sq ft per month).
  estimator: {
    roundTo: 5,
    disclaimer: 'Final price is confirmed on the first visit. Growing season, month to month.',
    jobs: [
      { id: 'weekly', label: 'Every week', low: 85, high: 115, unit: { label: 'Mowed lawn', min: 1, max: 15, start: 5, step: 0.5, perLow: 17, perHigh: 23 } },
      { id: 'biweekly', label: 'Every two weeks', low: 60, high: 80, unit: { label: 'Mowed lawn', min: 1, max: 15, start: 5, step: 0.5, perLow: 11, perHigh: 15 } },
      { id: 'monthly', label: 'Once a month', low: 45, high: 65, unit: { label: 'Mowed lawn', min: 1, max: 15, start: 5, step: 0.5, perLow: 8, perHigh: 11 } },
    ],
    factors: [
      { id: 'slope', label: 'Is the lawn flat?', options: [{ value: 'flat', label: 'Mostly flat' }, { value: 'slope', label: 'Sloped or stepped', multiply: 1.15 }] },
      { id: 'extras', label: 'Add to it', options: [{ value: 'beds', label: 'Weeding the beds', add: 45 }, { value: 'feed', label: 'Aeration and feeding', add: 30 }, { value: 'cleanups', label: 'Spring and fall cleanup', add: 55 }] },
    ],
  },
  extra: {
    chat,
    projects, yard,
    visitFee: '$95', // demo. The owner sets it.
    hero: { title: 'Patios and gardens, built to last in {city}', text: 'Have a yard you want to use more? One crew designs it, builds it and looks after it, at a fixed price in writing.' },
    about: { title: 'A small crew that builds what it draws', owner: '', story: ['{brand} designs, builds and looks after gardens in {city} and the towns around it.', 'The person who measures your yard is the person who writes the scope and checks the work at the end. We keep the number of building jobs small so that stays true.', 'We would sooner talk you out of something than build it badly. If a repair will do, we say so.'] },
    // Tiles in the hero job picker. `job` must match a quote option value.
    // Four short proofs under the hero. Keep only what is true for the business.
    facts: [
      { icon: 'clock', title: '15 years', text: 'building yards in Denver' }, { icon: 'google', title: '4.9 on Google', text: 'from 214 reviews', href: '/reviews/' },
      { icon: 'paper', title: 'Fixed price', text: 'in writing before we start' }, { icon: 'pin', title: 'Denver and nearby', text: 'six towns, one crew' },
    ],
    picker: [
      { job: 'patio', label: 'Patio or path' }, { job: 'wall', label: 'Retaining wall' }, { job: 'planting', label: 'Planting and beds' }, { job: 'lighting', label: 'Lighting' },
      { job: 'irrigation', label: 'Sprinklers' }, { job: 'lawn', label: 'New lawn' }, { job: 'upkeep', label: 'Regular upkeep' }, { job: 'cleanup', label: 'Cleanup' },
    ],
  },
});
