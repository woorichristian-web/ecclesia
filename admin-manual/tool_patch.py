"""매뉴얼에 넣는 반편성 Tool만 줄입니다(원본 retreat-groups/index.html은 그대로).
남기는 단계: 명단 올리기 → 기본 정보 → 반 배치.
기본 정보의 TF·팀·조직도 대신 부장 / 행정 / 특별사역팀 선생님을 적는 칸을 둡니다(S.info.staff)."""


def once(s, old, new):
    assert s.count(old) == 1, old[:80]
    return s.replace(old, new)


def patch(s):
    s = once(s, "const STEPS = [['roster', '명단 올리기'], ['info', '기본 정보'], ['attendance', '참석 체크'], ['teams', '팀원 구성'], ['schedule', '전체 스케줄'], ['games', '게임 구성'], ['board', '반 배치'], ['bus', '버스 배정'], ['room', '숙소 배정']];",
             "const STEPS = [['roster', '명단 올리기'], ['info', '기본 정보'], ['board', '반 배치']];\nconst SERVE_ROLES = ['부장', '행정', '특별사역팀'];")
    s = once(s, "info: { ov: {}, tfList: [], teams: [] }, att:", "info: { ov: {}, tfList: [], teams: [], staff: [] }, att:")
    s = once(s, "function render() {\n", "function render() {\n  if (!STEPS.some(x => x[0] === S.step)) S.step = 'roster';\n  if (!Array.isArray(S.info.staff)) S.info.staff = [];\n")
    s = once(s, '<button class="btn" type="button" data-go="games">← 게임 구성</button><span class="spacer"></span><button class="btn primary" type="button" data-go="bus">다음: 버스 배정 →</button>',
             '<button class="btn" type="button" data-go="info">← 기본 정보</button><span class="spacer"></span>')
    # 기본 정보: TF·팀 패널을 섬기는 선생님 패널로
    i = s.index('    <section class="panel">\n      <details class="paste"')
    j = s.index('data-go="attendance">다음: 참석 체크 →</button></div>`;', i)
    j = s.index('`;', j)
    staff = '''    <section class="panel">
      <h2>섬기는 선생님</h2>
      <p class="hint">부장, 행정, 특별사역팀 선생님을 적어 주세요. 명단을 올렸다면 이름 칸에서 목록으로 고를 수 있어요.</p>
      <datalist id="tnames">${S.teachers.map(t => `<option value="${esc(t.name)}"></option>`).join('')}</datalist>
      ${SERVE_ROLES.map(role => { const rows = S.info.staff.filter(x => x.role === role); return `<div class="cgrp"><div class="cgh"><h3>${role}</h3><span class="spacer"></span><span class="chip">${rows.length}명</span><button class="btn small" type="button" data-act="addStaff" data-role="${role}">+ 선생님 추가</button></div>
        ${rows.length ? `<div class="tfrows">${rows.map(r => { const known = S.teachers.some(t => t.name === r.name.trim()); return `<div class="tfrow staffrow"><input class="inp" id="stf-${r.id}" data-staff="${r.id}" list="tnames" value="${esc(r.name)}" placeholder="이름" aria-label="${role} 선생님 이름">${r.name.trim() ? (known ? '<span class="chip ok">명단</span>' : '<span class="chip warn">명단에 없음</span>') : '<span></span>'}<button class="btn small ghost danger" type="button" data-delstaff="${r.id}" aria-label="지우기">지우기</button></div>`; }).join('')}</div>` : '<p class="hint">아직 없어요.</p>'}</div>`; }).join('')}
    </section>
  </div>
  <div class="row" style="margin-top:16px"><button class="btn" type="button" data-go="roster">← 명단</button><span class="spacer"></span><button class="btn primary" type="button" data-go="board">다음: 반 배치 →</button></div>'''
    s = s[:i] + staff + s[j:]
    s = once(s, '<p class="hint">기간을 넣으면 참석 체크와 반 배치에 날짜별 탭이 생겨요.</p>', '')
    s = once(s, '명단과 참석 체크로 자동 계산돼요.', '명단으로 자동 계산돼요.')
    s = once(s, "      <h2>수련회</h2>\n      <div class=\"fld\"><label for=\"mTitle\">수련회 이름</label>", "      <h2>기본</h2>\n      <div class=\"fld\"><label for=\"mTitle\">이름</label>")
    s = once(s, 'placeholder="예: 2027 겨울수련회"', 'placeholder="예: 2027 반편성"')
    # 동작
    s = once(s, "      else if (a === 'addTf')", "      else if (a === 'addStaff') { const r = { id: nid('s'), role: act.dataset.role, name: '' }; S.info.staff.push(r); save(); render(); const el = $('#stf-' + r.id); if (el) el.focus(); }\n      else if (a === 'addTf')")
    s = once(s, "    const dtf = t.closest('[data-deltf]');", "    const dst = t.closest('[data-delstaff]'); if (dst) { S.info.staff = S.info.staff.filter(r => r.id !== dst.dataset.delstaff); save(); render(); return; }\n    const dtf = t.closest('[data-deltf]');")
    s = once(s, "    if (t.dataset.ov) { if (t.value === '')", "    if (t.dataset.staff) { const r = S.info.staff.find(x => x.id === t.dataset.staff); if (r) { r.name = t.value; save(); } return; }\n    if (t.dataset.ov) { if (t.value === '')")
    s = once(s, "    if (t.dataset.ov || t.dataset.tfw) render();", "    if (t.dataset.ov || t.dataset.tfw || t.dataset.staff) render();")
    s = once(s, "  const step = S.step; const old = S;\n", "  const step = S.step; const old = S;\n  res.st.info.staff = (old.info.staff || []).slice();\n")
    s = once(s, '.tfrow .chip { justify-self: start; }', '.tfrow .chip { justify-self: start; }\n.tfrow.staffrow { grid-template-columns: minmax(0, 1fr) auto auto; }')
    s = once(s, '@media (max-width: 560px) { .tfrow { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }', '@media (max-width: 560px) { .tfrow { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .tfrow.staffrow { grid-template-columns: minmax(0, 1fr) auto auto; } }')
    return s
