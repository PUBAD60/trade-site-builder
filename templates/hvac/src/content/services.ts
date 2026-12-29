import site from '../../site.config';
import { usd } from '@core/lib/estimate';
const x = site.extra!, city = site.contact.city, fee = usd(x.fees.visit);
const range = (id: string) => { const j = site.estimator!.jobs.find((k) => k.id === id)!; const m = Math.max(...site.estimator!.factors.find((f) => f.id === 'tier')!.options.map((o) => o.multiply ?? 1)); const r = (n: number) => usd(Math.round(n / 500) * 500); return j.unit ? `${usd(j.unit.perLow)} to ${r(j.unit.perHigh * m)}` : `${r(j.low)} to ${r(j.high * m)}`; };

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
    title: `AC repair in ${city}`, desc: `AC running but not cooling? What to check first, what common repairs cost, and a ${fee} visit in ${city}.`,
    h1: 'AC not cooling? Try these three things first.', lead: `If they do not fix it, a visit is ${fee}. You see the price before we touch anything.`, photo: 'gauges', urgent: true, cta: { label: 'Book an AC repair', href: '/quote/?need=repair&problem=cooling' },
    blocks: [
      { type: 'steps', title: 'Before you pay for a visit', items: [ { t: 'Look at the filter', d: 'If you cannot see light through it, change it. A blocked filter can freeze the coil and stop the cooling.' }, { t: 'Check both breakers', d: 'The indoor and outdoor units are often on separate ones. Reset a tripped breaker once. If it trips again, leave it off and call.' }, { t: 'Look for ice', d: 'Ice on the pipe or coil means turn cooling off and set the fan to On. Thawing can take a few hours, and we cannot test it frozen.' } ] },
      { type: 'prices', title: 'Common AC repairs', lead: 'Part and labor, fitted and tested.', system: 'ac' },
      { type: 'checks', title: 'What the symptom usually means', photo: 'open-unit', items: [ { t: 'Outdoor unit hums, fan is still', d: 'Often the capacitor. It is one of the cheaper repairs.' }, { t: 'Runs all day, never gets there', d: 'Could be a dirty coil, low refrigerant or a duct that has come apart.' }, { t: 'Cools, then stops, then cools', d: 'Short cycling. Sometimes the thermostat, sometimes a unit that was too large from day one.' }, { t: 'Water by the furnace', d: 'Usually a blocked drain line. Turn cooling off so it does not overflow.' } ] },
      { type: 'note', title: 'If someone says it needs refrigerant', text: 'Refrigerant does not get used up. If it is low, it leaked out somewhere. Ask where the leak is and what it costs to fix before you pay for a top-up.' },
    ],
    faq: [ { q: 'Can you still repair an R-410A system?', a: 'Yes. New units use different refrigerants, but that does not make an R-410A unit unserviceable.' }, { q: 'How fast can you come?', a: 'Call for the current wait. In a heat wave we put homes with babies, older adults and ill people first, and we say so up front.' } ],
  },
  'heating-repair': {
    title: `Heating and furnace repair in ${city}`, desc: `No heat in ${city}? Quick checks, warning signs that mean leave the house, and typical furnace repair prices.`,
    h1: 'No heat tonight? Start here.', lead: 'Some furnace faults take five minutes to rule out. A few are a reason to leave the house.', photo: 'snow', urgent: true, cta: { label: 'Book a heating repair', href: '/quote/?need=repair&problem=heat' },
    blocks: [
      { type: 'note', title: 'Leave first, call second', text: 'If you smell rotten eggs or a carbon monoxide alarm is sounding, get everyone out. Then call 911 or your gas utility from outside. Do not look for the source yourself.' },
      { type: 'steps', title: 'Safe things to check', items: [ { t: 'Thermostat', d: 'Set it to Heat, five degrees above the room. Set the fan to Auto. On runs the fan even when nothing is being heated.' }, { t: 'Furnace switch', d: 'There is usually a light switch on or near the furnace. It gets knocked off more often than you would think.' }, { t: 'Filter and outside pipes', d: 'Change a clogged filter. If your furnace vents through the wall, clear snow and leaves from around the pipes.' }, { t: 'Breaker', d: 'Reset it once only. A breaker that trips twice is telling you something.' } ] },
      { type: 'prices', title: 'Common heating repairs', lead: 'Most no-heat calls end with one of these.', system: 'heat' },
      { type: 'note', photo: 'furnace', title: 'About “cracked heat exchanger”', text: 'It is a real fault and it can be dangerous. It is also a phrase that has sold a lot of furnaces. If we find one, we show you the crack on camera and give you the picture. If another company told you this, we will take a second look for the normal visit fee.' },
    ],
    faq: [ { q: 'Why does it start and then shut off?', a: 'Two common reasons are a dirty flame sensor and overheating from poor airflow. Both can be tested in one visit.' }, { q: 'Is it safe to use my oven for heat?', a: 'No. A gas oven can fill a room with carbon monoxide. Use electric heaters, one to an outlet, three feet clear of anything that burns.' }, { q: 'Do you repair boilers?', a: 'Ask when you call. It depends on the make and the fault, and we will say no if it is not our kind of job.' } ],
  },
  'ac-installation': {
    title: `AC installation in ${city}`, desc: `Replacing an air conditioner in ${city}: typical installed price, what is included and how we choose the right unit.`,
    h1: 'A new AC should fit the house, not the old label.', lead: 'Copying the size of the last unit repeats the last mistake. We measure first.', photo: 'tech', cta: { label: 'Get three AC options', href: '/quote/?need=new&interest=ac' },
    blocks: [
      { type: 'price', title: 'Typical installed price', amount: range('ac'), text: 'For a mid-size home with ducts in fair shape. The low end is a single-speed unit, the high end is variable speed.', link: { label: 'Adjust it for your home', href: '/new-system/?system=ac#range' } },
      { type: 'compare', title: 'One speed, two speeds or variable', lead: 'This is most of the price difference.', cols: ['Single speed', 'Variable speed'], rows: [ ['How it runs', 'Full power or off', 'Low and long, faster when needed'], ['What you notice', 'A clear start and stop', 'A steady, quiet background'], ['Humidity', 'Fair', 'Better, because it runs longer'], ['Repairs later', 'Simple, cheaper parts', 'Costlier electronics'] ] },
      { type: 'steps', title: 'Installation day', photo: 'register', items: [ { t: 'Morning', d: 'Floors covered. Old refrigerant is recovered, not vented. The old unit comes out.' }, { t: 'Midday', d: 'New pad if it needs one, new coil, new or flushed lines, new breaker if the label calls for it.' }, { t: 'Afternoon', d: 'Lines pressure-tested and pulled to a vacuum. Then we start it, record the readings and show you the thermostat.' } ] },
      { type: 'note', title: 'The coil inside matters too', text: 'The outdoor unit and the indoor coil are designed as a pair. If a quote only lists the outdoor unit, ask whether the coil is being replaced and whether the two are a listed match.' },
    ],
    faq: [ { q: 'How long does it take?', a: 'Usually one day for an AC and coil. Duct or electrical work can add a second.' }, { q: 'Should I replace the furnace at the same time?', a: 'Only if it is close to the end as well. Doing both saves labor, but it is not a rule. We price it both ways.' } ],
  },
  'furnace-installation': {
    title: `Furnace installation in ${city}`, desc: `New gas furnace in ${city}: price range, venting, permits and the tests to ask for on the day.`,
    h1: 'A new furnace, vented and tested properly.', lead: 'The furnace is half the job. The venting, gas pressure and airflow are the other half.', photo: 'basement', cta: { label: 'Get three furnace options', href: '/quote/?need=new&interest=furnace' },
    blocks: [
      { type: 'compare', title: 'Standard or high efficiency', cols: ['Standard', 'High efficiency'], rows: [ ['Exhaust', 'Metal flue, often up the chimney', 'Plastic pipe through the wall'], ['Needs', 'A sound flue', 'A drain nearby for the water it makes'], ['Fits best', 'When the flue is good and access is tight', 'Most basements'], ['Watch for', 'A water heater left alone on a flue that is now too big', 'Where the pipe ends outside'] ] },
      { type: 'price', title: 'Typical installed price', amount: range('furnace'), text: 'For a mid-size home. New venting and the permit are included. Duct repairs are a separate line.', link: { label: 'Adjust it for your home', href: '/new-system/?system=furnace#range' } },
      { type: 'readings', title: 'Numbers to ask for at the end', lead: 'We leave these with you. Any installer should be able to.', rows: [ ['Gas pressure', 'Measured with the burner running, against the label'], ['Temperature rise', 'Air out minus air in, inside the range on the label'], ['Duct pressure', 'Shows whether the ducts are choking the fan'], ['Carbon monoxide', 'Tested in the exhaust and in the room'] ] },
      { type: 'note', title: 'Thinking about a heat pump too?', text: 'If the AC is also getting old, a heat pump with a furnace behind it is worth pricing. It uses the same ducts.' },
    ],
    faq: [ { q: 'Can you install one in winter?', a: 'Yes. Most swaps take a day. We can leave electric heaters if the house will be cold overnight.' }, { q: 'Do I need a permit?', a: 'Usually, yes. We apply for it, and the inspector’s visit is part of the job.' } ],
  },
  'heat-pumps': {
    title: `Heat pumps in ${city}`, desc: `How heat pumps handle ${city} winters, what they cost installed and when dual fuel makes more sense.`,
    h1: 'A heat pump is an AC that also runs backwards.', lead: 'One outdoor unit cools the house in July and heats it in January. The question is what happens on the coldest nights.', photo: 'heatpump', cta: { label: 'Ask about a heat pump', href: '/quote/?need=new&interest=heat-pump' },
    blocks: [
      { type: 'still', title: 'Where the heat comes from', text: ['Even cold air holds some heat. The outdoor unit collects it, and the indoor coil releases it into your ducts.', 'As it gets colder, there is less to collect. That is why a heat pump here usually has a backup, either electric strips or a gas furnace.'], img: 'dual-fuel-winter', alt: 'Cutaway house in winter with a heat pump outside, a furnace in the basement and warm air moving through the rooms', link: { label: 'Open the 3D house', href: '/new-system/?system=dual-fuel' } },
      { type: 'compare', title: 'All electric, or with gas behind it', cols: ['Heat pump alone', 'Dual fuel'], rows: [ ['Coldest nights', 'Electric backup strips help', 'Gas furnace takes over'], ['Needs', 'Room in the electrical panel', 'A gas line and a flue'], ['Moving parts', 'One system', 'Two systems that share ducts'], ['Installed price', range('heat-pump'), range('dual-fuel')] ] },
      { type: 'checks', title: 'What we check before saying yes', items: [ { t: 'The electrical panel', d: 'Backup strips draw a lot. An older panel may not have room.' }, { t: 'The ducts', d: 'Heat pump air is warm, not hot, so more of it has to move. Tight ducts show up quickly.' }, { t: 'Drafts and insulation', d: 'Sometimes a day of air sealing makes a smaller system possible.' }, { t: 'Where the unit sits', d: 'Clear of roof drips, raised off the ground, and not under a bedroom window.' } ] },
      { type: 'note', title: 'On your bills', text: 'We will not promise a saving. It depends on your electric and gas rates, your house and how you use it. We can work through your last twelve months of bills with you.' },
    ],
    faq: [ { q: 'Is steam from the outdoor unit normal?', a: 'Yes, in cold damp weather. It is melting frost off its own coil. It should clear in about ten minutes.' }, { q: 'Why does the air feel cooler than from my furnace?', a: 'It is. A furnace sends out hot air in bursts. A heat pump sends milder air for longer. The room ends up at the same temperature.' } ],
  },
  ductless: {
    title: `Ductless mini-splits in ${city}`, desc: `Ductless heating and cooling for additions, attics and older ${city} homes. Price per room and where the units go.`,
    h1: 'For the rooms your ducts never reached.', lead: 'An indoor unit on the wall, a slim one outside and a small hole between them.', photo: 'head', cta: { label: 'Price a ductless system', href: '/quote/?need=new&interest=ductless&ducts=none' },
    blocks: [
      { type: 'price', title: 'Typical price per room', amount: range('ductless'), text: 'Installed, with a normal pipe run.', link: { label: 'Set the number of rooms', href: '/new-system/?system=ductless#range' } },
      { type: 'checks', title: 'Good places for one', photo: 'ductless-out', items: [ { t: 'A finished attic', d: 'It gets the most heat and usually has the weakest duct.' }, { t: 'A room over the garage', d: 'Cold floor, three outside walls, end of the line for the ducts.' }, { t: 'A house with radiators', d: 'Keep the radiators for heat and add cooling without opening walls.' }, { t: 'An addition or workshop', d: 'Its own system, on only when you are in there.' } ] },
      { type: 'still', title: 'Where the air goes', text: ['In summer the cool air leaves along the ceiling and sinks. In winter the vanes tip down so the warm air reaches your feet first.', 'So the unit should not blow straight at a bed or a desk. We tape the outline on the wall and agree on the spot with you before drilling.'], img: 'ductless-summer', alt: 'Cutaway house with three ductless indoor units sending cool air along the ceilings', link: { label: 'Open the 3D house', href: '/new-system/?system=ductless' } },
      { type: 'note', title: 'When we would talk you out of it', text: 'Many small closed-off rooms means many indoor units, and the price climbs. If your ducts are sound, a normal system often costs less and shows less.' },
    ],
    faq: [ { q: 'Do they look bulky?', a: 'An indoor unit is about three feet wide and a foot tall. There are also floor and ceiling versions, which cost more.' }, { q: 'Who cleans the filters?', a: 'You can. The front lifts up and the mesh rinses under a tap. We do a deeper clean of the fan and coil at a tune-up.' } ],
  },
  maintenance: {
    title: `AC and furnace tune-ups in ${city}`, desc: `What a real heating or cooling tune-up covers in ${city}, with the readings written down. ${usd(x.fees.tuneUp)} a visit.`,
    h1: 'A tune-up with the numbers written down.', lead: `${usd(x.fees.tuneUp)} for one system, one season. If a visit takes ten minutes and ends in a sales pitch, that was not a tune-up.`, photo: 'thermostat', cta: { label: 'Book a tune-up', href: '/quote/?need=maintenance' },
    blocks: [
      { type: 'readings', title: 'Cooling visit, in spring', lead: 'About an hour. You get each of these on paper or by email.', rows: [ ['Capacitor', 'Measured and compared with its label'], ['Refrigerant', 'Checked by temperature first, so gauges only go on if needed'], ['Coils and drain', 'Outdoor coil washed, drain line flushed'], ['Cooling across the coil', 'Air in and air out, in degrees'] ] },
      { type: 'readings', title: 'Heating visit, in fall', lead: 'Before the first cold week, when the calendar still has room.', rows: [ ['Flame sensor and igniter', 'Cleaned and tested'], ['Heat exchanger', 'Inspected, with photos if anything looks wrong'], ['Carbon monoxide', 'Tested in the exhaust and near the furnace'], ['Temperature rise', 'Compared with the range on the label'] ] },
      { type: 'note', photo: 'meter', title: 'What you can do yourself', text: 'You do not need us for these.', list: ['Look at the filter once a month', 'Keep two feet clear around the outdoor unit', 'Rinse the outdoor coil gently with a hose, power off', 'Leave the supply registers open'] },
      { type: 'price', title: `Or join the ${x.plan.name}`, amount: `${usd(x.plan.price)} a ${x.plan.per}`, text: `Both visits for one system, plus ${x.plan.points[4].toLowerCase()}.`, link: { label: 'See the plan', href: '/maintenance-plan/' } },
    ],
    faq: [ { q: 'Will skipping a year void my warranty?', a: 'Some manufacturers ask for proof of upkeep. Check your warranty booklet. Our written readings count as a record.' }, { q: 'When should I book?', a: 'March to May for cooling, September to early November for heating.' } ],
  },
  'ducts-air-quality': {
    title: `Ductwork and air quality in ${city}`, desc: `Weak rooms, dusty registers or damp air in ${city} homes. What duct work can fix, what it cannot, and when cleaning is worth it.`,
    h1: 'One room is always wrong. It is often the ducts.', lead: 'A bigger system pushed through bad ducts is a louder version of the same problem.', photo: 'register', cta: { label: 'Get the ducts looked at', href: '/quote/?need=air' },
    blocks: [
      { type: 'checks', title: 'What we find most', photo: 'furnace', items: [ { t: 'Joints that have come apart', d: 'You end up heating the basement or crawl space.' }, { t: 'Not enough return', d: 'Air is pushed into bedrooms and has no way back when the door is shut.' }, { t: 'A long run to a far room', d: 'The last register gets what is left over.' }, { t: 'Dampers nobody knew about', d: 'Small levers on the duct. Sometimes the whole fix is turning one.' } ] },
      { type: 'steps', title: 'How we work it out', items: [ { t: 'Measure', d: 'Airflow at each register and pressure in the main duct, with doors open and closed.' }, { t: 'Show you', d: 'A sketch of the house with the numbers on it.' }, { t: 'Fix the cheap things first', d: 'Dampers, sealing and a return grille come before new duct.' } ] },
      { type: 'compare', title: 'Is duct cleaning worth it?', lead: 'Sometimes. It is sold far more often than it is needed.', cols: ['Probably yes', 'Probably not'], rows: [ ['After', 'A remodel or a move into a neglected house', 'A normal year with regular filter changes'], ['You see', 'Mold, pests or clumps blowing out', 'A gray film on the grille'], ['Better first step', 'Fix the leak or damp that caused it', 'A better filter that your fan can handle'] ] },
      { type: 'note', title: 'Humidity', text: 'Dry air in winter and sticky air in summer have different fixes. We measure for a few days before suggesting a humidifier or dehumidifier. A thicker filter or a slower fan speed is sometimes enough.' },
    ],
    faq: [ { q: 'Why is there no price here?', a: `Ducts cannot be priced unseen. The visit is ${fee}, and you get the readings and a written price whether you go ahead or not.` }, { q: 'Should I buy the thickest filter?', a: 'Not without checking. A filter that is too dense for your fan cuts airflow and can cause breakdowns.' } ],
  },
};
