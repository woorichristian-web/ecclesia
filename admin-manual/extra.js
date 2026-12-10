<script>
{
  const modes = document.getElementById('modes'), man = document.getElementById('manualView'), tool = document.getElementById('toolView');
  const isStep = k => typeof STEPS !== 'undefined' && STEPS.some(s => s[0] === k);
  function setMode(m, push) {
    const t = m === 'tool';
    man.hidden = t; tool.hidden = !t;
    for (const b of modes.querySelectorAll('button')) { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    const sb = document.getElementById('selbar'); if (!t && sb) sb.hidden = true;
    document.title = t ? '송청 수련회 반편성 Tool' : '송청 행정 매뉴얼';
    if (push) {
      try { if (t && typeof go === 'function' && typeof S !== 'undefined') go(S.step); else if (!t) history.replaceState(null, '', '#manual'); } catch (e) {}
      window.scrollTo({ top: 0 });
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mode]'); if (b) { setMode(b.dataset.mode, true); return; }
    const a = e.target.closest('#manualView a[href^="#m-"]'); if (a) { e.preventDefault(); const el = document.querySelector(a.getAttribute('href')); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });
  window.addEventListener('hashchange', () => { const k = location.hash.slice(1); if (isStep(k)) setMode('tool'); else if (k === 'manual') setMode('manual'); });
  const h0 = location.hash.slice(1);
  setMode(isStep(h0) ? 'tool' : 'manual');
  for (const tb of document.querySelectorAll('.stk')) { const hs = [...tb.querySelectorAll('thead th')].map(x => x.textContent); for (const tr of tb.querySelectorAll('tbody tr')) [...tr.cells].forEach((c, i) => c.dataset.l = hs[i] || ''); }
}
</script>
