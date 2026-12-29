import { defineSite } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';
import { services } from './content/services.ts';
import { projects } from './content/projects.ts';
import { areas } from './content/areas.ts';

/** Everything a client changes is here or in ./content. Prices below are sample figures: replace every one. */
const brand = { name: 'Clearsill Window Co.', short: 'Clearsill' };
const contact = {
  phone: '(612) 555-0142', tel: '+16125550142', email: 'hello@clearsill.example',
  city: 'Minneapolis', region: 'MN',
  hours: [{ days: 'Monday to Friday', time: '8am to 5:30pm' }, { days: 'Saturday', time: '9am to 1pm' }],
};

/** From final measure to installation. Use the real figure for the brands you sell. */
const leadTime = 'about 4 to 8 weeks';

export default defineSite({
  demo: true,
  url: 'https://trade-windows.pages.dev',
  trade: 'windows', schemaType: 'HomeAndConstructionBusiness',
  // Got a logo? Add logo: '/logo.svg', logoOnDark: '/logo-light.svg' to brand above. Without one the name is set in the display font.
  brand, contact,
  // Leave a field empty and the site hides it. Fill in only what you can show paperwork for.
  trust: {
    // Sample figures. Replace with the client's real ones, or delete the ones you cannot prove.
    proof: { rating: 4.8, count: 229, source: 'Google', since: 2001, jobs: 18000, jobsLabel: 'Windows fitted' },
    clients: [ // made-up names for the sample site. Swap in real clients who said yes.
      { name: 'Lakeside Lofts', mark: 'M3 21V7l6-4v18zM11 21V9h10v12zM14 12v2h4v-2zm0 4v2h4v-2z' },
      { name: 'Birchline Homes', mark: 'M12 2 2 11h3v10h5v-6h4v6h5V11h3z' },
      { name: 'Elm Street Inn', mark: 'M12 2c6 4 8 8 6 13-1 2.500-3 3.800-5 4v3h-2v-3c-2-.2-4-1.500-5-4C4 10 6 6 12 2z' },
      { name: 'Nokota School', mark: 'M12 3 1 9l11 6 11-6zM5 13.500V18c4 3.300 10 3.300 14 0v-4.500l-7 3.800z' },
    ],
    licences: [], insurer: '', warranty: '', memberships: [] },
  theme: {
    colors: { bg: '#ffffff', surface: '#f3f5f6', ink: '#12181d', muted: '#4a4a47', line: '#dcdcd8', primary: '#12181d', accent: '#cfe4ef', dark: '#12181d' },
    fonts: {
      display: { name: 'Instrument Sans', weights: ['400 600'], fallbacks: ['Arial', 'sans-serif'] },
      body: { name: 'Instrument Sans', weights: ['400 600'], fallbacks: ['Arial', 'sans-serif'] },
    },
    radius: { sm: '10px', md: '16px', lg: '28px', button: '14px' },
  },
  nav: [
    { label: 'Windows', href: '/windows/' },
    { label: 'Doors', href: '/doors/' },
    { label: 'Wall planner', href: '/design/' },
    { label: 'Prices', href: '/prices/' },
    { label: 'Our work', href: '/our-work/' },
    { label: 'Reviews', href: '/reviews/' },
  ],
  cta: { label: 'Get a written quote', href: '/quote/' },
  services, areas,
  reviews: [
    { name: 'Sample customer A', place: 'Longfellow, Minneapolis', rating: 5, job: '9 double-hung windows', text: 'The number on the quote was the number on the invoice. They thought two sills were soft, put them on the quote as their own line, and that is what I paid.' },
    { name: 'Sample customer B', place: 'Edina', rating: 5, job: 'Patio door', text: 'One visit to measure, no long pitch at the kitchen table. The quote came by email the next day and nobody chased me.' },
    { name: 'Sample customer C', place: 'St. Louis Park', rating: 4, job: '3 casement windows', text: 'Install slipped a day because of rain, but they called the evening before. Tidy crew. The windows close with one finger.' },
    { name: 'Sample customer D', place: 'Golden Valley', rating: 5, job: 'Glass unit replaced', text: 'I expected to be sold a full set. They replaced the one foggy pane and said the rest had years left.' },
  ],
  faq: [
    { q: 'How much does one window cost, installed?', a: 'In vinyl, fitted into a sound frame, a standard window runs from $500 to $1,500 depending on style. Fiberglass, wood and full-frame work cost more. The prices page lists the range for every style, and you can add up your own mix there.' },
    { q: 'Insert or full-frame: which do I need?', a: 'If the old frame is dry, square and solid, an insert fits inside it and keeps your trim. If there is rot, water damage or a frame that has moved, the whole unit has to come out. We check with a probe and a level at the measure, and we show you what we find.' },
    { q: 'Why is there fog between the panes?', a: 'The seal around the glass has failed and damp air is getting in. It cannot be wiped away. If the frame and hardware are sound, the sealed glass unit can often be replaced on its own.' },
    { q: 'Can you replace just the glass?', a: 'Often, yes. We measure the sealed unit, order a new one and fit it into your existing sash. It makes sense when the frame is in good shape. If parts are no longer made or the sash is rotten, we will say so.' },
    { q: 'How long from measure to installation?', a: `Allow ${leadTime} from the final measure. The windows are made to order, so the wait is mostly the factory. We put the expected date in your written quote and call you if it moves.` },
    { q: 'Can I stay home during the work?', a: 'Yes. We work one room at a time, so only one opening is out at once. Keep children and pets out of that room until we have cleaned up.' },
    { q: 'Vinyl, fiberglass or wood?', a: 'Vinyl costs least and needs almost no care, with fewer colors. Fiberglass is stiffer, takes darker colors well and costs more. Wood looks right in older homes and needs its finish kept up. We will quote more than one if you want to compare.' },
    { q: 'What do U-factor and SHGC mean?', a: 'U-factor is how quickly heat passes through the whole window; lower is slower. SHGC is how much of the sun\u2019s heat comes in; lower lets in less. Both are printed on the NFRC label, so you can compare two quotes on the same terms.' },
    { q: 'Will you do one window, or only a whole house?', a: 'One is fine. There is a minimum charge for a visit with a crew, shown on the prices page, so doing two or three together usually costs less per window.' },
    { q: 'What deposit is due, and can I cancel?', a: 'The deposit is written on the quote before you sign. Many sales made in your home come with a three-business-day right to cancel under federal rules. Your contract explains how to use it.' },
  ],
  estimator: {
    roundTo: 100,
    disclaimer: 'This is a planning range, not a quote. The price is set after we measure.',
    jobs: [
      { id: 'double-hung', label: 'Double-hung', low: 0, high: 0, unit: { label: 'windows', min: 0, max: 30, start: 4, perLow: 500, perHigh: 900 } },
      { id: 'casement-awning', label: 'Casement or awning', low: 0, high: 0, unit: { label: 'windows', min: 0, max: 30, start: 2, perLow: 600, perHigh: 1200 } },
      { id: 'sliding', label: 'Sliding', low: 0, high: 0, unit: { label: 'windows', min: 0, max: 30, start: 0, perLow: 650, perHigh: 1300 } },
      { id: 'picture', label: 'Picture', low: 0, high: 0, unit: { label: 'windows', min: 0, max: 30, start: 0, perLow: 600, perHigh: 1500 } },
      { id: 'patio', label: 'Patio door', low: 0, high: 0, unit: { label: 'doors', min: 0, max: 6, start: 0, perLow: 1500, perHigh: 3500 } },
    ],
    factors: [
      { id: 'material', label: 'Frame material', options: [{ value: 'vinyl', label: 'Vinyl', multiply: 1 }, { value: 'fiberglass', label: 'Fiberglass', multiply: 1.5 }, { value: 'wood', label: 'Wood', multiply: 1.7 }] },
      { id: 'install', label: 'How it goes in', options: [{ value: 'insert', label: 'Insert, old frame stays', multiply: 1 }, { value: 'full', label: 'Full-frame', multiply: 1.25 }] },
    ],
  },
  quote: {
    endpoint: '',
    submitLabel: 'Send my request',
    success: { title: 'Thanks. We have what we need.', body: 'We will call or email to set up one visit to measure. Your written quote follows that visit.' },
    smsConsent: `${brand.name} may text me about this request. Message and data rates may apply. Reply STOP to opt out. This is not needed to get a quote.`,
    steps: [
      { id: 'job', question: 'What can we help with?', type: 'choice', options: [
        { value: 'replace', label: 'Replace windows' }, { value: 'doors', label: 'Replace a door', hint: 'Patio or entry' }, { value: 'both', label: 'Windows and doors' },
        { value: 'repair', label: 'Repair a window', hint: 'Fog, drafts, stuck, rot' }, { value: 'broken', label: 'Something broke today', hint: 'Smashed glass or a lock that failed' },
        { value: 'fog', label: 'Fog between the panes' }, { value: 'draft', label: 'A drafty window' }, { value: 'stuck', label: 'Stuck, or will not stay up' } ] },
      { id: 'hurt', question: 'Is anyone hurt?', type: 'choice', showIf: { job: ['broken'] }, options: [
        { value: 'no', label: 'No, everyone is fine' },
        { value: 'yes', label: 'Yes', stop: { title: 'Call 911 first.', body: 'Keep everyone away from the glass. The window can wait.', call: { label: 'Call 911', tel: '911' } } } ] },
      { id: 'broke', question: 'What broke, and in which room?', type: 'text', showIf: { job: ['broken'] } },
      { id: 'problem', question: 'What is the window doing?', hint: 'Pick all that fit.', type: 'multi', showIf: { job: ['repair'] }, options: [
        { value: 'fog', label: 'Fog between the panes' }, { value: 'stuck', label: 'Will not open or stay up' }, { value: 'lock', label: 'Will not lock' }, { value: 'draft', label: 'Drafty' }, { value: 'rot', label: 'Soft or rotten wood' }, { value: 'pane', label: 'Cracked glass' } ] },
      { id: 'count', question: 'How many windows?', type: 'choice', showIf: { job: ['replace', 'both'] }, options: [
        { value: '1-2', label: '1 or 2' }, { value: '3-5', label: '3 to 5' }, { value: '6-10', label: '6 to 10' }, { value: '11-20', label: '11 to 20' }, { value: '20+', label: 'More than 20' }, { value: 'unsure', label: 'Not sure yet' } ] },
      { id: 'styles', question: 'Which styles?', hint: 'Pick as many as you like. You can change your mind at the measure.', type: 'multi', showIf: { job: ['replace', 'both'] }, options: [
        { value: 'double-hung', label: 'Double-hung', image: '/drawings/double-hung.svg' }, { value: 'casement', label: 'Casement', image: '/drawings/casement.svg' }, { value: 'awning', label: 'Awning', image: '/drawings/awning.svg' },
        { value: 'sliding', label: 'Sliding', image: '/drawings/sliding.svg' }, { value: 'picture', label: 'Picture', image: '/drawings/picture.svg' }, { value: 'bay-bow', label: 'Bay or bow', image: '/drawings/bay-bow.svg' }, { value: 'unsure', label: 'Not sure yet' } ] },
      { id: 'door', question: 'Which door?', type: 'multi', showIf: { job: ['doors', 'both'] }, options: [
        { value: 'sliding-patio', label: 'Sliding patio door' }, { value: 'french-patio', label: 'Hinged patio doors' }, { value: 'entry', label: 'Entry door' }, { value: 'storm', label: 'Storm door' } ] },
      { id: 'material', question: 'Any frame material in mind?', type: 'choice', showIf: { job: ['replace', 'both'] }, options: [
        { value: 'vinyl', label: 'Vinyl', hint: 'Lowest cost, least care' }, { value: 'fiberglass', label: 'Fiberglass', hint: 'Stiff, good in dark colors' }, { value: 'wood', label: 'Wood', hint: 'Right for older homes' }, { value: 'unsure', label: 'Help me choose' } ] },
      { id: 'built', question: 'Was your home built before 1978?', hint: 'Older paint can contain lead. If so, federal rules set out how the work must be done, and we plan for it from the start.', type: 'choice', showIf: { job: ['replace', 'doors', 'both', 'repair', 'fog', 'draft', 'stuck'] }, options: [
        { value: 'before-1978', label: 'Yes, before 1978' }, { value: '1978-or-later', label: 'No, 1978 or later' }, { value: 'unsure', label: 'Not sure' } ] },
      { id: 'timing', question: 'When would you like it done?', type: 'choice', showIf: { job: ['replace', 'doors', 'both'] }, options: [
        { value: 'soon', label: 'As soon as it can be made' }, { value: '3-months', label: 'In the next 3 months' }, { value: 'later', label: 'Later than that' }, { value: 'pricing', label: 'Just pricing it up' } ] },
      { id: 'photos', question: 'Got a photo?', hint: 'One of the whole window and one of the problem is plenty, six at most. You can skip this.', type: 'photo', optional: true, showIf: { job: ['repair', 'broken', 'fog', 'draft', 'stuck'] } },
      { id: 'notes', question: 'Anything we should know?', hint: 'HOA or historic district rules, awkward access, a color you love. You can skip this.', type: 'longtext', optional: true, showIf: { job: ['replace', 'doors', 'both'] } },
      { id: 'zip', question: 'What is the ZIP code of the home?', type: 'zip' },
      { id: 'contact', question: 'How do we reach you?', hint: 'We use this for your request and nothing else.', type: 'contact' },
    ],
  },
  extra: {
    chat,
    /** Printed wherever the quote promise appears. Must match the client's real terms. */
    quoteValidDays: 60,
    projectMinimum: 2000,
    leadTime,
    /** Shown on the pre-1978 section only when filled in. */
    leadSafeCertificate: '',
    /** e.g. { lender: '', terms: '' }. Empty = no financing text anywhere. */
    financing: null,
    /** e.g. { address: '', note: '' }. Empty = no showroom text anywhere. */
    showroom: null,
    /** Business story. Replace with the owner's own. */
    story: 'This is a sample company, so this page has no owner story yet. A real one goes here: who runs the company, who will be in your home, and how long they have been fitting windows in this area.',
    projects,
    glassUnit: { low: 150, high: 600 },
    planner: {
      sashes: [
        { id: 'double-hung', label: 'Double-hung', opens: 'The lower sash slides up.' },
        { id: 'casement', label: 'Casement', opens: 'Hinged at the side, cranks outward.' },
        { id: 'awning', label: 'Awning', opens: 'Hinged at the top, tilts out.' },
        { id: 'sliding', label: 'Sliding', opens: 'One sash slides sideways.' },
        { id: 'picture', label: 'Picture', opens: 'Fixed glass. It does not open.' },
      ],
      grids: [{ id: 'none', label: 'No grid' }, { id: 'colonial', label: 'Colonial' }, { id: 'prairie', label: 'Prairie' }, { id: 'top', label: 'Top only' }],
      outside: [{ id: 'white', label: 'White', hex: '#f4f5f3' }, { id: 'black', label: 'Black', hex: '#24272a' }, { id: 'bronze', label: 'Bronze', hex: '#4a3d33' }, { id: 'sand', label: 'Sand', hex: '#cbbfa8' }, { id: 'forest', label: 'Forest', hex: '#33473c' }],
      inside: [{ id: 'white', label: 'White', hex: '#f6f6f3' }, { id: 'black', label: 'Black', hex: '#282a2c' }, { id: 'oak', label: 'Oak', hex: '#b98a56' }, { id: 'walnut', label: 'Walnut', hex: '#6d4a33' }],
      trim: [{ id: 'white', label: 'White', hex: '#f7f7f4' }, { id: 'slate', label: 'Slate', hex: '#5a6878' }, { id: 'cream', label: 'Cream', hex: '#ebe1cb' }, { id: 'charcoal', label: 'Charcoal', hex: '#3a3f44' }],
      siding: [{ id: 'white', label: 'Warm white', hex: '#f1eee6' }, { id: 'mist', label: 'Mist blue', hex: '#a9bac6' }, { id: 'sage', label: 'Sage', hex: '#a3ad97' }, { id: 'clay', label: 'Clay', hex: '#b98872' }, { id: 'graphite', label: 'Graphite', hex: '#565d63' }],
    },
  },
});
