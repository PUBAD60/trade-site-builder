/** Reads the "top 3 reviews" cell and takes a short, exact extract from each one. Nothing is reworded. */
const BAD = /\b(but|however|mistake|unfortunately|had hoped|wish|only (issue|complaint)|late|expensive|surgery|divorce|sick|hospital|can.t fault|although|except)\b/i;
const GOOD = /\b(recommend|highly|unrecognizable|professional|great|clean|job|work|team|quick|time|price|reasonabl[ey]|careful|explain|lights?|yard|beautiful|excellent|outstanding|friendly|reliable)(ed|ly|al|s)?\b/gi;
// An extract has to praise the work. A line that only describes the customer's problem is no use on its own.
const PRAISE = /\b(recommend\w*|highly|professional\w*|great|good|nice|happy|pleased|love[ds]?|clean(er|ed)?|careful\w*|quick(ly)?|friendly|reliable|amazing|beautiful\w*|excellent|outstanding|awesome|perfect\w*|fantastic|wonderful|best|fair|easygoing|reasonabl[ey]|well done)\b/i;
export const doubt = (t) => BAD.test(t) || /\b(careful around|did ?n.t|not include)\b/i.test(t);
export function parseReviews(cell) {
  return cell.split(/\n(?=\d+\. )/).map((r) => r.match(/^\d+\.\s+(.+?)\s+\[(\d)s\]\s+([^:]*?ago)[^:]*:\s*([\s\S]+)$/)).filter(Boolean).map(([, name, stars, age, body]) => {
    const tags = body.match(/\sServices?\s+(?!not listed)(.+)$/)?.[1] ?? '';
    const text = body.replace(/\s(Price assessment|Services?)\s+[\s\S]*$/, '').replace(/\s+/g, ' ').trim();
    return { name, rating: Number(stars), age, text, tags: tags.replace(/ (Repair|Quote) wait time.*$/, '') };
  });
}
export function extract(text, max = 170) {
  const s = text.match(/[^.!?]+[.!?]+/g)?.map((x) => x.trim()) ?? []; // a sentence cut off by Google is left out
  let best = '', top = 0;
  for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) {
    const t = s.slice(i, j + 1).join(' ');
    if (t.length > max) break;
    if (t.length < 40 || BAD.test(t) || !PRAISE.test(t) || !text.includes(t)) continue;
    const score = (t.match(GOOD)?.length ?? 0) * 12 + Math.min(t.length, 130) / 6;
    if (score > top) { top = score; best = t; }
  }
  return best;
}
