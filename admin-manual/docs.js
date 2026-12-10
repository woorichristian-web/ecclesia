<script>
/* 문서 보관함(#p-docs): 받은 문서의 내용을 그대로 옮겨 적고, 문단별·전체 복사와 원본 파일 받기를 둡니다. */
window.SC_copy = async function (t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
};
window.SC_flash = function (btn, ok) { const l = btn.dataset.label || btn.textContent; btn.dataset.label = l; btn.textContent = ok ? '복사됨' : '복사 안 됨'; setTimeout(() => { if (btn.isConnected) btn.textContent = l; }, 1500); };
{
  const DOCS = [
    { id: 'assembly-2026', title: '2026년도 제3회 송림 청소년부 학생총회 안내', kind: '안내문·신청서', date: '2026.11.29', ev: 'assembly',
      source: '2026년도_제3회_송림_청소년부_정기총회_후보자_등록.hwp',
      note: "원문 2번째 줄의 '2026년도 송림 청소년부를 섬길 학생 임원'은 원본 그대로 옮겼습니다(27년 임원 선출 안내).",
      sections: [
        { h: '인사', t: '샬롬!\n2026년도 송림 청소년부를 섬길 학생 임원을 선출합니다.\n그리스도의 몸 된 교회와 한 영혼을 섬기며 한 해 동안 헌신할 지체를 모집합니다.\n\n나를 능하게 하신 그리스도 예수 우리 주께 내가 감사함은 나를 충성되이 여겨 내게 직분을 맡기심이니.\n우리 주의 은혜가 그리스도 예수 안에 있는 믿음과 사랑과 함께 넘치도록 풍성하였도다\n(디모데전서 1장 12,14절)' },
        { h: '가. 학생총회 일정', t: '* 학생총회 일시 : 2026년 12월 20일(주일) 1부, 2부 예배\n1) 후보자 등록기간 : 2026년 11월 29일(주일) - 12월 06일(주일)\n2) 후보자 인터뷰기간 : 2026년 12월 07일(월) - 12월 12일(토)\n3) 후보자 발표 : 2026년 12월 13일(주일)\n4) 후보연설 및 투표 : 2026년 12월 20일(주일) 1부, 2부 예배' },
        { h: '나. 입후보자격', t: '1) 회장 : 17-18세 (고1-고2) / 부회장, 총무 : 나이 제한 없음\n2) 송림 청소년부 신앙훈련을 수료한 자\n3) 신앙인으로 학업과 경건에 공동체에 본이 되는 자' },
        { h: '다. 선출분야', t: '1) 송림 청소년부 1부, 2부 회장 – 송림 청소년부 예배 사회 및 임원진 대표\n2) 송림 청소년부 1부, 2부 부회장 – 송림 청소년부 예배 사회 및 임원진 부대표\n3) 송림 청소년부 1부, 2부 총무 – 송림 청소년부 예배 광고 및 임원진 실무 담당\n* 각 영역 중복하여 출마 가능' },
        { h: '신청서', form: [['이름', ''], ['학년', '( 1부 / 2부 ) & 학년 :'], ['연락처', ''], ['부모님 연락처', ''], ['부모님 확인', ''], ['신청 항목 (V표시, 중복출마 가능)', '□ 회장   □ 부회장   □ 총무']],
          t: '[신청서]\n이름 : \n학년 : ( 1부 / 2부 ) & 학년 : \n연락처 : \n부모님 연락처 : \n부모님 확인 : \n신청 항목 (V표시하세요, 중복출마 가능) : □ 회장  □ 부회장  □ 총무' }
      ] }
  ];
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const full = d => `${d.title}\n\n` + d.sections.map(s => (s.h === '인사' ? '' : s.h + '\n') + s.t).join('\n\n');
  const page = document.getElementById('p-docs');
  page.innerHTML = `<header class="cover pcover"><div><a class="back" href="#archive">← 아카이브·도구</a><h1>문서 보관함</h1><p>받은 안내문·서식을 그대로 옮겨 두었습니다. 문단별로 복사하거나 전체를 한 번에 복사할 수 있습니다.</p></div></header>
    ${DOCS.map(d => `<section class="panel doc" id="doc-${d.id}">
      <div class="cgh"><h2>${h(d.title)}</h2><span class="hint">${h(d.kind)} · ${h(d.date)}${d.ev ? ` · <a href="#ev-${d.ev}">행사 페이지 →</a>` : ''}</span></div>
      <div class="row"><button class="btn primary small" type="button" data-dall="${d.id}">전체 복사</button>${d.file ? `<button class="btn small" type="button" data-dfile="${d.id}">원본 받기 (.hwp)</button>` : ''}<span class="hint" id="dst-${d.id}"></span></div>
      ${d.source ? `<p class="hint">원본 파일: ${h(d.source)}</p>` : ''}${d.note ? `<p class="hint">${h(d.note)}</p>` : ''}
      ${d.sections.map((s, i) => `<article class="docsec"><header><h3>${h(s.h)}</h3><button class="btn small" type="button" data-dsec="${d.id}:${i}">복사</button></header>
        ${s.form ? `<div class="tbl-wrap"><table class="docform"><tbody>${s.form.map(([k, v]) => `<tr><th>${h(k)}</th><td>${h(v)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="nbody">${h(s.t)}</p>`}</article>`).join('')}
    </section>`).join('')}`;
  page.addEventListener('click', async e => {
    const t = e.target;
    const a = t.closest('[data-dall]'); if (a) { const d = DOCS.find(x => x.id === a.dataset.dall); SC_flash(a, await SC_copy(full(d))); return; }
    const s = t.closest('[data-dsec]'); if (s) { const [id, i] = s.dataset.dsec.split(':'); const d = DOCS.find(x => x.id === id); SC_flash(s, await SC_copy(d.sections[+i].t)); return; }
    const f = t.closest('[data-dfile]'); if (f) {
      const d = DOCS.find(x => x.id === f.dataset.dfile), st = document.getElementById('dst-' + d.id);
      try {
        const r = await fetch(d.file); if (!r.ok) throw new Error('fetch'); const blob = await r.blob();
        let dl = null; if (window.claude && typeof window.claude.use === 'function') { try { dl = await window.claude.use('downloads'); } catch (err) { dl = null; } }
        if (dl) { try { await dl.save({ filename: d.fileName, data: blob }); st.textContent = '저장했어요.'; } catch (err) { if (!(err && err.code === 'declined')) st.textContent = '이 화면에서는 파일 저장을 쓸 수 없어요.'; } return; }
        const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = d.fileName; document.body.appendChild(el); el.click(); setTimeout(() => { URL.revokeObjectURL(el.href); el.remove(); }, 1000);
      } catch (err) { st.textContent = '원본 파일을 불러오지 못했어요.'; }
    }
  });
  window.SC_DOCS = { all: DOCS, forEvent: ev => DOCS.filter(d => d.ev === ev) };
}
</script>
