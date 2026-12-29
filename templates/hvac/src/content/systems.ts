import type { SiteConfig } from '@core/lib/config';
import { usd } from '@core/lib/estimate';
import type { SystemId } from '../client/house';

/** Plain explanations for the 3D house. Prices are read from site.config.ts. */
export interface Part { id: string; name: string; what: string; life?: string; price?: string }
export interface System { id: SystemId; name: string; line: string; summer: string; winter: string; suits: string; ask: string; parts: Part[] }

export function systems(site: SiteConfig): System[] {
  const rep = (id: string) => { const r = site.extra!.repairs.find((x: any) => x.id === id); return r ? `${r.part} ${usd(r.low)} to ${usd(r.high)}` : ''; };
  const ductAdd = site.estimator!.factors.find((f) => f.id === 'ducts')!.options.find((o) => o.value === 'tired')!.add!;
  const list = (...a: string[]) => a.filter(Boolean).join('. ') + '.';

  const ducts: Part = { id: 'ducts', name: 'Ducts', what: 'Sheet metal runs that carry air from the basement to the registers in each room. The path is the same all year. Only the temperature of the air changes.', life: 'Often outlasts two or three systems if the joints are sealed.', price: `Duct repairs usually add around ${usd(ductAdd)}. We price them after a look.` };
  const filter: Part = { id: 'filter', name: 'Return and filter', what: 'Room air is pulled back through this large grille and a filter before it is heated or cooled again. A blocked filter is behind a lot of breakdowns.', life: 'Check the filter once a month.', price: 'You can change this one yourself.' };
  const thermostat: Part = { id: 'thermostat', name: 'Thermostat', what: 'Tells the equipment when to run. It cannot make the system stronger, so turning it far down will not cool the house faster.', life: 'Often 10 years or more.', price: list(rep('thermostat')) };
  const coil: Part = { id: 'coil', name: 'Indoor coil', what: 'Sits on top of the furnace. In summer, cold refrigerant runs through it and the house air passing over it gives up heat and moisture. The water drains away through a small pipe.', life: 'Often 10 to 15 years, usually replaced with the outdoor unit.', price: list(rep('coil'), rep('drain')) };
  const furnace: Part = { id: 'furnace', name: 'Gas furnace', what: 'Burns gas in a sealed chamber and blows house air around the outside of it. Its fan also moves the air in summer. The exhaust leaves through its own pipe, so in a sound furnace it stays out of the air you breathe.', life: 'Often 15 to 20 years with yearly service.', price: list(rep('flame-sensor'), rep('igniter'), rep('blower-motor')) };

  return [
    { id: 'ac-furnace', name: 'AC and furnace', line: 'Electric cooling, gas heat. The most familiar setup in homes with ducts.',
      summer: 'The outdoor unit runs and pushes the heat from your rooms outside. The furnace fan moves the cooled air, but the burner stays off.',
      winter: 'The outdoor unit is off. The furnace burns gas, warms the air and sends the exhaust out through the wall.',
      suits: 'Homes with a gas line and ducts in decent shape.', ask: 'If one half is much newer than the other, ask whether both really need replacing.',
      parts: [
        { id: 'outdoor', name: 'Outdoor AC unit', what: 'Holds the compressor and a fan. It pumps refrigerant and dumps the heat from the house into the outside air. That is why the air above it feels warm.', life: 'Often 12 to 15 years.', price: list(rep('capacitor'), rep('fan-motor'), rep('compressor')) },
        coil, furnace, ducts, filter, thermostat ] },
    { id: 'heat-pump', name: 'Heat pump', line: 'One electric system that cools in summer and heats in winter.',
      summer: 'It works exactly like an air conditioner and moves heat from the rooms to the outside.',
      winter: 'It runs in reverse. Even cold air holds some heat, and the outdoor unit collects it and brings it indoors.',
      suits: 'Homes without gas, or anyone who wants one system instead of two.', ask: 'Ask how the model performs on the coldest nights here, and what the backup heat is.',
      parts: [
        { id: 'outdoor', name: 'Outdoor heat pump', what: 'Looks like an AC but has a valve that lets it run both ways. It works all year, so it stands on feet to stay clear of snow and to let meltwater drain. A little steam while it defrosts is normal.', life: 'Often 10 to 15 years, because it runs in both seasons.', price: list(rep('capacitor'), rep('compressor')) },
        { id: 'handler', name: 'Air handler', what: 'A cabinet with a fan and a coil that both heats and cools. There is no burner and no exhaust pipe. Most have electric backup heat for very cold nights.', life: 'Often 12 to 15 years.', price: list(rep('blower-motor'), rep('coil')) },
        ducts, filter, thermostat ] },
    { id: 'dual-fuel', name: 'Dual fuel', line: 'A heat pump for most days, a gas furnace for the coldest ones.',
      summer: 'The heat pump cools the house like a normal AC. The furnace only lends its fan.',
      winter: 'The heat pump does the work on ordinary winter days. When it gets very cold, the thermostat switches over to the gas furnace.',
      suits: 'Homes with gas and ducts, in places with a few hard cold spells each winter.', ask: 'Ask at what temperature it will switch over, and whether you can change that setting.',
      parts: [
        { id: 'outdoor', name: 'Outdoor heat pump', what: 'Cools in summer and heats on most winter days. It stands on feet so snow and meltwater stay clear of the coil.', life: 'Often 10 to 15 years.', price: list(rep('capacitor'), rep('compressor')) },
        { ...coil, what: 'Sits on top of the furnace. It cools the air in summer and warms it when the heat pump is heating.' },
        { ...furnace, what: 'Takes over on the coldest nights. Because it works fewer hours, it has an easier life than a furnace on its own.' }, ducts, filter,
        { ...thermostat, what: 'Decides which of the two heats the house, based on the outdoor temperature. It has to be a model that understands dual fuel.' } ] },
    { id: 'ductless', name: 'Ductless', line: 'A small indoor unit in each main room, and no ducts at all.',
      summer: 'Each indoor unit sends cool air out along the ceiling, and it sinks into the room. Every room has its own setting.',
      winter: 'The vanes tip down so warm air reaches the floor first and then rises.',
      suits: 'Older homes without ducts, additions, attics and rooms over a garage.', ask: 'Ask to see where each indoor unit and the outside pipe cover will go before you sign.',
      parts: [
        { id: 'outdoor', name: 'Outdoor unit', what: 'One slim unit can run several indoor ones. It blows out of the front, so it needs clear space ahead of it.', life: 'Often 12 to 15 years.', price: 'Repairs are priced after a visit. Parts vary a lot by brand.' },
        { id: 'head', name: 'Indoor unit', what: 'Cools or heats the room it is in. The washable filter behind the front cover needs a rinse every few weeks.', life: 'Often 12 to 15 years.', price: `Usually ${usd(site.estimator!.jobs.find((j) => j.id === 'ductless')!.unit!.perLow)} to ${usd(site.estimator!.jobs.find((j) => j.id === 'ductless')!.unit!.perHigh)} per room, installed.` },
        { id: 'lines', name: 'Refrigerant lines', what: 'Two thin copper pipes, a cable and a drain, in a slim cover on the outside wall. They pass through a hole about three inches wide behind each indoor unit.', life: 'Normally lasts as long as the system.', price: 'Included in the price per room for a normal run.' } ] },
  ];
}
