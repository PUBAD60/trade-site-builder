import site from '../../site.config'; import { range as calc, type Ask } from './cost-core';
export { show } from './cost-core';
export const cost = site.extra!.cost;
export const range = (a: Ask) => calc(a, cost);
