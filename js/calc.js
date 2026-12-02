// Charitable donation tax credit. Pure functions, unit-tested in Node.
import { clamp, round2 } from './fin.js';

/**
 * Government figures in percent. Verify for the current year before publishing.
 * The first 200 of donations is taken at the lowest federal rate. Donations above 200 get the
 * high rate, except the part matched to income above the top federal bracket threshold, which gets the top rate.
 */
export const RATES = {
  asOf: 2026,
  firstAmount: 200,
  federal: {
    2026: { low: 14, high: 29, top: 33, topThreshold: 258482 },
    2025: { low: 14.5, high: 29, top: 33, topThreshold: 253414 },
  },
  provinces: {
    ON: { low: 5.05, high: 11.16 },
  },
};

/** Credit for one return. s = {first, fedLow, fedHigh, fedTop, topThreshold, provLow, provHigh}, rates in percent. */
export function creditOn(donation, income, s) {
  const d = Math.max(0, Number(donation) || 0);
  const first = Math.min(d, s.first);
  const rest = d - first;
  const top = Math.min(rest, Math.max(0, (Number(income) || 0) - s.topThreshold));
  const mid = rest - top;
  const parts = [
    { label: `First ${s.first}`, amount: first, federal: (first * s.fedLow) / 100, provincial: (first * s.provLow) / 100 },
    { label: `Above ${s.first}`, amount: mid, federal: (mid * s.fedHigh) / 100, provincial: (mid * s.provHigh) / 100 },
    { label: 'Above top bracket', amount: top, federal: (top * s.fedTop) / 100, provincial: (top * s.provHigh) / 100 },
  ];
  const federal = round2(parts.reduce((t, p) => t + p.federal, 0));
  const provincial = round2(parts.reduce((t, p) => t + p.provincial, 0));
  return { parts, federal, provincial, total: round2(federal + provincial) };
}

/**
 * Full result. inputs: donation, income, spouseIncome (0 if none), year ('2026' or '2025'),
 * topThreshold (optional override), province ('ON' or 'custom'), customLow and customHigh (percent).
 */
export function analyze(inputs, rates = RATES) {
  const i = inputs || {};
  const year = rates.federal[i.year] ? i.year : String(rates.asOf);
  const fed = rates.federal[year];
  const prov = rates.provinces[i.province] || { low: clamp(Number(i.customLow) || 0, 0, 100), high: clamp(Number(i.customHigh) || 0, 0, 100) };
  const s = {
    first: rates.firstAmount,
    fedLow: fed.low,
    fedHigh: fed.high,
    fedTop: fed.top,
    topThreshold: Number(i.topThreshold) > 0 ? Number(i.topThreshold) : fed.topThreshold,
    provLow: prov.low,
    provHigh: prov.high,
  };
  const donation = Math.max(0, Number(i.donation) || 0);
  const income = Math.max(0, Number(i.income) || 0);
  const spouseIncome = Math.max(0, Number(i.spouseIncome) || 0);

  const c = creditOn(donation, income, s);
  const net = round2(donation - c.total);

  // Tip: one return claiming everything (at the higher income) against splitting the gift evenly.
  let tip = null;
  if (spouseIncome > 0) {
    const combined = creditOn(donation, Math.max(income, spouseIncome), s).total;
    const split = round2(creditOn(donation / 2, income, s).total + creditOn(donation / 2, spouseIncome, s).total);
    tip = { combined, split, gain: round2(combined - split) };
  }

  return {
    parts: c.parts,
    federal: c.federal,
    provincial: c.provincial,
    total: c.total,
    net,
    effective: donation > 0 ? c.total / donation : 0,
    tip,
  };
}
