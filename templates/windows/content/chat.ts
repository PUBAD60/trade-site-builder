import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  serviceHref: (s) => `/${s.group}/${s.slug}/`,
  quick: ['What does one window cost?', 'Why is there fog in the glass?'],
  urgent: [
    { words: ['break in', 'broke in', 'broken into', 'burglar*', 'robbed', 'intruder', 'someone+in my house', 'smashed+someone'], answer: 'If someone may still be inside, leave and call 911 from a safe place. Do not touch the glass or go in to look. Call us about the window once the police say it is fine.' },
    { words: ['cut+glass', 'bleeding', 'hurt', 'injured'], answer: 'Call 911 first if anyone is hurt. Keep everyone away from the glass. The window can wait.' },
    { words: ['smashed', 'shattered', 'broke+today', 'broken window', 'window+broke*', 'broken glass', 'glass+broke*'], answer: 'Keep people and pets away from the glass. If anyone is hurt or someone broke in, call 911 first. Then call us.', call911: false },
  ],
  topics: [
    { words: ['window cost', 'one window+cost', 'cost', 'price', 'how much'], faq: 'How much does one window cost', job: 'replace', link: { label: 'See the prices', href: '/prices/' } },
    { words: ['insert', 'full frame', 'fullframe', 'rot', 'rotten'], faq: 'Insert or full-frame', job: 'replace', link: { label: 'Compare the two', href: '/insert-or-full-frame/' } },
    { words: ['fog', 'foggy', 'condensation', 'between the panes', 'cloudy', 'seal'], faq: 'Why is there fog', job: 'repair' },
    { words: ['just the glass', 'glass only', 'replace+glass', 'cracked', 'crack'], faq: 'Can you replace just the glass', job: 'repair' },
    { words: ['repair', 'fix', 'stuck', 'wont open', 'wont lock', 'draft', 'drafty'], answer: 'We repair windows that stick, will not lock, let in drafts or have cracked glass. If a repair is not worth it, we say so.', job: 'repair', link: { label: 'Repair or replace', href: '/repair-or-replace/' } },
    { words: ['how long', 'lead time', 'weeks', 'how soon', 'when'], faq: 'How long from measure' },
    { words: ['stay home', 'be home', 'during the work', 'pet'], faq: 'Can I stay home', link: { label: 'How it works', href: '/how-it-works/' } },
    { words: ['vinyl', 'fiberglass', 'wood', 'material', 'frame material'], faq: 'Vinyl, fiberglass or wood', job: 'replace', link: { label: 'See it on a wall', href: '/design/' } },
    { words: ['u factor', 'shgc', 'energy', 'energy star', 'efficien*', 'nfrc'], faq: 'What do U-factor' },
    { words: ['only one', 'whole house', 'minimum', 'just one'], faq: 'Will you do one window', job: 'replace' },
    { words: ['deposit', 'cancel', 'refund'], faq: 'What deposit is due' },
    { words: ['warranty', 'guarantee'], answer: 'There are two. The maker stands behind the window, and we stand behind how it was fitted. The length of our installation warranty is written on your quote.', link: { label: 'How they work', href: '/warranty/' } },
    { words: ['lead', 'lead paint', '1978', 'old house'], answer: 'Paint in homes built before 1978 may contain lead, so a federal rule sets how the crew contains dust and cleans up. That is why the quote form asks when your home was built.', job: 'replace', link: { label: 'How it works', href: '/how-it-works/' } },
    { words: ['patio door', 'front door', 'entry door', 'door', 'french door'], answer: 'We fit sliding and hinged patio doors, and entry doors with or without sidelights.', job: 'doors', link: { label: 'See the doors', href: '/doors/' } },
  ],
};
