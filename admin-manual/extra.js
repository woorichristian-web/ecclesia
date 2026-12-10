<script>
/* 화면 이동: #home(메인 메뉴) · #p-<페이지> · #m-<항목>(그 항목이 든 페이지를 열고 이동) · #ev-<행사> · #bulletin… · 반편성 Tool 단계 */
{
  const APP = '송청 행정 매뉴얼 & 아카이브';
  const modes = document.getElementById('modes'), man = document.getElementById('manualView'), tool = document.getElementById('toolView');
  const pages = [...man.querySelectorAll('.mpage')];
  const isStep = k => typeof STEPS !== 'undefined' && STEPS.some(s => s[0] === k);
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let curPage = null;
  const fab = document.createElement('a'); fab.className = 'backfab'; fab.hidden = true; document.body.appendChild(fab);
  function setMode(m) {
    const t = m === 'tool';
    man.hidden = t; tool.hidden = !t;
    for (const b of modes.querySelectorAll('button')) { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    const sb = document.getElementById('selbar'); if (!t && sb) sb.hidden = true;
    if (t) { document.title = '송청 반편성 Tool'; curPage = null; fab.hidden = false; fab.href = '#home'; fab.textContent = '← 메인'; }
  }
  function pageFor(k) {
    if (!k || k === 'home' || k === 'manual') return 'p-home';
    if (k.startsWith('ev-')) return 'evView';
    if (k === 'bulletin' || k.startsWith('bulletin-')) return 'p-bulletin';
    const el = document.getElementById(k), pg = el && el.closest('.mpage');
    return pg ? pg.id : null;
  }
  function route() {
    const k = decodeURIComponent(location.hash.slice(1));
    if (isStep(k)) { setMode('tool'); return; }
    const p = pageFor(k) || 'p-home';
    setMode('manual');
    for (const x of pages) x.hidden = x.id !== p;
    const pg = document.getElementById(p), h1 = pg.querySelector('h1');
    if (p !== 'evView') document.title = p === 'p-home' ? APP : (h1 ? h1.textContent + ' · ' : '') + APP;
    const target = k && k !== p && !k.startsWith('bulletin') && !k.startsWith('ev-') ? document.getElementById(k) : null;
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: p === curPage && !reduce() ? 'smooth' : 'auto' }));
    else if (p !== curPage || p === 'evView') window.scrollTo({ top: 0 });
    curPage = p;
    const up = p === 'evView' ? ['#p-events', '← 행사 목록'] : ['#home', '← 메인'];
    fab.hidden = p === 'p-home'; fab.href = up[0]; fab.textContent = up[1];
  }
  document.addEventListener('click', e => {
    if (e.target.closest('.backfab') && location.hash === fab.getAttribute('href')) { e.preventDefault(); route(); return; }
    const b = e.target.closest('[data-mode]'); if (!b) return;
    if (b.dataset.mode === 'tool') { setMode('tool'); try { if (typeof go === 'function' && typeof S !== 'undefined') go(S.step); } catch (err) {} window.scrollTo({ top: 0 }); }
    else if (location.hash.slice(1) === 'home') route(); else location.hash = 'home';
  });
  window.addEventListener('hashchange', route);
  /* 각 페이지 위쪽 목차: 그 페이지의 패널 제목 */
  for (const pg of pages) {
    const toc = pg.querySelector('.ptoc'); if (!toc) continue;
    const secs = [...pg.querySelectorAll('section.panel[id]')];
    if (secs.length < 2) { toc.remove(); continue; }
    toc.innerHTML = secs.map(s => { const t = s.querySelector('h2'); return `<a class="chip" href="#${s.id}">${t ? t.textContent : s.id}</a>`; }).join('');
  }
  for (const tb of document.querySelectorAll('.stk')) { const hs = [...tb.querySelectorAll('thead th')].map(x => x.textContent); for (const tr of tb.querySelectorAll('tbody tr')) [...tr.cells].forEach((c, i) => c.dataset.l = hs[i] || ''); }
  route();
}
</script>
