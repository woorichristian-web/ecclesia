<script>
/* 화면 이동: #home(메인 메뉴) · #p-<페이지> · #m-<항목>(그 항목이 든 페이지를 열고 이동) · #ev-<행사> · #bulletin… · 반편성 Tool 단계 */
{
  const APP = '송청 행정 매뉴얼 & 아카이브';
  const modes = document.getElementById('modes'), man = document.getElementById('manualView'), tool = document.getElementById('toolView');
  const pages = [...man.querySelectorAll('.mpage')];
  const isStep = k => k === 'regroup';
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let curPage = null;
  const fab = document.createElement('a'); fab.className = 'backfab'; fab.hidden = true; document.body.appendChild(fab);
  const ARCH = new Set(['p-bulletin', 'p-docs']);
  const REC = new Set(['p-record', 'p-recev', 'p-recbuy']);
  /* 상단 메뉴: 행정 매뉴얼(#home) / 아카이브·도구(#archive). 반편성 Tool은 아카이브·도구 아래 */
  function setTop(g) {
    if (g) for (const n of document.querySelectorAll('.subrow, .homehint')) n.hidden = n.dataset.group !== g;
    for (const a of modes.querySelectorAll('[data-top]')) { const on = a.dataset.top === g; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } }
  function markSub(href) { for (const a of document.querySelectorAll('.subrow .sub')) { const on = href === 'tool' ? a.dataset.mode === 'tool' : a.getAttribute('href') === href; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } }
  function setMode(m) {
    const t = m === 'tool';
    man.hidden = t; tool.hidden = !t;
    if (t) { setTop('archive'); markSub('tool'); document.title = '송청 반편성 Tool'; curPage = null; if (window.SC_RG) window.SC_RG.render(); fab.hidden = false; fab.href = '#archive'; fab.textContent = '← 아카이브·도구'; }
  }
  function pageFor(k) {
    if (!k || k === 'home' || k === 'manual' || k === 'archive') return 'p-home';
    if (k.startsWith('ev-')) return 'evView';
    if (k === 'search') return 'p-search';
    if (k === 'record') return 'p-record';
    if (k.startsWith('rev-')) return 'p-recev';
    if (k.startsWith('pur-') || k.startsWith('pg-')) return 'p-recbuy';
    if (k === 'bulletin' || k.startsWith('bulletin-')) return 'p-bulletin';
    const el = document.getElementById(k), pg = el && el.closest('.mpage');
    return pg ? pg.id : null;
  }
  function route() {
    const k = decodeURIComponent(location.hash.slice(1));
    if (isStep(k)) { setMode('tool'); return; }
    const p = pageFor(k) || 'p-home';
    setMode('manual');
    const grp = p === 'p-home' ? (k === 'archive' ? 'archive' : 'manual') : REC.has(p) ? 'record' : (ARCH.has(p) ? 'archive' : 'manual');
    setTop(p === 'p-search' ? '' : grp);
    if (p === 'p-search' && window.SC_SEARCH) window.SC_SEARCH.render();
    for (const x of pages) x.hidden = x.id !== p;
    const pg = document.getElementById(p), h1 = pg.querySelector('h1');
    if (p !== 'evView') document.title = p === 'p-home' ? (grp === 'archive' ? '아카이브·도구 · ' : '') + APP : (h1 ? h1.textContent + ' · ' : '') + APP;
    const target = k && k !== p && !k.startsWith('bulletin') && !k.startsWith('ev-') ? document.getElementById(k) : null;
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: p === curPage && !reduce() ? 'smooth' : 'auto' }));
    else if (p !== curPage || p === 'evView' || p === 'p-home') window.scrollTo({ top: 0 });
    if (k === p) requestAnimationFrame(() => window.scrollTo({ top: 0 })); /* 페이지 주소로 바로 열 때 브라우저가 본문으로 내려가지 않게: 메뉴·검색창이 보이도록 맨 위 */
    curPage = p;
    markSub(p === 'evView' ? '#p-events' : p === 'p-bulletin' ? '#bulletin' : p === 'p-record' ? '#record' : '#' + p);
    const up = p === 'evView' ? ['#p-events', '← 행사 목록'] : REC.has(p) ? ['#record', '← 2027 연간 일정'] : grp === 'archive' ? ['#archive', '← 아카이브·도구'] : ['#home', '← 행정 매뉴얼'];
    fab.hidden = p === 'p-home' || p === 'p-record'; fab.href = up[0]; fab.textContent = up[1];
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && (a.closest('#site, .subrow') || a === fab) && location.hash === a.getAttribute('href')) { e.preventDefault(); route(); return; }
    const b = e.target.closest('[data-mode="tool"]'); if (!b) return;
    if (location.hash === '#regroup') setMode('tool'); else location.hash = 'regroup'; window.scrollTo({ top: 0 });
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('load', () => { const k = decodeURIComponent(location.hash.slice(1)); if (k && pageFor(k) === k) setTimeout(() => window.scrollTo({ top: 0 }), 0); });
  /* 각 페이지 위쪽 목차: 그 페이지의 패널 제목 */
  for (const pg of pages) {
    const toc = pg.querySelector('.ptoc'); if (!toc) continue;
    const secs = [...pg.querySelectorAll('section.panel[id]')];
    if (secs.length < 2) { toc.remove(); continue; }
    toc.innerHTML = secs.map(s => { const t = s.querySelector('h2'); return `<a class="chip" href="#${s.id}">${t ? t.textContent : s.id}</a>`; }).join('');
  }
  /* 매뉴얼 각 항목에 복사 버튼: 화면에 보이는 글 그대로 복사 */
  for (const sec of man.querySelectorAll('.mpage:not(#p-home):not(#p-events):not(#p-docs):not(#p-bulletin) section.panel[id], .mpage details.panel')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small pcopy'; b.textContent = '복사'; b.setAttribute('aria-label', '이 항목 복사');
    (sec.tagName === 'DETAILS' ? sec.querySelector('summary') : sec).appendChild(b);
  }
  man.addEventListener('click', async e => {
    const b = e.target.closest('.pcopy'); if (!b) return; e.preventDefault();
    const sec = b.closest('section.panel, details.panel'); const c = sec.cloneNode(true);
    c.querySelectorAll('.pcopy, button').forEach(x => x.remove());
    const tmp = document.createElement('div'); tmp.style.cssText = 'position:fixed;left:-9999px;top:0;width:800px'; tmp.appendChild(c); document.body.appendChild(tmp);
    if (c.tagName === 'DETAILS') c.open = true;
    const txt = c.innerText.replace(/\n{3,}/g, '\n\n').trim(); const html = c.querySelector('table') ? SC_html(c) : ''; tmp.remove();
    SC_flash(b, await SC_copy(txt, html));
  });
  for (const tb of document.querySelectorAll('.stk')) { const hs = [...tb.querySelectorAll('thead th')].map(x => x.textContent); for (const tr of tb.querySelectorAll('tbody tr')) [...tr.cells].forEach((c, i) => c.dataset.l = hs[i] || ''); }
  route();
}
</script>
