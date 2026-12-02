/* Alpha-Seeker — ui/describe.js
 *
 * Presentation layer for the signal engine.
 *
 * js/strategy/signals.js is locked bit-for-bit to the original monolith by
 * test/golden.mjs, and its labels and prose are written as instructions to the
 * reader ("PRECISION LONG", "SELL ALERT", "Open first DCA tranche", "stop just
 * back below ..."). Published to the public, that reads as buy/sell signals on
 * named stocks. FCA perimeter guidance (PERG 8.30) treats software that
 * generates specific buy, sell or hold signals as giving investment advice.
 *
 * So the engine keeps computing exactly what it always has, and everything the
 * visitor SEES goes through this module instead: a label that names the chart
 * state, and a description built from the measured numbers only. No entries,
 * stops, targets, sizing or "do this" language.
 *
 * Colour classes still come from sigClass(engine label) so the grid looks the
 * same; only the words change.
 */

// Engine label -> neutral description of the chart state.
const LABELS = {
  'PRECISION LONG ⚡':   '21 EMA pullback, light volume',
  'RECLAIM ⚡':          'Reclaimed a key average',
  'SELL ALERT 🚨':       'Under 21 EMA & 200 MA, heavy volume',
  'APPROACHING 👀':      '3–8% under the 21 EMA',
  'EXTENDED ⏸':         '2–10% above the 21 EMA',
  'TOO EXTENDED 🚫':     '10%+ above the 21 EMA',
  'CAUTION ⚠':          'Below the 200-day MA',
  'WATCH 🔍':            'Uptrend, no pattern',
  'EARNINGS RISK ⚠':    'Earnings due soon',
  'RECLAIM + HIGHS 🔥':  'Reclaim near 20-day high',
  'MOMENTUM LONG 🔥':    'Near 20-day high, heavy volume',
  'BUILD POSITION 📈':   'Near 20-day high',
  'VOLUME SURGE ⚡':     'Volume surge above 21 EMA',
  'WAIT 🕐':             'Under 21 EMA, above 200 MA',
  'HOLD / WATCH':        'Above key averages',
  'AVOID ❌':            'Weak structure',
  'N/A':                 'N/A',
};

export function neutralLabel(label) {
  if (!label) return 'N/A';
  return LABELS[label] || label;
}

const pct = (v) => (v >= 0 ? '+' : '') + v.toFixed(1) + '%';

/**
 * Factual description of where the stock sits, built from the engine's meta
 * rather than its prose. `desk` is 'precision' or 'momentum'.
 */
export function neutralDetail(sig, desk, sym, d) {
  if (!sig) return '—';
  const s = sig[desk];
  const meta = sig.meta || {};
  if (!s || s.label === 'N/A') return 'Not enough price history to describe this chart.';

  const facts = [];
  if (meta.pct21 != null)    facts.push('Price ' + pct(meta.pct21) + ' vs the 21 EMA');
  if (meta.volRatio != null) facts.push('5-day volume ' + Math.round(meta.volRatio * 100) + '% of the 20-day average');
  if (meta.pct200 != null)   facts.push((meta.pct200 >= 0 ? 'above' : 'below') + ' the 200-day average (' + pct(meta.pct200) + ')');
  else if (meta.pct50 != null) facts.push(pct(meta.pct50) + ' vs the 50 EMA');
  if (desk === 'momentum' && meta.high20 != null && d && d.price) {
    facts.push(pct((d.price - meta.high20) / meta.high20 * 100) + ' from the 20-day high');
  }
  let out = facts.length ? facts.join(' · ') + '.' : '';

  if (meta.reclaim && meta.reclaim.bull && meta.reclaim.text) out += ' ' + meta.reclaim.text;

  if (s._earnGated && d && d.earnDays != null) {
    out += ' Earnings are due in ' + d.earnDays + ' day' + (d.earnDays === 1 ? '' : 's') +
           (d.earnings && d.earnings.date ? ' (' + d.earnings.date + ')' : '') + ' — prices can gap on results.';
  }

  const edge = desk === 'precision' && meta.profile && meta.profile.best;
  if (edge) {
    const H = meta.profile.horizon;
    const when = edge.firedNow ? ' That pattern appears on the latest bar.'
               : (edge.recent != null && edge.recent <= 3) ? ' That pattern appeared ' + edge.recent + ' bar' + (edge.recent === 1 ? '' : 's') + ' ago.'
               : '';
    out += ' Historical pattern on ' + (sym || 'this chart') + ': when it ' + edge.name + ', the following ' + H +
           ' days averaged ' + pct(edge.avg) + ' (' + Math.round(edge.win) + '% positive, ' + edge.n +
           ' occurrences).' + when + ' In-sample, before costs — a description of the past, not a forecast.';
  }
  return out.trim() || '—';
}
