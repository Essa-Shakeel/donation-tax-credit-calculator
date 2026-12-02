// UI wiring for Donation Tax Credit (Canada).
import { $, money, pct, readForm, onInput, kpis, table, ready } from './ui.js';
import { donutChart } from './chart.js';
import { analyze } from './calc.js';

const form = $('#inputs');

function render() {
  const v = readForm(form);
  const r = analyze(v);

  kpis($('#kpis'), [
    { label: 'Federal credit', value: money(r.federal) },
    { label: 'Provincial credit', value: money(r.provincial) },
    { label: 'Total credit', value: money(r.total), tone: 'main' },
    { label: 'Net cost of the gift', value: money(r.net), tone: 'good' },
    { label: 'Effective credit', value: pct(r.effective, 1) },
  ]);

  $('#verdict').textContent = `A ${money(v.donation, 0)} gift costs ${money(r.net)} after the ${money(r.total)} credit, ` +
    `an effective credit of ${pct(r.effective, 1)} of the amount given.`;

  table($('#table'), ['Part of the gift', 'Amount', 'Federal credit', 'Provincial credit'],
    r.parts.filter((p) => p.amount > 0).map((p) => [p.label, money(p.amount), money(p.federal), money(p.provincial)]),
    { num: [1, 2, 3] });

  donutChart($('#chart'), {
    labels: ['Federal credit', 'Provincial credit', 'Net cost'],
    data: [r.federal, r.provincial, Math.max(0, r.net)],
    y: (x) => money(x, 0),
    center: `Gift ${money(v.donation, 0)}`,
  });

  $('#tip').textContent = !r.tip
    ? 'Enter your spouse income to compare combining the gift with splitting it.'
    : r.tip.gain > 0
      ? `Claiming the whole gift on the higher-income return gives ${money(r.tip.combined)}. Splitting it evenly gives ${money(r.tip.split)}, so combining is worth ${money(r.tip.gain)} more.`
      : `Combining gives ${money(r.tip.combined)} and splitting gives ${money(r.tip.split)}, so there is no gain from combining.`;
}

onInput(form, render);
render();
ready();
