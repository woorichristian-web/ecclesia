<script>
/* 전체 검색(#search): 행정 매뉴얼 항목, 행사 페이지, 주보 소식, 문서 보관함을 한 번에 찾습니다.
   검색어는 주소에 넣지 않고(주소는 영문만) 검색칸에 남겨 둡니다. 띄어 쓴 낱말은 모두 들어 있는 것만 찾습니다. */
{
  const form = document.getElementById('sbar'), q = document.getElementById('q'), page = document.getElementById('p-search');
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  let index = null;
  function build() {
    const out = [];
    const MAN = ['p-basic', 'p-year', 'p-sunday', 'p-regular', 'p-money', 'p-program', 'p-forms'];
    for (const pid of MAN) {
      const pg = document.getElementById(pid); if (!pg) continue;
      const where = norm(pg.querySelector('h1').textContent);
      for (const sec of pg.querySelectorAll('section.panel[id], details.panel[id]')) {
        const c = sec.cloneNode(true); c.querySelectorAll('.pcopy, button').forEach(x => x.remove());
        const tEl = c.querySelector('h2, summary b'); const title = norm(tEl ? tEl.textContent : sec.id);
        out.push({ g: '행정 매뉴얼', where, title, text: norm(c.textContent), href: '#' + sec.id });
      }
    }
    for (const e of window.SC_EVENTS || []) out.push({ g: '행사 페이지', where: e.when, title: e.name, href: '#ev-' + e.id,
      text: norm([e.name, e.when, e.sum, ...e.prep, ...e.steps.map(s => s.join(' ')), ...(e.awards || []).map(a => a.join(' ')), ...e.drafts.map(d => d.title + ' ' + d.body)].join(' ')) });
    const B = window.SC_BUL;
    if (B) for (const it of B.all) out.push({ g: '주보', where: B.dayLabel(it.d) + ' 주보', title: it.t, href: '#bulletin-m' + (+it.d.slice(5, 7)),
      text: norm([it.t, ...it.l, ...it.c.map(B.catName)].join(' ')) });
    for (const d of (window.SC_DOCS && window.SC_DOCS.all) || []) for (const s of d.sections) out.push({ g: '문서 보관함', where: d.title, title: s.h, href: '#doc-' + d.id,
      text: norm(s.h + ' ' + s.t) });
    return out;
  }
  function mark(s, terms) {
    let html = h(s);
    for (const t of terms) { const re = new RegExp(h(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); html = html.replace(re, m => `<mark>${m}</mark>`); }
    return html;
  }
  function snip(text, term) {
    const i = text.toLowerCase().indexOf(term.toLowerCase()); if (i < 0) return text.slice(0, 90);
    const a = Math.max(0, i - 40), b = Math.min(text.length, i + term.length + 60);
    return (a ? '…' : '') + text.slice(a, b) + (b < text.length ? '…' : '');
  }
  function render() {
    if (location.hash.slice(1) !== 'search') return;
    if (!index) index = build();
    const raw = norm(q.value), terms = raw.toLowerCase().split(' ').filter(Boolean);
    const hits = terms.length ? index.filter(r => { const t = (r.title + ' ' + r.text).toLowerCase(); return terms.every(x => t.includes(x)); }) : [];
    const groups = ['행정 매뉴얼', '행사 페이지', '주보', '문서 보관함'].map(g => [g, hits.filter(r => r.g === g)]).filter(([, l]) => l.length);
    page.innerHTML = `<header class="cover pcover"><div><a class="back" href="#home">← 행정 매뉴얼</a><h1>검색</h1><p>${terms.length ? `'${h(raw)}' 검색 결과 ${hits.length}건` : '위 검색칸에 찾을 낱말을 적어 주세요.'}</p></div></header>
      ${terms.length && !hits.length ? '<section class="panel"><p class="hint">찾은 내용이 없어요. 다른 낱말로 찾아보거나 띄어쓰기를 줄여 보세요.</p></section>' : ''}
      ${groups.map(([g, l]) => `<section class="panel"><div class="cgh"><h2>${h(g)}</h2><span class="hint">${l.length}건</span></div>
        <ul class="sres">${l.map(r => `<li><a href="${r.href}"><b>${mark(r.title, terms)}</b><span class="sw">${h(r.where)}</span></a><p>${mark(snip(r.text, terms[0]), terms)}</p></li>`).join('')}</ul></section>`).join('')}`;
  }
  let timer = null;
  q.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (!norm(q.value)) return; if (location.hash.slice(1) !== 'search') location.hash = 'search'; else render(); }, 250);
  });
  form.addEventListener('submit', e => { e.preventDefault(); clearTimeout(timer); if (location.hash.slice(1) !== 'search') location.hash = 'search'; else render(); q.blur(); });
  window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'search') clearTimeout(timer); render(); });
  window.SC_SEARCH = { render };
}
</script>
