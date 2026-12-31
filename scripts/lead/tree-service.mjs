import { heroCopy } from './hero-copy.mjs';
/** Tree service leads: the tree-service template without its prices, cost guide, credentials page, crew, sample jobs, sample reviews and Raleigh towns. */
const lower = (t) => t[0].toLowerCase() + t.slice(1);
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

// Service words that are true for any tree company. The sample's prices, gear, crew and promises are gone.
const TEXT = {
  'tree-removal': {
    short: 'A hollow trunk, a new lean or a dead crown. Close to a house, the tree comes down in sections on ropes, not in one fall.',
    intro: 'Most trees near a house cannot simply be felled. They come down from the top in sections, with the heavy pieces lowered on ropes, so the lawn, roof and fence stay out of the drop zone.',
    includes: ['A look at the tree, what is under it and how to reach it', 'Limbs and trunk sections lowered on ropes near buildings', 'Brush and wood cleared, or logs left if you want them'],
    extra: ['Stump grinding, as its own job', 'A crane, only when a tree is too weak or boxed in to climb', 'Logs cut to firewood length if you want to keep them'],
    blockTitle: 'Does it really have to come down?', block: ['A tree usually has to go when the trunk is hollow or cracked through, the roots have lifted on one side, or more than about half the crown has died. A good tree can often be pruned instead.', 'A lean on its own is not a reason. Many trees grow at an angle for decades. A lean that is new, with soil heaving on the far side, is a reason to call today.'],
    faq: [['How long does a removal take?', 'A single medium tree often takes a day. Very large trees, or trees over a roof, can take longer.'], ['Does a truck have to get into my yard?', 'Not always. A tree can be climbed, lowered by rope and the brush carried out through a gate. It takes longer, so mention access when you ask.'], ['Can I keep the wood?', 'Ask when you call. Logs can be cut to length and left where you want them.']],
  },
  pruning: {
    short: 'Dead limbs, branches on the roof or a yard in deep shade. The right cuts deal with all three and leave the tree its shape.',
    intro: 'Good pruning is hard to spot afterward. The tree keeps its shape, the roof gets its clearance and the dead wood is gone. Pick a cut in the 3D tree below to see what each one does.',
    includes: ['Cuts made at a side branch or the branch collar, so they can close', 'Dead, broken and rubbing limbs taken out', 'Limbs cleared back from the roof, the drive or the lawn'],
    extra: ['Wires from the pole to your house: the utility handles its own lines', 'Climbing spikes belong on trees that are coming down, not on ones that stay'],
    blockTitle: 'When should it be done?', block: ['Dead, broken or rubbing limbs can come out at any time. Bigger live cuts are best in late winter, when most trees are dormant and the structure is easy to see.', 'Heavy cuts are best avoided in spring while leaves are coming out, because the tree has just spent its stored energy on them.'],
    faq: [['How often should a big shade tree be pruned?', 'For a mature tree, every three to five years is typical. Young trees gain more from small cuts every couple of years.'], ['How much can safely come off?', 'A common rule is no more than about a quarter of the live crown in one season, and less from an old tree.'], ['Is topping a tree a good idea?', 'No. Topping leaves stubs that decay and pushes out weak, fast shoots. The tree ends up more likely to drop limbs. Reduction gets the height down without that.']],
  },
  'stump-grinding': {
    short: 'Old stumps sprout, draw insects and catch the mower. A grinder takes them below the lawn, so you can seed or mow over the spot.',
    intro: 'A grinder turns the stump into chips below ground level. The hole is filled with those chips, and you can seed over it once it settles.',
    includes: ['The stump ground below the level of the grass', 'Surface roots close to the stump', 'Chips raked back into the hole'],
    extra: ['Hauling the chips away and filling with topsoil', 'Deeper grinding if you plan to build or replant in the same spot'],
    blockTitle: 'Before grinding', blockImage: 'stump', block: ['Buried lines have to be marked first. A request to 811 gets the utilities to come out and mark their lines, usually within a few working days.', '811 does not mark private lines. If you have an irrigation system, a dog fence or lighting cable near the stump, say so before the work starts.'],
    faq: [['Will a grinder fit through my gate?', 'Small grinders go through most garden gates. Tell us how wide yours is when you ask.'], ['Will the tree grow back?', 'Some species send up shoots from the leftover roots. Mowing them off for a season normally finishes it.'], ['Can I plant another tree there?', 'Move over a few feet if you can. The old hole is mostly chips, which are poor soil until they rot down.']],
  },
  'tree-health': {
    short: 'Mushrooms at the base, bare branches up top or a crack in the trunk. A close look shows whether to leave it, prune it or take it down.',
    intro: 'The roots, trunk and crown are looked at from the ground. You hear what was found and what it means: leave it, watch it, prune it or remove it.',
    includes: ['Base, trunk and crown looked at from the ground', 'Anything that matters pointed out to you', 'A plain answer: leave it, watch it, prune it or remove it'],
    extra: ['A formal risk report for an insurer, HOA or permit', 'A climbing inspection or decay test, when the ground view is not enough', 'Soil or root treatment, when the roots are the problem'],
    blockTitle: 'Signs worth a look', signs: true, block: ['None of these proves a tree is about to fall. They mean someone who knows trees should look at it soon.'],
    faq: [['Can anyone tell me my tree is safe?', 'Nobody honestly can. What can be said is what is visible, how likely a failure looks and what would lower the odds.'], ['What should I tell you about the tree?', 'Where it is, what is under it and what worries you. A photo of the whole tree and one of the part that worries you help.']],
  },
  'cabling-bracing': {
    short: 'Two trunks with a tight fork between them can split in a storm. A steel cable high in the crown limits how far they pull apart.',
    intro: 'Some trees grow with two trunks and a weak join between them. A cable high in the crown limits how far they can pull apart in a storm.',
    includes: ['A look at the join before anything is drilled', 'Steel cable set high in the crown', 'Light pruning to take weight off the weak side'],
    extra: ['Threaded brace rods through a split that has already started', 'Follow-up checks, which every cable needs'],
    blockTitle: 'What a cable cannot do', blockImage: 'split', block: ['It lowers the odds of a split. It does not remove them, and it does not fix decay. If the wood at the join is rotten, removal is usually the safer answer.', 'Cables need checking. Plan on a look every couple of years and after any big storm.'],
    faq: [['Will I see the cable?', 'Barely. It sits high in the crown and is thin.'], ['How long does it last?', 'Many years if it is checked. The tree grows around the hardware, so it may need moving as the tree gets bigger.'], ['Does it hurt the tree?', 'Drilling makes a small wound, which a healthy tree copes with. A split trunk is a far bigger one.']],
  },
  'lot-clearing': {
    short: 'Brush, vines and crowded trees, cleared for a driveway, a build or a yard you can use. The good trees are marked first and kept.',
    intro: 'Mark what has to go and what you want to keep. The keepers are taped and their roots protected, and the rest is cleared down to a surface you can work on.',
    includes: ['A walk around to mark every tree that stays', 'Trees, brush and vines cut and chipped', 'Root zones of kept trees fenced off'],
    extra: ['Stump grinding across the lot', 'Grading and soil work, which your builder arranges'],
    blockTitle: 'Check the rules first', blockImage: 'street', block: ['Some towns, HOAs and new-construction lots limit which trees can be cut. Call your planning office before you book.', 'Keeping a few mature trees is worth the trouble. They shade the house from day one, and nothing you plant will catch up for decades.'],
    faq: [['Can a lot be priced from photos?', 'Photos show whether it is a small job or a big one. A firm price needs a walk around.'], ['Are the roots taken out?', 'Stumps can be ground. Digging out roots for a foundation is excavation work for your builder.']],
  },
};

export default {
  base: 'tree-service', layout: 'src/components/Layout.astro', workRoute: '/our-work/',
  traces: ['Highcrown', 'Dana Whitlock', 'Marcus Bell', 'Ruth Okafor', 'SO-0000A', 'Sample Mutual', 'Beltline', 'willow oak', 'loblolly', 'Bradford pear', 'one working day', 'lead climber', 'Since 2010', 'caring for', '176 reviews', 'Trees worked on', 'nothing up front', 'Pay after'],
  dropAlways: ['/cost-guide/', '/credentials/'],
  // Own photos on the home page: three across, two across, or one beside its heading. With four job tiles or fewer the tiles grow, so the form fills its place in the photo.
  css: (n) => `.own{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.own.n2{grid-template-columns:1fr 1fr}.own figure{margin:0;display:grid;gap:10px;align-content:start}.own img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:var(--r-lg)}.own figcaption{font-weight:600}
.work-one{display:grid;gap:24px}.work-one .head{margin:0}.work-one .own{display:block}.work-one .own figcaption{display:none}.work-one .own img{aspect-ratio:auto;max-height:520px}@media(min-width:900px){.work-one{grid-template-columns:5fr 7fr;gap:64px;align-items:center}}
@media(max-width:760px){.own,.own.n2{grid-template-columns:1fr}}
.towns.plain a{grid-template-columns:1fr auto}
${n <= 3 ? '@media(min-width:1001px){.op-form .qf.qf.qf-hero [data-step="job"] .qf-option{min-height:148px;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:12px}.op-form .qf.qf.qf-hero [data-step="job"] .qf-media,.op-form .qf.qf.qf-hero [data-step="job"] .qf-media img{width:72px;height:72px}}' : ''}`,
  async build(ctx) {
    const { brief, base, f } = ctx, city = f('city'), name = f('name'), phone = f('phone'), tel = `+1${phone.replace(/\D/g, '')}`, x = structuredClone(base.extra);
    const keys = new Set(brief.services.map((s) => s.key)), storm = keys.has('storm-damage'), many = ctx.areas.length > 1, zips = ctx.areas.some((a) => a.zips.length);
    const revs = Boolean(f('rating') && f('reviewCount')), work = ctx.work, emergency = f('emergency');
    this.dropAlways = ['/cost-guide/', '/credentials/', ...(storm ? [] : ['/storm-damage/'])];

    const services = base.services.filter((s) => keys.has(s.slug)).map((s) => ({ ...s, ...TEXT[s.slug], price: '' }));
    if (services.length < 2) throw new Error('brief.json needs at least two services with a known key. Keys: ' + base.services.map((s) => s.slug).concat('storm-damage').join(', '));
    const order = brief.services.map((s) => s.key); services.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
    // Claims about what they do use only confirmed services. The rest are listed, never boasted about.
    const sure = new Set(brief.services.filter((s) => s.confirmed).map((s) => s.key)), told = services.filter((s) => sure.has(s.slug));
    const names = (told.length ? told : services).map((s) => lower(s.name)), jobs = new Set([...services.map((s) => s.job), ...(storm ? ['storm'] : []), 'unsure']);

    // The form: only jobs they do. Their own phone number in every call button.
    const quote = JSON.parse(JSON.stringify(base.quote).split(base.contact.phone).join(phone).split(base.contact.tel).join(tel)), step = quote.steps.find((s) => s.id === 'job');
    step.options = step.options.filter((o) => jobs.has(o.value));
    quote.success.body = `We will call you back to talk it through or ask for a photo. If anything changes and it cannot wait, call ${phone}.`;
    for (const s of quote.steps) {
      if (s.id === 'claim') s.hint = 'We only ask so the paperwork suits your insurer. Your insurer decides what is covered.';
      if (s.id === 'cut') s.hint = 'Not sure is fine. We will tell you what the tree needs.';
      for (const o of s.options ?? []) if (o.value === 'lines') o.hint = 'Work within 10 ft of a power line is for line-clearance crews.';
    }

    // Each own photo shows once on the home page. Photos on a service card are left out of the work row; if that empties it, the photo stays in the work row and the card keeps its stock photo.
    const svcFile = (p) => p.own && p.use?.some((u) => u.startsWith('service:') && keys.has(u.slice(8)) && TEXT[u.slice(8)]);
    let homeWork = work.filter((w) => !brief.photos.some((p) => p.file === w.file && svcFile(p))); const fallback = !homeWork.length; if (fallback) homeWork = work;
    const onHome = new Set([...homeWork.slice(0, 3).map((w) => w.file), ...(fallback ? [] : brief.photos.filter(svcFile).map((p) => p.file))]);

    // Words for the whole site.
    const opening = heroCopy('tree-service', city, [...keys]);
    Object.assign(x, {
      hero: { title: f('headline') || opening.title, text: f('intro') || opening.text },
      picker: x.picker.filter((p) => jobs.has(p.job)), since: f('since') || '', utilityPhone: '', arborists: [], crew: [], work: [],
      stormDone: `If the tree is on a building or could still move, call ${phone} now.${emergency ? ` ${emergency}.` : ''} If anyone is hurt or a wire is down, call 911 first, then your electric utility.`,
      areaDetails: Object.fromEntries(ctx.areas.map((a) => [a.slug, { text: 'Tell us how tall the tree is, what stands under it and what worries you. We will call you back to talk it through.', jobs: `${list(services.map((s) => s.name))}.` }])),
      // The home page skips photos that already sit on a service card above it.
      lead: { work, homeWork, description: `${list(services.map((s) => s.name))} in ${city}, ${f('region')}. See a cut in 3D and ask for a price in a few taps.` },
    });
    for (const k of ['creditVisitFee', 'costTable']) delete x[k];
    x.facts = [f('since') && { icon: 'clock', title: `Since ${f('since')}`, text: f('family') ? 'a family business' : 'in business' }, revs && { icon: 'google', title: `${Number(f('rating')).toFixed(1)} on Google`, text: `from ${f('reviewCount')} reviews`, href: '/reviews/' },
      f('credentials') && { icon: 'shield', title: f('credentials').split(',')[0], text: f('credentials').split(',').slice(1).join(' and').replace(/ and (?=.* and)/, ', ').trim() || 'ask to see the papers' },
      { icon: 'pin', title: `Based in ${city}`, text: [f('street'), f('postal')].filter(Boolean).join(', ') || f('state') }, { icon: 'phone', title: 'Call us', text: phone, href: `tel:${tel}` },
      { icon: 'tool', title: 'Tree work', text: list(names.slice(0, 3)) }, { icon: 'paper', title: 'Ask online', text: 'a few taps, no account needed', href: '/quote/' }].filter(Boolean).slice(0, 4);

    const faq = base.faq.filter((q) => !/\$\d|insured|\bISA\b|haul-away included|damage my lawn|cost to remove/i.test(`${q.q} ${q.a}`)).map((q) => ({ ...q, a: q.a.replace(' We can give you the tree size and species in writing for the request.', '').replace(' We give you an itemized invoice to send them.', '') }));
    faq.unshift({ q: 'How do I get a price?', a: `Call ${phone} or send the form. Photos of the whole tree, with the house in view, and of the part that worries you help us answer sooner.` });
    if (!many) faq.push({ q: 'Where do you work?', a: `We are based in ${city}. Tell us the street or ZIP code and we will tell you if we can come.` });

    // Home page.
    const I = 'src/pages/index.astro', top = brief.photos.find((p) => p.own && p.use?.includes('hero'));
    ctx.sub(I, "const big = [svc('tree-removal'), svc('pruning')], rest = site.services.filter((s) => !big.includes(s));", 'const big = site.services.slice(0, 2), rest = site.services.slice(2), work = x.lead.homeWork.slice(0, 3);');
    ctx.sub(I, 'title={`Tree removal and pruning in ${c.city}, ${c.region}`}', 'title={`Tree service in ${c.city}, ${c.region}`}');
    ctx.sub(I, 'description={`Tree removal, pruning and stump grinding in ${c.city}. See the cut in 3D, get a typical range and a written quote before anyone climbs.`}', 'description={x.lead.description}');
    if (ctx.ownHero) {
      await ctx.photo('top', top, 2400); await ctx.crop('top-tall', ctx.ownHero, ctx.ownHeroAlt, 1560 / 1080, 'attention', 1560);
      ctx.sub(I, 'focus="50% 88%" focusPhone="50% 50%"', `focus="${top.focus ?? '50% 50%'}" focusPhone="${top.focusPhone ?? '50% 50%'}"`);
    }
    if (!sure.has('pruning')) ctx.sub(I, 'Then ask us to quote that one.', 'It shows what a good cut leaves behind.');
    ctx.sub(I, 'What we do, and where the price starts', 'What we do');
    // Their own photos take the place of stock ones where the brief says so.
    const mine = (u) => brief.photos.find((p) => p.own && p.use?.includes(u)), area = mine('area'), stormPic = mine('service:storm-damage');
    if (area && !onHome.has(area.file)) await ctx.photo('garage', area, 1600); if (stormPic && storm) await ctx.photo('car', stormPic, 1600);
    ctx.sub(I, '<span class="tag">{s.price}</span>', ''); ctx.sub(I, '<span class="tag plain">{s.price}</span>', '');
    ctx.sub(I, /\n\s*<section class="sec"><div class="wrap"><div class="head"><h2>Roughly what will it cost\?<\/h2>[\s\S]*?<\/section>\n/, '\n');
    ctx.sub(I, /\n\s*<section class="sec on-dark"><div class="wrap asks">[\s\S]*?<\/section>\n/, '\n');
    // Sections alternate white and plain after the services, whatever is left out.
    const parts = [...(work.length ? ['work'] : []), 'steps', ...(ctx.reviews.length ? ['reviews'] : []), 'areas', 'faq'], cls = Object.fromEntries(parts.map((p, i) => [p, i % 2 ? ' white' : '']));
    const n = Math.min(x.lead.homeWork.length, 3), wrap = n === 1 ? 'wrap work-one' : 'wrap';
    ctx.sub(I, /<section class="sec white"><div class="wrap"><div class="head row"><div><h2>Recent jobs<\/h2>[\s\S]*?<\/section>/, work.length
      ? `{work.length > 0 && <section class="sec${cls.work}"><div class="${wrap}"><div class="head${n === 1 ? '' : ' row'}"><div><h2>Our work</h2><p class="lead"${n === 1 ? ' style="margin-top:16px"' : ''}>${n === 1 ? '{work[0].title || work[0].alt}. A photo of our own.' : 'Every photo here is our own work.'}</p></div>${work.length > n ? '<a class="more" href="/our-work/">See all</a>' : ''}</div><div class="own${n === 2 ? ' n2' : ''}">{work.map((p: any) => <figure><Pic id={p.id} sizes="(max-width:760px) 100vw, ${n === 1 ? 700 : 480}px" /><figcaption>{p.title || p.alt}</figcaption></figure>)}</div></div></section>}`
      : '');
    ctx.sub(I, '<section class="sec"><div class="wrap split top-al">', `<section class="sec${cls.steps}"><div class="wrap split top-al">`);
    ctx.sub(I, /<ol class="steps">[\s\S]*?<\/ol>/, '<ol class="steps"><li><h3>Tell us about the tree</h3><p>Call or send the form. A photo of the whole tree and the part that worries you helps.</p></li><li><h3>We talk it through</h3><p>What the tree needs, what is under it and how to reach it.</p></li><li><h3>You know the price first</h3><p>Nothing starts until you say yes.</p></li><li><h3>We set a date</h3><p>At a time that suits you, with a plan for where everything goes.</p></li></ol>');
    if (!ctx.reviews.length) ctx.sub(I, /\n\s*<section class="sec"><div class="wrap"><div class="head row"><h2>What customers say<\/h2>[\s\S]*?<\/section>\n/, '\n');
    else { ctx.sub(I, '<section class="sec"><div class="wrap"><div class="head row"><h2>What customers say</h2>', `<section class="sec${cls.reviews}"><div class="wrap"><div class="head row"><h2>What customers say</h2>`); ctx.sub(I, '<a class="more" href="/reviews/">All reviews</a>', '{site.extra!.google && <a class="more" href={site.extra!.google} target="_blank" rel="noopener">Read them on Google</a>}'); }
    ctx.sub(I, '<section class="sec white"><AreaMap site={site} title={`Around ${c.city}`} text="The trees change from town to town, and so does the work."', `<section class="sec${cls.areas}"><AreaMap site={site} ${many ? 'title={`Around ${c.city}`} text="The towns we work in. Not on the list? Call and ask."' : 'title="Where we work" text="Tell us the street or ZIP code, and we will tell you if we can come."'}`);
    ctx.sub(I, ' areaBase="/areas/" note="trees"', ' areaBase="/areas/"');
    ctx.sub(I, '<div class="zip"><Coverage site={site} label="Do we work on your street?" yes="Yes, we work in {area}." no="That ZIP is outside our usual area. Call and we will tell you straight." /></div>', zips ? '<div class="zip"><Coverage site={site} label="Do we work on your street?" yes="Yes, we work in {area}." no="We are not sure about that ZIP. Call and we will tell you." /></div>' : '');
    ctx.sub(I, '<section class="sec"><div class="wrap faqs">', `<section class="sec${cls.faq}"><div class="wrap faqs">`);

    // Layout: menu, footer areas and hours, license lines that are plain text.
    const L = this.layout;
    ctx.sub(L, "{ label: 'Insurance and credentials', href: '/credentials/' }, ", '');
    if (!many) { ctx.sub(L, "{ label: 'Service areas', href: '/areas/' }, ", ''); ctx.sub(L, /\n\s*<div><h2>Areas<\/h2><ul>\{site\.areas[\s\S]*?<\/ul><\/div>/, ''); }
    ctx.sub(L, '<p class="small">{c.hours.map((h) => <>{h.days}, {h.time}<br /></>)}{c.emergency}</p>', '{(c.hours.length > 0 || c.emergency) && <p class="small">{c.hours.map((h) => <>{h.days}, {h.time}<br /></>)}{c.emergency}</p>}');
    ctx.sub(L, '<a href="/about/">About and crew</a>', '<a href="/about/">About</a>');
    ctx.sub(L, '(t.licences ?? []).map((l) => `${l.label} ${l.number}`)', "(t.licences ?? []).map((l: any) => (typeof l === 'string' ? l : `${l.label} ${l.number}`))");
    ctx.sub('src/components/Closing.astro', 'We call back within one working day.', 'We read it and call you back.');

    // Services.
    const S = 'src/pages/services/[slug].astro', SI = 'src/pages/services/index.astro';
    ctx.sub(S, '` ${s.price}. Serving', '` Serving'); ctx.sub(S, '<p><span class="tag">{s.price}</span></p>', '');
    ctx.sub(S, 'What the price includes', 'What the job involves'); ctx.sub(S, 'What is extra, or not ours', 'Worth asking about');
    ctx.sub(S, 'and we will call within one working day.', 'and we will call you back.');
    ctx.sub(SI, 'title="Tree services and starting prices"', 'title="Tree services"'); ctx.sub(SI, 'what each one includes and where the price starts.', 'and what each one involves.');
    ctx.sub(SI, 'Pick the closest. The arborist will tell you if something smaller would do.', 'Pick the closest, or call and ask.'); ctx.sub(SI, '<p><span class="tag">{s.price}</span></p>', '');
    if (!storm) ctx.sub(SI, /\n\s*<article class="st">[\s\S]*?<\/article>/, '');
    // The 3D tree: no prices, and the sample's own refusal becomes plain advice.
    ctx.sub('src/lib/modes.ts', /price: (prune|remove),/g, "price: '',"); ctx.sub('src/lib/modes.ts', 'We do not do this. Topping starves', 'Not a good cut. Topping starves');
    for (const p of brief.photos) for (const u of p.use ?? []) if (p.own && u.startsWith('service:') && !(fallback && onHome.has(p.file))) { const s = services.find((s) => s.slug === u.slice(8)), id = `own_s_${u.slice(8).replace(/-/g, '_')}`; if (s) { await ctx.photo(id, p, 1600); s.image = id; } }

    // About: their own story, or plain facts. No crew names and no house rules.
    const A = 'src/pages/about.astro', story = f('story'), aboutPic = brief.photos.find((p) => p.own && p.use?.includes('about'));
    x.lead.aboutText = `${story ? story.trim().replace(/([^.!?])$/, '$1.') : 'Some trees need one limb off and some need to come down. The roots, the trunk and what stands underneath decide which, so that is where we start.'}${f('since') ? ` In business since ${f('since')}.` : ''} We do ${list(names)}.`;
    ctx.sub(A, 'title={`About ${brand.short ?? brand.name} and the crew`} description={`Who turns up, who looks at your tree and how ${brand.name} works in ${c.city}.`}', 'title={`About ${brand.name}`} description={`Who we are and what ${brand.name} does in ${c.city}.`}');
    ctx.sub(A, /<h1>We keep trees up when we can\.<\/h1><p class="lead">[\s\S]*?<\/p><\/div>/, `<h1>Look at the whole tree before cutting</h1><p class="lead">{extra!.lead.aboutText}</p></div>`);
    if (aboutPic) { await ctx.photo('about_own', aboutPic, 2000); ctx.sub(A, '<Pic id="grinder"', '<Pic id="about_own"'); }
    ctx.sub(A, /\n\s*<section class="sec white"><div class="wrap"><div class="head"><h2>Who you will deal with<\/h2>[\s\S]*?<\/section>/, '');
    ctx.sub(A, /<h2>House rules<\/h2><ul class="ticks lead">[\s\S]*?<\/ul><a class="btn line" href="\/credentials\/" style="justify-self:start">Insurance and credentials<\/a>/, '<h2>What we do</h2><ul class="ticks lead">{site.services.map((s) => <li><a href={`/services/${s.slug}/`}>{s.name}</a></li>)}</ul><a class="btn line" href="/quote/" style="justify-self:start">Get a quote</a>');
    ctx.sub(A, '<section class="sec"><div class="wrap split"><Pic id="pole"', '<section class="sec white"><div class="wrap split"><Pic id="pole"');

    // Contact.
    const C = 'src/pages/contact.astro';
    ctx.sub(C, '<p>{c.emergency}. If anyone is hurt or a wire is down, call 911 first.</p>', '<p>{c.emergency && `${c.emergency}. `}If anyone is hurt or a wire is down, call 911 first.</p>');
    if (f('email')) ctx.sub(C, '<p>Answered on working days.</p>', ''); else { ctx.sub(C, /\n\s*<div class="stack"><h2>Email<\/h2>[\s\S]*?<\/div>/, ''); ctx.sub(C, 'For anything else, call or write.', 'For anything else, call us.'); }
    if (!f('hours')) ctx.sub(C, /\n\s*<div class="stack"><h2>Hours<\/h2>[\s\S]*?<\/dl><\/div>/, '');
    ctx.sub(C, 'Phone, email and hours for', 'How to reach');

    // Quote page.
    const Q = 'src/pages/quote.astro';
    ctx.sub(Q, 'calls back within one working day with a price or a time to visit.', 'calls you back to talk it through.');
    ctx.sub(Q, /<ul class="ticks"><li>We call within one working day<\/li>[\s\S]*?<\/ul>/, '<ul class="ticks"><li>We read it and call you back</li><li>Photos help us answer sooner</li><li>Nothing starts until you say yes</li></ul>');
    ctx.sub(Q, 'We do not price storm work from a form.', 'A fallen tree needs a look before anyone can price it.');

    // Reviews: their own, from Google, or none.
    ctx.sub('src/components/Reviews.astro', /\{site\.demo && <p class="muted"[^>]*>These are sample reviews[\s\S]*?<\/p>\}\n?/, '');
    ctx.sub('src/pages/reviews.astro', 'about our tree work, good and less good.', 'about our tree work.'); ctx.sub('src/pages/reviews.astro', 'lead="Each one names the job and the town."', 'lead="Short extracts from Google, in their own words."');

    // FAQ, legal pages, storm page.
    ctx.sub('src/pages/faq.astro', 'Straight answers on cost, insurance, permits, fallen trees, leaning trees, stumps and lawns.', 'Straight answers on prices, permits, fallen trees and leaning trees.');
    ctx.sub('src/pages/faq.astro', 'Call and ask. It costs nothing and you do not have to book.', 'Call and ask. You do not have to book anything.');
    const T = 'src/pages/terms.astro', P = 'src/pages/privacy.astro';
    for (const p of [T, P]) ctx.sub(p, '<b>Template text.</b>', '<b>Draft text.</b>');
    ctx.sub(T, /<h2>Prices on this site<\/h2><p>[\s\S]*?<\/p>\s*/, '');
    ctx.sub(T, 'A written quote holds for 30 days unless it says otherwise. If we find something that changes the job, we stop and agree it with you first.', 'A quote covers the work it describes. If something changes the job, it is agreed with you first.');
    ctx.sub(T, 'Payment is due when the work is finished and you have looked it over.', 'Payment terms are agreed with each quote.');
    ctx.sub(T, ' We supply tree details to help.', '');
    ctx.sub(P, 'Requests that do not become jobs are deleted within 12 months. Job records are kept as long as tax rules require.', 'Requests are kept only as long as they are needed. Job records are kept as long as tax rules require.');
    ctx.sub(P, 'Our office and crew, and the companies', 'The people who handle your request, and the companies');
    if (!f('email')) ctx.sub(P, /Write to <a href=\{`mailto:[^<]*<\/a> or call/, 'Call');
    if (storm) {
      const D = 'src/pages/storm-damage.astro';
      ctx.sub(D, /\{ q: 'Can you put a tarp on the roof\?'[^}]*\}, \{ q: 'Why will you not give a price on the phone\?'[^}]*\}/, "{ q: 'Why is a price hard to give on the phone?', a: 'A fallen tree is under load, and that is hard to judge from a description. It has to be made stable before the rest can be priced.' }");
      ctx.sub(D, '<p>{c.emergency}. Tell us what it landed on', '<p>{c.emergency && `${c.emergency}. `}Tell us what it landed on');
      ctx.sub(D, /<h2>What we do when we arrive<\/h2><ol class="steps">[\s\S]*?<\/ol>/, '<h2>What usually happens</h2><ol class="steps"><li><h3>Check for wires and load</h3><p>What the tree is resting on, and whether it can still move.</p></li><li><h3>Make it stable</h3><p>Limbs that could move are tied or lifted off first.</p></li><li><h3>Clear the rest</h3><p>Full removal can often wait for daylight. You know the price before that part starts.</p></li><li><h3>Keep the paperwork</h3><p>Photos and an itemized bill help with a claim. Your insurer decides what is covered.</p></li></ol>');
      ctx.sub(D, /\n\s*<section class="sec white"><div class="wrap"><div class="head"><h2>A job like this<\/h2>[\s\S]*?<\/section>/, '');
      ctx.sub(D, '<section class="sec"><div class="wrap"><div class="head"><h2>Storm questions</h2>', '<section class="sec white"><div class="wrap"><div class="head"><h2>Storm questions</h2>');
    }

    // Towns, when there is more than one.
    if (many) {
      const AI = 'src/pages/areas/index.astro', AS = 'src/pages/areas/[slug].astro';
      ctx.sub(AI, ', with the trees and the jobs that come up most in each.', '.');
      ctx.sub(AI, zips ? 'yes="Yes, we work in {area}." />' : '<Coverage site={site} label="Type your ZIP and we will tell you now" yes="Yes, we work in {area}." />', zips ? 'yes="Yes, we work in {area}." no="We are not sure about that ZIP. Call and we will tell you." />' : '');
      ctx.sub(AI, "<p><b>{a.trees}</b></p><p class=\"muted\">ZIP codes {a.zips.join(', ')}</p>", "<p class=\"muted\">{a.zips.length > 0 ? `ZIP codes ${a.zips.join(', ')}` : ''}</p>");
      ctx.sub(AI, 'Call and ask. If we cannot get to you we will say so on the phone.', 'Call and ask.');
      ctx.sub(AS, 'description={`Tree removal, pruning and stump grinding in ${a.name}. Common trees: ${a.trees.toLowerCase()}.`}', 'description={`${site.services.map((s) => s.name).join(\', \')} in ${a.name}, ${site.contact.region}.`}');
      ctx.sub(AS, '<p class="lead">{a.text}</p>', '<p class="lead">{(site.extra as any).areaDetails[a.slug].text}</p>');
      ctx.sub(AS, '<div class="stack"><h2>Trees we see most</h2><p>{a.trees}.</p></div><div class="stack"><h2>Usual jobs</h2><p>{a.jobs}</p></div>', '<div class="stack"><h2>What we do</h2><p>{(site.extra as any).areaDetails[a.slug].jobs}</p></div>');
      ctx.sub(AS, ', and ask us for the tree list if they want one.', '.');
      ctx.sub(AS, "<div class=\"stack\"><h2>ZIP codes</h2><p>{a.zips.join(', ')}</p></div>", "{a.zips.length > 0 && <div class=\"stack\"><h2>ZIP codes</h2><p>{a.zips.join(', ')}</p></div>}");
    }

    // Their own photos get a page of their own. The sample jobs and their pages go.
    ctx.remove('src/pages/our-work/[slug].astro'); ctx.overlay('tree-service/our-work.astro', 'src/pages/our-work/index.astro');

    // Chat: safety first, then only the jobs they do. No prices, no promises.
    const call = emergency ? 'call us. {emergency}.' : 'call us on {phone}.';
    const chat = {
      quick: ['A tree fell on my house. What do I do first?', 'How do I get a price?'],
      urgent: base.extra.chat.urgent.map((u) => ({ ...u, answer: u.answer.replace('call us. {emergency}.', call) })),
      topics: [
        { words: ['price', 'cost', 'how much', 'quote', 'estimate'], faq: 'How do I get a price' },
        { words: ['removal', 'remove', 'cut down', 'take down', 'dead tree'], answer: 'Tell us about the tree and send a photo of the whole thing. Height, what is under it and how to reach it decide the work.', job: 'remove', link: { label: 'About tree removal', href: '/services/tree-removal/' } },
        { words: ['prun*', 'trim*', 'deadwood', 'thin', 'overgrown', 'overhang*', 'branch', 'limb'], answer: 'We take dead limbs out, clear the roof and driveway, and let light through.', job: 'prune', link: { label: 'About pruning', href: '/services/pruning/' } },
        { words: ['stump', 'grind*'], answer: 'A grinder takes the stump down below the grass, so you can seed or mow over it.', job: 'stump', link: { label: 'About stump grinding', href: '/services/stump-grinding/' } },
        { words: ['lean*', 'dangerous', 'crack', 'roots', 'is it safe', 'worried'], faq: 'Is my leaning tree dangerous' },
        { words: ['sick', 'disease', 'dying', 'health', 'fungus', 'mushroom', 'inspect*', 'check'], answer: 'Tell us what worries you and send a photo. We will look and tell you what we see.', job: 'health', link: { label: 'About health checks', href: '/services/tree-health/' } },
        { words: ['cabling', 'bracing', 'split', 'fork'], answer: 'A steel cable high in the crown can support a split or heavy fork in a tree worth keeping.', job: 'cabling', link: { label: 'About cabling', href: '/services/cabling-bracing/' } },
        { words: ['clear lot', 'lot', 'lot clearing', 'land clearing', 'brush'], answer: 'We clear overgrown corners, new driveways and building lots, and keep the good trees.', job: 'clearing', link: { label: 'About lot clearing', href: '/services/lot-clearing/' } },
        { words: ['permit', 'hoa'], faq: 'Do I need a permit' },
        { words: ['homeowners insurance', 'insurance+pay', 'insurance+cover', 'claim', 'deductible'], faq: 'Will my homeowners insurance pay' },
        { words: ['neighbor', 'neighbors tree', 'property line'], faq: 'My neighbor' },
        { words: ['where', 'area', 'zip', 'come to'], faq: 'Where do you work' },
      ],
    };
    return { services, faq, quote, extra: x, nav: base.nav, estimator: undefined, chat };
  },
};
