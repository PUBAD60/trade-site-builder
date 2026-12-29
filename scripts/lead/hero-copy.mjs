/**
 * The first two lines a visitor reads, for every trade: a headline that says the job and the town, and one or two sentences
 * that start from the visitor's problem and say what to do next. Built only from the jobs on the site, so nothing here needs
 * proof. It never uses the business name (the logo already says it) and never Ltd, LLC or Inc.
 * A headline or intro in the brief (the studio's own words) always wins over this.
 */
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), or = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} or ${a.at(-1)}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pick = (has, rows, n) => rows.filter(([k]) => k.split('|').some((x) => has(x))).map(([, words]) => words).slice(0, n);

const COPY = {
  landscaping: (has, city) => {
    const made = pick(has, [['patio', 'patios'], ['path', 'paths'], ['stone', 'stone borders'], ['planting', 'flower beds'], ['sod', 'new lawns']], 3), care = pick(has, [['mowing', 'lawn care'], ['cleanup', 'yard cleanups'], ['trimming', 'trimming'], ['mulch', 'fresh mulch']], 3), build = has('patio') || has('path') || has('stone');
    return { title: `${cap(list(build ? made : care.length ? care : ['yard work']))} in ${city}`, text: build ? 'Have a yard you want to use more? Send us a photo and tell us what you have in mind. We will tell you what would work and what it takes.' : 'Overgrown, patchy or just too much to keep up with? Send us a photo of the yard, and we will tell you what it needs.' };
  },
  electrical: (has, city) => ({ title: `Electricians for ${city} homes`, text: 'A breaker that keeps tripping, a dead outlet or lights that flicker? We find the fault, explain it in plain words and agree the price before we start.' }),
  hvac: (has, city) => ({ title: `Heating and cooling for ${city} homes`, text: 'Too hot, too cold or making a new noise? Tell us what the system is doing. We will find out why and explain it before we fix it.' }),
  plumbing: (has, city) => {
    const p = pick(has, [['leak-repair', 'a leak'], ['drain-cleaning', 'a slow drain'], ['water-heaters|tankless', 'no hot water'], ['toilets', 'a toilet that keeps running'], ['sewer-lines', 'a backed-up sewer']], 3);
    return { title: `Plumbers for ${city} homes`, text: `${p.length ? `${cap(or(p))}? ` : ''}Tell us what is going wrong. We will find the cause, explain it and put it right.` };
  },
  roofing: (has, city) => {
    const fix = has('leak-repair') || has('storm-damage') || has('emergency-tarp'), fresh = has('roof-replacement');
    return { title: `${fix && fresh ? 'Roof repairs and new roofs' : fresh ? 'New roofs' : 'Roof repairs'} in ${city}`, text: fix ? `A leak, missing shingles${has('storm-damage') ? ', storm damage' : ''} or a roof near the end of its life? Tell us what you see, and we will tell you if it needs a repair${fresh ? ' or a new roof' : ''}.` : 'Is your roof near the end of its life? Tell us about the house, and we will tell you what a new roof involves.' };
  },
  windows: (has, city) => {
    const win = ['window-replacement', 'double-hung', 'casement-awning', 'sliding', 'picture', 'bay-bow'].some(has), door = has('patio-doors') || has('entry-doors'), fix = has('window-repair');
    return { title: `${win ? `New windows${door ? ' and doors' : ''}` : fix ? 'Window repairs' : 'New doors'} for ${city} homes`, text: win && fix ? 'Drafty, foggy or hard to open? Tell us what your windows are doing, and we will tell you if a repair will do or it is time for new ones.' : win ? 'Drafty, foggy or hard to open? Tell us which windows bother you, and we will help you choose what to replace first.' : fix ? 'Foggy glass, a draft or a window that sticks? Tell us what it is doing, and we will tell you how to put it right.' : 'Does your door stick, leak or let the cold in? Tell us about it, and we will help you choose a new one.' };
  },
  'pest-control': (has, city) => {
    const t = has('termite-treatment'), p = [...pick(has, [['general-pest-control', 'ants'], ['general-pest-control', 'roaches'], ['rodent-exclusion', 'mice'], ['termite-treatment', 'termites'], ['bed-bug-treatment', 'bed bugs'], ['mosquito-control', 'mosquitoes'], ['wildlife-removal', 'bats']], 4)];
    return { title: `${t ? 'Termite and pest control' : 'Pest control'} for ${city} homes`, text: `${cap(list(p.length ? p : ['pests']).replace(' and ', ' or '))} in the house? Tell us what you saw and where. We will find how they get in and deal with it.` };
  },
  'tree-service': (has, city) => {
    const p = pick(has, [['tree-removal', 'tree removal'], ['pruning', 'pruning'], ['stump-grinding', 'stump grinding']], 2);
    return { title: `${cap(list(p.length ? p : ['tree work']))} in ${city}`, text: `Too close to the house, ${has('storm-damage') ? 'damaged by a storm' : 'dead'} or just overgrown? Send us a photo of the tree, and we will tell you what it needs.` };
  },
};

/** { title, text } for one site. `keys` are the services shown on it. */
export function heroCopy(trade, city, keys) {
  const has = (k) => keys.includes(k), make = COPY[trade]; if (!make) throw new Error(`No headline is written for ${trade}. Add it in scripts/lead/hero-copy.mjs.`);
  return make(has, city);
}
/** the studio or an owner typed "Smith Roofing LLC does...": the ending goes, the rest stays. */
export const noLegal = (s) => String(s ?? '').replace(/,?\s+(L\.?L\.?C|Inc|Corp|Ltd|Limited|PLC|LLP)\b\.?(?=[\s,.;:']|$)/g, '');
