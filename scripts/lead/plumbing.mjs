/** Plumbing leads: the plumbing template without its rates, trip fee, written-price promise, sample jobs, sample reviews,
 *  Phoenix pages and photos, Arizona license steps and its gas utility. Every claim left is either general advice or from brief.json. */
import fs from 'node:fs';
import { ROOT } from './util.mjs';
import { hsl } from './palette.mjs';

/** Which problems in the quote form each service answers. A problem stays when the business does one of them. */
const NEEDS = { flood: ['leak-repair'], leak: ['leak-repair'], nohot: ['water-heaters', 'tankless'], clog: ['drain-cleaning', 'sewer-lines'], sewage: ['sewer-lines', 'drain-cleaning'], toilet: ['toilets'], fixture: ['faucets-fixtures'], supply: ['repiping', 'leak-repair'], planned: ['faucets-fixtures', 'water-heaters', 'tankless', 'repiping', 'sewer-lines'] };
/** Planned jobs in the quote form and the service each needs. */
const PLANNED = { fixture: 'faucets-fixtures', tank: 'water-heaters', tankless: 'tankless', repipe: 'repiping', sewer: 'sewer-lines' };
const GAS = 'From outside, call 911 or your gas company';

export default {
  base: 'plumbing', layout: 'src/layouts/Base.astro', workRoute: '/work/',
  traces: ['Copperway', 'Southwest Gas', 'City of Mesa', 'Registrar of Contractors', 'roc.az.gov', 'Arizona', 'Modernize', 'Sample customer', 'Maricopa', 'price in writing first', 'before we pick up a tool', 'price is on paper'],
  dropAlways: ['/pricing/'],
  // The 3D pin labels sit on their own white tag. The button around them takes the dark band's text color, so the contrast check reads the right pair.
  css: '.hv-pins button{color:var(--on-dark,#fff)!important}.hv-pins span{color:var(--ink)!important}@media(min-width:901px){.foot-3{grid-template-columns:1.5fr 1fr 1fr}}',
  async build(ctx) {
    const { brief, base, f } = ctx, city = f('city'), region = f('region'), name = f('name'), phone = f('phone'), x = structuredClone(base.extra);
    // Without a brand color the template red is used, and it is a touch light for links on the pale blue bands.
    if (!f('brandColor') && !f('logo') && !brief.colors?.primary) base.theme.colors.primary = '#c42c19';
    const keys = new Set(brief.services.map((s) => s.key)), order = brief.services.map((s) => s.key);
    const services = base.services.filter((s) => keys.has(s.slug)).map((s) => ({ ...s }));
    if (services.length < 2) throw new Error('brief.json needs at least two services with a known key. Keys: ' + base.services.map((s) => s.slug).join(', '));
    services.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
    const has = (slug) => services.some((s) => s.slug === slug), any = (list) => list.some(has);
    for (const s of services) s.short = { 'leak-repair': 'Stains, a musty smell or a bill that jumped. Leaks under sinks, in walls, in floors and out in the yard.', tankless: 'New installs, swaps from a tank, and descaling.' }[s.slug] ?? s.short;
    const three = services.slice(0, 3).map((s, i) => (i ? s.name.toLowerCase() : s.name)), line = `${three.slice(0, -1).join(', ')} and ${three.at(-1)}`;
    const tel = `+1${phone.replace(/\D/g, '')}`, hours = [].concat(f('hours') || []), rating = f('rating'), count = f('reviewCount');

    // The quote form: only problems and planned jobs this business takes, and the lead's own phone in every answer.
    const quote = structuredClone(base.quote), byId = (id) => quote.steps.find((s) => s.id === id);
    const prob = byId('problem'); prob.options = prob.options.filter((o) => o.value === 'gas' || any(NEEDS[o.value] ?? []));
    const gasStop = prob.options.find((o) => o.value === 'gas').stop; gasStop.body = `Get everyone out. Do not touch switches, lighters or your phone until you are outside. ${GAS}. Once it is safe, come back here or call us and we can look at the gas line.`;
    const elec = byId('electric').options.find((o) => o.stop).stop; elec.call = { label: `Call ${phone}`, tel };
    const job = byId('job'); job.options = job.options.filter((o) => o.value === 'other' || (PLANNED[o.value] && has(PLANNED[o.value])));
    delete byId('timing').options.find((o) => o.value === 'now').hint;
    quote.success = { title: 'Got it. We will call you.', body: `If water is running right now, do not wait for us: shut the main valve, then call ${phone}.` };
    const shown = new Set(prob.options.map((o) => o.value));
    const showIf = (s) => s.showIf?.problem && (s.showIf.problem = s.showIf.problem.filter((v) => shown.has(v)));
    quote.steps.forEach(showIf); quote.steps = quote.steps.filter((s) => !s.showIf?.problem || s.showIf.problem.length);
    if (job.options.length < 2 && !shown.has('planned')) quote.steps = quote.steps.filter((s) => s.id !== 'job');

    // The opening: their headline, the problems they fix, and four true facts.
    const picks = x.picks.filter((p) => shown.has(p.value));
    const facts = [
      rating && count && { icon: 'google', title: `${Number(rating).toFixed(1)} on Google`, text: `from ${count} reviews`, href: '/reviews/' },
      f('since') && { icon: 'clock', title: `Since ${f('since')}`, text: `based in ${city}` },
      f('credentials') && { icon: 'shield', title: f('credentials'), text: `${city}, ${region}`, href: '/about/' },
      hours[0] && { icon: 'clock', title: hours[0].days, text: hours[0].time },
      { icon: 'pin', title: `Based in ${city}`, text: [f('street'), f('postal')].filter(Boolean).join(', ') || region },
      { icon: 'phone', title: phone, text: 'Call and tell us what is wrong', href: `tel:${tel}` },
      { icon: 'tool', title: services[0].name, text: line.replace(/^[^,]*?(, | and )/, '').replace(/^./, (c) => c.toUpperCase()), href: `/services/${services[0].slug}/` },
    ].filter(Boolean).filter((v, i, a) => !(v.icon === 'clock' && a.findIndex((w) => w.icon === 'clock') !== i)).slice(0, 4);
    const story = f('story');
    Object.assign(x, {
      headline: f('headline') || '', intro: f('intro') || '', picks, facts, responsePromise: '',
      hero: { title: f('headline') || `Plumbers in ${city}, ${region}`, text: f('intro') || `${line}. Tell us what is going wrong, or call.` },
      about: story ? [story] : ['Most people call a plumber on a bad day. They cannot see the problem, they do not know what it should cost, and they are worried about being talked into something.', 'Tell us what you see: where the water is, what the drain is doing, what the heater label says. A photo helps.'],
      // The pipes in the house plan stay blue whatever the brand color is.
      waterColor: f('brandColor') && (([h]) => h > 170 && h < 250)(hsl(f('brandColor'))) ? '' : '#3f8fd0',
      lead: { work: ctx.work.map((w) => ({ id: w.id, title: w.title, alt: w.alt })) },
    });

    // Questions: advice that is true for any house, then how to reach them.
    const keep = (q) => /shut off the water|drain keep backing up/i.test(q.q) || (/water heater/i.test(q.q) && !/cost/i.test(q.q) && any(['water-heaters', 'tankless']));
    const faq = [{ q: 'What should I do if I smell gas?', a: `Leave the house with everyone in it. Do not touch switches, lighters or appliances on the way out, and leave the door open. ${GAS}. Call a plumber only after they say it is safe to go back in.` }, ...base.faq.filter(keep)];
    faq.splice(2, 0, { q: 'How do I get a price?', a: `Call ${phone} or send the form. Tell us what you see, and add a photo of the leak, the drain or the heater label if you can. Most jobs need a look before we can give a firm price.` });
    if (any(['water-heaters', 'tankless'])) faq.push({ q: 'How much does a new water heater cost?', a: 'It depends on the tank size, the fuel, the venting and what your setup needs to meet code, so a price over the phone would be a guess. Send a photo of the label and we will talk it through.' });
    faq.push({ q: 'Do I need a licensed plumber?', a: 'Rules differ by state and by job. Ask any plumber for their license number and look it up with your state before you hire.' });
    if (hours.length) faq.push({ q: 'When are you open?', a: `${hours.map((h) => `${h.days}: ${h.time}`).join('. ')}.` });
    if (ctx.areas.length < 2) faq.push({ q: 'Where do you work?', a: 'Send us your ZIP code and we will tell you if we can come.' });

    // Prices: the template's rates live in site.config, which a lead does not have. Only the phone helper stays.
    ctx.write('src/content/price.ts', "import site from '../../site.config';\n/** Phone number that never breaks across two lines. */\nexport const phone = site.contact.phone.replace(/ /g, '\\u00a0');\n");
    ctx.write('src/content/jobs.ts', '/** Lead sites have no sample jobs. Their own photos are in site.extra.lead.work. */\nexport interface Job { slug: string; title: string; place: string; service: string; photo: string; summary: string; problem: string; did: string[]; care: string }\nexport const jobs: Job[] = [];\n');
    // Town pages: plain help that is true anywhere, for every confirmed town.
    const common = services.slice(0, 3).map((s) => s.slug);
    ctx.write('src/content/areas.ts', `/** Made by scripts/lead/plumbing.mjs for each confirmed town. */\nexport interface AreaInfo { photo: string; intro: string; water: string; gas: string; know: { t: string; d: string }; common: string[]; line: string }\nexport const areas: Record<string, AreaInfo> = ${JSON.stringify(Object.fromEntries(ctx.areas.map((a) => [a.slug, {
      photo: 'aerial', intro: a.note || `Leaks, clogs and water heater trouble in ${a.name}. Tell us what is going wrong and we will say when we can come.`,
      water: 'Your water bill names the provider and its number. Save it for a leak at the meter.', gas: 'The emergency line is on your gas bill. If you smell gas, leave first, then call 911 or that line.',
      know: { t: 'Tell us what you see', d: 'Where it is, what it is doing and whether the water is off. A photo helps, and we will tell you what we think it needs.' }, common, line }])), null, 1)};\n`);
    ctx.sub('src/content/finder.ts', "import site, { gas } from '../../site.config';", "import site from '../../site.config';");
    ctx.sub('src/content/finder.ts', '`From outside, call 911 or ${gas.utility} at ${gas.phone}.`', `'${GAS}.'`);
    ctx.sub('src/content/finder.ts', "'Go back in only when the utility says so. Call a plumber after that.'", "'Go back in only when the gas company or fire department says so. Call a plumber after that.'");

    // Stock photos of Arizona streets give way to a plain neighborhood.
    ctx.stock(`${ROOT}/templates/electrical`, 'aerial');
    for (const e of fs.readdirSync(`${ctx.dir}/public/photos`)) if (/^(homes|valley|sunset)-/.test(e)) fs.rmSync(`${ctx.dir}/public/photos/${e}`);

    // Layout: no gas utility, no promise in the footer, and the footer line in the shape lead-site.mjs looks for.
    const L = this.layout;
    ctx.sub(L, "import site, { gas } from '../../site.config';", "import site from '../../site.config';");
    ctx.sub(L, "image = '/photos/homes-1200.webp'", "image = '/photos/aerial-1200.webp'");
    ctx.sub(L, '  <div class="safety"><p class="wrap"><span>Smell gas? Leave first. Then call 911 or</span> <a href={`tel:${gas.tel}`}>{gas.utility}, {gas.phone}</a></p></div>\n', ''); // the studio, 2026-12-26: no gas bar on plumbing lead sites. The emergency page and the quote form keep the 911 steps.
    ctx.sub(L, 'Plumbing in {c.city} and nearby. The price is on paper before work starts.', 'Plumbing in {c.city}, {c.region} and nearby.');
    if (ctx.areas.length < 2) { ctx.sub(L, '<div><h2>Areas</h2><ul>{site.areas.map((a) => <li><a href={`/areas/${a.slug}/`}>{a.name}</a></li>)}</ul></div>', ''); ctx.sub(L, '<div class="foot-grid">', '<div class="foot-grid foot-3">'); }
    ctx.sub(L, '<li><a href="/about/">About and licensing</a></li>', '<li><a href="/about/">About us</a></li>');
    ctx.sub(L, '<div style="margin-top:36px" class="soft">{c.hours.map((h) => <p>{h.days}, {h.time}</p>)}{c.emergency && <p>{c.emergency}</p>}</div>', '{(c.hours.length > 0 || c.emergency) && <div style="margin-top:36px" class="soft">{c.hours.map((h) => <p>{h.days}, {h.time}</p>)}{c.emergency && <p>{c.emergency}</p>}</div>}');
    ctx.sub(L, '{site.demo && <strong>Sample site. The business, reviews and jobs are not real.</strong>}', '{site.demo && <p style="margin:0">Sample site.</p>}');

    // Home page.
    const I = 'src/pages/index.astro';
    ctx.sub(I, "import { priceOf, tripFee, hourly, afterRate, hasFlat } from '../content/price'; ", '');
    ctx.sub(I, "import Bill from '../components/Bill.astro'; ", '');
    ctx.sub(I, 'const x = site.extra!,', 'const work = ((site.extra as any).lead?.work ?? []).slice(0, (site.extra as any).lead?.work?.length >= 4 ? 4 : (site.extra as any).lead?.work?.length >= 2 ? 2 : 1); const x = site.extra!,');
    ctx.sub(I, 'Tap the room, get the next step, and see how the bill is built before you call.', 'Tap the room and get the next step before you call.');
    if (ctx.ownHero) { const top = brief.photos.find((p) => p.own && p.use?.includes('hero')); await ctx.photo('top', top, 2400); await ctx.crop('top-tall', ctx.ownHero, top.alt, 0.8, 'attention', 1000); ctx.sub(I, 'focus="58% 15%" focusPhone="50% 35%"', `focus="${top.focus ?? '50% 50%'}" focusPhone="${top.focusPhone ?? '50% 50%'}"`); }
    ctx.sub(I, 'what usually goes wrong and what it costs to fix.', 'what usually goes wrong and what to do first.');
    ctx.sub(I, /\r?\n  <section class="band ice" id="bill">[\s\S]*?<\/section>\r?\n/, '');
    ctx.sub(I, "<span class:list={['num', { soft: !hasFlat(s.slug) }]}>{priceOf(s.slug)}</span>", '');
    const jobsRe = /<section class="band ice"><div class="wrap">\r?\n    <div class="head"><h2>The kind of work we do<\/h2>[\s\S]*?<\/section>/;
    if (!ctx.work.length) ctx.sub(I, jobsRe, '');
    else if (ctx.work.length === 1) ctx.sub(I, jobsRe, '<section class="band ice"><div class="wrap work-one"><div class="head"><h2>Our work</h2><p class="lead">{work[0].title || work[0].alt}. A photo of our own.</p><a class="more" href="/work/">See our work</a></div><div class="pic"><Photo photos={photos} id={work[0].id} sizes="(max-width:900px) 100vw, 680px" /></div></div></section>\n  <style>.work-one{display:grid;gap:24px}.work-one .head{margin:0}.work-one .pic :global(img){width:100%;height:auto;max-height:520px;object-fit:cover}@media(min-width:900px){.work-one{grid-template-columns:5fr 7fr;gap:64px;align-items:center}}</style>');
    else ctx.sub(I, jobsRe, '<section class="band ice"><div class="wrap">\n    <div class="head"><h2>Our work</h2><p class="lead">Every photo here is our own work.</p></div>\n    <ul class="jobs">{work.map((w: any, i: number) => <li class={`j${i}`}><a href="/work/"><Photo photos={photos} id={w.id} sizes={i === 0 || i === 3 ? \'(max-width:700px) 100vw, 700px\' : \'(max-width:700px) 100vw, 500px\'} /><h3>{w.title || w.alt}</h3></a></li>)}</ul>\n    <a class="more" href="/work/">See all our work</a>\n  </div></section>');
    ctx.sub(I, /<ol class="steps" style="margin-top:32px"><li><div class="t"><h3>You hear the trip fee<\/h3>[\s\S]*?<\/ol><\/div>/, '<ol class="steps" style="margin-top:32px"><li><div class="t"><h3>Tell us what you see</h3><p class="soft">Call, or send the form. Where the water is, what the drain is doing and a photo of the heater label all help.</p></div></li><li><div class="t"><h3>We look, and show you</h3><p class="soft">You see the failed part, or a photo of it if it is behind a wall.</p></div></li><li><div class="t"><h3>We talk it through</h3><p class="soft">What needs fixing now, what can wait, and what the job will cost.</p></div></li><li><div class="t"><h3>Then we start</h3><p class="soft">When you say yes.</p></div></li></ol></div>');
    if (!f('credentials')) ctx.sub(I, '<h3>Check us before you hire us</h3>', '<h3>Check any plumber before you hire</h3>');
    ctx.sub(I, `<p class="soft">Look up any contractor's license number, ours included, before you let them in.</p><a class="more" href="/about/">About and licensing</a>`, `${f('credentials') ? `<p><strong>${f('credentials')}.</strong></p>` : ''}<p class="soft">Ask any plumber for their license number and look it up with your state before you let them in.</p><a class="more" href="/about/">About us</a>`);
    ctx.sub(I, 'no={`That ZIP is outside our usual area. Call ${phone} and we will tell you if we can come.`}', 'no={`We are not sure about that ZIP. Call ${phone} and we will tell you if we can come.`}');
    const revRe = /\r?\n  <section class="band"><div class="wrap">\r?\n    <div class="head"><h2>What customers say<\/h2>[\s\S]*?<\/section>\r?\n/;
    if (!ctx.reviews.length) ctx.sub(I, revRe, '\n');
    else {
      ctx.sub(I, '<div class="head"><h2>What customers say</h2>', '<div class="head"><h2>What customers say</h2>{site.extra?.google && <p><a class="more" href={site.extra.google} target="_blank" rel="noopener">Read them all on Google</a></p>}');
    }

    // The 3D house: no prices in the fixture notes.
    const H = 'src/components/HomeView.astro';
    ctx.sub(H, /import \{ priceOf, hasFlat, tripFee, hourly \} from '\.\.\/content\/price';\r?\nimport \{ rates \} from '\.\.\/\.\.\/site\.config';\r?\nconst price = [^\n]*/, "const price = (_: string) => 'Call or send a photo, and we will tell you what it needs.';");
    ctx.sub(H, 'what usually fails and what it costs.', 'what usually fails and what to do.', { optional: true });

    // The quote panel, the problem answers and the quote page.
    const Q = 'src/components/QuotePanel.astro';
    ctx.sub(Q, "import site, { gas } from '../../site.config'; import QuoteForm from '@core/components/QuoteForm.astro'; import { tripFee } from '../content/price';", "import site from '../../site.config'; import QuoteForm from '@core/components/QuoteForm.astro';");
    ctx.sub(Q, '<dl class="qp-facts"><div><dt>Trip fee</dt><dd class="num">{tripFee}</dd></div>{c.hours.map((h) => <div><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>', '{c.hours.length > 0 && <dl class="qp-facts">{c.hours.map((h) => <div><dt>{h.days}</dt><dd>{h.time}</dd></div>)}</dl>}');
    ctx.sub(Q, 'Leave the house, then call 911 or {gas.utility} at {gas.phone}.', 'Leave the house, then call 911 or your gas company.');
    ctx.sub('src/client/quote-extra.ts', 'That ZIP is outside our usual area. Send this anyway and we will tell you if we can come.', 'We are not sure about that ZIP. Send this anyway and we will tell you if we can come.');
    const A = 'src/components/Answer.astro';
    ctx.sub(A, " import { priceOf, tripFee, hasFlat } from '../content/price';", '');
    ctx.sub(A, /\s*<div><dt>\{hasFlat[\s\S]*?<div><dt>Trip fee<\/dt><dd class="num">\{tripFee\}<\/dd><\/div>/, '');
    ctx.remove('src/components/Bill.astro', 'src/components/FloorPlan.astro');
    ctx.sub('src/pages/problems.astro', 'how urgent it is, what to do now and how it is priced.', 'how urgent it is and what to do now.');
    const QP = 'src/pages/quote.astro';
    ctx.sub(QP, " import { tripFee } from '../content/price';", '');
    ctx.sub(QP, '<p class="soft">The visit costs {tripFee}. After-hours work costs more per hour, and we say so first.</p>', '<p class="soft">We look at the problem and show you what we find.</p>');
    ctx.sub(QP, '<h3>You get a written price</h3>', '<h3>You hear the price</h3>');

    // Services.
    const SI = 'src/pages/services/index.astro', SS = 'src/pages/services/[slug].astro';
    ctx.sub(SI, "import { priceOf, tripFee, hasFlat } from '../../content/price'; ", '');
    ctx.sub(SI, 'Worth a visit, a written price and a night to think about it.', 'Worth a visit, a clear price and a night to think about it.');
    ctx.sub(SI, 'See which jobs have a price range and which need a visit first.', 'See what each job involves and what to check first.');
    ctx.sub(SI, 'lead={`Every visit has one trip fee of ${tripFee}. Where a job can be priced without seeing it, the range is here. Where it cannot, we say so.`}', 'lead="Pick a job to see what is involved and what to check first."');
    ctx.sub(SI, '{groups.map((g, i) =>', '{groups.filter((g) => g.s.some((x) => site.services.some((s) => s.slug === x))).map((g, i) =>');
    ctx.sub(SI, "<p class:list={['num', hasFlat(s!.slug) ? 'yes' : 'soft']}>{priceOf(s!.slug)}</p>", '');
    ctx.sub(SI, '.grid a{display:grid;grid-template-columns:1fr auto;', '.grid a{display:grid;grid-template-columns:minmax(0,1fr);');
    ctx.sub(SS, " import { priceOf, tripFee, hourly, hasFlat, NOT_YET } from '../../content/price';", '');
    ctx.sub(SS, /\s*<dl class="num"><div><dt>\{hasFlat[\s\S]*?<\/dl>/, '');
    ctx.sub(SS, "<h3>{hasFlat(s.slug) ? 'What moves the price in that range' : 'What decides the price'}</h3>", '<h3>What decides the price</h3>');
    ctx.sub(SS, /<p class="soft">\{hasFlat\(s\.slug\)[\s\S]*?<a href="\/pricing\/">How we charge<\/a><\/p>/, '<p class="soft">Call or send a photo, and we will tell you what it needs.</p>');
    ctx.sub(SS, '{site.demo && <p class="soft">Sample job with a stock photo.</p>}', '');
    // Service copy: the template's policies (written prices, trip fee, keeping the video, hauling) are not this business's word.
    const T = 'src/content/services.ts', soft = (file, ...pairs) => pairs.forEach(([a, b]) => ctx.sub(file, a, b));
    soft(T,
      ['with the price range up front and the final price in writing.', 'with the price agreed before work starts.'],
      ["{ q: 'Does the drain range include the trip fee?', a: 'No. The trip fee is always shown on its own line, so you can see what each part costs.' }, ", ''],
      ['Leaks under sinks, in walls, under slabs and in the yard:', 'Leaks under sinks, in walls, in floors and in the yard:'],
      ['Patching and paint are only included if they are written on your price.', 'Patching and paint are only included if we agree them first.'],
      ['We can give you photos and a written description of what we found.', 'Photos of what was found help.'],
      ["{ t: 'Take the old one away', d: 'It is written on the price, along with any permit the city needs.' }", "{ t: 'The old tank and the permit', d: 'Ask what happens to the old tank, and whether your area needs a permit.' }"],
      ['We look first, then write it down.', 'We look first, then tell you.'],
      ['The work we do is on your written price. If the product', 'If the product'],
      ['Bundling small jobs means you pay one trip fee.', 'Bundling small jobs saves a second visit.'],
      ['See it on camera before you pay to dig. You keep the video, and you can take it to someone else for a second price.', 'See it on camera before you pay to dig. Ask to watch the video with us.'],
      ['Clear and watch, repair one section, or replace the line. Each one in writing.', 'Clear and watch, repair one section, or replace the line.'],
      ['Arizona 811 is called before any shovel goes in the ground.', 'Buried lines are marked through 811 before any digging.'],
      ['Both are common in US homes. Your price can show each one.', 'Both are common in US homes. Ask for a price on each.'],
      ['A silent leak wastes water day and night.', 'A silent leak wastes water all the time.'],
    );

    // About.
    const AB = 'src/pages/about.astro';
    ctx.sub(AB, " import { tripFee } from '../content/price';", '');
    ctx.sub(AB, 'lead={`${site.brand.name} works in ${site.areas.map((a) => a.name).slice(0, -1).join(\', \')} and ${site.areas.at(-1)!.name}.`}', `lead={${JSON.stringify(ctx.areas.length > 1 ? `${name} works in ${ctx.areas.map((a) => a.name).slice(0, -1).join(', ')} and ${ctx.areas.at(-1).name}.` : 'Plain answers about plumbing, and how to check any plumber before you hire one.')}}`);
    ctx.sub(AB, 'title="A plumber you can check"', 'title="About us"');
    ctx.sub(AB, 'title={`About and licensing | ${site.brand.name}`}', 'title={`About us | ${site.brand.name}`}');
    ctx.sub(AB, '>Why we work this way</h2>', story ? `>${name}</h2>` : '>How we work</h2>');
    const aboutPhoto = brief.photos.find((p) => p.own && p.use?.includes('about'));
    if (aboutPhoto) { await ctx.photo('about_own', aboutPhoto, 1600); ctx.sub(AB, 'id="bend"', 'id="about_own"'); }
    ctx.sub(AB, /<section class="band ice" id="license">[\s\S]*?<\/div><\/div><\/section>\n/, `<section class="band ice" id="license"><div class="wrap two"><div><h2>${f('credentials') ? 'License and insurance' : 'Check before you hire'}</h2><p class="lead" style="margin-top:18px">${f('credentials') ? `${f('credentials')}.` : 'Before you let anyone in, ask for their license number and check it. A good plumber will not mind.'}</p></div>
    <div><h3>How to check any plumber</h3><ol class="steps" style="margin-top:22px"><li><div class="t"><p>Ask for the license number. It should be on the quote too.</p></div></li><li><div class="t"><p>Look it up with your state's contractor license board. Check that the name matches and the status is active.</p></div></li><li><div class="t"><p>Ask for a certificate of insurance sent by the insurer, not a photo of one.</p></div></li></ol></div></div></section>\n`);
    ctx.sub(AB, "`Ours is ${tripFee}, and it is a separate line on the bill.`", "'Ask before anyone drives out, and whether it comes off the bill if you go ahead.'");
    ctx.sub(AB, 'how to check a plumbing license in ${site.contact.region}, and what to ask', 'and what to ask');

    // Emergency.
    const E = 'src/pages/emergency.astro';
    ctx.sub(E, "import site, { gas } from '../../site.config';", "import site from '../../site.config';");
    ctx.sub(E, " import { tripFee, afterRate } from '../content/price'; import { rates } from '../../site.config';", '');
    ctx.sub(E, '<p class="soft">911, or {gas.utility} at {gas.phone}, day or night. {gas.also}</p>', '<p class="soft">911, or the emergency line of your gas company. It is on your gas bill.</p>');
    ctx.sub(E, '<a class="btn line num" href={`tel:${gas.tel}`}>{gas.utility} {gas.phone}</a>', '');
    ctx.sub(E, 'Your city water department can shut it at the meter.', 'Your water company can shut it at the meter.');
    ctx.sub(E, /\n  <section class="band ice"><div class="wrap two"><h2>What it costs to come out late<\/h2>[\s\S]*?<\/section>/, '');

    // Areas, kept only for two towns or more.
    if (ctx.areas.length > 1) {
      const AS = 'src/pages/areas/[slug].astro', AI = 'src/pages/areas/index.astro';
      ctx.sub(AS, " import { tripFee, priceOf } from '../../content/price';", '');
      ctx.sub(AS, 'description={`Plumbing in ${a.name}: who to call for water and gas, ZIP codes covered, and a ${tripFee} trip fee told up front.`}', 'description={`Plumbing in ${a.name}, ${site.contact.region}: what to check first and how to reach us.`}');
      ctx.sub(AS, '<span class="soft num">{priceOf(s!.slug)}</span>', '');
      ctx.sub(AS, '<div><h2>ZIP codes</h2><ul class="zips num">{a.zips.map((z) => <li>{z}</li>)}</ul>', '<div>{a.zips.length > 0 && <><h2>ZIP codes</h2><ul class="zips num">{a.zips.map((z) => <li>{z}</li>)}</ul></>}');
      ctx.sub(AS, '<p class="soft" style="margin-top:26px">Also covered:', '<p class="soft" style={a.zips.length ? "margin-top:26px" : undefined}>Also covered:');
      ctx.sub(AI, 'id="valley"', 'id="aerial"');
      ctx.sub(AI, '<span class="soft num">{a.zips.length} ZIP codes</span>', '{a.zips.length > 0 && <span class="soft num">{a.zips.length} ZIP code{a.zips.length > 1 ? \'s\' : \'\'}</span>}');
      ctx.sub(AI, '{areas[a.slug]?.know.t ??', '{areas[a.slug]?.line ??');
      ctx.sub(AI, 'no={`That ZIP is outside our usual area. Call ${phone} and we will tell you if we can come.`}', 'no={`We are not sure about that ZIP. Call ${phone} and we will tell you if we can come.`}');
    }

    // Reviews: short extracts from Google, and the link.
    const R = 'src/pages/reviews.astro';
    ctx.sub(R, "lead={site.demo ? 'These are sample reviews. They show the layout and were not written by customers. A live site lists only real reviews with a link to each source.' : 'Every review here links to where it was first posted.'}", 'lead={`${site.trust.proof?.rating?.toFixed(1)} out of 5 on Google, from ${site.trust.proof?.count} reviews.`}');
    ctx.sub(R, '<section class="band"><div class="wrap"><ReviewCards', '{site.reviews.length > 0 && <section class="band"><div class="wrap"><ReviewCards');
    ctx.sub(R, 'items={site.reviews} /></div></section>', 'items={site.reviews} /></div></section>}');
    ctx.sub(R, /<section class="band ice"><div class="wrap two"><h2>How we handle reviews<\/h2>[\s\S]*?<\/section>/, '<section class="band ice"><div class="wrap two"><h2>Read them all</h2><div class="prose"><p>{site.reviews.length ? \'These are short extracts.\' : \'Customers have rated us on Google.\'} The full reviews are on Google.</p><p><a class="more" href={site.extra?.google} target="_blank" rel="noopener">See our reviews on Google</a></p></div></div></section>');

    // Terms, privacy, FAQ page.
    const TM = 'src/pages/terms.astro';
    ctx.sub(TM, 'These cover the website. The work itself is covered by your signed written price.', 'These cover the website. The work itself is covered by what you agree with us for that job.');
    ctx.sub(TM, /<h2 style="margin-top:0">Prices on this site<\/h2><p>[\s\S]*?<\/p>\s*<h2>The house plan/, '<h2 style="margin-top:0">The house plan');
    ctx.sub(TM, 'its price examples and its problem finder', 'its house plan and its problem finder');
    ctx.sub(TM, 'your gas utility or your city first', 'your gas company or your water company first');
    if (!f('email')) { ctx.sub(TM, '{phone}, <a href={`mailto:${c.email}`}>{c.email}</a>.', '{phone}.'); }
    ctx.sub('src/pages/privacy.astro', 'for the job, for warranty and for tax records', 'for the job and for tax records');
    for (const p of ['src/pages/privacy.astro', TM]) ctx.sub(p, 'Draft text for a sample site. Have a lawyer check it before launch.', 'Draft text. Have a lawyer check it before launch.');
    ctx.sub('src/pages/faq.astro', 'description="Gas smells, main shut-offs, trip fees, after-hours rates, water heaters and written prices, answered plainly."', 'description="Gas smells, main shut-offs, drains, water heaters and how to get a price, answered plainly."');

    // Their own work photos, or no work pages at all.
    ctx.remove('src/pages/work/[slug].astro');
    if (ctx.work.length) ctx.overlay('plumbing/work.astro', 'src/pages/work/index.astro');
    for (const p of brief.photos) for (const u of p.use ?? []) if (p.own && u.startsWith('service:')) { const s = services.find((s) => s.slug === u.slice(8)), id = `own_s_${u.slice(8).replace(/-/g, '_')}`; if (s) { await ctx.photo(id, p, 1600); s.image = id; } }

    // Sitemap: only the pages that exist.
    ctx.write('src/pages/sitemap.xml.ts', `import site from '../../site.config'; import { details } from '../content/services';
const paths = ['/', '/emergency/', '/services/', ...site.services.filter((s) => details[s.slug]).map((s) => \`/services/\${s.slug}/\`), '/problems/', ${ctx.work.length ? "'/work/', " : ''}${ctx.areas.length > 1 ? "'/areas/', ...site.areas.map((a) => `/areas/${a.slug}/`), " : ''}'/about/', ${rating && count ? "'/reviews/', " : ''}'/faq/', '/quote/', '/privacy/', '/terms/'];
export const GET = () => new Response(\`<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n\${paths.map((p) => \`<url><loc>\${site.url}\${p}</loc></url>\`).join('\\n')}\\n</urlset>\\n\`, { headers: { 'Content-Type': 'application/xml' } });
`);

    // Chat: the template's topics, without fees, written prices, slab claims or services they do not offer.
    const src = base.extra.chat, link = (t) => !t.link || !t.link.href.startsWith('/services/') || has(t.link.href.split('/')[2]);
    const chat = { step: src.step, urgent: src.urgent, topics: src.topics.filter((t) => link(t) && !/trip fee|written price|after hours\+charge/.test(t.words.join(' '))).map((t) => {
      const c = { ...t, words: t.words.filter((w) => w !== 'slab leak') }; delete c.job;
      if (c.answer) c.answer = c.answer.replace('We repair leaks under sinks, in walls, under the slab and out in the yard.', 'We find and repair leaks in sinks, walls, floors and yards.').replace('We fit new tankless heaters, swap from a tank, and descale them for hard water.', 'We fit new tankless heaters, swap from a tank, and descale them.');
      return c;
    }) };
    return { services, faq, quote, extra: x, nav: base.nav, estimator: undefined, chat };
  },
};
