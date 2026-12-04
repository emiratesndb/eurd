/* EURD live counters — illustrative, see methodology.html */
(function () {
  const STORAGE_KEY = 'eurd_counters_v1';

  const DEFAULTS = {
    visits: 12840,
    bonds: 45000000,
    partners: 32,
    lastTick: Date.now()
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULTS };
      const parsed = JSON.parse(raw);
      return { ...DEFAULTS, ...parsed };
    } catch (e) {
      return { ...DEFAULTS };
    }
  }

  function saveState(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  let state = loadState();
  const now = Date.now();
  const elapsedSec = Math.floor((now - state.lastTick) / 1000);
  if (elapsedSec > 0) {
    state.visits += elapsedSec;                        // +1 / sec
    state.bonds += elapsedSec * (0.00001 / 60);        // +0.001% / min (of base)
    state.partners += Math.floor(elapsedSec / 3600);    // +1 / hour
    state.lastTick = now;
  }

  function fmtInt(n) {
    return Math.floor(n).toLocaleString('en-US');
  }

  function fmtBonds(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return Math.floor(n).toString();
  }

  function render() {
    const v = document.getElementById('stat-visits');
    const b = document.getElementById('stat-bonds');
    const p = document.getElementById('stat-partners');
    if (v) v.textContent = fmtInt(state.visits);
    if (b) b.textContent = '€' + fmtBonds(state.bonds);
    if (p) p.textContent = fmtInt(state.partners);
  }

  function tickVisits() { state.visits += 1; render(); }
  function tickBonds()  { state.bonds += 45000000 * 0.00001; render(); }
  function tickPartners() { state.partners += 1; render(); }

  document.addEventListener('DOMContentLoaded', () => {
    render();
    setInterval(tickVisits, 1000);        // +1 visit / sec
    setInterval(tickBonds, 60000);        // +0.001% / min
    setInterval(tickPartners, 3600000);   // +1 partner / hour
    setInterval(() => saveState(state), 10000);
  });

  window.EURDCounters = { get: () => ({ ...state }), render };
})();
