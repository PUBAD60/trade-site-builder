/**
 * What each trade usually sells, and the words in a review or a Google category that prove a business does it.
 * key = the adapter's service key. typical = shown even without proof, because nearly every business in the trade does it (always marked unconfirmed).
 * `when` limits a typical service to some Google categories.
 */
const S = (key, label, proof, typical = false, when) => ({ key, label, proof, typical, when });
const lawn = /lawn|landscap|garden|mow/i;
export const SERVICES = {
  landscaping: [
    S('mowing', 'Lawn mowing', /\bmow(s|ed|ing)?\b|lawn care|lawn service|grass cut|cut(ting)? (my|the|our) (grass|lawn|yard)/i, true, /lawn|mow/i),
    S('cleanup', 'Yard cleanups', /clean[- ]?(up|out)s?|leaves|leaf|debris|overgrown|haul/i, true),
    S('mulch', 'Mulch and bed care', /mulch|weeded (the|our|my)/i, true),
    S('trimming', 'Shrub and hedge trimming', /trimm(ed|ing)|prun(ed|ing)|cut(ting)? (down|back) [\w\s]{0,30}(bushes|shrubs|hedges)/i, true, lawn),
    S('planting', 'Flower beds and planting', /\bplant(ed|ing)\b|new flower ?beds?/i, true, /landscap|garden/i),
    S('sod', 'New sod', /\bsod\b|new lawn|\bturf/i, true, /landscap|lawn/i),
    S('trees', 'Tree planting', /plant(ed|ing)? (a |two |three |some |new )?trees?/i),
    S('irrigation', 'Sprinkler repair', /sprinkler (system|repair|install|line|valve)|irrigation|sprinkler contractor/i, true, /sprinkler|irrigation/i),
    S('patio', 'Patios', /patio|paver|flagstone/i),
    S('path', 'Paths and walkways', /walkway|pathway|stepping ?stones?/i),
    S('stone', 'Stone borders and walls', /retaining wall|stone (wall|edg|border|work)|hardscap/i),
    S('drainage', 'Drainage', /drain(age|s)?\b|french drain|standing water/i),
  ],
  electrical: [
    S('troubleshooting', 'Troubleshooting and repair', /troubleshoot|diagnos|repair|trip(s|ped|ping)|electrical issue/i, true),
    S('panel-upgrades', 'Panel upgrades', /\bpanel\b|breaker box|service upgrade/i, true),
    S('lighting-and-fans', 'Lighting and fans', /light(s|ing)?\b|fixture|ceiling fan|recessed/i, true),
    S('outlets-and-switches', 'Outlets and switches', /outlet|switch(es)?\b|gfci/i, true),
    S('rewiring', 'Rewiring', /rewir|wiring|knob/i, true),
    S('safety-inspections', 'Safety inspections', /inspect/i, true),
    S('ev-chargers', 'EV chargers', /\bev\b|car charger|tesla|charger/i),
    S('generators', 'Generator hookups', /generator|generac|transfer switch/i),
  ],
  hvac: [
    S('ac-repair', 'AC repair', /\bac\b|a\/c|air condition|cooling|not cooling|compressor|capacitor|freon|refrigerant|condenser/i, true),
    S('heating-repair', 'Heating repair', /furnace|no heat|heating repair|heat(ing)? (was|stopped|went)|heater|boiler/i, true),
    S('ac-installation', 'AC installation', /(new|install(ed|ing|ation)?|replac(ed|ement|ing)) [\w\s]{0,25}(ac|a\/c|air condition|condenser|package unit|system|unit)/i, true),
    S('furnace-installation', 'Heating installation', /heating system install|furnace install|new furnace|install(ed|ing)? (a |the )?(new )?furnace/i),
    S('heat-pumps', 'Heat pumps', /heat pump/i, true),
    S('ductless', 'Ductless mini-splits', /mini[- ]?split|ductless|daikin|mitsubishi/i),
    S('maintenance', 'Tune-ups', /tune[- ]?up|maintenance|seasonal (check|service)|annual (check|service)/i, true),
    S('commercial', 'Commercial cooling and refrigeration', /commercial|rooftop|\brtu\b|walk[- ]?in|freezer|cooler|refrigeration|restaurant/i),
  ],
  'tree-service': [
    S('tree-removal', 'Tree removal', /tree remov|remov\w* [\w\s,]{0,30}trees?|t(ook|ake|aking|aken) down [\w\s,]{0,25}(tree|oak|pine|maple)|cut(ting)? down/i, true),
    S('pruning', 'Pruning', /prun|trimm|crown|dead ?wood|(cut|remov)\w* [\w\s]{0,15}(limb|branch)/i, true),
    S('stump-grinding', 'Stump grinding', /stump/i, true),
    S('storm-damage', 'Storm damage', /storm|fallen tree|fell (on|over|across)|hurricane|emergency tree/i),
    S('tree-health', 'Tree health check', /arborist|tree health|diseas|tree (inspection|assessment)/i),
    S('cabling-bracing', 'Cabling and bracing', /cabling|bracing/i),
    S('lot-clearing', 'Lot clearing', /(lot|land|brush) clear|clear(ed|ing) (the |our |my |a )?(lot|land)/i),
  ],
  roofing: [
    S('roof-replacement', 'Roof replacement', /(new|replac\w*|re-?) ?(the |our |my |a |entire |whole )*roof|roof (replac|install)|shingle/i, true),
    S('leak-repair', 'Leak and roof repair', /leak|roof repair|repair\w* (the |our |my |a )*roof|flashing/i, true),
    S('roof-inspection', 'Roof inspection', /inspect/i, true),
    S('storm-damage', 'Storm and hail damage', /storm|hail|wind damage|insurance claim|hurricane/i),
    S('emergency-tarp', 'Emergency tarp', /tarp|emergency roof/i),
    S('gutters', 'Gutters', /gutter/i),
  ],
  'pest-control': [
    S('general-pest-control', 'General pest control', /pest control|exterminat|\bants?\b|roach|spider|\bbugs\b/i, true),
    S('rodent-exclusion', 'Rodent trapping and closing up', /rodent|\bmice\b|\bmouse\b|\brats?\b/i, true),
    S('termite-treatment', 'Termite treatment and reports', /termite|\bwdo\b|\bwdi\b/i),
    S('bed-bug-treatment', 'Bed bug treatment', /bed ?bug/i),
    S('mosquito-control', 'Mosquito control', /mosquito/i),
    S('wildlife-removal', 'Bats, squirrels and raccoons', /wildlife|squirrel|raccoon|\bbats?\b|opossum|possum/i),
    S('one-time-visit', 'One-time visit', /one[- ]time (visit|service|treatment)/i),
  ],
  plumbing: [
    S('drain-cleaning', 'Drain cleaning', /drain|clog|unclog|backed up|snak(e|ed|ing)|hydro ?jet/i, true),
    S('leak-repair', 'Leak repair', /leak|burst|broken pipe/i, true),
    S('water-heaters', 'Water heaters', /water heater|hot water/i, true),
    S('toilets', 'Toilet repair', /toilet/i, true),
    S('faucets-fixtures', 'Faucets and fixtures', /faucet|fixture|\bsink\b|shower (head|valve)|garbage disposal/i, true),
    S('tankless', 'Tankless water heaters', /tankless|navien|rinnai/i),
    S('sewer-lines', 'Sewer lines', /sewer|main line/i),
    S('repiping', 'Repiping', /re-?pip(e|ing)/i),
  ],
  windows: [
    S('window-replacement', 'Window replacement', /(replac\w*|new|install\w*) [\w\s,]{0,25}windows?|windows? (replac|install)/i, true),
    S('patio-doors', 'Patio doors', /patio door|sliding (glass )?door|french door/i, true),
    S('entry-doors', 'Entry doors', /entry door|front door|exterior door/i, true),
    S('double-hung', 'Double-hung windows', /double[- ]hung/i),
    S('casement-awning', 'Casement and awning windows', /casement|awning window/i),
    S('sliding', 'Sliding windows', /sliding window|slider/i),
    S('picture', 'Picture windows', /picture window/i),
    S('bay-bow', 'Bay and bow windows', /\bbay\b|bow window/i),
    S('window-repair', 'Window repair', /(window|glass|screen|seal) (repair|replacement glass)|foggy|broken (window|glass|seal)/i),
  ],
};
/** Services for one lead. `reviews` = single sentences, without the ones that say what was missing or went wrong. Proof first, then the usual ones for the trade, each marked. */
export function findServices(trade, category, reviews) {
  const list = SERVICES[trade]; if (!list) return [];
  const got = list.map((s) => {
    const inCat = s.proof.test(category), inRev = reviews.some((r) => s.proof.test(r));
    if (inCat || inRev) return { key: s.key, name: s.label, confirmed: true, source: inRev ? 'named in a Google review' : 'Google category' };
    if (s.typical && (!s.when || s.when.test(category))) return { key: s.key, name: s.label, confirmed: false, source: `usual for the trade (${category || trade}), ask the owner` };
    return null;
  }).filter(Boolean);
  return [...got.filter((s) => s.confirmed), ...got.filter((s) => !s.confirmed)];
}
