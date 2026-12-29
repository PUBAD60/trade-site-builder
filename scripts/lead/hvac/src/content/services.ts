import site from '../../site.config';
const city = site.contact.city;
/** Photo id of the service's own picture, as set in site.services. */
const img = (slug: string, fallback = 'hero') => (site.services as any[]).find((s) => s.slug === slug)?.image ?? fallback;
/** An own work photo whose id contains `part` (for example "rooftop"), if the lead has one. */
const own = (part: string): string | undefined => ((site.extra as any)?.lead?.work ?? []).find((w: { id: string }) => w.id.includes(part.replace(/-/g, '_')))?.id;

export type Block =
  | { type: 'checks'; title: string; lead?: string; items: { t: string; d: string }[]; photo?: string }
  | { type: 'prices'; title: string; lead?: string; system: 'ac' | 'heat' }
  | { type: 'steps'; title: string; lead?: string; items: { t: string; d: string }[]; photo?: string }
  | { type: 'compare'; title: string; lead?: string; cols: [string, string]; rows: [string, string, string][] }
  | { type: 'still'; title: string; text: string[]; img: string; alt: string; link: { label: string; href: string } }
  | { type: 'note'; title: string; text: string; list?: string[]; photo?: string }
  | { type: 'price'; title: string; amount: string; text: string; link: { label: string; href: string } }
  | { type: 'readings'; title: string; lead: string; rows: [string, string][] };
export interface Page { title: string; desc: string; h1: string; lead: string; photo: string; cta: { label: string; href: string }; urgent?: boolean; blocks: Block[]; faq: { q: string; a: string }[] }

export const pages: Record<string, Page> = {
  'ac-repair': {
    title: `AC repair in ${city}`, desc: `AC running but not cooling? Three things to check first, what the symptoms usually mean, and what a repair visit involves in ${city}.`,
    h1: 'AC not cooling? Try these three things first.', lead: 'A few causes are quick to rule out yourself. If none of them is it, here is what to expect from a repair visit.', photo: img('ac-repair'), urgent: true, cta: { label: 'Book an AC repair', href: '/quote/?need=cooling' },
    blocks: [
      { type: 'steps', title: 'Before you book a visit', items: [
        { t: 'Look at the filter', d: 'If you cannot see light through it, change it. A blocked filter can freeze the coil and stop the cooling.' },
        { t: 'Check both breakers', d: 'The indoor and outdoor units are often on separate ones. Reset a tripped breaker once. If it trips again, leave it off and call.' },
        { t: 'Look for ice', d: 'Ice on the pipe or coil means turn cooling off and set the fan to On. Thawing can take a few hours, and a frozen system cannot be tested properly.' } ] },
      { type: 'checks', title: 'What the symptom usually means', photo: own('york-condensers') ?? own('outdoor'), items: [
        { t: 'Outdoor unit hums, fan is still', d: 'Often a failed capacitor or a fan motor that will not start. The capacitor is one of the more common small parts to fail.' },
        { t: 'Runs all day, never gets there', d: 'Could be a dirty coil, low refrigerant or a duct that has come apart. A very hot day also makes any system work longer.' },
        { t: 'Cools, then stops, then cools', d: 'Short cycling. Sometimes the thermostat, a float switch, an overheating compressor or a unit that was too large from day one.' },
        { t: 'Water by the furnace or air handler', d: 'Usually a blocked condensate drain line. Turn cooling off so it does not overflow.' },
        { t: 'Warm air from the vents, outdoor unit silent', d: 'Check the breaker and the outdoor disconnect first. A dead outdoor unit with the indoor fan running points to a power or control fault.' } ] },
      { type: 'steps', title: 'What a repair visit usually involves', items: [
        { t: 'Questions first', d: 'When it started, what it does, what you already tried. Small details narrow the search quickly.' },
        { t: 'Look and measure', d: 'Filter, coil, drain, thermostat, then electrical readings and refrigerant pressures at both units.' },
        { t: 'A clear answer before work starts', d: 'What failed, what the fix is and whether it is worth doing on a unit of that age. You decide before anything is replaced.' } ] },
      { type: 'note', title: 'If someone says it needs refrigerant', text: 'Refrigerant does not get used up. If it is low, it leaked out somewhere. Ask where the leak is and how it will be fixed before you pay for a top-up.' },
    ],
    faq: [
      { q: 'Can an older R-410A system still be repaired?', a: 'Usually yes. Newer units use different refrigerants, but that does not make an R-410A unit unserviceable. Parts for it are still widely available.' },
      { q: 'Why does the AC freeze up?', a: 'The usual causes are a blocked filter, low airflow from a dirty coil or closed vents, or low refrigerant from a leak. Turn cooling off, run the fan to thaw it, and have the cause found, because it will freeze again.' },
      { q: 'How long does a typical AC repair take?', a: 'Many repairs, such as a capacitor, contactor or drain clearing, are done in one visit. Parts that need ordering can take longer.' },
    ],
  },
  'heating-repair': {
    title: `Heating and furnace repair in ${city}`, desc: `No heat in ${city}? Quick checks, warning signs that mean leave the house, and what a furnace repair visit involves.`,
    h1: 'No heat tonight? Start here.', lead: 'Some furnace faults take five minutes to rule out. A few are a reason to leave the house.', photo: img('heating-repair'), urgent: true, cta: { label: 'Book a heating repair', href: '/quote/?need=heat' },
    blocks: [
      { type: 'note', title: 'Leave first, call second', text: 'If you smell rotten eggs or a carbon monoxide alarm is sounding, get everyone out. Then call 911 or your gas utility from outside. Do not look for the source yourself.' },
      { type: 'steps', title: 'Safe things to check', items: [
        { t: 'Thermostat', d: 'Set it to Heat, five degrees above the room. Set the fan to Auto. On runs the fan even when nothing is being heated.' },
        { t: 'Furnace switch', d: 'There is usually a light switch on or near the furnace. It gets knocked off more often than you would think.' },
        { t: 'Filter and outside pipes', d: 'Change a clogged filter. If your furnace vents through the wall, clear snow and leaves from around the pipes.' },
        { t: 'Breaker', d: 'Reset it once only. A breaker that trips twice is telling you something.' } ] },
      { type: 'checks', title: 'What the symptom usually means', items: [
        { t: 'Starts, runs a minute, shuts off', d: 'Often a dirty flame sensor, or overheating from poor airflow. Both can be tested in one visit.' },
        { t: 'Blower runs, air is cold', d: 'The burners are not staying lit. Ignition, flame sensing, a gas valve or a tripped safety switch can all cause it.' },
        { t: 'Clicking, then nothing', d: 'The igniter is trying and failing, or the control board is not getting the signal to continue.' },
        { t: 'Heat pump runs, house stays cool', d: 'In freezing weather a heat pump has to defrost. Heavy ice that stays on the outdoor unit is worth a call.' } ] },
      { type: 'note', photo: own('package'), title: 'About “cracked heat exchanger”', text: 'It is a real fault and it can be dangerous. It is also a phrase that has sold a lot of furnaces. If you are told you have one, ask to see it, and ask what test found it. A second opinion is reasonable before replacing a furnace over it.' },
    ],
    faq: [
      { q: 'Why does my furnace start and then shut off?', a: 'Two common reasons are a dirty flame sensor and overheating from poor airflow. Both can be tested in one visit.' },
      { q: 'Is it safe to use my oven for heat?', a: 'No. A gas oven can fill a room with carbon monoxide. Use electric heaters, one to an outlet, three feet clear of anything that burns.' },
      { q: 'Should I have a carbon monoxide alarm?', a: 'Yes, on every level and near bedrooms. Test it monthly and replace it on the date printed on the back.' },
    ],
  },
  'ac-installation': {
    title: `AC installation and replacement in ${city}`, desc: `Planning a new AC in ${city}? What size to ask for, how to compare quotes, and what the installation involves.`,
    h1: 'A new AC, sized for your house.', lead: 'The unit matters less than the sizing and the install. Here is what a good job looks like and what to ask.', photo: img('ac-installation'), cta: { label: 'Ask about a new AC', href: '/quote/?need=new' },
    blocks: [
      { type: 'steps', title: 'How a new system is usually planned', items: [
        { t: 'Look at the house', d: 'Room sizes, windows, insulation, existing ducts and where the equipment sits.' },
        { t: 'Size it with a calculation', d: 'A load calculation, not a rule of thumb. An oversized unit cools fast, cycles on and off and dries the air poorly.' },
        { t: 'Compare in writing', d: 'Model, size, efficiency rating, what is replaced and what is reused. Quotes only compare when those match.' },
        { t: 'Install, start up and test', d: 'The old equipment comes out, the new unit is set and connected, then refrigerant charge, airflow and electrical readings are checked.' } ] },
      { type: 'checks', title: 'Questions worth asking any installer', photo: own('package-unit') ?? own('package'), items: [
        { t: 'How was the size chosen?', d: 'The answer should mention a load calculation, not only the size of the old unit.' },
        { t: 'Are the ducts and the thermostat part of the job?', d: 'A new unit on leaky or undersized ducts will not perform as it should.' },
        { t: 'Who handles the permit?', d: 'Many areas require one for replacing a system. Ask who pulls it and who is at the inspection.' },
        { t: 'What is covered, and by whom?', d: 'Get the equipment warranty and any labor warranty in writing, with what each covers and for how long.' } ] },
      { type: 'note', title: 'Package units and split systems', text: 'A split system has an outdoor condenser and an indoor coil. A package unit holds everything in one cabinet outside, with ducts running to the house. Which one fits depends on the house and what is there now.' },
      { type: 'note', title: 'Not sure whether to repair or replace?', text: 'Age, repair history and the type of refrigerant all matter. The repair or replace page lays out how to think about it.', list: ['Under 10 years old: repair is usually the better call.', 'Over 15 years old with repeat repairs: start comparing replacement.', 'Ask for the repair and the replacement written down side by side.'] },
    ],
    faq: [
      { q: 'What size AC do I need?', a: 'It depends on the house, not only its square footage: insulation, windows, sun exposure and ducts all count. A load calculation gives the real number. Be wary of any quote that only matches the old unit.' },
      { q: 'How long does a new AC take to install?', a: 'A straight swap is often done in a day. Duct changes, a new pad or electrical work can add time.' },
      { q: 'Does a new AC need a permit?', a: 'In many places, yes. Ask who pulls it. A job done without a required permit can cause trouble later when you sell.' },
    ],
  },
  'furnace-installation': {
    title: `Heating system installation in ${city}`, desc: `Replacing a furnace or other heating system in ${city}? Fuel choices, sizing, what an installation involves and what to ask.`,
    h1: 'Heating replacement, done the plain way.', lead: 'A furnace is sized, vented and tested like any other major system. Here is what to look for in a quote.', photo: img('furnace-installation'), cta: { label: 'Ask about a new furnace', href: '/quote/?need=new' },
    blocks: [
      { type: 'steps', title: 'What a heating installation involves', items: [
        { t: 'Check what is there', d: 'Fuel, venting, gas line, electrical supply, ducts and the filter location.' },
        { t: 'Size and select', d: 'Heat loss for the house sets the size. An oversized furnace short cycles and wears faster.' },
        { t: 'Remove and set the new unit', d: 'Disconnect, take out the old furnace, set the new one level and connect gas, power, venting and ducts.' },
        { t: 'Start up and test', d: 'Check gas pressure, burner operation, temperature rise, airflow, venting and the safety switches. Carbon monoxide at the vent is worth testing.' } ] },
      { type: 'compare', title: 'Furnace efficiency, in plain words', lead: 'Efficiency is the share of fuel that becomes heat in the house.', cols: ['Standard efficiency', 'High efficiency'], rows: [
        ['Typical rating', 'Around 80 percent', '90 percent or more'],
        ['Venting', 'Metal flue to the chimney or roof', 'Plastic pipe, usually through the wall'],
        ['Condensate', 'None', 'Makes water, needs a drain'],
        ['Upfront cost', 'Lower', 'Higher, with lower fuel use'] ] },
      { type: 'checks', title: 'Questions worth asking any installer', items: [
        { t: 'Is the vent size and routing correct?', d: 'Venting is a safety matter. It has to match the furnace and the code.' },
        { t: 'Will the ducts handle it?', d: 'Undersized return ducts cause overheating and noise.' },
        { t: 'Where does the condensate go?', d: 'High efficiency furnaces need a drain and sometimes a pump.' },
        { t: 'What is the plan for a carbon monoxide alarm?', d: 'Alarms should be on every level. A replacement is a good moment to check them.' } ] },
    ],
    faq: [
      { q: 'How long does a furnace last?', a: 'Often 15 to 20 years with regular care. Frequent repairs, a rusted heat exchanger or a failed safety test are reasons to start comparing replacement.' },
      { q: 'Can I switch from gas to electric or a heat pump?', a: 'Often yes. It depends on the electric service, the ducts and your local fuel costs. Ask for both options written side by side.' },
      { q: 'Do I need a new thermostat with a new furnace?', a: 'Not always. Some furnaces need a compatible one to use all their stages. Ask what the installer plans to do.' },
    ],
  },
  commercial: {
    title: `Commercial cooling and refrigeration in ${city}`, desc: `Rooftop units, walk-in coolers and freezers, and kitchen refrigeration in ${city}. Warning signs, usual causes and what to have ready.`,
    h1: 'Commercial cooling and refrigeration.', lead: 'When a rooftop unit or a walk-in cooler fails, product and customers are at stake. Here is what to watch, what is usually wrong and what helps a technician work fast.', photo: img('commercial'), urgent: true, cta: { label: 'Ask about a commercial job', href: '/quote/?need=commercial' },
    blocks: [
      { type: 'checks', title: 'Equipment this covers', items: [
        { t: 'Rooftop units', d: 'Packaged heating and cooling units on a flat roof, common on shops, offices and restaurants.' },
        { t: 'Walk-in coolers and freezers', d: 'Insulated rooms with a condensing unit and an evaporator inside, held at a fixed temperature.' },
        { t: 'Kitchen refrigeration', d: 'Reach-in coolers, prep tables, ice machines and similar equipment in a commercial kitchen.' } ] },
      { type: 'checks', title: 'Warning signs worth acting on early', photo: own('walk-in') ?? own('cooler'), items: [
        { t: 'Box temperature creeping up', d: 'A walk-in that drifts warm on a busy day may have a dirty condenser, a failing fan or a frosted evaporator.' },
        { t: 'Ice on the evaporator or on the floor', d: 'A defrost problem, a bad door gasket or a blocked drain.' },
        { t: 'Compressor short cycling or running nonstop', d: 'Could be a refrigerant leak, an airflow problem or an electrical fault. Running it harder can damage it.' },
        { t: 'Rooftop unit not cooling the space', d: 'Dirty filters or coils, a failed fan motor, a thermostat fault or low refrigerant.' } ] },
      { type: 'note', title: 'Protect the product first', text: 'If a cooler or freezer stops, keep the door closed to hold the cold. Check the temperature and follow your food safety rules about what is still safe to keep or sell. Move product to working storage if the wait will be long.' },
      { type: 'steps', title: 'What to have ready when you call', items: [
        { t: 'The equipment', d: 'Make, model and the plate on the unit if you can read it, and where it is: roof, back room, kitchen.' },
        { t: 'What it is doing', d: 'Temperature now, when it started, any noise, ice or alarm. Photos help.' },
        { t: 'Access', d: 'Roof access, ladder or hatch, and who can let a technician in. A clear path saves time on site.' } ] },
    ],
    faq: [
      { q: 'How often should a walk-in cooler be serviced?', a: 'A common schedule is at least twice a year: clean the condenser coil, check the fans, gaskets, defrost and drain, and read temperatures and pressures. Busy kitchens benefit from more.' },
      { q: 'Why is my walk-in cooler warm?', a: 'The usual suspects are a dirty condenser, a failed fan motor, a frosted evaporator, a door that does not seal or low refrigerant. Check the door and the gasket first.' },
      { q: 'Can I clean the condenser myself?', a: 'Brushing loose dirt off the coil with the power off is fine. Use a coil brush or a vacuum, not a pressure washer, and do not bend the fins. Anything deeper is a job for a technician.' },
    ],
  },
  'heat-pumps': {
    title: `Heat pumps in ${city}`, desc: `How a heat pump heats and cools, how it handles cold weather, and what to ask before choosing one in ${city}.`,
    h1: 'Heat pumps: one system, both seasons.', lead: 'A heat pump moves heat instead of making it. In summer it works like an AC. In winter it runs in reverse.', photo: img('heat-pumps'), cta: { label: 'Ask about a heat pump', href: '/quote/?need=new' },
    blocks: [
      { type: 'steps', title: 'How it works', items: [
        { t: 'Summer', d: 'It takes heat out of the house and releases it outside, like any air conditioner.' },
        { t: 'Winter', d: 'It pulls heat from the outside air, even when it is cold, and brings it indoors.' },
        { t: 'Defrost', d: 'In cold, damp weather ice forms on the outdoor coil. The unit melts it off now and then. A little steam from it is normal.' } ] },
      { type: 'compare', title: 'Heat pump or furnace and AC', lead: 'Neither is right for every house.', cols: ['Heat pump', 'Furnace and AC'], rows: [
        ['Equipment', 'One system heats and cools', 'Two systems'],
        ['Heating source', 'Electricity', 'Gas, oil or electric'],
        ['Cold snaps', 'Efficiency drops as it gets colder, so many installs add backup heat', 'Output stays steady'],
        ['Running cost', 'Depends on your electric rate', 'Depends on your fuel rate'] ] },
      { type: 'note', title: 'Backup heat and your electrical panel', text: 'Electric backup strips draw a lot of power. Ask whether the panel and wiring can carry the load, or whether the house needs an upgrade.', list: ['A dual fuel setup pairs a heat pump with a gas furnace for the coldest days.', 'A cold climate model keeps more of its output at low temperatures.', 'The thermostat and the ducts matter as much as the outdoor unit.'] },
    ],
    faq: [
      { q: 'Is a heat pump enough for a cold winter?', a: 'It can be, with the right model and sizing, and many homes keep backup heat for the coldest days. Ask for the rated output at your usual winter low, not only the spring number.' },
      { q: 'Is the steam from my heat pump normal?', a: 'Yes, during defrost. It should clear in a few minutes. Ice that builds and stays is worth a call.' },
      { q: 'Does a heat pump need the same upkeep as an AC?', a: 'It needs the same: a clean filter, clear space around the outdoor unit and a yearly check. It runs in both seasons, so it gets used more.' },
    ],
  },
  ductless: {
    title: `Ductless mini-splits in ${city}`, desc: `Ductless mini-split systems in ${city}: where they fit, how they are installed and what to ask before you choose.`,
    h1: 'Ductless mini-splits.', lead: 'No ducts needed. An outdoor unit connects to one or more wall units by a small line set. Good for additions, garages, sunrooms and houses with no ductwork.', photo: img('ductless'), cta: { label: 'Ask about a mini-split', href: '/quote/?need=new' },
    blocks: [
      { type: 'checks', title: 'Where a mini-split fits', photo: own('mini-split-indoor') ?? own('mini-split'), items: [
        { t: 'Additions and bonus rooms', d: 'Extending ducts to a new room is often hard or too weak. A mini-split serves it directly.' },
        { t: 'Houses without ducts', d: 'Older homes with radiators or baseboard heat can add cooling without opening walls.' },
        { t: 'The one hot room', d: 'A room that never matches the rest can get its own control.' },
        { t: 'Garages, shops and sunrooms', d: 'Spaces that are used some of the time and heat or cool on their own schedule.' } ] },
      { type: 'steps', title: 'What an installation involves', items: [
        { t: 'Pick the spots', d: 'The indoor head needs clear airflow and a place to drain. The outdoor unit needs space and a short, tidy line set run.' },
        { t: 'Mount and connect', d: 'A small hole through the wall carries the refrigerant lines, drain and wiring. The line set is covered outside.' },
        { t: 'Evacuate, charge and test', d: 'A vacuum pump removes air and moisture from the lines before refrigerant is released. Then the system is tested in heating and cooling.' } ] },
      { type: 'note', title: 'One head or several', text: 'A single head serves one space. A multi-zone system runs several heads from one outdoor unit. More heads means more control, and a larger outdoor unit.' },
    ],
    faq: [
      { q: 'Does a mini-split also heat?', a: 'Most are heat pumps, so they heat and cool. Ask for the rated heating output at your usual winter low.' },
      { q: 'How is a mini-split different from a window unit?', a: 'It is quieter, more efficient and permanent. The noisy part is outside, and nothing blocks a window.' },
      { q: 'How do I clean a mini-split?', a: 'Slide the indoor filters out every month or two in heavy use, rinse and let them dry. The coil and blower wheel inside need a technician every so often.' },
    ],
  },
  maintenance: {
    title: `HVAC tune-ups in ${city}`, desc: `What a good HVAC tune-up includes, what you can do yourself and when to schedule one in ${city}.`,
    h1: 'What a good tune-up covers.', lead: 'Done before the season, a tune-up finds small problems while they are cheap to fix. Here is what a proper one covers.', photo: img('maintenance'), cta: { label: 'Book a tune-up', href: '/quote/?need=maintenance' },
    blocks: [
      { type: 'steps', title: 'What a cooling tune-up covers', items: [
        { t: 'Inside', d: 'Filter, indoor coil, blower, condensate drain and the thermostat.' },
        { t: 'Outside', d: 'Condenser coil, fan, wiring, contactor and capacitor.' },
        { t: 'Readings', d: 'Refrigerant pressures, temperature drop across the coil and the amps the motors draw, compared with the maker’s specs.' } ] },
      { type: 'steps', title: 'What a heating tune-up covers', items: [
        { t: 'Burners and ignition', d: 'Clean the burners and flame sensor. Check the igniter and the gas valve.' },
        { t: 'Heat exchanger and venting', d: 'Inspect for cracks, rust and blockage. Check that the flue vents properly.' },
        { t: 'Airflow and safety', d: 'Filter, blower and the limit switches. Test carbon monoxide at the vent and in the house.' } ] },
      { type: 'checks', title: 'What you can do yourself', items: [
        { t: 'Change the filter', d: 'Every one to three months depending on the filter, pets and dust. Check the label for the size.' },
        { t: 'Clear the outdoor unit', d: 'Keep two feet of space around it. Remove leaves and cut back plants.' },
        { t: 'Rinse the outdoor coil gently', d: 'Turn the power off at the disconnect first. Use a garden hose on low pressure from the outside in.' },
        { t: 'Check the drain', d: 'Make sure condensate drains freely and the pan is dry.' } ] },
      { type: 'note', title: 'When to schedule', text: 'Spring for cooling and fall for heating, before the first hot or cold stretch, when repair calls are busiest.' },
    ],
    faq: [
      { q: 'How often should I have my HVAC system serviced?', a: 'Once a year is the usual advice for each system, or twice a year for a heat pump or a system that runs a lot. Older equipment benefits most.' },
      { q: 'What should a tune-up report show?', a: 'Written readings: pressures, temperatures, amps and what was cleaned. A visit with no numbers is hard to compare next year.' },
      { q: 'How often should I change my filter?', a: 'Every one to three months for a one-inch filter. Thicker filters can last longer. Check it monthly in a busy season.' },
    ],
  },
};
