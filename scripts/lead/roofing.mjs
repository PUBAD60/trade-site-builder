/**
 * Roofing leads: the roofing template without its prices, estimator, sample quote, warranty, sample projects, sample reviews, crew promises and Dallas towns.
 * The 3D house, the hail guide, the claim guide (only for roofers who list storm work) and the materials guide stay, as advice true for any roofer.
 * Our own files are in scripts/lead/roofing/src and are copied over the site: service pages, a priceless quote checklist, the work page and the brand.
 */
import { heroCopy } from './hero-copy.mjs';
import { gb } from './roofing/gb.mjs';
import { palette, contrast, hsl, hex } from './palette.mjs';
import { ukPhone } from './uk.mjs';
const DROP = ['/cost/', '/sample-quote/', '/warranty/'];
const SHORT = {
  'roof-replacement': 'Curling shingles, bald patches or a new leak every year. The old roof comes off, the wood gets checked and every layer goes back new.',
  'leak-repair': 'The stain on the ceiling is rarely under the hole. We trace it back, usually to flashing, a valley or a cracked pipe boot.',
  'storm-damage': 'Hail bruises shingles and wind creases them, and neither shows well from the yard. Each slope needs a look up close.',
  'emergency-tarp': 'A tarp over the ridge keeps rain out of the attic and ceilings, so the repair can wait for a dry day.',
  'roof-inspection': 'Flashing, vents, valleys and the attic, looked at before a sale or after a storm, so you know what needs doing and what can wait.',
  gutters: 'Water over the front edge means a blocked, sagging or undersized gutter. New runs slope to the downspout and empty away from the house.',
};

export default {
  base: 'roofing', layout: 'src/layouts/Base.astro', workRoute: '/projects/',
  traces: ['Evencourse', 'Sample customer', 'Lake Highlands', 'Oak Cliff', 'Tudor gables', 'A course is one row', 'same working day', 'Texas law says', 'foreman', 'magnet over the driveway'],
  dropAlways: DROP,
  // The template draws a shingle mark beside its own name. A lead gets a plain name, or a real logo file. A logo without the name gets the name beside it.
  css: '.logo-mark{display:none}.brand.lb{display:inline-flex;align-items:center;gap:10px}.brand.lb span{overflow-wrap:anywhere;line-height:1.1}@media(max-width:760px){.brand.lb img{height:36px}.brand.lb{font-size:1.05rem;max-width:56vw}}@media(min-width:1000px){.list>a{grid-template-columns:280px minmax(0,1fr)}}@media(max-width:899px){ul.rows.areas{display:grid;grid-template-columns:1fr 1fr;column-gap:24px}}.jobs.jobs-2{grid-template-columns:1fr 1fr}.jobs.jobs-2 .job:first-child{grid-row:auto}.jobs.jobs-2 .job:first-child img{aspect-ratio:3/2}',
  async build(ctx) {
    const { brief, base, f } = ctx, name = f('name'), city = f('city'), phone = f('phone'), x = structuredClone(base.extra), keys = new Set(brief.services.map((s) => s.key));
    const services = brief.services.filter((s) => base.services.some((b) => b.slug === s.key)).map((s) => { const b = base.services.find((v) => v.slug === s.key); return { ...b, name: s.name || b.name, short: SHORT[b.slug] ?? '', price: '' }; });
    if (services.length < 2) throw new Error('brief.json needs at least two services with a known key. Keys: ' + base.services.map((s) => s.slug).join(', '));
    const GB = f('country') === 'GB', storm = keys.has('storm-damage'), hail = storm && !GB, many = ctx.areas.length > 1, work = ctx.work;
    // No brand color: lead-site.mjs checks the template's own orange as a link color, and it is too light. Darken it the way a brand color would be.
    // The button lightens 14% toward white on hover (site.css), so the orange goes a little darker still until white text reads on that too.
    if (!f('brandColor')) {
      const c = palette(base.theme.colors.primary, base.theme.colors), mix = (h) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.86 + 255 * 0.14).toString(16).padStart(2, '0')).join('');
      for (let [H, S, l] = hsl(c.primary); contrast(mix(c.primary), '#ffffff') < 4.5 && l > 0.1; ) { l -= 0.005; c.primary = hex([H, S, l]); }
      base.theme.colors = c;
    }
    this.dropAlways = [...DROP, ...(hail ? [] : ['/insurance-claims/'])];

    // The form and the hero tiles: only jobs they do, plus a plain repair when they fix leaks, and "not sure".
    const jobs = new Set(services.map((s) => s.job)), keep = (j) => j === 'unsure' || jobs.has(j) || (j === 'repair' && jobs.has('leak'));
    const quote = structuredClone(base.quote), step = quote.steps.find((s) => s.id === 'job');
    step.options = step.options.filter((o) => keep(o.value));
    // The "water inside now" stop calls the business, not the sample one.
    const tel = GB ? ukPhone(phone).tel : `+1${phone.replace(/\D/g, '')}`;
    for (const s of quote.steps) for (const o of s.options ?? []) if (o.stop?.call) o.stop.call = { label: `Call ${phone}`, tel };
    quote.success.body = 'We will call you back. If water is coming in, please phone us now.';
    x.picker = x.picker.filter((p) => keep(p.job));

    // Only true facts in the opening.
    x.hero = { title: f('headline') || heroCopy('roofing', city, brief.services.map((s) => s.key)).title, text: f('intro') || heroCopy('roofing', city, brief.services.map((s) => s.key)).text };
    const papers = [f('since') && ['In business since', f('since')], f('credentials') && ['Cover', f('credentials')], f('rating') && f('reviewCount') && ['On Google', `${Number(f('rating')).toFixed(1)} from ${f('reviewCount')} reviews`], f('street') && ['Based at', [f('street'), GB ? `${city} ${f('postal') || ''}`.trim() : `${city}, ${f('region')} ${f('postal') || ''}`.trim()].join(', ')]].filter(Boolean);
    x.facts = [f('since') && { icon: 'clock', title: `Since ${f('since')}`, text: `roofing in ${city}` }, f('rating') && f('reviewCount') && { icon: 'google', title: `${Number(f('rating')).toFixed(1)} on Google`, text: `from ${f('reviewCount')} reviews`, href: '/reviews/' }, f('credentials') && { icon: 'shield', title: f('credentials').split(',')[0], text: f('credentials').split(',').slice(1).join(' and').replace(/ and (?=.* and)/, ', ').trim() || 'ask to see the papers' }, { icon: 'pin', title: `Based in ${city}`, text: [f('street'), f('postal')].filter(Boolean).join(', ') || f('region') }, { icon: 'phone', title: 'Call us', text: phone, href: `tel:+1${phone.replace(/\D/g, '')}` }, { icon: 'tool', title: 'Repairs and new roofs', text: `in and around ${city}` }, { icon: 'paper', title: 'Send a photo', text: 'taken from the ground' }].filter(Boolean).slice(0, 4);
    // Their own jobs beside the steps when there are enough. British roofs never get the American stock houses.
    const spare = work.slice(3).filter((w) => !brief.photos.some((p) => p.file === w.file && p.use?.includes('about'))).map((w) => w.id), day = spare.length > 2 ? spare.slice(0, 3) : spare.length ? spare.slice(0, 1) : GB && work.length ? [work[0].id] : null;
    if (day) x.dayPics = day;
    x.lead = { work, papers, logoHasName: Boolean(brief.logoHasName) };

    // Sample business data goes. What stays is advice that is true for any roofer.
    for (const k of ['estimator', 'sampleQuote']) delete x[k];
    x.projects = [];
    x.about = { since: '', story: [f('story') || 'Roof work goes wrong when someone quotes before they look. We start with the stain, the attic and the flashing, so you know what has failed before you pay to fix it.'] };
    x.warranties = {
      ours: { title: 'The roofer covers the work', points: ['Leaks caused by how the roof was put on', 'Flashing, vents, boots and nailing', 'How many years, in writing'], not: 'It does not cover storms or falling limbs.' },
      maker: { title: 'The manufacturer covers the shingles', points: ['Defects in the product itself', 'Length and terms depend on the shingle you pick', 'Ask for the registration and a paper copy'], not: 'It does not cover bad installation.' },
    };
    x.roofDay = [
      { time: '01', title: 'The house gets covered', text: 'Windows, the AC unit and flower beds are covered before anything comes off the roof.', photo: 'protect' },
      { time: '02', title: 'Old roof off', text: 'Everything comes off down to the wood. Only as much is opened as can be closed that day.', photo: 'tearoff' },
      { time: '03', title: 'The decking gets checked', text: 'With the wood bare, soft or split sheets show. Ask to see photos of them before they are changed.' },
      { time: '04', title: 'Dry again', text: 'Barrier, underlayment and flashing go on. From here, rain is a nuisance and not a problem.', photo: 'historic' },
      { time: '05', title: 'Shingles, vents and caps', text: 'Shingles are nailed in the nail line, with a starter row at the edge and caps along the ridge.', photo: 'nailing' },
      { time: '06', title: 'Clean-up and a last look', text: 'Nails are picked up with a rolling magnet, and the roof is checked before anyone calls it done.' },
    ];
    // The 3D layers describe the trade, not what the sample crew does.
    for (const l of x.visual.layers) l.text = { flashing: 'Bent metal where the roof meets the chimney. Old flashing under new shingles is where many leaks begin.', decking: 'The wood sheets everything is nailed to. Once the old roof is off, soft or split sheets show and get swapped.' }[l.id] ?? l.text;
    if (x.visual.layers.some((l) => /\b(we|our)\b/i.test(l.text))) throw new Error('roofing 3D layer text has changed. Update scripts/lead/roofing.mjs.');
    x.stormDisclosure.default = { title: 'Before you file a claim', large: false, points: ['You are responsible for the deductible in your policy.', 'Your insurer decides what is covered.'] };

    // Questions: the same places as the template, so the service pages still point at the right ones. No prices and no promises.
    const faq = structuredClone(base.faq);
    faq[0] = { q: 'How do I get a price?', a: `Call ${phone} or send the form. A roof price needs someone to see the roof, so photos from the ground help us answer sooner.` };
    faq[1].a = faq[1].a.replace(' We show you photos and you decide.', '');
    faq[2].a = 'Sometimes code allows one extra layer. It hides the decking and the old flashing, so ask before you agree to it.';
    faq[3].a = 'Often one day for a single-story home, two for larger or steeper roofs. Rain moves the date.';
    faq[4].a = 'It depends on your policy and on what the adjuster finds. You file the claim, and your insurer makes the decision.';
    faq[5].a = 'Yes. It is part of your policy, and in many states a roofer may not pay or waive it. Be careful with any roofer who offers a way around that.';
    faq[6] = { q: 'What if there is rotten decking?', a: 'It has to be replaced before the new roof goes on. Ask for the price per sheet on your quote, so you know the cost before work starts.' };
    faq[7].a = 'The manufacturer covers defects in the shingles. A workmanship warranty covers how they were put on. Ask any roofer to put the second one in writing, with the number of years.';
    faq[8] = { q: 'How is my yard protected, and who picks up the nails?', a: 'Ask before work starts. Plywood over windows and the AC unit, tarps on beds and a rolling magnet over the lawn and drive are the usual way.' };
    faq[9] = { q: 'How do I check a roofer’s insurance?', a: 'Ask for certificates of general liability and workers’ compensation insurance, sent to you straight from the insurance agent. Licensing rules differ by state and city, so ask about those too.' };
    if (faq.length !== 10 || faq.some((q) => /\$|Texas|\bwe do not\b|\bour\b/i.test(q.a))) throw new Error('roofing/site.config.ts faq has changed. Update scripts/lead/roofing.mjs.');
    if (!many) faq.push({ q: 'Where do you work?', a: `We are based in ${city}. Send us your ZIP code and we will tell you if we can come.` });

    // Town pages, only for towns in the brief, with roof advice that is true anywhere.
    const watch = [['Flashing', 'Where the roof meets a chimney or a wall. Most leaks start here.'], ['Valleys', 'Two slopes send water to one line, so wear shows here first.'], ['Gutters', 'Full or loose gutters push water back under the roof edge.']];
    ctx.write('src/data/areas.ts', `/** Made by scripts/lead/roofing.mjs for the towns in brief.json. */\nexport const areaText: Record<string, { p: string[]; watch: [string, string][] }> = ${JSON.stringify(Object.fromEntries(ctx.areas.map((a) => [a.slug, { p: ['Most roof leaks start at flashing, in a valley or around a chimney, not in the middle of a slope. That is where to look first.', 'Send a photo from the ground and tell us where the stain is. We will tell you what we think the roof needs.'], watch }])), null, 1)};\n`);

    const I = 'src/pages/index.astro', L = this.layout, sub = (p, ...pairs) => pairs.forEach(([a, b]) => ctx.sub(p, a, b));

    // Home.
    sub(I,
      [/<script>\n  import \{ roofRange, usd \} from '\.\.\/lib\/roof';[\s\S]*?<\/script>\n?/, ''],
      ["import { roofRange, usd } from '../lib/roof';\n", ''],
      ['const c = site.contact, x = site.extra!, e = x.estimator, r = roofRange(e, e.start), pro = x.projects as any[], w = x.warranties;', 'const c = site.contact, x = site.extra!, pro = (x as any).lead.work as any[], w = x.warranties;'],
      ['<b class="num">{s.price}</b>', ''],
      [/\n  <section class="sec" id="price">[\s\S]*?<\/form>\n  <\/div><\/section>/, ''],
      ['<h2>This is what a quote should look like</h2>', '<h2>What a good roof quote lists</h2>'],
      ['We call back the same working day.</p><p>Prefer to talk? <a href={`tel:${c.tel}`}>{c.phone}</a><br />{c.hours.map((h) => `${h.days}, ${h.time}`).join(\'. \')}.</p>', 'We read it and call you back.</p><p>Prefer to talk? <a href={`tel:${c.tel}`}>{c.phone}</a>{c.hours.length > 0 && <><br />{c.hours.map((h) => `${h.days}, ${h.time}`).join(\'. \')}.</>}</p>'],
      ['<a class="go" href="/reviews/">All reviews</a>', '{x.google && <a class="go" href={x.google} target="_blank" rel="noopener">Read them on Google</a>}'],
    );
    if (ctx.ownHero) { const top = brief.photos.find((p) => p.own && p.use?.includes('hero')); await ctx.photo('top', top, 2400); ctx.sub(I, 'focus="50% 30%" focusPhone="50% 40%"', `focus="${top.focus ?? '50% 50%'}" focusPhone="${top.focusPhone ?? '50% 50%'}"`); }
    if (hail) sub(I, ['<p class="lede">These are real shingles after a hail storm. We mark hits like this on every slope and give you the photos.</p>', '<p class="lede">Shingles after a hail storm, up close. From the ground they look fine.</p>'], ['Book a storm inspection', 'Ask about storm damage']);
    else ctx.sub(I, /\n  <section class="sec"><div class="wrap"><div class="head-row"><h2>Hail damage[\s\S]*?How claims work<\/a><\/div><\/div><\/section>/, '');
    // Recent jobs: their own photos, or nothing. One photo sits beside its heading.
    const one = work.length === 1;
    ctx.sub(I, /<section class="sec sec-tint"><div class="wrap"><div class="split-head"><h2>Recent roofs<\/h2>[\s\S]*?<\/p>\}<\/div><\/section>/, !work.length ? '' : one
      ?'<section class="sec sec-tint"><div class="wrap two two-57 work-one"><div class="stack"><h2>Our work</h2><p class="lede">{pro[0].title || pro[0].alt}. A photo of our own.</p></div><Pic id={pro[0].id} sizes="(min-width:900px) 52vw, 100vw" /></div></section>\n  <style>.work-one{align-items:center}.work-one :global(img){width:100%;height:auto;max-height:520px;object-fit:cover;border-radius:var(--r-lg)}</style>'
      : `<section class="sec sec-tint"><div class="wrap"><div class="split-head"><h2>Our work</h2>${work.length > 3 ? '<a class="go" href="/projects/">See all our work</a>' : ''}</div>\n    <div class="jobs${work.length === 2 ? ' jobs-2' : ''}">{pro.slice(0, 3).map((p, i) => <a class="job" href="/projects/"><Pic id={p.id} sizes={i ? '(min-width:900px) 32vw, 100vw' : '(min-width:900px) 62vw, 100vw'} /><h3>{p.title || p.alt}</h3></a>)}</div>\n    <p class="small muted jobs-note">Every photo here is our own work.</p></div></section>`);

    // The 3D house: no sample prices on its layers.
    sub('src/components/RoofTool.astro',
      ["const v = site.extra!.visual, lines = site.extra!.sampleQuote.lines as any[], deck = site.extra!.sampleQuote.decking;", 'const v = site.extra!.visual;'],
      [/const priced = v\.layers\.map\([^\n]*\n/, 'const priced = v.layers;\n'],
      ['<p class="small muted num">{l.price}</p>', ''],
      ['Screens shift color. We bring real samples to your house.', 'Screens shift color. Look at a real sample before you choose.'],
      ['<a class="go" href="/sample-quote/">Read the full sample quote</a>', ''],
      ["import { usd } from '../lib/roof';\n", ''],
    );
    sub('src/components/RoofDay.astro', ['<h2>Roof day, hour by hour</h2>', '<h2>Roof day, step by step</h2>'], ['You should know what is about to happen to your house. Times are typical for a one-day job.', 'What usually happens on a one-day replacement, in order. Ask us how we handle each step.']);
    sub('src/components/Reviews.astro',
      ['{list.length > 0 && site.demo && <p class="small muted note">These reviews are written samples that show the layout. They are not from real customers.</p>}', ''],
    );
    sub('src/components/Logo.astro', ["import Brand from '@core/components/Brand.astro';", "import Brand from './LeadBrand.astro';"], [/\{!own && <svg class="logo-mark"[\s\S]*?<\/svg>\}/, '']);
    sub('src/components/Band.astro', ['you will not get a sales visit you did not ask for.', 'we call you back.']);

    // Layout: the phone menu lists only pages that are there, and empty lines go.
    const more = [['Materials', '/materials/'], many && ['Service areas', '/areas/'], hail && ['Insurance claims', '/insurance-claims/'], storm && ['Storm damage', '/services/storm-damage/'], ['FAQ', '/faq/']].filter(Boolean).map(([l, h]) => `{ label: '${l}', href: '${h}' }`).join(', ');
    sub(L,
      ["{ label: 'Materials', href: '/materials/' }, { label: 'Service areas', href: '/areas/' }, { label: 'Insurance claims', href: '/insurance-claims/' }, { label: 'Warranty', href: '/warranty/' }, { label: 'Storm damage', href: '/services/storm-damage/' }, { label: 'FAQ', href: '/faq/' }", more],
      ['<p>{c.hours.map((h) => <>{h.days}, {h.time}<br /></>)}{c.emergency}</p>', '{(c.hours.length > 0 || c.emergency) && <p>{c.hours.map((h) => <>{h.days}, {h.time}<br /></>)}{c.emergency}</p>}'],
      ['<p>{c.street && <>{c.street}<br /></>}{c.city}, {c.region} {c.postal}</p>', GB ? '<p>{c.street && <>{c.street}<br /></>}{c.city}{c.postal && ` ${c.postal}`}</p>' : '<p>{c.street && <>{c.street}<br /></>}{c.city}, {c.region}{c.postal && ` ${c.postal}`}</p>'],
      ...(f('email') ? [] : [['<br /><a href={`mailto:${c.email}`}>{c.email}</a>', '']]),
    );
    const rated = Boolean(f('rating') && f('reviewCount'));
    if (!rated) ctx.sub(L, '{site.reviews.length > 0 && <a href="/reviews/">Reviews</a>}', '');
    const pages = [['', true], ['services/', true], ['materials/', true], ['see-your-roof/', true], ['areas/', many], ['insurance-claims/', hail], ['projects/', work.length > 0], ['reviews/', rated], ['about/', true], ['faq/', true], ['quote/', true], ['privacy/', true], ['terms/', true]].filter(([, k]) => k).map(([p]) => p);
    sub('src/pages/sitemap.xml.ts', ["const fixed = ['', 'services/', 'materials/', 'see-your-roof/', 'cost/', 'sample-quote/', 'projects/', 'areas/', 'insurance-claims/', 'warranty/', 'reviews/', 'about/', 'faq/', 'quote/', 'privacy/', 'terms/'];", `const fixed = ${JSON.stringify(pages)};`], ['...site.areas.map((a) => `areas/${a.slug}/`)', `...${many ? 'site.areas' : '[]'}.map((a) => \`areas/\${a.slug}/\`)`]);

    // Service pages.
    const S = 'src/pages/services/[slug].astro';
    sub(S, ['${s.short} ${s.price}. ${site.brand.name}', '${s.short} ${site.brand.name}'], ['{slug === \'roof-replacement\' ? <a class="btn btn-line" href="/cost/">See a price range</a> : <a class="btn btn-line" href={`tel:${c.tel}`}>Call {c.phone}</a>}', '<a class="btn btn-line" href={`tel:${c.tel}`}>Call {c.phone}</a>'], ['\n    <p class="price num"><b>{s.price}</b></p>', '']);
    ctx.overlay('roofing/src', 'src');
    sub('src/pages/services/index.astro', ['title="Roofing services and prices"', 'title="Roofing services"'], ['Roof replacement, leak repair, storm inspections, tarps and gutters around ${site.contact.city}, with a starting price for each.', "${site.services.map((s) => s.name).join(', ')} around ${site.contact.city}."], ['Start with what you can see: a stain on the ceiling, a gap on the roof or water over the gutter. Each page explains the likely cause and the work, with a starting price.', 'Start with what you can see: a stain on the ceiling, a gap on the roof or water over the gutter. Each page explains the likely cause and the work.'], ['<b class="num">{s.price}</b>', '']);
    for (const p of brief.photos) for (const u of p.use ?? []) if (p.own && u.startsWith('service:')) { const s = services.find((s) => s.slug === u.slice(8)), id = `own_s_${u.slice(8).replace(/-/g, '_')}`; if (s) { await ctx.photo(id, p, 1600); s.image = id; } }

    // Other pages.
    const A = 'src/pages/about/index.astro', about = brief.photos.find((p) => p.own && p.use?.includes('about')), area = brief.photos.find((p) => p.own && p.use?.includes('area'));
    if (about) await ctx.photo('crew', about, 2000); if (area) await ctx.photo('aerial', area, 1600);
    sub(A,
      ['const a = site.extra!.about, t = site.trust;', 'const a = site.extra!.about, t = site.trust, x = site.extra as any;'],
      ['<Title title="Roofers. That is the whole job."', '<Title title="Find the cause, then fix the roof"'],
      ['how the crew works, and how', 'what we do, and how'],
      [/<div><h2>Why the name<\/h2>[\s\S]*?<\/ul><\/div>/, '<div><h2>What we do</h2><ul class="ticks sub">{site.services.map((s) => <li><a href={`/services/${s.slug}/`}>{s.name}</a></li>)}</ul>{x.lead.papers.length > 0 && <><h2 class="next">Facts you can check</h2><dl class="rows sub">{x.lead.papers.map(([k, v]: string[]) => <div><dt><b>{k}</b></dt><dd class="muted">{v}</dd></div>)}</dl></>}</div>'],
      ['<li><b>Warranty in writing.</b> Ours is a {t.warranty}. <a href="/warranty/">Read it</a>.</li>', '<li><b>Warranty.</b> {t.warranty}</li>'],
    );
    sub('src/pages/faq/index.astro', ['lede="If yours is not here, call. A roofer answers, not a call center."', 'lede="Repairs, new roofs, insurance and the mess. If yours is not here, ask us."']);
    sub('src/pages/quote/index.astro',
      ['<li>We call back the same working day.</li><li>We agree a time to look at the roof. You do not have to be home for the outside part.</li><li>You get photos and a quote with every line on it. Nobody waits at your table for an answer.</li>', '<li>We read it and call you back.</li><li>We agree a time to look at the roof.</li><li>You hear the price before any work starts.</li>'],
      ['<p class="small muted">{c.hours.map((h) => `${h.days}, ${h.time}`).join(\'. \')}. {c.emergency}</p>', '{(c.hours.length > 0 || c.emergency) && <p class="small muted">{c.hours.map((h) => `${h.days}, ${h.time}.`).join(\' \')} {c.emergency}</p>}'],
    );
    if (rated) sub('src/pages/reviews/index.astro',
      ["lede={site.demo ? 'Written samples, to show the layout. Real reviews go here with a link to where each was posted.' : 'We show them as they were written, with a link to where each was posted.'}", 'lede="Short extracts, as they were written, with a link to where each was posted."'],
      ['We are collecting our first reviews. Ask us for the addresses of recent roofs and go and look at them.', 'Read what people say about us <a href={site.extra!.google} target="_blank" rel="noopener">on Google</a>.'],
    );
    sub('src/pages/materials/index.astro',
      [/const e = site\.extra!\.estimator, r = [^\n]*\n/, "const r = (v: string) => '';\n"],
      [/price: `\$\{usd\(e\.materials[^`]*`/, "price: ''"],
      ["import { usd } from '../../lib/roof';\n", ''],
      ['<p class="lede num">{m.price}</p>', ''],
      ['who each one suits, what it costs and what to watch for', 'who each one suits and what to watch for'],
    );
    for (const p of ['privacy', 'terms']) sub(`src/pages/${p}/index.astro`, ['Sample text. Have a lawyer check it', 'Draft text. Have a lawyer check it']);
    sub('src/pages/see-your-roof/index.astro', [' It does change the price, so it is part of the <a href="/cost/">cost estimator</a>.', ' It does change the price.']);
    sub('src/pages/terms/index.astro', ['<h2>Prices on this site</h2><p>Price ranges and the sample quote are for planning. They are not offers. Your price is the one in the written quote we give you after seeing the roof.</p>', '<h2>Prices</h2><p>This site shows no prices. Your price is the one we give you after seeing the roof.</p>'], ...(f('email') ? [] : [['</a>, <a href={`mailto:${c.email}`}>{c.email}</a>.</p>', '</a>.</p>']]));
    if (hail) sub('src/pages/insurance-claims/index.astro',
      ['<h2>What we can do</h2>', '<h2>What a roofer can do</h2>'], ['<h2>What we cannot do</h2>', '<h2>What a roofer cannot do</h2>'],
      ['<li>Inspect every slope and photograph the damage</li><li>Give you a written report and an itemized quote</li><li>Meet the adjuster on site and answer questions about the roof</li><li>Do the work once you have decided</li>', '<li>Look at the roof and photograph the damage</li><li>Give you an itemized quote</li><li>Answer questions about the roof</li><li>Do the work once you have decided</li>'],
      ['text="Photos of every slope and a written report. If the damage is not worth a claim, we will say that too."', 'text="Tell us what happened, and we will call you back to talk it through."'],
    );
    if (many) {
      const R = 'src/pages/areas/[slug].astro';
      sub(R, ['description={`${a.note} Repairs and new roofs', 'description={`Repairs and new roofs'], ["lede={a.note ?? ''}", 'lede={a.note ?? `What to check first when a roof in ${a.name} leaks.`}'], ["<p class=\"small muted zips num\">ZIP codes {a.zips.join(', ')}</p>", "{a.zips.length > 0 && <p class=\"small muted zips num\">ZIP codes {a.zips.join(', ')}</p>}"]);
      sub('src/pages/areas/index.astro', ['Roofs we know around ${site.contact.city}', 'Where we work around ${site.contact.city}'], ['<p>{a.note}</p>', '{a.note && <p>{a.note}</p>}'], ['label="Check your ZIP code"', 'label="Check your ZIP code" no="We are not sure about that ZIP. Call and we will tell you straight."']);
    }
    ctx.remove('src/pages/projects/[slug].astro', 'src/components/Estimator.astro');

    if (GB) gb(ctx, { x, quote, faq, services, sub, I });
    const Q = (i) => faq[i].q.slice(0, 20);
    // The chat: the template's topics, told as advice, never as a promise.
    const chat = { ...base.extra.chat, quick: ['Repair or replace: how do I know?', 'How do I get a price?'], topics: [
      { words: ['leak repair', 'leak+cost', 'leak+price', 'leak+how much', 'patch'], answer: 'Water rarely drips where it gets in, so a leak has to be traced back to the roof. Stay off the roof. If water is coming in now, call {phone}.', job: 'leak', link: { label: 'About leak repair', href: '/services/leak-repair/' } },
      { words: ['new roof', 'roof+cost', 'replacement+cost', 'replacement', 'how much', 'price', 'quote', 'estimate'], faq: Q(0), job: 'replace', link: { label: 'About roof replacement', href: '/services/roof-replacement/' } },
      { words: ['repair or replace', 'replace', 'worth repairing', 'old roof', 'curling', 'granules'], faq: Q(1), job: 'inspect' },
      { words: ['hail', 'wind', 'storm', 'storm damage', 'missing shingle'], answer: 'Stay off the roof and take any photos from the ground. Then have the roof looked at before you decide on a claim.', job: 'storm', link: { label: 'About storm damage', href: '/services/storm-damage/' } },
      { words: ['insurance', 'insurance claim', 'claim', 'adjuster', 'insurance+pay', 'insurance+cover'], faq: Q(4), job: 'storm', link: { label: 'How claims work', href: '/insurance-claims/' } },
      { words: ['deductible', 'excess'], faq: Q(5) },
      { words: ['warranty', 'warranties', 'guarantee'], faq: Q(7) },
      { words: ['how long', 'how many days', 'days'], faq: Q(3) },
      { words: ['layer', 'over old', 'over+shingles', 'overlay'], faq: Q(2) },
      { words: ['decking', 'rot', 'rotten', 'plywood'], faq: Q(6) },
      { words: ['shingle', 'metal', 'tile', 'material', 'color', 'standing seam'], answer: GB ? 'Slate, tile, metal and flat roofs each suit different houses and budgets. Compare them side by side, or try colours on a 3D house.' : 'Shingle, metal and tile each suit different roofs and budgets. Compare them side by side, or try colors on a 3D house.', link: { label: 'Compare materials', href: '/materials/' } },
      { words: ['inspection', 'inspect', 'buying a house', 'selling'], answer: 'An inspection is for buyers, sellers and anyone who wants to know what is up there before deciding.', job: 'inspect', link: { label: 'About inspections', href: '/services/roof-inspection/' } },
      { words: ['gutter', 'downspout'], answer: 'Gutters sized to the roof carry the water away from the house. Tell us what yours are doing.', job: 'gutters', link: { label: 'About gutters', href: '/services/gutters/' } },
      { words: ['nail', 'cleanup', 'clean up', 'protect', 'landscaping', 'mess'], faq: Q(8) },
      { words: ['insured', 'licensed', 'license', 'liability', 'workers comp', 'your insurance'], faq: Q(9) },
    ] };
    return { services, faq, quote, extra: x, nav: base.nav, estimator: undefined, chat };
  },
};
