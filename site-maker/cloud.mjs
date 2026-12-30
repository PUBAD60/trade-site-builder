// The cloud run (GitHub Actions). Reads the job from the environment, builds the site, and reports the link to whoever ordered it:
// the online Site Maker page (ref starts with "sm") or the CRM. It never messages a lead.
import fs from 'node:fs';
import sharp from 'sharp';
const OUT = 'qa-out/cloud-result.json', e = process.env, REF = e.REF ?? '', app = REF.startsWith('sm') && e.SITE_APP_URL; fs.mkdirSync('qa-out', { recursive: true });
const toApp = (path, body, type = 'application/json') => fetch(`${e.SITE_APP_URL}/hook/${path}`, { method: body ? 'POST' : 'GET', headers: { 'content-type': type, authorization: `Bearer ${e.SITE_APP_KEY}` }, body: type === 'application/json' && body ? JSON.stringify(body) : body, signal: AbortSignal.timeout(20000) });
if (process.argv.includes('--report')) {
  const r = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { ok: false, error: 'The build stopped before it finished.' };
  if (app) { const a = await toApp('done', { ref: REF, ...r }); console.log('Site Maker answered', a.status); process.exit(a.ok ? 0 : 1); } // sent once already when all went well; the second is ignored
  if (!e.CRM_HOOK_URL || !REF) { console.log('No CRM to tell.', r.link ?? r.error); process.exit(0); }
  const a = await fetch(e.CRM_HOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${e.CRM_HOOK_KEY}` }, body: JSON.stringify({ ref: REF, ...r }), signal: AbortSignal.timeout(20000) });
  console.log('CRM answered', a.status); process.exit(a.ok ? 0 : 1);
}
const save = (r) => fs.writeFileSync(OUT, JSON.stringify(r, null, 2));
let line = Promise.resolve(); // progress goes out in order, and a lost note never stops the build
const say = (s) => { console.log(`${String(s.at).padStart(4)}s ${s.id} ${s.state}: ${s.note}`); if (app) line = line.then(() => toApp('step', { ref: REF, ...s })).catch(() => {}); };
try {
  const publish = e.PUBLISH === 'true', act = e.ACTION || 'build', days = /^[03]$/.test(e.DAYS ?? '') ? Number(e.DAYS) : 3;
  const need = [...(['build', 'change', 'words'].includes(act) ? ['CLAUDE_CODE_OAUTH_TOKEN'] : []), ...(publish ? ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'] : [])].filter((k) => !e[k]);
  // Without the keys, a test run still shows whether Google opens from here.
  if (need.length && !publish) { const { readMaps } = await import('../scripts/maps-read.mjs'); const l = await readMaps(e.MAPS, 'qa-out/probe', (m) => console.log(m)); console.log('GOOGLE OK', l.name, l.phone, `${l.reviews.length} reviews, ${l.photos.length} photos`); }
  if (need.length) throw new Error(`The builder has no key yet: ${need.join(', ')}`);
  const { make, change, refresh, takeDown, settled } = await import('./make.mjs');
  if (act !== 'build' && !/^[a-z0-9][a-z0-9-]{1,79}$/.test(e.SLUG ?? '')) throw new Error('Which site? The name is missing.');
  let gone = false; // no kept copy: the site is made again from Google
  if (e.SITE_PRIVATE === '1' && act !== 'build') await (await import('./private.mjs')).load(e.SLUG).catch((x) => { if (act === 'words' && e.MAPS) gone = true; else throw x; });
  const photos = []; fs.mkdirSync('qa-out/up', { recursive: true });
  if (app) await Promise.all((e.PHOTOS ?? '').split(',').filter((n) => /^u[\w-]+\.jpg$/.test(n)).map(async (n) => { const r = await toApp(`photo/${n}`); if (!r.ok) throw new Error('An added photo did not arrive. Add the photos again.'); const f = `qa-out/up/${n}`; await sharp(Buffer.from(await r.arrayBuffer())).rotate().jpeg({ quality: 88 }).toFile(f); photos.push(f); }));
  const r = act === 'words' ? await import('./reword.mjs').then((w) => gone ? w.remake(e.SLUG, e.MAPS, ['', 'auto'].includes(e.TRADE ?? '') ? '' : e.TRADE, say, e.ENDS ?? '', !app) : w.reword(e.SLUG, say, e.ENDS ?? '', !app)) : act === 'change' ? await change(e.SLUG, e.TEXT ?? '', say, e.ENDS ?? '') : act === 'timer' ? await refresh(e.SLUG, days, say) : act === 'down' ? await takeDown(e.SLUG, say)
    : await make({ maps: e.MAPS ?? '', website: e.WEBSITE ?? '', trade: ['', 'auto'].includes(e.TRADE ?? '') ? '' : e.TRADE, slug: '', days, photos: photos.sort(), publish }, say);
  const { details } = await import('./details.mjs'), done = { ok: true, ...details(r.slug), name: r.name, trade: r.trade, slug: r.slug, link: r.link, ends: r.ends, seconds: r.seconds, ask: r.ask, missing: r.missing, down: r.down, made: r.made, fast: r.fast }; save(done);
  if (app) {
    for (const [w, k] of [[1440, 'pc'], [390, 'phone']]) { const f = `qa-out/${r.slug}/home-${w}-top.png`; if (fs.existsSync(f)) line = line.then(async () => toApp(`shot/${r.slug}/${k}`, await sharp(f).resize({ width: Math.min(w, 1100) }).jpeg({ quality: 80 }).toBuffer(), 'image/jpeg')).catch(() => {}); }
    await line; await toApp('done', { ref: REF, ...done }).catch(() => {}); // the link shows now; saving to GitHub follows
  }
  if (!app && act !== 'words' && r.link && e.SITE_APP_URL) { const { sendLead } = await import('./online/send.mjs'); await sendLead({ slug: r.slug, name: r.name, trade: r.trade, link: r.link, ends: r.ends ?? '', ask: r.ask ?? [], missing: r.missing ?? [], made: r.made ?? new Date().toISOString(), down: r.down ?? '', seconds: r.seconds, fast: Boolean(r.fast) }).catch(() => {}); } // started by the CRM or by hand: still goes in the list
  await settled(); console.log('DONE', r.link, `${r.seconds}s`); process.exit(0);
} catch (x) { save({ ok: false, error: x.message }); console.error(`STOP: ${x.message}`); process.exit(1); }
