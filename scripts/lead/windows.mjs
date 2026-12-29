/**
 * Window and door leads: the windows template without its prices, estimator, minimum charge, quote promises, lead times, warranty, sample clients,
 * sample jobs, sample reviews and Minneapolis pages. The 3D wall, the window drawings and the general advice stay.
 *
 * Service keys (scripts/lead/services.mjs) become template pages like this:
 *   window-replacement  -> double-hung, casement-awning, sliding and picture (the styles nearly every replacement firm fits)
 *   double-hung, casement-awning, sliding, picture, bay-bow -> that one style page (bay and bow only when named, as they need structural work)
 *   patio-doors -> patio, entry-doors -> entry
 *   window-repair -> a service with no page of its own: it links to /repair-or-replace/ and turns on the repair questions in the form
 * Pages for a part of the trade the business does not do are left out (doors, the planner and how-it-works, repair or replace).
 * The home, about, how-it-works, own-work and town pages are written once in scripts/lead/windows/src and copied over the site.
 */
import { heroCopy } from './hero-copy.mjs';
const STYLES = ['double-hung', 'casement-awning', 'sliding', 'picture', 'bay-bow'];
const MAP = { 'window-replacement': ['double-hung', 'casement-awning', 'sliding', 'picture'], 'patio-doors': ['patio'], 'entry-doors': ['entry'], 'window-repair': ['window-repair'], ...Object.fromEntries(STYLES.map((s) => [s, [s]])) };
const REPAIR = { slug: 'window-repair', group: 'repair', name: 'Window repair', short: 'Foggy glass, a sash that drops, a crank that spins or a lock that misses. Often one part has failed, not the whole window.', photo: 'tools' };

/** Sentences in the template's service pages that are the sample company's own promises or local to Minneapolis. [slug, field path, new text] */
const EDIT = [
  ['double-hung', 'detail.0.p', 'On a single-hung, only the bottom sash moves. It costs a little less, and suits ground-floor windows you can wash from outside.'],
  ['double-hung', 'faq.1.a', 'An insert sits inside the old frame, so you lose some glass on each side. Ask for the exact glass size before you decide.'],
  ['casement-awning', 'detail.0.p', 'Usually so the open sash catches the breeze and clears the tap or the lamp. Ask for the hinge side to be marked on the quote, so there is no doubt.'],
  ['casement-awning', 'detail.2.p', 'A casement opens almost its whole width, which helps a bedroom meet escape-size rules. The local inspector has the last word, so check before you order.'],
  ['sliding', 'suits.0', 'Wide bedroom openings in single-story and split-level homes'],
  ['sliding', 'faq.0.a', 'Often it needs a clean track and new rollers. That is worth checking before you replace it.'],
  ['picture', 'detail.0.p', 'Past a certain size the glass is thicker and takes more people to carry. That is why the price varies so much with size.'],
  ['picture', 'detail.1.p', 'Large panes near the floor, a door or a tub often have to be tempered. It should be on the quote as its own line when the code calls for it.'],
  ['picture', 'detail.2.p', 'Low-E coatings differ. A shaded north wall and a hot west wall may need different glass, so say which way each opening faces.'],
  ['picture', 'faq.0.a', 'If the wall allows. What carries the load above has to be checked before the opening changes.'],
  ['bay-bow', 'detail.2', { h: 'Priced at the measure', p: 'Size, projection, roof and support all change the cost, so the price is set once the opening has been measured.' }],
  ['patio', 'think.0', 'Hinged doors that open out where snow or leaves pile up'],
  ['patio', 'detail.0.p', 'A sloped pan below the door lets any water that gets in run back out. It is the part you never see and the part that fails most.'],
  ['patio', 'detail.1.p', 'Stand inside and point to where you walk out. That is the side that should move. Quotes often write it as seen from outside, so check it.'],
  ['entry', 'intro', 'Door, frame, threshold and weatherstrip are best changed together. A new door in a twisted old frame will stick within a year.'],
  ['entry', 'detail.1', { h: 'What changes the price', p: 'Glass, hardware, sidelights and any frame repair. Doors vary more than windows, so the price is set after the measure.' }],
  ['entry', 'faq.0.a', 'It depends on the frame. A straightforward swap usually takes a few hours.'],
  ['entry', 'detail.2.p', 'Say if you want to keep your keys. A new lock can often be re-keyed to match the back door.'],
];
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
const set = (o, path, v) => { const k = path.split('.'), last = k.pop(); const t = k.reduce((a, b) => a[b], o); t[last] = v; };

export default {
  base: 'windows', layout: 'src/layouts/Page.astro', workRoute: '/our-work/',
  traces: ['Clearsill', 'Lakeside Lofts', 'Birchline Homes', 'Elm Street Inn', 'Nokota School', 'Longfellow', 'Hill district', 'Twin Cities', 'Minnesota', 'Sample customer', 'ramblers', 'crew visit'],
  dropAlways: ['/prices/', '/warranty/'],
  css: '',
  async build(ctx) {
    const { brief, base, f } = ctx, name = f('name'), city = f('city'), phone = f('phone');
    const { chat: chat0, ...extra0 } = base.extra, { serviceHref, ...chat1 } = chat0, x = structuredClone(extra0);
    const own = (u) => brief.photos.find((p) => p.own && p.use?.includes(u));

    // Services: every key the brief names, turned into template pages, in the brief's order.
    const slugs = [];
    for (const s of brief.services) for (const t of MAP[s.key] ?? []) if (!slugs.includes(t)) slugs.push(t);
    if (!slugs.length) throw new Error('brief.json needs at least one service with a known key. Keys: ' + Object.keys(MAP).join(', '));
    const services = slugs.map((slug) => {
      if (slug === 'window-repair') return { ...REPAIR, name: brief.services.find((s) => s.key === 'window-repair')?.name || REPAIR.name };
      const s = structuredClone(base.services.find((y) => y.slug === slug)); delete s.job; delete s.startsAt; return s;
    });
    for (const [slug, path, v] of EDIT) { const s = services.find((y) => y.slug === slug); if (s) set(s, path, v); }
    const patio = services.find((s) => s.slug === 'patio'); if (patio) patio.faq = patio.faq.filter((q) => !/range/i.test(q.q));
    const win = services.filter((s) => s.group === 'windows'), doors = services.filter((s) => s.group === 'doors'), repair = slugs.includes('window-repair');
    const has = (slug) => slugs.includes(slug);

    // Their own photos: one per service when tagged service:<key or slug>, the top of the page, the about page and the towns.
    for (const p of brief.photos.filter((p) => p.own)) for (const u of p.use ?? []) if (u.startsWith('service:')) {
      const k = u.slice(8), s = services.find((y) => y.slug === k) ?? services.find((y) => (MAP[k] ?? []).includes(y.slug));
      if (s && !s.ownPhoto) { const id = `own_s_${s.slug.replace(/-/g, '_')}`; await ctx.photo(id, p, 1600); s.photo = id; s.ownPhoto = true; }
    }
    for (const s of services) delete s.ownPhoto;
    const top = own('hero'), about = own('about'), area = own('area');
    if (ctx.ownHero) await ctx.photo('ownhero', top, 2400);
    if (about) await ctx.photo('ownabout', about, 1600);
    if (area) await ctx.photo('ownarea', area, 1600);

    // The quote form: only the jobs they do. The sample name in the text consent becomes theirs.
    const quote = structuredClone(base.quote), step = quote.steps.find((s) => s.id === 'job');
    const jobs = [...(win.length ? ['replace'] : []), ...(doors.length ? ['doors'] : []), ...(win.length && doors.length ? ['both'] : []), ...(repair ? ['repair', 'broken', 'fog', 'draft', 'stuck'] : [])];
    step.options = step.options.filter((o) => jobs.includes(o.value));
    quote.success.body = 'We will call or email you back to talk it through.';
    quote.smsConsent = `${name} may text me about this request. Message and data rates may apply. Reply STOP to opt out. This is not needed to get a quote.`;
    const built = quote.steps.find((s) => s.id === 'built'); built.hint = 'Older paint can contain lead. If so, federal rules set out how the work must be done.';
    const styles = quote.steps.find((s) => s.id === 'styles'), fits = { casement: 'casement-awning', awning: 'casement-awning' };
    styles.options = styles.options.filter((o) => o.value === 'unsure' || has(fits[o.value] ?? o.value));
    const door = quote.steps.find((s) => s.id === 'door'); door.options = door.options.filter((o) => (o.value === 'entry' ? has('entry') : o.value !== 'storm' && has('patio')));
    if (!door.options.length) quote.steps = quote.steps.filter((s) => s !== door);

    // Questions: the template's general ones, without prices, lead times, minimums or the sample company's own promises.
    const Q = (start) => structuredClone(base.faq.find((q) => q.q.startsWith(start)));
    const faq = [
      win.length && { ...Q('Insert or full-frame'), a: 'If the old frame is dry, square and solid, an insert fits inside it and keeps your trim. If there is rot, water damage or a frame that has moved, the whole unit has to come out. A probe and a level at the measure show which it is.' },
      Q('Why is there fog'),
      repair && Q('Can you replace just the glass'),
      repair && { q: 'My window will not stay up. Is it finished?', a: 'Usually not. On older windows a cord has snapped, and on newer ones the balance has worn out. Both are ordinary parts.' },
      { q: 'How do I get a price?', a: `Call ${phone} or send the form. ${repair ? 'A photo of the window helps us answer sooner.' : 'Tell us how many windows or doors, and which rooms.'}` },
      win.length && { ...Q('Can I stay home'), a: 'Usually, yes. Windows are normally changed one room at a time, so only one opening is out at once. Keep children and pets out of that room until it is cleaned up.' },
      win.length && { ...Q('Vinyl, fiberglass or wood'), a: Q('Vinyl, fiberglass or wood').a.replace('We will quote more than one if you want to compare.', 'Ask for more than one in your quote if you want to compare.') },
      win.length && Q('What do U-factor'),
      (win.length || doors.length) && { ...Q('What deposit is due'), a: 'Ask for the deposit to be written on the quote before you sign. Many sales made in your home come with a three-business-day right to cancel under federal rules. Your contract explains how to use it.' },
      ctx.areas.length < 2 && { q: 'Where do you work?', a: `We are based in ${city}. Send us your ZIP code and we will tell you if we can come.` },
    ].filter(Boolean);

    // The chat: the template's topics that are still true. lead-site.mjs drops the ones about prices, warranty and pages that are gone.
    const chat = structuredClone(chat1);
    chat.quick = ['Insert or full-frame: which do I need?', 'Why is there fog between the panes?', 'How do I get a price?'];
    for (const t of chat.topics) if (t.job === 'repair' && t.answer) t.answer = 'Tell us what the window is doing. Sticking, drafts, a lock that will not catch and cracked glass are often a part, not a whole window.';
    chat.topics.unshift({ words: ['cost', 'price', 'how much', 'quote', 'estimate'], faq: 'How do I get a price' });

    // Words for the pages, from the facts in the brief only.
    const what = win.length && doors.length ? 'Windows and doors' : win.length ? 'Replacement windows' : doors.length ? 'Patio and entry doors' : 'Window repair';
    const tel = `tel:+1${phone.replace(/\D/g, '')}`, rating = f('rating'), count = f('reviewCount');
    const facts = [
      f('since') && { icon: 'clock', title: `Since ${f('since')}`, text: `based in ${city}` },
      rating && count && { icon: 'google', title: `${Number(rating).toFixed(1)} on Google`, text: `from ${count} reviews`, href: '/reviews/' },
      f('credentials') && { icon: 'shield', title: f('credentials').split(',')[0], text: f('credentials').split(',').slice(1).join(' and').trim() || `${city}, ${f('region')}` },
      { icon: 'pin', title: `Based in ${city}`, text: [f('street'), f('postal')].filter(Boolean).join(', ') || f('region') },
      { icon: 'phone', title: 'Call us', text: phone, href: tel },
      { icon: 'tool', title: what, text: cap(brief.services.filter((s) => s.confirmed).map((s) => s.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')) || 'for homes' },
    ].filter(Boolean).slice(0, 4);
    const row = [['double-hung', 'double-hung', 'Double-hung'], ['casement', 'casement-awning', 'Casement'], ['awning', 'casement-awning', 'Awning'], ['sliding', 'sliding', 'Sliding'], ['picture', 'picture', 'Picture'], ['bay-bow', 'bay-bow', 'Bay and bow']]
      .filter(([, s]) => has(s)).map(([k, s, n]) => [k, s, n, { 'double-hung': 'The lower sash slides up', casement: 'Hinged at the side, cranks out', awning: 'Hinged at the top, tilts out', sliding: 'One sash slides sideways', picture: 'Fixed glass, all view', 'bay-bow': 'Steps out from the wall' }[k]]);
    const story = (f('story') || '').split(/\n+/).map((p) => p.trim()).filter(Boolean);
    if (!story.length) story.push(...(win.length || repair
      ? ['A new window only works as well as the opening it goes into. So the frame, the sill and the trim need a look before anyone picks a style.', 'Tell us which rooms are cold, which windows stick and where you see fog. That says a lot about what has to change and what can stay.']
      : ['A new door only works as well as the opening it goes into. So the threshold and the frame need a look before anyone picks a style.', 'Tell us where it sticks, where you feel a draft and if water gets in. That says a lot about what has to change and what can stay.']));
    const hero = heroCopy('windows', city, brief.services.map((s) => s.key));
    const papers = [f('since') && ['In business since', String(f('since'))], f('credentials') && ['Cover', f('credentials')], rating && count && ['On Google', `${Number(rating).toFixed(1)} from ${count} reviews`], f('street') && ['Based at', [f('street'), `${city}, ${f('region')} ${f('postal') ?? ''}`.trim()].join(', ')]].filter(Boolean);

    for (const k of ['quoteValidDays', 'projectMinimum', 'leadTime', 'glassUnit', 'chat']) delete x[k];
    Object.assign(x, {
      projects: [], story: '', leadSafeCertificate: '', financing: null, showroom: null, year: new Date().getFullYear(),
      areaDetails: Object.fromEntries(ctx.areas.map((a) => [a.slug, {
        title: `What to check before you change a ${win.length || repair ? 'window' : 'door'}.`,
        body: [`Note ${win.length || repair ? 'which windows are drafty, foggy or hard to open, and which way they face' : 'where the door sticks, and where you feel a draft'}. Call or send a photo, and we will tell you what we think it takes to put right.`],
        check: ['Paint in homes built before 1978 may contain lead, so plan for lead-safe work', 'Homes in a historic district may need approval before the front windows change', 'Measure the glass, not only the frame: a thick replacement frame makes the glass smaller'],
      }])),
      lead: {
        work: ctx.work, facts, row, repair, what, repairHref: '/repair-or-replace/', workHref: '/our-work/', logoHasName: Boolean(brief.logoHasName),
        picks: [['replace', 'New windows'], ['doors', 'New door'], ['both', 'Windows and doors'], ['fog', 'Foggy glass'], ['draft', 'Drafty window'], ['stuck', 'Stuck or slipping'], ['broken', 'Broken glass'], ['repair', 'Other repair']].filter(([v]) => jobs.includes(v)),
        title: f('headline') || hero.title,
        text: f('intro') || hero.text,
        description: `${what} in ${city}, ${f('region')}. Call ${phone} or tell us about the job online.`,
        hero: ctx.ownHero ? 'ownhero' : 'greatroom', focus: ctx.ownHero ? top.focus ?? '50% 50%' : '50% 34%', focusPhone: ctx.ownHero ? top.focusPhone ?? '50% 50%' : '50% 38%',
        servicesLead: 'Start with the one that sticks, leaks or lets the cold in. See where each type suits and what to check first.',
        close: win.length ? 'Which window bothers you most?' : repair ? 'Tell us what the window is doing.' : 'Tell us what the door is doing.',
        tagline: `${what}, based in ${city}, ${f('region')}.`,
        foot: doors.length ? 'Doors and planning' : win.length ? 'Planning' : 'Help',
        story, papers, aboutPhoto: about ? 'ownabout' : 'bigroom', reachPhoto: 'picturewall', areaPhoto: area ? 'ownarea' : 'porchhouse',
      },
    });
    // The header and footer button: no promise of a written quote.
    base.cta = { label: 'Get a quote', href: '/quote/' };

    // Pages for work they do not do, or with nothing true to say, are left out.
    this.dropAlways = ['/prices/', '/warranty/', ...(ctx.areas.length > 1 ? [] : ['/service-areas/']), ...(doors.length ? [] : ['/doors/']), ...(repair ? [] : ['/repair-or-replace/']), ...(win.length ? [] : ['/windows/', '/design/', '/insert-or-full-frame/', '/how-it-works/'])];
    // Few choices in the opening form: bigger tiles in one row, so the card does not stand half empty.
    const np = x.lead.picks.length, tiles = np < 5 ? `@media(min-width:701px){.op .op-form .qf.qf.qf-hero [data-tap] .qf-options{grid-template-columns:repeat(${np},minmax(0,1fr))}.op .op-form .qf.qf.qf-hero [data-tap] .qf-option{min-height:120px}}${np % 2 ? '@media(max-width:700px){.op .op-form .qf.qf.qf-hero [data-tap] .qf-options{grid-template-columns:1fr}}' : ''}` : '';
    this.css = `.pv-show .pvb~header.top{top:auto}.brand{gap:10px}.lb img{height:40px;max-width:120px}${name.length > 20 ? '@media(max-width:760px){.lb span{font-size:1.05rem}}' : ''}${tiles}`;

    // 1. Our pages over the template's: home, about, how it works, a town, our work, the brand.
    ctx.overlay('windows/src', 'src');
    if (ctx.work.length) ctx.remove('src/pages/our-work/[slug].astro');

    // 2. The layout: their brand, menu entries that can be left out, no quote promises, and chat links to the right pages.
    const P = 'src/layouts/Page.astro';
    ctx.sub(P, "import Brand from '@core/components/Brand.astro';", "import Brand from '../components/LeadBrand.astro';");
    ctx.sub(P, "{[...site.nav, { label: 'Repair or replace', href: '/repair-or-replace/' }, { label: 'About', href: '/about/' }, { label: 'How it works', href: '/how-it-works/' }, { label: 'Service areas', href: '/service-areas/' }, { label: 'Questions', href: '/faq/' }].map((n) => <a href={n.href} aria-current={cur(n.href)}>{n.label}</a>)}",
      "{[...site.nav.map((n) => [n.label, n.href]), ['Repair or replace', '/repair-or-replace/'], ['About', '/about/'], ['How it works', '/how-it-works/'], ['Service areas', '/service-areas/'], ['Questions', '/faq/']].map(([l, h]) => <a href={h} aria-current={cur(h)}>{l}</a>)}");
    ctx.sub(P, '<h2>One visit, then a written price</h2><p class="lead" style="margin-top:16px">Your quote is good for {x.quoteValidDays} days, so there is time to compare it.</p>', '<h2>Tell us what you need</h2><p class="lead" style="margin-top:16px">Call, or send the form and we will call you back.</p>');
    ctx.sub(P, '<p>Window and door replacement in {c.city} and nearby.</p>', '<p>{(x as any).lead.tagline}</p>');
    ctx.sub(P, '<br /><a class="tel" href={`mailto:${c.email}`}>{c.email}</a></p>', '{c.email && <><br /><a class="tel" href={`mailto:${c.email}`}>{c.email}</a></>}</p>');
    { const s = 'src/layouts/Page.astro'; ctx.sub(s, '<div><h2>Windows</h2><ul>{win.map(', '{win.length > 0 && <div><h2>Windows</h2><ul>{win.map('); ctx.sub(s, 'Insert or full-frame</a></li></ul></div>', 'Insert or full-frame</a></li></ul></div>}'); }
    ctx.sub(P, '<div><h2>Doors and planning</h2>', '<div><h2>{(x as any).lead.foot}</h2>');
    ctx.sub(P, '<Chat site={site} />', "<Chat site={{ ...site, extra: { ...site.extra, chat: { ...(site.extra as any).chat, serviceHref: (s: any) => (s.group === 'repair' ? (site.extra as any).lead.repairHref : `/${s.group}/${s.slug}/`) } } } as any} />");

    // 3. Service pages: no price, no written-quote promise, the repair link only when they repair.
    const S = 'src/components/Service.astro';
    ctx.sub(S, 'const e = site.estimator!, j = e.jobs.find((y) => y.id === s.job), door', 'const j: any = null, door');
    ctx.sub(S, /const price = [^\n]*\n/, '');
    ctx.sub(S, /<p><span class="big-price">\{price\}<\/span><br \/><span class="quiet">[\s\S]*?<\/span><\/p>/, '');
    ctx.sub(S, '<a class="btn" href={go}>Get a written quote</a>', '<a class="btn" href={go}>Ask about this</a>');
    ctx.sub(S, ' <a href="/repair-or-replace/">See what can be repaired</a> before you replace.', ` ${repair ? '<a href="/repair-or-replace/">See what can be repaired</a> before you replace.' : '{door ? \'Some of that is a part, not a whole door.\' : \'Some of that is a part, not a whole window.\'}'}`);
    ctx.sub(S, 'Five types, with prices for each.', 'Each style, and where it suits.');
    const W = 'src/pages/windows/index.astro';
    ctx.sub(W, ', e = site.estimator!;', ';'); ctx.sub(W, /const price = [^\n]*\n/, '');
    ctx.sub(W, '<p><b>{price(s)}</b><br /><span class="quiet">Good for:', '<p><span class="quiet">Good for:');
    ctx.sub(W, /description="[^"]*"/, 'description="Window styles compared: where each one works, what to watch for, and how to choose the frame."');
    ctx.sub(W, /<th scope="col">Cost against vinyl<\/th>/, ''); ctx.sub(W, /<td data-l="Cost against vinyl">[^\n]*?<\/td>/g, '');
    ctx.sub(W, '<a class="btn" href="/prices/">Price a mix of windows</a>', '<a class="btn" href="/quote/?job=replace">Ask about new windows</a>');
    ctx.sub('src/pages/doors/index.astro', 'We fit patio and entry doors as whole units and put the threshold right first. Most doors that stick or leak were let down by what is below them.', 'Patio and entry doors work best fitted as whole units, with the threshold put right first. Most doors that stick or leak were let down by what is below them.');
    ctx.sub('src/pages/doors/index.astro', 'Get a door quote', 'Ask about a door');

    // 4. Advice pages: keep the advice, lose the sample figures and promises.
    const I = 'src/pages/insert-or-full-frame.astro';
    ctx.sub(I, /const up = [^\n]*\n/, ''); ctx.sub(I, '`About ${up}% more, plus trim and paint`', "'Costs more, plus trim and paint'");
    ctx.sub(I, '<h2>How we decide with you</h2><p>We push a probe into the sill and the bottom corners, put a level on three sides, and measure corner to corner.', '<h2>How to tell</h2><p>A good measure means a probe pushed into the sill and the bottom corners, a level on three sides, and a tape corner to corner.');
    ctx.sub(I, 'A house can have both. We quote each opening on its own line, so two bad frames do not turn into twelve.', 'A house can have both. Ask for each opening to be priced on its own line, so two bad frames do not turn into twelve.');
    const R = 'src/pages/repair-or-replace.astro';
    ctx.sub(R, "import { usd } from '../lib/price';", ''); ctx.sub(R, 'const g = site.extra!.glassUnit;', '');
    ctx.sub(R, '`If the sash is sound, the glass unit alone can be changed, usually ${usd(g.low)} to ${usd(g.high)} a pane.`', "'If the sash is sound, the glass unit alone can be changed, which costs far less than a new window.'");
    ctx.sub(R, 'If yours are sound and you like them, we would rather help you keep them. If you are tired of the upkeep, that is a fair reason to change them.', 'If yours are sound and you like them, they are worth keeping. If you are tired of the upkeep, that is a fair reason to change them.');
    ctx.sub(R, /<a class="link" href="\/quote\/\?job=replace">Get a price to replace<\/a>/, win.length ? '<a class="link" href="/quote/?job=replace">Ask about new windows</a>' : '');
    if (!win.length) ctx.sub(R, ' <a href="/how-it-works/#lead">What that means for the work</a>', '');
    ctx.sub('src/pages/design.astro', 'It usually adds cost and factory time. We show it as its own line.', 'It usually adds cost and factory time, so ask to see it as its own line.');
    ctx.sub('src/pages/faq.astro', /<p class="lead">If yours is not here, call \{site\.contact\.phone\}\.[^<]*<\/p>/, '<p class="lead">If yours is not here, call {site.contact.phone}.</p>');
    ctx.sub('src/pages/faq.astro', /description="[^"]*"/, `description="${win.length ? 'Fog between panes, insert or full-frame, frame materials, U-factor and deposits' : 'Fog between panes, stuck sashes and getting a price'}, answered in plain words."`);

    // 5. Quote, thank-you, reviews, towns, terms and privacy.
    const QP = 'src/pages/quote/index.astro';
    ctx.sub(QP, 'Get a written window quote', 'Get a quote'); ctx.sub(QP, 'A few quick questions, then one visit to measure and a written quote. No obligation and no price that expires tonight.', 'A few quick questions about the job, then we call you back.');
    ctx.sub(QP, 'Tell us about the job, get a written quote', 'Tell us about the job');
    ctx.sub(QP, 'That ZIP is outside our usual area. You can still send this and we will tell you straight if we can come', 'We are not sure about that ZIP. You can still send this and we will tell you straight if we can come');
    ctx.sub(QP, /<ul class="tick"><li>We call or email to pick a time to measure<\/li>[\s\S]*?<\/ul>/, '<ul class="tick"><li>We read what you sent</li><li>We call or email you back</li><li>No work starts until you say yes</li></ul>');
    ctx.sub(QP, '<span class="quiet">{c.hours.map', '{c.hours.length > 0 && <span class="quiet">{c.hours.map'); ctx.sub(QP, ".join('. ')}</span></p>", ".join('. ')}</span>}</p>");
    ctx.sub('src/pages/thank-you.astro', '<p class="note">This is a sample site, so nothing was sent.</p>', '<p class="note">This is a design preview, so nothing was sent.</p>');
    ctx.sub('src/pages/thank-you.astro', 'Your ZIP is outside our usual area. We will call or email to say whether we can come, before anything else.', 'We are not sure about your ZIP. We will call or email to say whether we can come, before anything else.');
    ctx.sub('src/pages/reviews.astro', /\{site\.demo \? <p class="note">[\s\S]*?<\/p> : <p class="lead">Every review links to where it was posted\.<\/p>\}/, '<p class="lead">Short extracts from Google. {(site.extra as any).google && <a href={(site.extra as any).google} target="_blank" rel="noopener">Read them all there</a>}</p>');
    ctx.sub('src/pages/reviews.astro', 'What customers say about window and door work by ${site.brand.short}.', 'What customers say about ${site.brand.name}.');
    ctx.sub('src/pages/service-areas/index.astro', 'Close enough that coming back to adjust a latch is a short drive.', 'Type your ZIP code, or pick a town below.');
    ctx.sub('src/pages/service-areas/index.astro', '<Shot id="skyline" casing priority />', `<Shot id="${area ? 'ownarea' : 'farmhouse'}" casing priority />`);
    ctx.sub('src/pages/service-areas/index.astro', '{a.title}', '{(site.extra as any).areaDetails[a.slug].title}');
    ctx.sub('src/pages/service-areas/index.astro', 'description={`Check your ZIP code and see what windows in your part of ${site.contact.city} tend to need.`}', 'description={`Check your ZIP code and see the towns we work in around ${site.contact.city}.`}');
    const T = 'src/pages/terms.astro';
    ctx.sub(T, /<h2>Price ranges<\/h2><p>[\s\S]*?<\/p>\s*/, '');
    ctx.sub(T, 'description={`The terms for using the ${b} website, price ranges and wall planner.`}', 'description={`The terms for using the ${b} website and wall planner.`}');
    ctx.sub(T, 'Work is covered by a separate written contract. It sets out the price, deposit, dates, warranty and any right to cancel. If this page and your contract differ, the contract applies.', 'Work is covered by what you agree with us for that job, not by this page.');
    ctx.sub(T, '{c.email}, {c.phone}.', '{[c.email, c.phone].filter(Boolean).join(\', \')}.');
    ctx.sub('src/pages/privacy.astro', 'write to {c.email} or call {c.phone}', "{c.email ? `write to ${c.email} or call` : 'call'} {c.phone}");
    for (const p of [T, 'src/pages/privacy.astro']) ctx.sub(p, 'Sample text. Have a lawyer', 'Draft text. Have a lawyer');
    ctx.sub('src/pages/privacy.astro', 'for the job, warranty and tax records', 'for the job and for tax records');

    // 6. The wall: no price line under it, no minimum charge.
    for (const p of ['src/components/WallPeek.astro', 'src/components/Planner.astro']) ctx.sub(p, 'const data = { o, est: site.estimator, min: site.extra!.projectMinimum, start: START };', 'const data = { o, est: null, min: 0, start: START };');
    for (const p of ['src/wall/peek.ts', 'src/client/planner.ts']) { ctx.sub(p, /\n\s*const cost = priceMix\([^\n]*/, ''); ctx.sub(p, /\$\('\[data-price\]'\)\.textContent = `Three like these[^\n]*/, ''); }
    for (const p of ['src/pages/design.astro', 'src/components/WallPeek.astro']) ctx.sub(p, /href="\/quote\/\?job=replace"/g, `href="${win.length ? '/quote/?job=replace' : '/quote/'}"`, { optional: true });

    ctx.sub('src/pages/sitemap.xml.ts', '...site.services.map((s) => `/${s.group}/${s.slug}/`)', "...site.services.filter((s) => s.group !== 'repair').map((s) => `/${s.group}/${s.slug}/`)");
    const nav = base.nav.filter((n) => n.href !== '/prices/');
    return { services, faq, quote, extra: x, nav, estimator: undefined, chat };
  },
};
