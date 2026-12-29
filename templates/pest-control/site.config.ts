import { defineSite } from '../../core/lib/config.ts';
import { chat } from './content/chat.ts';
import { services } from './content/services.ts';
import { areas } from './content/areas.ts';
import { faq } from './content/faq.ts';
import { quoteSteps } from './content/quote.ts';

/** Change this file to rebrand the site. Longer page copy sits in ./content and uses {name}, {city}, {region} and {phone}. */
export default defineSite({
  demo: true,
  url: 'https://trade-pest-control.pages.dev',
  trade: 'pest control',
  schemaType: 'HomeAndConstructionBusiness',
  // Add logo: '/logo.svg' and logoOnDark: '/logo-light.svg' (files in public/) to replace the name set in type.
  brand: { name: 'Perimeter Pest Co.', short: 'Perimeter Pest Co.' },
  contact: {
    phone: '(813) 555-0146', tel: '+18135550146', email: 'hello@perimeterpest.example',
    city: 'Tampa', region: 'FL',
    hours: [{ days: 'Monday to Friday', time: '7:30am to 6pm' }, { days: 'Saturday', time: '8am to 2pm' }, { days: 'Sunday', time: 'Closed' }],
  },
  // Empty values stay hidden. Fill in only what you can prove.
  trust: { licences: [], insurer: '', warranty: '', memberships: [], proof: { rating: 4.9, count: 312, source: 'Google', since: 2008 } }, // demo figures
  theme: {
    colors: { bg: '#ffffff', surface: '#eff3f8', ink: '#0d1b34', muted: '#3c485c', line: '#ccd5e2', primary: '#15356b', accent: '#ffd02b', dark: '#0c2147' },
    fonts: {
      display: { name: 'Figtree', weights: [700] },
      body: { name: 'Figtree', weights: [400, 700] },
    },
    radius: { sm: '10px', md: '12px', lg: '20px' },
  },
  nav: [
    { label: 'Pests', href: '/pests/' },
    { label: 'Services', href: '/services/' },
    { label: 'Plans and prices', href: '/plans/' },
    { label: 'Reviews', href: '/reviews/' },
    { label: 'About', href: '/about/' },
  ],
  cta: { label: 'Get a quote', href: '/quote/' },
  services, areas, faq,
  // Sample reviews. Replace with real ones, with permission, before demo is set to false.
  reviews: [
    { name: 'Dana R.', place: 'Seminole Heights', job: 'Rats in the attic', rating: 5, text: 'They showed me the gap under the eave where the rats got in, closed it, and came back twice to check the traps. Quiet since.' },
    { name: 'Marcus T.', place: 'Brandon', job: 'Quarterly plan', rating: 5, text: 'I knew the price before anyone came out. The technician left a note of what he treated and where.' },
    { name: 'Elena V.', place: 'South Tampa', job: 'Bed bugs', rating: 5, text: 'I was embarrassed to call. They were matter-of-fact about it, and the packing list saved us a lot of guessing.' },
    { name: 'Joel P.', place: 'Carrollwood', job: 'Drywood termites', rating: 4, text: 'Took a second visit to finish, which they had told us to expect. We kept the furniture and got a written report.' },
    { name: 'Priya S.', place: 'Riverview', job: 'Fire ants', rating: 5, text: 'Mounds came back after six weeks. I texted a photo and they retreated the yard at no charge, as promised.' },
  ],
  quote: {
    endpoint: '',
    submitLabel: 'Send my request',
    success: { title: 'Got it. We will call you.', body: 'We answer during business hours, usually within a couple of hours. If it cannot wait, call us.' },
    smsConsent: 'You may text me about this request. Message and data rates may apply. Reply STOP to stop. Checking this box is not required to get a quote.',
    steps: quoteSteps,
  },
  // Exact prices for plans. Everything that needs an inspection is a range in content/services.ts.
  estimator: {
    roundTo: 1,
    jobs: [
      { id: 'quarterly', label: 'Every 3 months', low: 110, high: 110 },
      { id: 'bimonthly', label: 'Every 2 months', low: 80, high: 80 },
      { id: 'monthly', label: 'Every month', low: 55, high: 55 },
      { id: 'onetime', label: 'One visit', low: 170, high: 240 },
    ],
    factors: [
      { id: 'size', label: 'Home size', options: [{ value: 's', label: 'Up to 2,000 sq ft', multiply: 1 }, { value: 'm', label: '2,000 to 3,000 sq ft', multiply: 1.15 }, { value: 'l', label: 'Over 3,000 sq ft', multiply: 1.3 }] },
      { id: 'extras', label: 'Add', options: [{ value: 'mosquito', label: 'Mosquito treatment for the yard', add: 80 }] },
    ],
    disclaimer: 'For houses and townhouses up to 4,500 sq ft in our service area. Tax not included.',
  },
  extra: {
    // Opening: title, text, tiles of the first quote question (`pest` values) and four short proofs.
    hero: { title: 'Pest control for Tampa homes', text: 'Ants, roaches, mice or termites? Tell us what you saw. We find how they get in, agree the price, then treat and seal.' },
    picks: [
      { value: 'ants', label: 'Ants' }, { value: 'roaches', label: 'Roaches' }, { value: 'termites', label: 'Termites' }, { value: 'yard', label: 'Mosquitoes' },
      { value: 'rodents', label: 'Mice or rats' }, { value: 'bedbugs', label: 'Bed bugs' }, { value: 'stinging', label: 'Wasps or bees' }, { value: 'spiders', label: 'Spiders' },
    ],
    facts: [ // demo figures
      { icon: 'clock', title: 'Since 2008', text: 'treating homes around Tampa' }, { icon: 'google', title: '4.9 on Google', text: 'from 312 reviews', href: '/reviews/' },
      { icon: 'calendar', title: 'No minimum term', text: 'cancel a plan any time', href: '/plans/' }, { icon: 'shield', title: 'Free return visits', text: 'on every plan', href: '/guarantee/' },
    ],
    chat,
    plans: {
      firstVisit: 99,
      minimumTerm: 'None', cancelFee: '$0', notice: 'Tell us by call, text or email before the next visit',
      returnWindow: '30 days', responseTime: '2 business days',
      items: [
        { id: 'quarterly', name: 'Quarterly', visits: 4, best: 'Most houses', inside: 'First visit, then when you ask', covers: 'Ants, roaches, spiders, silverfish, earwigs, wasps on the ground floor', rodents: 'Checked every visit' },
        { id: 'bimonthly', name: 'Every other month', visits: 6, best: 'Older homes, homes by water or woods', inside: 'First visit, then when you ask', covers: 'Everything in Quarterly, plus fire ant mounds in the yard', rodents: 'Checked, with 2 outdoor bait stations' },
        { id: 'monthly', name: 'Monthly', visits: 12, best: 'Active problems, rentals, home kitchens', inside: 'Kitchen and bathrooms every visit', covers: 'Everything above, plus German roach follow-up', rodents: 'Checked, with 4 outdoor bait stations' },
      ],
      recommended: 'quarterly',
      // Treatments in one season. Used for the yearly figure when the mosquito box is checked.
      mosquitoVisits: 6, mosquitoWhen: 'about monthly, May to October',
    },
    inspection: 'The inspection costs $75, and comes off the bill if you go ahead.',
    // Real people only: { name, role }. Empty hides the section.
    team: [],
    reentry: 'until the product is dry, usually 2 to 4 hours',
    // Local facts. Change all of these for another state.
    local: {
      healthDept: 'Your county health department', healthDeptUrl: 'https://www.floridahealth.gov/community-environmental-public-health/environmental-public-health/county-contact-information/', batAdviceUrl: 'https://www.cdc.gov/rabies/prevention/bats.html',
      regulator: 'Florida Department of Agriculture and Consumer Services', regulatorUrl: 'https://www.fdacs.gov/',
      wdo: 'Florida wood-destroying organisms report (form FDACS-13645)',
      batSeason: 'In Florida, bats may not be shut out of a building from April 16 to August 14, while the young cannot fly.',
      // 0 = quiet, 1 = some, 2 = busy. January to December.
      seasons: [
        { pest: 'Ants', slug: 'ants', m: [0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 1, 0] },
        { pest: 'Termite swarms', slug: 'termites', m: [0, 1, 1, 2, 2, 2, 1, 1, 1, 1, 0, 0] },
        { pest: 'Mosquitoes', slug: 'mosquitoes', m: [0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 1, 0] },
        { pest: 'Wasps', slug: 'wasps-and-bees', m: [0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 1, 0] },
        { pest: 'Roaches', slug: 'cockroaches', m: [1, 1, 1, 1, 2, 2, 2, 2, 2, 1, 1, 1] },
        { pest: 'Rats in attics', slug: 'mice-and-rats', m: [2, 2, 1, 1, 0, 0, 0, 0, 1, 2, 2, 2] },
      ],
    },
  },
});
