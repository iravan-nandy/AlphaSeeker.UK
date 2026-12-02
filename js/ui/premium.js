/* Alpha-Seeker — premium.js
   Moved verbatim from Alpha-Seeker.html lines 2232-2237, 2355-2365.
   COMMIT 1 IS A PURE MOVE: bodies are byte-identical; only `export`,
   `import` and this header were added. Do not reformat here. */


// There is no paid tier: charging for named-stock calls needs FCA authorisation
// (see the Disclosures section of index.html). All analyst content is visible
// to everyone, so the blur/lock is never applied. togglePremium is kept only so
// the 'premium:toggle' action stays registered; nothing in the page calls it.
export function applyPremiumState() {
  ['precAnalystView', 'momAnalystView', 'tradeLogView'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('prem-unlocked');
  });
}

export function togglePremium() {
  applyPremiumState();
}
