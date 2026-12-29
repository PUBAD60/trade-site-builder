import site, { rates } from '../../site.config';
import { usd } from '@core/lib/estimate';
export const afterHourly = rates.hourly * rates.afterHoursMultiply;
export const tripFee = usd(rates.tripFee), hourly = usd(rates.hourly), afterRate = Number.isInteger(afterHourly) ? usd(afterHourly) : `$${afterHourly.toFixed(2)}`;
export const NOT_YET = 'Priced after a visit';
export const priceOf = (slug?: string) => { const f = slug ? rates.flat[slug] : undefined; return f ? `${usd(f.low)} to ${usd(f.high)}` : NOT_YET; };
export const hasFlat = (slug?: string) => !!(slug && rates.flat[slug]);
/** Phone number that never breaks across two lines. */
export const phone = site.contact.phone.replace(/ /g, '\u00a0');
