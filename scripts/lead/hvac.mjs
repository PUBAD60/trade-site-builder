/**
 * HVAC leads: the hvac template without its prices, fees, estimator, financing, plan, 24-hour claims, areas, sample projects and Kansas City.
 * The 3D house, repair-or-replace advice and every safety stop stay. Pages that need new words are written once in scripts/lead/hvac/own (our files)
 * and scripts/lead/hvac/src (home, about, work, brand, service copy); both are copied over the site, so this adapter also builds with only the first.
 */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { heroCopy } from './hero-copy.mjs';
import { hsl } from './palette.mjs';

const HERE = fileURLToPath(new URL('./hvac/', import.meta.url));
const has = (p) => fs.existsSync(HERE + p);

/** What each service says on the services list and where its stock picture and group come from. No prices. */
const SERVICE = {
  'ac-repair': { short: 'Warm air, ice on the lines or an outdoor unit that will not start. A failed capacitor, dirty coil or low refrigerant is often behind it.', image: 'gauges', group: 'fix' },
  'heating-repair': { short: 'No heat, cold air from the vents or a furnace that keeps shutting off. A dirty flame sensor or a clogged filter is a common cause.', image: 'furnace', group: 'fix' },
  'ac-installation': { short: 'Repaired too often, or running on old refrigerant? A new outdoor unit and coil, matched to the ducts you have.', image: 'tech', group: 'replace' },
  'furnace-installation': { short: 'A new furnace sized to the house, with the venting, gas and airflow all part of the job.', image: 'basement', group: 'replace' },
  'heat-pumps': { short: 'One system that cools in summer and heats in winter, with or without gas backup.', image: 'heatpump', group: 'replace' },
  ductless: { short: 'Mini-splits for additions, sunrooms and houses that never had ducts.', image: 'head', group: 'replace' },
  maintenance: { short: 'A seasonal tune-up of the parts that wear out: capacitors, coils, filters and burners.', image: 'meter', group: 'care' },
  commercial: { short: 'Rooftop units, kitchen coolers, walk-in coolers and freezers.', image: 'gauges', group: 'commercial' },
};
const BUILDING = 'M4 21V9l8-5 8 5v12 M9 21v-6h6v6 M8 12h2 M14 12h2';

export default {
  base: 'hvac', layout: 'src/layouts/Base.astro', workRoute: '/work/',
  traces: ['Tandem Air', 'Kansas City', 'Brookside', 'Overland Park', 'Lee’s Summit', 'Two-Season Plan', 'Sample lender'],
  dropAlways: ['/pricing/', '/financing/', '/maintenance-plan/', '/areas/'],
  css: '',
  async build(ctx) {
    const { brief, base, f } = ctx, name = f('name'), city = f('city'), phone = f('phone');
    const x = structuredClone(base.extra), keys = brief.services.map((s) => s.key), has_ = (k) => keys.includes(k);

    // Services: only the ones the brief lists, in the brief's order, with the brief's names. No price field.
    const services = brief.services.filter((s) => SERVICE[s.key]).map((s) => ({ slug: s.key, name: s.name, ...SERVICE[s.key] }));
    if (services.length < 2) throw new Error('brief.json needs at least two services with a known key. Keys: ' + Object.keys(SERVICE).join(', '));

    // The quote form. The first step is `need`; `commercial` replaces `air`. Gas and CO stops stay word for word.
    const quote = JSON.parse(JSON.stringify(base.quote).replaceAll('Tandem Air', name)), by = (id) => quote.steps.find((s) => s.id === id);
    const need = by('need');
    need.options = need.options.filter((o) => (o.value === 'air' ? false : o.value === 'new' ? services.some((s) => s.group === 'replace') : o.value === 'maintenance' ? has_('maintenance') : true));
    if (has_('commercial')) need.options.splice(need.options.findIndex((o) => o.value === 'repair'), 0, { value: 'commercial', label: 'Commercial or walk-in cooler', hint: 'Rooftop unit, cooler or freezer' });
    quote.steps = quote.steps.filter((s) => !['tier', 'air'].includes(s.id));
    const show = (id, list) => { const s = by(id); if (s?.showIf?.need) s.showIf.need = list; };
    if (has_('commercial')) {
      show('soon', [...by('soon').showIf.need, 'commercial']);
      quote.steps.splice(quote.steps.findIndex((s) => s.id === 'running'), 0, { id: 'commercial', question: 'What needs work?', type: 'choice', showIf: { need: ['commercial'] }, options: [{ value: 'rooftop', label: 'A rooftop unit' }, { value: 'cooler', label: 'A walk-in cooler or freezer' }, { value: 'other', label: 'Something else' }] });
      const ph = by('photo'); ph.showIf.need = [...ph.showIf.need, 'commercial'];
    }
    show('window', ['maintenance']);
    by('size').hint = 'A rough idea is fine. We look at the house before we choose equipment.';
    quote.success = { title: 'Thanks. That is everything we need.', body: 'We will call to confirm. If it gets worse before then, call us.' };

    // Home page numbers, hero, picker and facts: only what is true. No prices, fees, hours claims or years.
    const rating = f('rating'), count = f('reviewCount'), hours = [].concat(f('hours') || []);
    const picker = x.picker.filter((q) => q.job !== 'air' && (q.job !== 'maintenance' || has_('maintenance')) && (q.job !== 'new' || services.some((s) => s.group === 'replace')));
    if (has_('commercial')) picker.push({ job: 'commercial', label: 'Commercial or cooler', icon: BUILDING });
    const facts = [];
    if (rating && count) facts.push({ icon: 'google', title: `${Number(rating).toFixed(1)} on Google`, text: `from ${count} reviews`, href: '/reviews/' });
    if (f('credentials')) facts.push({ icon: 'paper', title: f('credentials'), text: `${city}, ${f('region')}`, href: '/about/' });
    else if (f('street')) facts.push({ icon: 'paper', title: `Based in ${city}`, text: f('street'), href: '/contact/' });
    if (hours[0]) facts.push({ icon: 'clock', title: hours[0].days, text: hours[0].time });
    facts.push({ icon: 'phone', title: phone, text: 'Call and tell us what is wrong' });
    for (const k of ['fees', 'plan', 'financing', 'rebates', 'repairs', 'tiers']) delete x[k];
    x.emergencyQuote = JSON.parse(JSON.stringify(x.emergencyQuote).replaceAll('Tandem Air', name));
    Object.assign(x.emergencyQuote, { submitLabel: 'Send my request', success: { title: 'We have your request.', body: 'If you can, call us now. It is faster.' } });
    Object.assign(x, {
      picker, facts, year: new Date().getFullYear(),
      hero: { title: brief.heroTitle || heroCopy('hvac', city, []).title, text: brief.heroText || heroCopy('hvac', city, []).text },
      lead: {
        logoHasName: Boolean(brief.logoHasName), closeTitle: brief.closeTitle || '', slogan: f('slogan') || '', credentials: f('credentials') || '', story: f('story') || '', logoFull: '/logo-full.png', mark: '/mark.png',
        rating: rating ? Number(rating) : 0, reviewCount: count ? Number(count) : 0, maps: f('maps') || '', street: f('street') || '', postal: f('postal') || '',
        markSplit: Boolean(brief.markSplit), // the logo is a mark with a cooling half and a heating half
        work: ctx.work.map((w) => ({ id: w.id, title: w.title, alt: w.alt })),
      },
    });

    // Questions: advice that is true for any house. No prices, fees, warranty, permit or utility claims.
    const faq = base.faq.filter((q) => /AC running|furnace blowing|filter|R-410A/i.test(q.q));
    faq.unshift({ q: 'How do I get a price?', a: `Call ${phone} or send the form with what is going on. A repair or a new system depends on the equipment and the house, so we want to hear the details or see it before we give a figure.` });
    faq.splice(4, 0, { q: 'Should I repair or replace?', a: 'Age, the size of the repair and how often it has failed matter most. Ask for both options in writing so you can compare them, and get a second opinion if the bill is big.' });
    faq.splice(5, 0, { q: 'What size system do I need?', a: 'It depends on the house: insulation, windows, sun and ducts, not only square feet. A load calculation gives the real number. An oversized unit switches on and off too often and dries the air badly.' });
    faq.push({ q: 'What should I ask anyone who quotes a new system?', a: 'Ask for the equipment make and model, whether a load calculation was done, what is included (taking away the old system, the permit if one is needed, start-up readings) and the warranty terms in writing.' });
    faq.push({ q: 'What do I do if I smell gas or a carbon monoxide alarm goes off?', a: 'Get everyone outside first. Do not flip switches or light anything. Once you are well away, call 911 or your gas company from outside. Do not go back in to look for the cause.' });
    faq.push({ q: 'Is it safe to heat my home with a gas oven?', a: 'No. A gas oven can fill a room with carbon monoxide. Use electric heaters plugged straight into the wall, one to an outlet, and keep them clear of anything that burns.' });
    if (has_('commercial')) faq.push({ q: 'Do you work on rooftop units and walk-in coolers?', a: 'Yes. We work on commercial cooling, including rooftop units and kitchen refrigeration such as walk-in coolers and freezers. If a cooler has stopped, call.' });
    if (hours.length) faq.push({ q: 'When are you open?', a: `${hours.map((h) => `${h.days}: ${h.time}`).join('. ')}.` });
    faq.push({ q: 'Where do you work?', a: 'Put your ZIP code in the form and we will confirm we cover it. Outside the usual area, ask anyway.' });

    // Pages and parts that carry the demo's prices, fees, plan, financing or areas go; the rest is edited in place.
    ctx.remove('src/pages/pricing.astro', 'src/pages/financing.astro', 'src/pages/maintenance-plan.astro', 'src/pages/areas', 'src/pages/work/[slug].astro',
      'src/components/Financing.astro', 'src/components/Range.astro', 'src/components/RepairSheet.astro', 'src/content/financing.ts');

    // Layout: our brand component, plain links, no prices.
    const L = 'src/layouts/Base.astro';
    ctx.sub('src/pages/index.astro', ' areaBase="/areas/" note="note"', '');
    ctx.sub(L, "import Brand from '@core/components/Brand.astro';", "import LeadBrand from '../components/LeadBrand.astro';");
    ctx.sub(L, '<Brand site={site} onDark />', '<LeadBrand onDark />');
    ctx.sub(L, '<Brand site={site} />', '<LeadBrand />');
    ctx.sub(L, '<a href="/maintenance-plan/">Maintenance plan</a><a href="/areas/">Service areas</a>', '');
    ctx.sub(L, 'Prices and planning', 'Plan ahead');
    ctx.sub(L, '<li><a href="/pricing/">Pricing</a></li>', '');
    ctx.sub(L, '<li><a href="/maintenance-plan/">Maintenance plan</a></li><li><a href="/financing/">Financing and rebates</a></li>', '');
    ctx.sub(L, '<li><a href="/areas/">Areas</a></li>', '');
    ctx.sub(L, 'Urgent repair', 'Urgent help');

    // The 3D house: no prices, no ranges. Its buttons open the quote form with the system filled in.
    const E = 'src/components/Explorer.astro';
    ctx.sub(E, "import { estimate, usd } from '@core/lib/estimate';\n", '', { optional: true });
    ctx.sub(E, /import \{ estimate, usd \} from '@core\/lib\/estimate';\r?\n/, '', { optional: true });
    ctx.sub(E, /const range = \(id: string\) => \{[^\n]*\n/, '');
    ctx.sub(E, /const unit = site\.estimator![^\n]*\n/, '');
    ctx.sub(E, /\{p\.price && <p><strong>Cost\.<\/strong> \{p\.price\}<\/p>\}/, '');
    ctx.sub(E, /<div class="ex-price"><p class="muted small">[\s\S]*?Price this system<\/a><\/div>/, '<div class="ex-price"><a class="btn" data-use={s.id} href={`/quote/?need=new&interest=${s.id}`}>Ask about this system</a></div>');
    // A brand color for cooled air (brief.coolAir). Its pictures are made once by scripts/lead/hvac-pictures.mjs and kept in photos-raw/house.
    if (/^#[0-9a-f]{6}$/i.test(brief.coolAir ?? '')) { ctx.sub(E, '.cool{--c:var(--primary)}', `.cool{--c:${brief.coolAir}}`); ctx.sub(E, "cool: c('--primary')", `cool: '${brief.coolAir}'`); }
    // Otherwise warm air stays a warm color and cool air a cool one, whatever the brand color is.
    else if (f('brandColor')) { const h = hsl(f('brandColor'))[0], cold = h > 160 && h < 290; if (cold) { ctx.sub(E, '.warm{--c:var(--accent)}', '.warm{--c:#e0662f}'); ctx.sub(E, "warm: c('--accent')", "warm: '#e0662f'"); } else { ctx.sub(E, '.cool{--c:var(--primary)}', '.cool{--c:#4c93d8}'); ctx.sub(E, "cool: c('--primary')", "cool: '#4c93d8'"); } }
    if (fs.existsSync(`${ctx.dir}/photos-raw/house`)) fs.cpSync(`${ctx.dir}/photos-raw/house`, `${ctx.dir}/public/house`, { recursive: true });
    const SY = 'src/content/systems.ts';
    ctx.sub(SY, "import { usd } from '@core/lib/estimate';", 'const usd = (_n: number) => \'\';');
    ctx.sub(SY, /const rep = \(id: string\) => \{[^\n]*\n/, "const rep = (_id: string) => '';\n");
    ctx.sub(SY, /const ductAdd = [^\n]*\n/, 'const ductAdd = 0;\n');
    ctx.sub(SY, /site\.estimator!/g, "({ jobs: [{ id: 'ductless', unit: { perLow: 0, perHigh: 0 } }] } as any)");

    // Quote panel: the ZIP note does not turn anyone away.
    ctx.sub('src/components/QuotePanel.astro', '${v} is outside our usual area. Send the request anyway and we will tell you honestly if we can help.', 'We will confirm we cover ${v}. Send the request and we will tell you honestly if we can help.');
    ctx.sub('src/components/QuotePanel.astro', 'const zips = Object.fromEntries(base.areas.flatMap((a) => a.zips.map((z) => [z, a.name])));', 'const zips = Object.fromEntries((base.areas ?? []).flatMap((a) => a.zips.map((z) => [z, a.name])));');

    // Services pages: no price tables, no price blocks, no promised quotes.
    const SL = 'src/pages/services/[slug].astro';
    ctx.sub(SL, '{p.blocks.map((b, i) => (', "{p.blocks.filter((b: any) => b.type !== 'prices' && b.type !== 'price').map((b: any, i: number) => (");
    ctx.sub(SL, /\{install \? <Close title="Three options, one written page\." text="Quotes for new systems are free\. So is saying no\." cta=\{p\.cta\} \/> : <Close cta=\{p\.cta\} \/>\}/, '<Close cta={p.cta} />');

    // Repair or replace: advice only. Question two asks what the repair is, not what it costs.
    const R = 'src/pages/repair-or-replace.astro';
    ctx.sub(R, "['What does the repair cost?', 'A small part', 'A few hundred dollars or more', 'Compressor or coil', 'Cracked heat exchanger']", "['What is the repair?', 'A small part', 'A major part, such as a motor or a control board', 'Compressor or coil', 'Cracked heat exchanger']");
    ctx.sub(R, ' Ours are good for 30 days', '');
    ctx.sub(R, 'plenty of 16-year-old furnaces test fine', 'plenty of furnaces past 15 years test fine');
    ctx.sub(R, 'For anything over a few thousand dollars, it is worth another visit fee. Ask each company for the readings, the reason and the price in writing.', 'For a big repair or a new system, a second opinion is worth having. Ask each company for the readings, the reason and the price in writing.');
    ctx.sub(R, '<Close title="Want both prices side by side?" text="We write down the repair and the replacement on the same page." />', '<Close title="Want both options side by side?" text="Tell us what it is doing and how old it is. Ask for the repair and the replacement in writing." />');
    ctx.sub(R, "'/services/ducts-air-quality/', 'About ducts'", "'/quote/?need=repair', 'Ask about it'");
    ctx.sub(R, /On a furnace this young the part may still be under warranty\./, 'On a furnace this young the maker’s warranty may still cover the part.');
    ctx.sub(R, "'/emergency/', 'Get someone out'", "'/emergency/', 'Urgent help'");
    ctx.sub('src/pages/privacy.astro', ', and a lender if you apply for financing', '', { optional: true });
    ctx.sub('src/pages/privacy.astro', /,? and a lender if you apply for financing/, '', { optional: true });

    // Sitemap: only the pages that exist.
    ctx.write('src/pages/sitemap.xml.ts', `import site from '../../site.config';
const pages = ['', 'services', ...site.services.map((s) => \`services/\${s.slug}\`), 'emergency', 'new-system', 'repair-or-replace', ...(site.extra.lead.work.length ? ['work'] : []), 'about', ...(site.extra.lead.reviewCount ? ['reviews'] : []), 'faq', 'contact', 'quote', 'privacy', 'terms', 'sms-terms'];
export const GET = () => new Response(\`<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n\${pages.map((p) => \`<url><loc>\${site.url}/\${p ? \`\${p}/\` : ''}</loc></url>\`).join('\\n')}\\n</urlset>\\n\`, { headers: { 'content-type': 'application/xml' } });
`);

    // Our pages, then the ones from the other builders on top, then the photos.
    ctx.overlay('hvac/own/src', 'src');
    if (has('src')) ctx.overlay('hvac/src', 'src');

    // Hero, the About photo and one own photo per service (`service:<slug>` in the brief's photo use).
    const top = brief.photos.find((p) => p.own && p.use?.includes('hero'));
    if (ctx.ownHero && top) await ctx.photo('hero', top, 2400);
    const tall = brief.photos.find((p) => p.own && p.use?.includes('hero-tall')); if (tall) await ctx.photo('hero-tall', tall, 1200);
    const about = brief.photos.find((p) => p.own && p.use?.includes('about'));
    if (about) { await ctx.photo('about_own', about, 1600); x.lead.about = { id: 'about_own', alt: about.alt }; }
    for (const p of brief.photos) for (const u of p.use ?? []) if (p.own && u.startsWith('service:')) {
      const s = services.find((s) => s.slug === u.slice(8)), id = `own_s_${u.slice(8).replace(/-/g, '_')}`;
      if (s) { await ctx.photo(id, p, 1600); s.image = id; }
    }
    if (!services.some((s) => s.image === 'own_s_commercial') && ctx.work.length) { const w = ctx.work.find((w) => /rooftop|cooler/.test(w.id)); if (w && services.find((s) => s.slug === 'commercial')) services.find((s) => s.slug === 'commercial').image = w.id; }

    // Public files for the brand component: the mark (about 44 px high in the header) and the full logo.
    const pub = (file, to, max) => (file && fs.existsSync(`${ctx.dir}/${file}`) ? sharp(`${ctx.dir}/${file}`).resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true }).png({ palette: true, quality: 90 }).toFile(`${ctx.dir}/public/${to}`) : null);
    await pub(f('logo'), 'mark.png', 720);
    await pub(f('logoFull'), 'logo-full.png', 1200);
    if (!fs.existsSync(`${ctx.dir}/public/logo-full.png`)) x.lead.logoFull = '';
    if (!fs.existsSync(`${ctx.dir}/public/mark.png`)) x.lead.mark = '';

    return { services, faq, quote, extra: x, nav: base.nav.filter((n) => n.href !== '/pricing/'), estimator: undefined, chat: null };
  },
};
