import site from '../../site.config';
const f = site.extra!.financing;
/** The financing terms, or null when anything the law expects next to a monthly figure is missing. */
export const terms = f && f.lender && f.amount && f.apr && f.payments && f.monthly && f.total ? f : null;
