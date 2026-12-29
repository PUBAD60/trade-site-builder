/** Landscaping leads: the yard base's design with every word, photo and fact replaced. */
import { heroCopy } from './hero-copy.mjs';
import fs from 'node:fs';
import { ROOT, slugify } from './util.mjs';
import { services as ALL } from './landscaping/services.mjs';
const STOCK = `${ROOT}/templates/landscaping`;
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const cap = (t) => t[0].toUpperCase() + t.slice(1);

export default {
  base: 'yard-base', layout: 'src/layouts/Base.astro', workRoute: '/our-work/',
  // The base business, plus the older landscaping sample the photos come from.
  get traces() { return JSON.parse(fs.readFileSync(`${ROOT}/templates/yard-base/traces.json`, 'utf8')); },
  css: (n) => `.work-one{display:grid;gap:28px}.work-one .rail-pic img{aspect-ratio:3/2}@media(min-width:900px){.work-one{grid-template-columns:5fr 7fr;gap:64px;align-items:center}}.facts dl[data-n="3"]{grid-template-columns:repeat(3,1fr)}.facts dl[data-n="2"]{grid-template-columns:repeat(2,1fr)}@media(max-width:760px){.facts dl[data-n="3"]{grid-template-columns:1fr 1fr}.facts dl[data-n="3"]>:last-child{grid-column:1/-1}}.gr-list:has(>:only-child){grid-template-columns:minmax(0,1fr)}@media(min-width:1001px){.gr-list:has(>:nth-child(2):last-child){grid-template-columns:1fr 1fr}}.gr-dot{text-transform:uppercase}${n % 4 && n % 3 === 0 ? '@media(min-width:1001px){.cut .picker .qf.qf.qf-hero[data-at="0"] [data-tap] .qf-options{grid-template-columns:repeat(3,minmax(0,1fr))}}' : ''}`,
  async build(ctx) {
    const { brief, base, f, dir } = ctx, keys = brief.services.map((s) => s.key), city = f('city');
    const services = keys.map((k) => ALL.find((s) => s.key === k)).filter(Boolean);
    if (services.length < 2) throw new Error('brief.json needs at least two services with a known key. Keys: ' + ALL.map((s) => s.key).join(', '));
    const has = (side) => services.some((s) => s.side === side), wet = keys.includes('drainage'), stone = services.some((s) => s.side === 'stone' && s.key !== 'drainage'), names = (side) => services.filter((s) => side.includes(s.side)).map((s) => s.name.toLowerCase());
    const groups = (stone && (has('planted') || has('care')) ? [['Stone', ['stone'], 'terrace'], ['Planted and kept', ['planted', 'care'], 'daisy']]
      : wet && has('care') ? [[has('planted') ? 'Beds and drainage' : 'Drainage', ['planted', 'stone'], has('planted') ? 'daisy' : 'drainage'], ['Kept tidy', ['care'], 'mow']]
      : !wet && has('care') && has('planted') ? [['Kept tidy', ['care'], 'mow'], ['Newly planted', ['planted'], 'daisy']] : [['Our services', ['stone', 'care', 'planted'], 'frontbed']])
      .map(([title, sides, pic]) => ({ title, sides, pic, text: { Stone: 'Patios, paths and borders last when the base under them is right.', 'Planted and kept': 'Planting that suits the spot, and the regular jobs that keep it healthy.', 'Beds and drainage': 'Beds that drain properly, so roots are not sitting in water.', Drainage: 'Standing water has a cause. The fix is somewhere for it to go.', 'Kept tidy': 'Mowing, trimming and bed care, done often enough to stay ahead of the weeds.', 'Newly planted': 'New beds, trees and grass do best when the soil is prepared first.', 'Our services': 'One job, or the whole yard in one go.' }[title] }));
    // The headline only names work somebody has confirmed, when there is enough of it.
    const sure = services.filter((s) => brief.services.find((b) => b.key === s.key).confirmed), lead = (sure.length > 1 ? sure : services).slice(0, 3);
    const nouns = list(lead.map((s) => s.noun)), L = {
      stone, groups, nouns, state: f('state'), since: f('since'), work: ctx.work, areaPages: ctx.areas.length > 1,
      zipNo: 'We are not sure about that ZIP. Call or text and we will tell you straight.',
      how: stone ? ['flagwork', 'turfhands'] : ['shovel', 'hands'], about: stone ? ['fire0', 'susan'] : ['blower', 'susan'],     };
    // Stock photos: ready-made sizes from the landscaping template. The base business's own photos are never copied.
    const pics = new Set([...services.flatMap((s) => [s.image, s.image2]), ...groups.map((g) => g.pic), ...L.how, ...L.about, 'grasses', 'lavender']);
    ctx.resetPhotos(); for (const id of pics) ctx.stock(STOCK, id);
    const own = ctx.ownHero, raw = own ?? `${STOCK}/photos-raw/${stone ? 'poolpatio' : 'frontbed'}.jpg`, alt = own ? ctx.ownHeroAlt : stone ? 'Backyard with a stone patio, a pool and a green lawn' : 'Green front lawn and trimmed beds in front of a brick house';
    if (!fs.existsSync(raw)) throw new Error(`hero photo missing: ${raw}. Run: npm run photos landscaping`);
    await ctx.crop('hero', raw, alt, 2.5, own ? 'attention' : stone ? 'bottom' : 'centre', 2200); await ctx.crop('hero-tall', raw, alt, 1.23, own ? 'attention' : stone ? 'right bottom' : 'centre', 1504);

    const jobs = services.map((s) => ({ value: s.job, label: s.name })), q = structuredClone(base.quote), job = q.steps.find((s) => s.id === 'job');
    for (const s of services) await ctx.tile(`t-${s.job}-200.webp`, `${STOCK}/public/photos/${s.image}-1200.webp`);
    job.options = [...jobs, { value: 'design', label: 'The whole yard' }, { value: 'other', label: 'Something else' }];
    for (const s of q.steps) if (s.showIf?.job) { s.showIf.job = s.showIf.job.concat('mowing', 'mulch').filter((v) => job.options.some((o) => o.value === v)); }
    const faq = [
      { q: 'Can I text you instead of calling?', a: `Yes. Call or text ${f('phone')}. A couple of photos and your street name are a good start.` },
      { q: 'How do I get a price?', a: 'Send the form, or call or text. Small jobs can often be talked through from photos. For bigger ones we need to see the yard.' },
      { q: 'What kind of work do you do?', a: `${cap(list(services.map((s) => s.noun)))}. If your job is not on the list, ask.` },
      { q: 'Where do you work?', a: ctx.areas.length > 1 ? `${list(ctx.areas.map((a) => a.name))}. If you are close by, ask.` : 'Send us your ZIP code or street and we will tell you if we can come.' },
      { q: 'Do I need to be home?', a: 'Not for most jobs, if we can reach the yard and you have told us what you want done.' },
      { q: 'Can I pick my own plants?', a: 'Yes. Bring a list, or tell us the look you want and we will suggest plants that suit your sun and soil.', needs: 'planting' },
      { q: 'What should I do before you arrive?', a: 'Unlock the gate, keep pets inside, and pick up toys and hoses. Point out anything you want left alone.' },
      { q: 'Do I need to have a design ready?', a: 'No. Tell us how you want to use the yard. You can also try ideas on the 3D yard here and send them with your request.' },
    ].filter((x) => !x.needs || keys.includes(x.needs)).map(({ q: a, a: b }) => ({ q: a, a: b }));
    const story = f('story') ? [].concat(f('story')) : [`Most yard problems come down to a few things: water with nowhere to go, plants that do not suit the spot, and upkeep that never quite gets done. {brand} takes on ${list(lead.map((s) => s.noun))}, or the whole yard.`, f('rating') ? `Customers rate us ${Number(f('rating')).toFixed(1)} out of 5 on Google, from ${f('reviewCount')} reviews. You can read every one of them there.` : 'A photo of the problem spot and a line about what you would like different is enough to get started.'];

    ctx.overlay('landscaping/src', 'src');
    ctx.sub('src/components/MainNav.astro', /const groups = \[[^\n]*\n/, "const L = site.extra!.lead, groups = L.groups.map((g: any) => ({ key: g.title, title: g.title, items: services.filter((s) => g.sides.includes(s.side)) }));\n");
    ctx.sub('src/components/MainNav.astro', /\{projects\.slice\(0, 4\)\.map\(\(w\) => [\s\S]*?<\/a>\)\}/, '{L.work.slice(0, 4).map((w: any) => <a href="/our-work/"><span class="mn-shot"><Pic id={w.id} sizes="260px" /></span><b>{w.title || w.alt}</b></a>)}');
    ctx.sub('src/components/MainNav.astro', /<Pic id="[^"]+"/g, '<Pic id={services[0].image}');
    ctx.sub('src/components/Quotes.astro', '<small>{r.job}</small>', "<small>{r.job ?? 'Google review'}</small>");
    ctx.remove('src/components/TownMap.astro', 'src/pages/our-work/[slug].astro', 'content/projects.ts', 'content/services.ts', 'public/favicon.svg', 'public/logo-mark.svg', 'scripts');
    // Types only. The words live in lead.data.ts.
    ctx.write('content/services.ts', "import type { Service } from '../../../core/lib/config.ts';\nexport interface ServicePage extends Service {\n  side: string; job: string; image: string; image2: string; headline: string; intro: string; includes: string[];\n  drivers: { title: string; body: string }[]; detail: { title: string; body: string[] }; faq: { q: string; a: string }[]; project?: string;\n}\n");
    ctx.write('content/projects.ts', 'export interface Project { slug: string; name: string; service: string; place: string; photos: string[]; summary: string; did: string[]; note: string }\n');
    ctx.sub(this.layout, 'Stonework, planting and drainage in {c.city} and nearby.', '{site.extra!.lead.nouns[0].toUpperCase() + site.extra!.lead.nouns.slice(1)} in {c.city} and nearby.');
    ctx.sub('src/pages/404.astro', 'id="lawnpath"', 'id="grasses"'); ctx.sub('src/pages/thank-you/index.astro', 'id="fountain"', 'id="lavender"');
    ctx.sub('src/pages/design-your-yard/index.astro', 'id="lawnpath"', 'id="grasses"');
    ctx.sub('src/pages/faq/index.astro', /description="[^"]*"/, 'description="Getting a price, texting photos, where we work and what to do before we arrive."');
    ctx.sub('src/pages/quote/index.astro', 'That ZIP is outside our usual area. Send it anyway and we will tell you straight', 'We are not sure about that ZIP. Send it anyway and we will tell you straight');
    ctx.sub('src/pages/quote/index.astro', 'For patios, paths and drains we come and see the yard', 'For bigger jobs we come and see the yard');
    ctx.sub('src/pages/privacy/index.astro', 'The 3D yard and the upkeep estimate are kept', 'The 3D yard is kept');
    ctx.sub('src/pages/privacy/index.astro', 'They reach us only', 'It reaches us only');
    if (stone && !keys.includes('patio')) ctx.sub('src/pages/index.astro', 'Try the stone before we set it', 'Try ideas on a sample yard');
    return {
      services: services.map(({ key, noun, ...s }) => s), faq, quote: q,
      nav: [['Services', '/services/'], ['Our work', '/our-work/'], ['Design your yard', '/design-your-yard/'], ['Areas', '/areas/'], ['Reviews', '/reviews/'], ['About', '/about/']].map(([label, href]) => ({ label, href })),
      extra: { projects: [], yard: base.extra.yard, lead: L, mapEmbed: `https://maps.google.com/maps?q=${encodeURIComponent(`${city}, ${f('region')}`).replace(/%20/g, '+')}&z=11&output=embed`, hero: { title: f('headline') || heroCopy('landscaping', city, brief.services.map((s) => s.key)).title, text: f('intro') || heroCopy('landscaping', city, brief.services.map((s) => s.key)).text }, about: { title: 'Yard work that starts with the yard', story }, picker: jobs.slice(0, 8).map((j) => ({ job: j.value, label: j.label })) },
      chat: { quick: [], topics: [
        { words: ['price', 'cost', 'quote', 'estimate', 'how much'], faq: 'How do I get a price' }, { words: ['3d', 'design', 'plan', 'ideas'], answer: 'You can try a patio, plants, trees and lights on a sample yard and send it with your request.', link: { label: 'Design your yard', href: '/design-your-yard/' } },
        { words: ['home', 'be there', 'at work'], faq: 'Do I need to be home' }, { words: ['before you come', 'prepare', 'gate', 'dog', 'pets'], faq: 'What should I do before' },
      ] },
    };
  },
};
