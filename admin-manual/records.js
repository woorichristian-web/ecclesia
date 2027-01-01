<script>
/* 2027 행정기록: 세 화면이 서로 연결됩니다.
   - #record    연간 일정: 달마다 행사 제목 → 누르면 그 행사 기록(#rev-<id>)
   - #p-recev   행사: 행사 추가·수정. 행사 안의 구매품 → 누르면 구매목록의 그 줄(#pur-<id>)
   - #p-recbuy  구매기록: 행사별로 묶은 구매 목록. 행사 이름 → 누르면 그 행사 기록
   db의 events2027, purchases2027 컬렉션에 저장되어 링크를 연 사람 모두가 봅니다. */
{
  const YEAR = 2027;
  const pCal = document.getElementById('p-record'), pEv = document.getElementById('p-recev'), pBuy = document.getElementById('p-recbuy');
  const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const md = d => d ? `${+d.slice(5, 7)}/${+d.slice(8, 10)}` : '';
  const won = n => (Number(n) || 0).toLocaleString('ko-KR') + '원';
  const num = v => { const n = Number(String(v == null ? '' : v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
  const fmt = ms => { const d = new Date(ms); return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const KINDS = ['행사', '교사모임', '리더십 회의', '소그룹 미팅', '기타 모임']; /* 행사 페이지의 구분 */
  /* 달 칸: 2026년 12월(-1)부터 2027년 12월까지. 0은 달 미정 */
  const SLOTS = [-1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const ML = m => m === -1 ? '2026년 12월' : m + '월';
  const manMonth = s => s; /* 행사 후보는 달 칸 그대로(2026년 12월은 -1) */
  const USES = ['교사모임', '리더십 회의', '소그룹 미팅', '교사 다과', '기타']; /* 날짜 없는 정기 모임 등: 구매 용도 드롭다운에 늘 있음 */
  /* 교사 매뉴얼(송림 청소년부 매뉴얼) Ⅳ-1 청소년부 연간 사역 일정 · 2026.12.24 기준. [주일 날짜, 주제/행사(· 로 여러 개), 태그(p 교사·부모, t 훈련, c 교회 전체, e 기타)] */
  const TM = {
    1: [[3, '입학예배, 신입생 환영', ['p교사수련회 1/2(토)', 'p신입생 부모 초청예배']], [10, '', ['p예배후 교사모임', 'p신입교사 심방', 'p중2-3 학부모 초청예배']], [17, '겨울수련회 시리즈 설교 1', ['p고등학생 부모 초청예배', 't수련회 토토기']], [24, '겨울수련회 시리즈 설교 2', ['p전체교사 월례회 (수련회 브리핑)', 't수련회 토토기']], [31, '겨울수련회 1/29(금)~31(주일)', []]],
    2: [[7, '설맞이 윷놀이 · 왕의 자녀 시리즈: 예배', ['t학교기도운동 강조', 'e설 당일, 연휴 2/6(토)~9(화)']], [14, '왕의 자녀 시리즈: 말씀', ['p예배후 교사모임', 't학교기도운동 강조']], [21, '왕의 자녀 시리즈: 기도', ['t학교기도운동 강조']], [28, '왕의 자녀 서약식', ['p전체교사 월례회', 't학교기도운동 강조']]],
    3: [[7, '한 구절 묵상 본문', ['t신앙훈련 (총 12주)', 't홀리틴즈 #1']], [14, '한 구절 묵상 본문', ['p예배후 교사모임', 't홀리틴즈 #2']], [21, '한 구절 묵상 본문', ['t홀리틴즈 #3']], [28, '고난주간 · 부활절', ['p전체교사 월례회', 't홀리틴즈 #4', 'c3/22(월) 주간 고난주간', 'c3/28(주일) 부활절']]],
    4: [[4, '한 구절 묵상 본문', ['t신앙훈련 #1']], [11, '한 구절 묵상 본문', ['p예배후 교사모임', 't신앙훈련 #2', 'c4/11(주일) 장애인주일']], [18, '한 구절 묵상 본문', ['t신앙훈련 #3']], [25, '한 구절 묵상 본문', ['p교사 단합대회', 't신앙훈련 #4']]],
    5: [[2, '어린이주일', ['t신앙훈련 #5', 'c5/2(주일) 어린이주일 (유아세례)']], [9, '어버이주일', ['p예배후 교사모임', 't신앙훈련 #6', 'c5/9(주일) 어버이주일 (선물 전달)']], [16, '스승의주일 · 블레싱데이 작정', ['t신앙훈련 #7', 'c5/16(주일) 스승의주일 (예배 중 주일학교 교사 순서)']], [23, '블레싱데이 초대', ['t신앙훈련 #8', 'c5/19(수) 세례식', 'c5/23(주일) 창립 25주년 기념주일']], [30, '블레싱데이', ['p전체교사 월례회']]],
    6: [[6, '기독교 세계관 (중독) · 훈련 수료', []], [13, '기독교 세계관 (이단)', ['p예배후 교사모임']], [20, '기독교 세계관 (성)', ['c6/20(주일) 성찬식']], [27, '상반기 세례식', ['p전체교사 월례회']]],
    7: [[4, '여름수련회 시리즈 설교 1', []], [11, '여름수련회 시리즈 설교 2', ['p예배후 교사모임', 't수련회 토토기']], [18, '여름수련회 시리즈 설교 3', ['p전체교사 월례회 겸 수련회 브리핑', 't수련회 토토기']], [25, '여름수련회 7/23(금)~25(주일)', []]],
    8: [[1, '선교사역', []], [8, '선교사역', ['p예배후 교사모임']], [15, '선교사역', []], [22, '선교사역', []], [29, '선교사역', ['p전체교사 월례회']]],
    9: [[5, '한 구절 묵상 본문 · 스쿨파송예배', ['t신앙훈련 개강 (하반기 12주)']], [12, '한 구절 묵상 본문 · 추석맞이 대항전', ['p예배후 교사모임', 't신앙훈련 #2']], [19, '한 구절 묵상 본문', ['t신앙훈련 #3', 'e추석 연휴 9/14(화)~16(목)']], [26, '한 구절 묵상 본문', ['p교사 단합대회', 't신앙훈련 #4']]],
    10: [[3, '한 구절 묵상 본문', ['t신앙훈련 #5', 'c9/27(월)~10/2(토) 특별새벽부흥회']], [10, '한 구절 묵상 본문', ['p예배후 교사모임', 't신앙훈련 #6', 'c10/10(주일) 새생명축제']], [17, '한 구절 묵상 본문', ['t신앙훈련 #7 (아웃팅)', 'c10/13(수) 세례식', 'c10/17(주일) 새생명축제']], [24, '한 구절 묵상 본문 · 잃은 양 찾기', ['t신앙훈련 #8']], [31, '한 구절 묵상 본문 · 잃은 양 찾기', ['p전체교사 월례회', 't신앙훈련 #9']]],
    11: [[7, '주기도문 1', ['t신앙훈련 #10', 'c11/7(주일) 사역축제']], [14, '주기도문 2', ['p예배후 교사모임', 't신앙훈련 #11']], [21, '주기도문 3 · 추수감사절', ['t신앙훈련 #12', 'c11/21(주일) 추수감사절']], [28, '하반기 세례식', ['p전체교사 월례회', 'c11/28(주일) 성찬식']]],
    12: [[5, '주기도문 4 · 훈련수료예배', ['t고3 졸업여행 12/3(금)~4(토)']], [12, '주기도문 5', ['p예배후 교사모임']], [19, '크리스마스 특별예배', []], [26, '졸업예배', ['p전체교사 월례회', 'c12/25(토) 성탄예배', 'c12/31(금) 송구영신예배']]]
  };
  /* 기록할 만한 행사 이름: 매주 반복되는 설교 시리즈·묵상·정기 교사모임·훈련 회차는 뺌, 이름 뒤 날짜는 지움 */
  const ROUTINE = /^(한 구절 묵상 본문|선교사역|주기도문 \d|기독교 세계관|.*시리즈|예배후 교사모임|전체교사 월례회|수련회 토토기|학교기도운동 강조|신앙훈련 #|홀리틴즈 #|신앙훈련 \(총)/;
  const bare = s => s.replace(/^\d+\/\d+\([^)]*\)(~\d+\/\d+\([^)]*\))?\s*(주간\s*)?/, '').replace(/\s*\d+\/\d+\([^)]*\)(~(\d+\/)?\d+\([^)]*\))?\s*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  function tmEvents() { const out = [], seen = new Set();
    for (const m in TM) for (const [, main, tags] of TM[m]) for (const raw of main.split(' · ').concat(tags.filter(t => t[0] !== 'e').map(t => t.slice(1)))) {
      if (!raw || ROUTINE.test(raw)) continue; const name = bare(raw); const k = m + '|' + name.replace(/\s+/g, '');
      if (name && !seen.has(k)) { seen.add(k); out.push({ month: +m, name }); } }
    return out; }
  /* 행사 이름 후보: 2027년 1~12월은 교사 매뉴얼 연간 사역 일정에서, 2026년 12월은 이 매뉴얼 연간 일정의 12월에서 */
  let tmCache = null;
  function manualEvents() {
    if (!tmCache) tmCache = tmEvents().concat(oldEvents().filter(x => x.month === 12).map(x => ({ month: -1, name: x.name })));
    return tmCache;
  }
  function oldEvents() {
    const out = []; const seen = new Set();
    document.querySelectorAll('#m-year .mo').forEach(mo => { const m = parseInt(mo.querySelector('b').textContent, 10);
      mo.querySelectorAll('a.ev').forEach(a => { const name = a.textContent.replace(/\s*\([^)]*\)\s*$/, '').trim(); const k = m + '|' + name; if (name && !seen.has(k)) { seen.add(k); out.push({ month: m, name }); } }); });
    return out.sort((a, b) => a.month - b.month);
  }
  const SHOW = true; /* 추가·수정·삭제·저장 버튼은 늘 보이게. 저장할 수 없는 화면에서 누르면 이유를 알려 줌 */
  const NODB = '저장은 Claude에 로그인한 상태에서 이 페이지 링크로 열었을 때 됩니다.';
  function noDb(btn) { const old = btn.textContent; btn.textContent = '저장 안 됨'; btn.title = NODB; alertBox(); setTimeout(() => { if (btn.isConnected) btn.textContent = old; }, 2000); }
  function alertBox() { let t = document.getElementById('recToast'); if (!t) { t = document.createElement('div'); t.id = 'recToast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = NODB; t.hidden = false; clearTimeout(alertBox.t); alertBox.t = setTimeout(() => { t.hidden = true; }, 3000); }
  let db = null, usr = null, me = '', evs = [], buys = [], loaded = { e: false, b: false }, failed = false, names = {};
  let editE = null, editB = null, presetM = 0, presetEv = '', scrolledTo = '';

  /* 날짜는 자유 입력(예: 15일, 3/7~9, 첫째 주 주일). 정렬은 글에서 날(일)을 찾아서 */
  const dayOf = d => { d = String(d || ''); let m = d.match(/\d{1,2}\s*[\/.]\s*(\d{1,2})/); if (m) return +m[1]; m = d.match(/(\d{1,2})\s*일/); if (m) return +m[1]; m = d.match(/(첫|둘|셋|넷|다섯)째/); if (m) return ['첫', '둘', '셋', '넷', '다섯'].indexOf(m[1]) * 7 + 4; m = d.match(/\d{1,2}/); return m ? +m[0] : 99; };
  const sortE = (a, b) => (a.month || 13) - (b.month || 13) || dayOf(a.date) - dayOf(b.date) || a.at - b.at;
  const sortB = (a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.at - b.at;
  const evWhen = e => e.month ? `${ML(e.month)}${e.date ? ' ' + e.date : ''}` : (e.date || '날짜 미정');
  const evOf = id => evs.find(x => x.id === id);
  const buysOf = id => buys.filter(b => b.ev === id).sort(sortB);
  const sum = list => list.reduce((a, b) => a + num(b.amount), 0);
  const typingIn = el => el && document.activeElement && el.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const stateBox = () => !db ? '' : db.local ? '<div class="notice">지금은 <b>이 브라우저에만</b> 저장됩니다. Claude에 로그인한 상태에서 공유 링크로 열면 선생님 모두가 같은 내용을 함께 봅니다.</div>'
    : failed ? '<div class="notice">내용을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</div>' : !(loaded.e && loaded.b) ? '<p class="hint">불러오는 중…</p>' : '';
  const who = x => `${fmt(x.at)}${names[x.by] ? ' · ' + h(names[x.by]) : ''}`;
  const head = t => `<header class="cover pcover"><div><h1>${t}</h1></div></header>`;

  /* ---------- 연간 일정 ---------- */
  const TGC = { p: 'tp', t: 'tt', c: 'tc', e: 'te' };
  function tmWeeks(m) { const W = TM[m]; if (!W) return '';
    return `<details class="tm-wk"${m === new Date().getMonth() + 1 && new Date().getFullYear() === YEAR ? ' open' : ''}><summary>교사 매뉴얼 일정 <small>${W.length}주</small></summary><ul>${W.map(([d, main, tags]) => `<li><span class="tm-d">${m}/${d}</span><span class="tm-b"><span class="tm-t">${main ? h(main) : '<span class="tm-none">–</span>'}</span>${tags.length ? `<span class="tm-tags">${tags.map(t => `<span class="tm-g ${TGC[t[0]]}">${h(t.slice(1))}</span>`).join('')}</span>` : ''}</span></li>`).join('')}</ul></details>`; }
  function renderCal() {
    if (!pCal) return;
    const E = evs.slice().sort(sortE);
    const line = e => `<div class="cal-ev"><input class="inp cal-date" data-cdate="${h(e.id)}" value="${h(e.date || '')}" maxlength="30" placeholder="날짜" aria-label="${h(e.title)} 날짜"><a class="ev" href="#rev-${h(e.id)}">${e.kind && e.kind !== '행사' ? `<small>${h(e.kind)}</small> ` : ''}${h(e.title)}</a>${buysOf(e.id).length ? `<a class="buylink" href="#pg-${h(e.id)}">구매목록</a>` : ''}</div>`;
    pCal.innerHTML = `${head(`${YEAR} 연간 일정`)}
      <section class="panel"><div class="cgh"><h2>${YEAR} 연간 일정</h2><span class="hint">2026년 12월부터 2027년 12월까지. 각 달의 '교사 매뉴얼 일정'은 송림 청소년부 매뉴얼의 2027 연간 사역 일정(주일 기준)입니다. 달 칸에서 날짜와 행사 이름을 적어 추가하세요. 날짜는 자유롭게(예: 15일, 3/7~9, 첫째 주 주일). 행사 이름을 누르면 그 행사 기록으로 갑니다.</span></div>
        ${stateBox()}
        <div class="year">${SLOTS.map(m => { const list = E.filter(e => e.month === m);
          return `<div class="mo"><b>${ML(m)}</b>${tmWeeks(m)}${list.length ? `<span class="tm-mine">추가한 행사</span>` : ''}${list.map(line).join('')}
            ${SHOW ? `<form class="cal-add" data-cadd="${m}"><input class="inp cal-date" name="date" maxlength="30" placeholder="날짜" aria-label="${ML(m)} 새 행사 날짜"><input class="inp" name="title" maxlength="80" required placeholder="행사 이름" aria-label="${ML(m)} 새 행사 이름" list="calsug${m}"><button class="btn small" type="submit">추가</button><datalist id="calsug${m}">${manualEvents().filter(x => x.month === manMonth(m)).map(x => `<option value="${h(x.name)}">`).join('')}</datalist></form>` : ''}</div>`; }).join('')}</div>
        ${E.some(e => !e.month) ? `<div class="mo rec-undated"><b>달 미정</b><span class="hint">행사 페이지에서 바로 추가한 행사입니다. 달을 고르면 그 달로 옮겨집니다.</span>${E.filter(e => !e.month).map(e => `<div class="cal-ev"><select class="inp cal-date" data-cmonth="${h(e.id)}" aria-label="${h(e.title)} 달"><option value="">달 선택</option>${SLOTS.map(m => `<option value="${m}">${ML(m)}</option>`).join('')}</select><a class="ev" href="#rev-${h(e.id)}">${h(e.title)}</a></div>`).join('')}</div>` : ''}
      </section>`;
  }

  /* ---------- 행사 ---------- */
  /* 구분 드롭다운: 매뉴얼 연간 일정의 달별 행사 + 모임 종류. 값은 m:<달>:<이름> 또는 k:<구분> */
  function pickOptions(v) {
    const M = manualEvents(), t = String(v.title || '').replace(/\s+/g, '');
    let sel = 'k:' + (KINDS.includes(v.kind) ? v.kind : '행사');
    if (sel === 'k:행사' && t) { const hit = M.find(x => x.month === manMonth(v.month) && x.name.replace(/\s+/g, '') === t) || (!v.month && M.find(x => x.name.replace(/\s+/g, '') === t)); if (hit) sel = `m:${v.month || hit.month}:${hit.name}`; }
    const o = (val, label) => `<option value="${h(val)}"${sel === val ? ' selected' : ''}>${h(label)}</option>`;
    return o('k:행사', '행사 (이름 직접 입력)')
      + SLOTS.map(s => { const list = M.filter(x => x.month === manMonth(s)); return list.length ? `<optgroup label="${ML(s)} · 매뉴얼 행사">${list.map(x => o(`m:${s}:${x.name}`, `${ML(s)} · ${x.name}`)).join('')}</optgroup>` : ''; }).join('')
      + `<optgroup label="모임">${KINDS.filter(k => k !== '행사').map(k => o('k:' + k, k)).join('')}</optgroup>`;
  }
  function evForm(e, m) {
    const v = e || { title: '', kind: '행사', month: m || 0, date: '', end: '', owner: '', body: '' };
    return `<form class="rev-form" ${e ? `data-eedit="${h(e.id)}"` : 'data-eadd'}>
      <div class="rev-grid">
        <div class="fld rev-pick"><label>구분</label><select class="inp" name="pick">${pickOptions(v)}</select></div>
        <div class="fld rev-t"><label>이름</label><input class="inp" name="title" required maxlength="80" value="${h(v.title)}" placeholder="예: 겨울 수련회, 3월 교사모임"></div>
        <div class="fld"><label>담당</label><input class="inp" name="owner" maxlength="60" value="${h(v.owner)}" placeholder="예: 행정팀, 수련회 TF"></div>
      </div>
      <div class="fld"><label>기록 (준비·진행·결과·다음 해 참고)</label><textarea class="inp" name="body" rows="${e ? 6 : 3}" maxlength="8000">${h(v.body)}</textarea></div>
      <div class="row"><button class="btn small primary" type="submit">${e ? '저장' : '행사 추가'}</button>${!e ? '<span class="hint">매뉴얼 행사를 고르면 이름과 달이 정해집니다. 날짜는 연간 일정에서 적어요.</span>' : ''}${e ? '<button class="btn small ghost" type="button" data-ecancel>취소</button>' : ''}</div>
    </form>`;
  }
  function evText(e) { const B = buysOf(e.id); return `[${YEAR} ${e.title}] ${evWhen(e)}${e.owner ? ' · 담당: ' + e.owner : ''}${e.body ? '\n' + e.body : ''}${B.length ? `\n\n구매품 (합계 ${won(sum(B))})\n` + B.map(b => `- ${b.item}${b.qty ? ' ' + b.qty + '개' : ''} ${won(b.amount)}${b.link ? ' ' + b.link : ''}`).join('\n') : ''}`; }
  function renderEv() {
    if (!pEv) return;
    const E = evs.slice().sort(sortE), months = [...new Set(E.map(e => e.month))];
    pEv.innerHTML = `${head(`${YEAR} 행사`)}
      <section class="panel"><div class="cgh"><h2>행사 추가</h2><span class="hint">추가한 행사는 <a href="#record">연간 일정</a>에 제목이 표시됩니다.</span></div>
        ${stateBox()}
        ${SHOW ? evForm(null, presetM) : ''}
        ${db && loaded.e && !evs.length && window.SC_EVENTS ? '<p class="hint" style="margin-top:10px">매뉴얼 연간 일정의 행사로 시작할 수도 있어요. <button class="btn small" type="button" data-eseed>매뉴얼 행사 한 번에 추가</button></p>' : ''}
      </section>
      ${E.length ? months.map(m => `<section class="panel rev-mo"><h2>${m ? ML(m) : '날짜 미정'}</h2><div class="rev-list">${E.filter(e => e.month === m).map(e => { const B = buysOf(e.id);
        if (editE === e.id) return `<article class="rev-card editing" id="rev-${h(e.id)}">${evForm(e)}</article>`;
        return `<article class="rev-card" id="rev-${h(e.id)}"><header><span class="rev-when">${h(evWhen(e))}</span>${e.kind && e.kind !== '행사' ? `<span class="chip ok">${h(e.kind)}</span>` : ''}<h3>${h(e.title)}</h3>${B.length ? `<a class="buylink" href="#pg-${h(e.id)}">구매목록</a>` : ''}${e.owner ? `<span class="chip">${h(e.owner)}</span>` : ''}<span class="spacer"></span>
          <button class="btn small" type="button" data-ecopy="${h(e.id)}">복사</button>${SHOW ? `<button class="btn small ghost" type="button" data-eedit-btn="${h(e.id)}">수정</button><button class="btn small ghost danger" type="button" data-edel="${h(e.id)}">삭제</button>` : ''}</header>
          ${e.body ? `<p class="rev-body">${h(e.body)}</p>` : '<p class="hint">아직 기록이 없습니다. 수정을 눌러 준비·진행·결과를 적어 두세요.</p>'}
          <div class="rev-buys"><b>구매품</b>${B.length ? `${B.map(b => `<a class="rev-buy" href="#pur-${h(b.id)}">${h(b.item)} <small>${won(b.amount)}</small></a>`).join('')}<span class="rev-sum">합계 ${won(sum(B))}</span>` : '<span class="hint">없음</span>'}${SHOW ? `<button type="button" class="linkbtn" data-padd="${h(e.id)}">+ 구매품 추가</button>` : ''}</div>
          <p class="hint">${who(e)}${e.editedAt ? ' · 수정 ' + fmt(e.editedAt) : ''}</p></article>`; }).join('')}</div></section>`).join('')
        : (loaded.e ? '<section class="panel"><p class="hint">아직 추가한 행사가 없습니다.</p></section>' : '')}`;
  }

  /* ---------- 구매기록 ---------- */
  /* 용도 드롭다운: 2027 행사·모임(행사 페이지에 추가한 것) + 정기 모임 등. 값은 ev:<id> 또는 c:<이름> */
  const useKey = b => b.ev && evOf(b.ev) ? 'ev:' + b.ev : b.use ? 'c:' + (USES.includes(b.use) ? b.use : '기타') : '';
  const useLabel = b => b.ev && evOf(b.ev) ? evOf(b.ev).title : (b.use || '');
  function useOptions(sel) {
    const E = evs.slice().sort(sortE), M = manualEvents();
    const months = SLOTS.map(m => {
      const mine = E.filter(e => e.month === m), titles = new Set(mine.map(e => e.title.replace(/\s+/g, '')));
      const opts = mine.map(e => `<option value="ev:${h(e.id)}"${sel === 'ev:' + e.id ? ' selected' : ''}>${ML(m)} · ${h(e.title)}${e.kind && e.kind !== '행사' ? ' (' + h(e.kind) + ')' : ''}</option>`)
        .concat(M.filter(x => x.month === manMonth(m) && !titles.has(x.name.replace(/\s+/g, ''))).map(x => `<option value="m:${m}:${h(x.name)}">${ML(m)} · ${h(x.name)}</option>`));
      return opts.length ? `<optgroup label="${ML(m)}">${opts.join('')}</optgroup>` : '';
    }).join('') + (E.some(e => !e.month) ? `<optgroup label="날짜 미정">${E.filter(e => !e.month).map(e => `<option value="ev:${h(e.id)}"${sel === 'ev:' + e.id ? ' selected' : ''}>${h(e.title)}${e.kind && e.kind !== '행사' ? ' (' + h(e.kind) + ')' : ''}</option>`).join('')}</optgroup>` : '');
    return `<option value="">용도 선택</option>${months}
      <optgroup label="정기 모임·기타">${USES.map(u => `<option value="c:${u}"${sel === 'c:' + u ? ' selected' : ''}>${u}${u === '기타' ? ' (직접 입력)' : ''}</option>`).join('')}</optgroup>`;
  }
  function buyForm(b) {
    const v = b || { ev: presetEv, date: '', item: '', use: '', qty: '', price: '', amount: '', where: '', buyer: '', link: '', note: '' };
    const sel = useKey(v), other = sel === 'c:기타' ? v.use : '';
    return `<form class="buy-form" ${b ? `data-bedit="${h(b.id)}"` : 'data-badd'}>
      <div class="buy-grid">
        <div class="fld buy-ev"><label>용도</label><select class="inp" name="use">${useOptions(sel)}</select></div>
        <div class="fld buy-use"><label>기타 용도</label><input class="inp" name="useText" maxlength="80" value="${h(other === '기타' ? '' : other)}" placeholder="기타를 고르면 적어 주세요"></div>
        <div class="fld"><label>구입일</label><input class="inp" type="date" name="date" value="${h(v.date)}" min="${YEAR - 1}-12-01" max="${YEAR}-12-31"></div>
        <div class="fld buy-item"><label>품목</label><input class="inp" name="item" required maxlength="80" value="${h(v.item)}" placeholder="예: 간식(과자 세트)"></div>
        <div class="fld"><label>개수</label><input class="inp" name="qty" inputmode="numeric" maxlength="10" value="${h(v.qty)}"></div>
        <div class="fld"><label>단가</label><input class="inp" name="price" inputmode="numeric" maxlength="12" value="${h(v.price)}"></div>
        <div class="fld"><label>금액</label><input class="inp" name="amount" inputmode="numeric" maxlength="12" value="${h(v.amount)}" placeholder="비우면 개수×단가"></div>
        <div class="fld"><label>구입처</label><input class="inp" name="where" maxlength="60" value="${h(v.where)}" placeholder="예: 쿠팡, 코스트코"></div>
        <div class="fld"><label>구입자</label><input class="inp" name="buyer" maxlength="30" value="${h(v.buyer)}"></div>
        <div class="fld buy-link"><label>구매 링크</label><input class="inp" name="link" inputmode="url" maxlength="500" value="${h(v.link || '')}" placeholder="https://"></div>
        <div class="fld buy-note"><label>비고</label><input class="inp" name="note" maxlength="200" value="${h(v.note)}" placeholder="영수증 보관, 결제 수단 등"></div>
      </div>
      <div class="row"><button class="btn small primary" type="submit">${b ? '저장' : '구매 추가'}</button>${b ? '<button class="btn small ghost" type="button" data-bcancel>취소</button>' : ''}</div>
    </form>`;
  }
  function renderBuy() {
    if (!pBuy) return;
    const groups = evs.slice().sort(sortE).map(e => [`<a href="#rev-${h(e.id)}">${e.month ? ML(e.month) + ' · ' : ''}${h(e.title)}</a>`, buysOf(e.id), 'pg-' + e.id]).filter(g => g[1].length);
    const loose = buys.filter(b => !evOf(b.ev)).sort(sortB), cats = [...new Set(loose.map(b => b.use || ''))].sort((a, b) => (USES.indexOf(a) + 1 || 90) - (USES.indexOf(b) + 1 || 90) || (a ? 0 : 1) - (b ? 0 : 1) || a.localeCompare(b, 'ko'));
    for (const c of cats) groups.push([c ? h(c) : '용도 미정', loose.filter(b => (b.use || '') === c)]);
    const row = b => editB === b.id ? `<tr id="pur-${h(b.id)}" class="editing"><td colspan="10">${buyForm(b)}</td></tr>`
      : `<tr id="pur-${h(b.id)}"><td>${h(md(b.date))}</td><td><b>${h(b.item)}</b>${b.note ? `<small class="hint"> · ${h(b.note)}</small>` : ''}</td><td>${evOf(b.ev) ? `<a href="#rev-${h(b.ev)}">${h(useLabel(b))}</a>` : h(useLabel(b))}</td><td class="n">${h(b.qty)}</td><td class="n">${b.price ? won(b.price) : ''}</td><td class="n"><b>${won(b.amount)}</b></td><td>${h(b.where)}</td><td>${/^https?:\/\//i.test(b.link || '') ? `<a href="${h(b.link)}" target="_blank" rel="noopener noreferrer">열기 ↗</a>` : ''}</td><td>${h(b.buyer)}</td><td class="act">${SHOW ? `<button class="btn small ghost" type="button" data-bedit-btn="${h(b.id)}">수정</button><button class="btn small ghost danger" type="button" data-bdel="${h(b.id)}">삭제</button>` : ''}</td></tr>`;
    pBuy.innerHTML = `${head(`${YEAR} 구매기록`)}
      <section class="panel"><div class="cgh"><h2>구매 추가</h2><span class="hint">용도에서 행사·모임을 고르면 그 <a href="#p-recev">행사</a> 기록에 구매품으로 보입니다.</span></div>
        ${stateBox()}${SHOW ? buyForm(null) : ''}</section>
      <section class="panel"><div class="cgh"><h2>구매 목록</h2><span class="hint">${buys.length ? `${buys.length}건 · 합계 ${won(sum(buys))}` : ''}</span><span class="spacer"></span>${buys.length ? '<button class="btn small" type="button" data-bcopy>엑셀용 복사</button>' : ''}</div>
        ${groups.length ? groups.map(([title, list, gid]) => `<div class="buy-grp"${gid ? ` id="${h(gid)}"` : ''}><h3>${title}<span>${list.length}건 · ${won(sum(list))}</span></h3>
          <div class="tw"><table class="tbl buy-t"><thead><tr><th>구입일</th><th>품목</th><th>용도</th><th class="n">개수</th><th class="n">단가</th><th class="n">금액</th><th>구입처</th><th>링크</th><th>구입자</th><th></th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div></div>`).join('')
          : `<p class="hint">${loaded.b ? '아직 구매 기록이 없습니다.' : ''}</p>`}
      </section>`;
  }

  function render() {
    if (!typingIn(pCal)) renderCal();
    if (!typingIn(pEv)) renderEv();
    if (!typingIn(pBuy)) renderBuy();
    const k = location.hash.slice(1);
    if (k && k !== scrolledTo && (k.startsWith('rev-') || k.startsWith('pur-') || k.startsWith('pg-'))) {
      const el = document.getElementById(k);
      if (el && !el.closest('[hidden]')) { scrolledTo = k; for (const x of document.querySelectorAll('.is-target')) x.classList.remove('is-target'); el.classList.add('is-target'); requestAnimationFrame(() => el.scrollIntoView({ block: 'center' })); }
    }
  }
  window.addEventListener('hashchange', () => { scrolledTo = ''; if (location.hash !== '#p-recev' && presetM) { presetM = 0; renderEv(); } setTimeout(render, 0); }); /* 연간 일정에서 고른 달은 그 화면을 떠나면 풂 */

  const flash = async (btn, text, html) => { const ok = window.SC_copy ? await window.SC_copy(text, html) : false; if (window.SC_flash) window.SC_flash(btn, ok); };
  function armDelete(btn) { if (btn.dataset.armed === '1') return true; btn.dataset.armed = '1'; btn.textContent = '정말 삭제?'; setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = ''; btn.textContent = '삭제'; } }, 3000); return false; }
  const blur = () => { if (document.activeElement) document.activeElement.blur(); };
  const focusIn = (pg, sel) => setTimeout(() => { const i = pg.querySelector(sel); if (i) { i.focus({ preventScroll: true }); i.scrollIntoView({ block: 'center' }); } }, 60); /* 화면이 바뀐(hashchange) 뒤에 */

  document.addEventListener('click', async e => {
    const t = e.target; if (!t.closest || !t.closest('#p-record, #p-recev, #p-recbuy')) return;
    const am = t.closest('[data-addm]'); if (am) { presetM = +am.dataset.addm; editE = null; blur(); renderEv(); location.hash = 'p-recev'; focusIn(pEv, '[data-eadd] [name="title"]'); return; }
    const pa = t.closest('[data-padd]'); if (pa) { presetEv = pa.dataset.padd; editB = null; blur(); renderBuy(); location.hash = 'p-recbuy'; focusIn(pBuy, '[data-badd] [name="item"]'); return; }
    /* 행사 */
    const ec = t.closest('[data-ecopy]'); if (ec) { const ev = evOf(ec.dataset.ecopy); if (ev) flash(ec, evText(ev)); return; }
    const ee = t.closest('[data-eedit-btn]'); if (ee) { editE = ee.dataset.eeditBtn; blur(); renderEv(); focusIn(pEv, `[data-eedit="${editE}"] [name="title"]`); return; }
    if (t.closest('[data-ecancel]')) { editE = null; blur(); renderEv(); return; }
    const ed = t.closest('[data-edel]'); if (ed && !db) { noDb(ed); return; } if (ed && db) { if (!armDelete(ed)) return; try { await db.doc('events2027/' + ed.dataset.edel).delete(); } catch (err) { ed.textContent = '삭제 못 함'; } return; }
    const seed = t.closest('[data-eseed]'); if (seed && db && !evs.length) {
      seed.disabled = true; let n = 0;
      for (const x of window.SC_EVENTS || []) { const m = String(x.when).match(/(\d{1,2})월/); if (!m) continue; n++;
        await db.doc('events2027/' + newId()).set({ year: YEAR, kind: '행사', title: x.name, month: +m[1], date: '', end: '', owner: '', body: '', at: Date.now() + n, by: me }); }
      return;
    }
    /* 구매 */
    const be = t.closest('[data-bedit-btn]'); if (be) { editB = be.dataset.beditBtn; blur(); renderBuy(); focusIn(pBuy, `[data-bedit="${editB}"] [name="item"]`); return; }
    if (t.closest('[data-bcancel]')) { editB = null; blur(); renderBuy(); return; }
    const bd = t.closest('[data-bdel]'); if (bd && !db) { noDb(bd); return; } if (bd && db) { if (!armDelete(bd)) return; try { await db.doc('purchases2027/' + bd.dataset.bdel).delete(); } catch (err) { bd.textContent = '삭제 못 함'; } return; }
    const bc = t.closest('[data-bcopy]'); if (bc) { const rows = [['구입일', '용도', '품목', '개수', '단가', '금액', '구입처', '구매 링크', '구입자', '비고']].concat(buys.slice().sort(sortB).map(b => [b.date, useLabel(b), b.item, b.qty, b.price, b.amount, b.where, b.link, b.buyer, b.note]));
      flash(bc, rows.map(r => r.map(v => String(v == null ? '' : v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n'), SC_table(rows)); return; }
  });
  /* 날짜를 고르면 달도 맞춰 줌 */
  /* 연간 일정에서 날짜 넣기: 바꾸면 바로 저장 (다른 달 날짜를 고르면 그 달로 옮김) */
  document.addEventListener('change', e => { /* 매뉴얼 행사를 고르면 이름을 채움 */
    const p = e.target.closest && e.target.closest('.rev-form [name="pick"]'); if (!p) return;
    const f = p.form, v = p.value; if (v.startsWith('m:')) f.title.value = v.split(':').slice(2).join(':');
  });
  document.addEventListener('change', async e => {
    const d = e.target.closest && e.target.closest('[data-cdate], [data-cmonth]'); if (!d) return;
    if (!db) { alertBox(); return; }
    const ev = evOf(d.dataset.cdate || d.dataset.cmonth); if (!ev) return;
    const { id, ...rest } = ev, patch = d.dataset.cmonth ? { month: +d.value || 0 } : { date: d.value.trim() };
    try { await db.doc('events2027/' + id).set({ ...rest, ...patch, editedAt: Date.now() }); d.blur(); render(); } catch (err) { d.title = '저장 못 함'; }
  });
  document.addEventListener('submit', async e => {
    const f = e.target; if (!f.closest || !f.closest('#p-record, #p-recev, #p-recbuy')) return; e.preventDefault();
    const btn = f.querySelector('[type="submit"]'); if (!db) { noDb(btn); return; } btn.disabled = true;
    try {
      if (f.matches('.cal-add')) {
        const title = f.title.value.trim(); if (!title) { btn.disabled = false; f.title.focus(); return; }
        await db.doc('events2027/' + newId()).set({ year: YEAR, kind: '행사', title, month: +f.dataset.cadd, date: f.date.value.trim(), end: '', owner: '', body: '', at: Date.now(), by: me });
        blur(); renderCal(); return;
      }
      if (f.matches('.rev-form')) {
        const title = f.title.value.trim(); if (!title) { btn.disabled = false; f.title.focus(); return; }
        /* 달·날짜는 연간 일정에서 정함: 새 행사는 연간 일정에서 누른 달(없으면 날짜 미정), 수정할 때는 그대로 */
        const old0 = f.dataset.eedit ? evOf(f.dataset.eedit) || {} : {};
        const pk = f.pick.value, pm = pk.startsWith('m:') ? +pk.split(':')[1] : null, kind = pk.startsWith('k:') && KINDS.includes(pk.slice(2)) ? pk.slice(2) : '행사';
        const rec = { year: YEAR, kind, title, month: pm != null ? pm : f.dataset.eedit ? (old0.month || 0) : presetM, date: old0.date || '', end: old0.end || '', owner: f.owner.value.trim(), body: f.body.value.trim() };
        if (f.hasAttribute('data-eadd')) { await db.doc('events2027/' + newId()).set({ ...rec, at: Date.now(), by: me }); presetM = 0; }
        else { const old = evOf(f.dataset.eedit) || {}; await db.doc('events2027/' + f.dataset.eedit).set({ ...rec, at: old.at || Date.now(), by: old.by || me, editedAt: Date.now() }); editE = null; }
        blur(); renderEv();
      } else {
        const item = f.item.value.trim(); if (!item) { btn.disabled = false; f.item.focus(); return; }
        const qty = f.qty.value.trim(), price = f.price.value.trim();
        const amount = f.amount.value.trim() ? num(f.amount.value) : num(qty) * num(price);
        let link = f.link.value.trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
        const u = f.use.value; let ev = u.startsWith('ev:') ? u.slice(3) : ''; const use = u.startsWith('c:') ? (u === 'c:기타' ? (f.useText.value.trim() || '기타') : u.slice(2)) : '';
        if (u.startsWith('m:')) { /* 매뉴얼 행사를 고르면 2027 행사에 자동으로 추가하고 연결 */
          const [, mm, ...rest] = u.split(':'), name = rest.join(':'), found = evs.find(x => x.month === +mm && x.title.replace(/\s+/g, '') === name.replace(/\s+/g, ''));
          if (found) ev = found.id; else { ev = newId(); await db.doc('events2027/' + ev).set({ year: YEAR, kind: '행사', title: name, month: +mm, date: '', end: '', owner: '', body: '', at: Date.now(), by: me }); } }
        const rec = { year: YEAR, ev, date: f.date.value || '', item, use, qty, price: price ? num(price) : '', amount, where: f.where.value.trim(), buyer: f.buyer.value.trim(), link, note: f.note.value.trim() };
        if (f.hasAttribute('data-badd')) { await db.doc('purchases2027/' + newId()).set({ ...rec, at: Date.now(), by: me }); presetEv = rec.ev; }
        else { const old = buys.find(x => x.id === f.dataset.bedit) || {}; await db.doc('purchases2027/' + f.dataset.bedit).set({ ...rec, at: old.at || Date.now(), by: old.by || me, editedAt: Date.now() }); editB = null; }
        blur(); renderBuy();
      }
    } catch (err) { btn.disabled = false; btn.textContent = '저장 못 함'; }
  });

  /* 공유 저장(db)과 같은 모양으로 이 브라우저(localStorage, 안 되면 메모리)에 저장 */
  function localDb() {
    const KEY = 'sc-rec' + YEAR; let mem = {};
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return mem; } };
    const store = all => { mem = all; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} };
    const subs = {};
    const fire = c => { const docs = Object.entries(load()[c] || {}).map(([id, v]) => ({ id, data: () => v })); (subs[c] || []).forEach(fn => fn({ docs })); };
    return { local: true,
      collection: c => ({ onSnapshot: fn => { (subs[c] = subs[c] || []).push(fn); setTimeout(() => fire(c), 0); return () => {}; } }),
      doc: p => { const [c, id] = p.split('/'); return {
        set: async v => { const all = load(); (all[c] = all[c] || {})[id] = v; store(all); fire(c); },
        delete: async () => { const all = load(); if (all[c]) delete all[c][id]; store(all); fire(c); } }; } };
  }
  async function loadNames(list) { const ids = [...new Set(list.map(x => x.by).filter(x => x && !(x in names)))]; if (usr && ids.length) { try { const ps = await usr.profiles(ids); for (const i of ids) names[i] = (ps[i] && ps[i].name) || ''; } catch (e) {} } }
  async function init() {
    render();
    if (window.claude && typeof window.claude.use === 'function') {
      try { db = await window.claude.use('db'); } catch (e) { db = null; }
      try { usr = await window.claude.use('user'); } catch (e) { usr = null; }
      if (usr) { try { me = (await usr.id()) || ''; } catch (e) {} }
    }
    if (!db) db = localDb(); /* 공유 저장을 못 쓰는 화면: 이 브라우저에 저장 */
    render();
    const timer = setTimeout(() => { if (!(loaded.e && loaded.b)) { failed = true; render(); } }, 10000);
    const fail = () => { clearTimeout(timer); failed = true; render(); };
    db.collection('events2027').onSnapshot(async snap => {
      loaded.e = true; if (loaded.b) { clearTimeout(timer); failed = false; }
      evs = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x && x.year === YEAR && typeof x.title === 'string' && x.month >= -1 && x.month <= 12);
      await loadNames(evs); render();
    }, fail);
    db.collection('purchases2027').onSnapshot(snap => {
      loaded.b = true; if (loaded.e) { clearTimeout(timer); failed = false; }
      buys = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x && x.year === YEAR && typeof x.item === 'string');
      render();
    }, fail);
  }
  init();
}
</script>
