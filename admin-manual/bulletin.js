<script>
/* 주보 아카이브: 주보의 '교회 소식'만 옮겨 적은 자료. 같은 소식이 여러 주 실리면 처음 실린 날짜에 한 번만 두고 again에 다시 실린 날짜를 적습니다.
   #bulletin(월별 전체) · #bulletin-m<월> · #bulletin-ev(행사별 전체) · #bulletin-ev-<분류> */
{
  const CATS = [
    ['winter', '겨울 수련회', 'winter'], ['training', '신앙훈련', 'training'], ['leadership', '리더십 캠프', 'leadership'], ['ministry', '사역팀·특송'], ['word', '말씀·묵상'],
    ['prayer', '기도'], ['schoolprayer', '학교기도모임'], ['outreach', '새친구·장결자'], ['teachers', '스승의 주일', 'teachers-day'],
    ['baptism', '학습·세례·입교'], ['summer', '여름 수련회', 'summer'], ['parents', '학부모'], ['christmas', '크리스마스', 'christmas'],
    ['assembly', '학생총회·임원 선출', 'assembly'], ['awards', '연말 시상', 'awards'], ['etc', '기타 행사']
  ];
  const CAT = Object.fromEntries(CATS.map(([k, n, ev]) => [k, { n, ev }]));
  /* 2025년 주보는 2026년 아카이브에 없는 소식만 넣음 (비슷한 행사 광고는 2026년 것만 둠) */
  const B = [
    { d: '2025-01-19', items: [
      { c: ['etc'], t: '반별 사진 콘테스트', l: ['가장 재미있는 반은 예배 중 발표', '치킨 기프티콘 제공 (반별 모임 때 사용)'] },
      { c: ['etc'], t: '사랑의 윷놀이', l: ['다음 주 예배 후 진행', '설 명절에 다른 교회에서 예배드리면 주보를 가져와 인증'] }
    ] },
    { d: '2025-04-13', items: [
      { c: ['word', 'prayer'], t: '고난주간', l: ["고난주간 '홀리위크 묵상집' 배부: 하루하루 예수님을 묵상", '고난주간 특별부흥회: 4/14(월) ~ 4/18(금) 저녁 8시, 송림 본당·드림센터 (인터넷 생중계)'] },
      { c: ['etc'], t: 'High Light 심방 신청', l: ['심방을 원하는 학생은 신청'] }
    ] },
    { d: '2025-12-21', items: [
      { c: ['etc'], t: '연말 설문조사', l: ['예배와 신앙생활을 스스로 점검하고 송림청소년부 예배에 반영하기 위한 설문', 'QR 코드 링크로 참여'] },
      { c: ['christmas'], t: '성탄예배 안내 (교회 전체)', l: ['성탄전야 수요예배 (피아워십과 함께): 12/24(수) 오후 7시 30분, 송림 본당', '성탄 감사예배 (온 가족 예배): 12/25(목) 오전 9시 30분, 11시 30분, 송림 본당·드림센터', '혼자 참석하는 학생은 본당 402호에서 함께 예배'] },
      { c: ['awards'], t: '연말 시상', l: ['개근상: 100% 출석 / 정근상: 결석 3회 이하 (출석체크 기준)', '말씀상: (1) 매일 한 구절 묵상: 1년 동안 꾸준히 묵상 (2) 잘 한 구절 묵상: 6개월 이상 성실히', '전도상: 예수님을 믿지 않던 친구를 전도해 정착한 경우', '선한 사마리아상: 선행과 이웃 사랑을 실천한 학생 (선생님 추천, 또는 도움받은 친구가 추천 사유를 반 선생님께 전달)', '시상 대상 마감: 22일(월) 18시'] },
      { c: ['etc'], t: ':Delight 송림청소년부 로고 투표', l: ['송림청소년부 로고 선정 투표', '방송부스 앞 게시판에 스티커를 붙여 투표'] }
    ] },
    { d: '2026-01-11', items: [
      { c: ['winter'], t: '겨울수련회 신청', l: ['주제: 사랑하셔서 오시었네 (요일 4:9)', '일정: 1/23(금) ~ 1/25(주일), 2박 3일', '장소: 충주 켄싱턴 리조트 (충청북도 충주시 앙성면 산전장수1길 103)', '접수: 1/18(주일)까지, 회비 70,000원', '신청: 구글폼 (QR, 송청 링크 모음)'] },
      { c: ['prayer', 'winter'], t: '토토기 기도회 (토요일 토요일은 기도회!)', l: ['수련회를 위해 학생·선생님·부모님이 함께 기도합니다.', '1/17(토) 오전 8시, 드림센터 602호'] },
      { c: ['word'], t: '설교노트 + 필사노트 배부', l: ['26년 상반기 설교노트, 매주 말씀을 필기합니다.', "노트 앞쪽 '사오필사'(사랑하셔서 오시었네 45필사: 4가지 카테고리 말씀 5번씩)를 마치면 선물"] },
      { c: ['word'], t: '한 구절 묵상 1·2월호 배부', l: [] }
    ] },
    { d: '2026-02-01', items: [
      { c: ['winter'], t: '겨울수련회 마무리 감사', l: ['겨울수련회를 은혜 가운데 마쳤습니다.'] },
      { c: ['training'], t: '신앙훈련 신청', l: ['모집: 2/1(주일) ~ 2/15(주일) 18시', '진행: 3/7(토) ~ 5/23(토) 오전 9:30 ~ 12시', '신청서 참고'] },
      { c: ['ministry'], t: '사역팀(찬양팀·예배팀) 지원', l: ['모집: 2/1(주일) ~ 2/15(주일) 18시', '활동: 3/1(주일) ~ 6/21(주일)', '찬양팀, 예배팀(예배위원, 환영 등)'] },
      { c: ['leadership'], t: '청소년 학생 리더십 캠프', l: ['일정: 2/27(금) ~ 2/28(토)', '대상: 서현·송림 청소년 리더십(학생임원, 사역팀, 26-1 신앙훈련생)', '신청: 2/8(주일) ~ 2/15(주일)'] }
    ] },
    { d: '2026-03-08', items: [
      { c: ['word'], t: '한 구절 묵상 프리퀀시 (3·4월)', l: ['선생님께 인증받고 스티커를 붙입니다.', '쿠폰 참고'], again: ['2026-03-22'] },
      { c: ['prayer'], t: '잘 다녀와 기도운동', l: ['자녀를 위해 매일 축복하며 기도하는 운동입니다.', '패키징을 부모님께 전해 드리고, 기도 후 자가 체크 스티커를 붙입니다.', '패키징·기도문 이미지 참고'], again: ['2026-03-22'] },
      { c: ['training', 'ministry'], t: '사역팀·신앙훈련 시작', l: ['일정은 단톡방으로 안내합니다.'] },
      { c: ['schoolprayer'], t: '학교기도모임 참여 및 개척', l: ['문의: 김정나 선생님 (010-0000-0000)'] }
    ] },
    { d: '2026-03-22', items: [
      { c: ['etc'], t: '반별 피크닉', l: ['체육활동, 맛집 탐방, 카페 등', '기간: 3/15(주일) ~ 4/25(토)', "미션: '가장 행복한 순간' 사진을 목사님께 보내기"] },
      { c: ['schoolprayer'], t: '학교기도모임 소그룹 교재 출간', l: ['리더가 필요하면 김정나 선생님(010-0000-0000)께 신청·수령'] }
    ] },
    { d: '2026-05-10', items: [
      { c: ['outreach'], t: "'잃은 양 기프트박스' 포장", l: ['반모임 시간에 장결자·잃은 양을 위한 기프트박스를 만들며 기도로 준비합니다.'] },
      { c: ['teachers'], t: '스승의 주일 편지 준비', l: ['다음 주가 스승의 주일입니다. 다음 주 주일까지 편지를 써 주세요.', '편지지는 예배 전후 입구에 있습니다.'] },
      { c: ['baptism'], t: '2026 상반기 학습·세례·입교 안내', l: ['교육: 5/23, 5/30(토) 13 ~ 15시', '문답 시험: 6/7(주일) 1·2부 예배 직후', '예식: 6/14(주일) 1·2부 예배 시'], again: ['2026-05-17', '2026-06-07'] }
    ] },
    { d: '2026-05-17', items: [
      { c: ['outreach'], t: '잃은 양 기프트박스 배송', l: ['배송 중입니다. 받는 친구를 위해 기도하고 연락해 주세요.'] },
      { c: ['outreach'], t: 'WAYHOME 예배', l: ['5/31(주일), 간식과 행사', '새친구·장결자를 초청해 주세요.'] },
      { c: ['word'], t: '한 구절 묵상 프리퀀시 시상', l: ['다음 주 시상식, 하프·완료 학생은 참석해 주세요.'] }
    ] },
    { d: '2026-06-07', items: [
      { c: ['training'], t: '상반기 신앙훈련 수료식', l: ['오늘 예배 후'] },
      { c: ['summer', 'ministry'], t: '여름수련회 찬양팀 모집', l: ['수련회: 7/24(금) ~ 7/26(주일)', '연습: 6/20부터 매주 13 ~ 15시', '신청: 구글폼'], again: ['2026-06-14'] }
    ] },
    { d: '2026-06-14', items: [
      { c: ['baptism'], t: '세례·입교식', l: ['오늘 예배 시'] },
      { c: ['summer'], t: '여름수련회 일정', l: ['7/24(금) ~ 7/26(주일), 가평 켄싱턴리조트'] },
      { c: ['parents'], t: '청소년 학부모 세미나: 자녀의 고유한 소명을 발견하는 시간', l: ['6/20(토) 10 ~ 12시, 드림센터 602호', '강사: 신건 목사 (빌드업미니스트리 대표)', '대상: 청소년부(중1 ~ 고3) 학부모 120명', '1부 사울의 갑옷과 강점의 패러다임 / 2부 강점 사진 분석과 자녀 맞춤형 양육'] }
    ] },
    { d: '2026-09-13', note: "주보에는 '25.09.13'으로 인쇄됨. 안의 날짜(9/19 토, 9/20 주일, 10/10 토)가 2026년 달력과 맞아 2026년으로 정리", items: [
      { c: ['schoolprayer'], t: '학교기도모임 신청', l: ['김정나 선생님 (010-0000-0000)'] },
      { c: ['word'], t: '한 구절 묵상 프리퀀시 (9·10월)', l: ['매주 인증하고 스티커를 모으면 선물'] },
      { c: ['prayer', 'ministry'], t: '특별새벽기도 특송 신청', l: ['10/10(토) 특새 청소년 특송', '연습 2회 이상 참석: 9/19(토) 13:30 ~ 15:00 부서별(드림센터 1009호), 9/20(주일) 13:30 ~ 15:00 전체(801호), 10/4(주일) 13:30 ~ 15:00 전체(202호 유치부실)', '모집: 9/13(주일) 밤 12시까지, 선착순 120명', '신청: 온라인 링크(QR)'] }
    ] },
    { d: '2026-11-01', items: [
      { c: ['word'], t: '사도신경 6주 과정', l: ['오늘부터 6주간 사도신경을 주제로 말씀과 나눔', '소책자 배부'] },
      { c: ['christmas'], t: '크리스마스 성극팀 모집', l: ['모집: 11/1(주일) ~ 11/15(주일) 13시', '분야: 연기, CCD 워십댄스, 찬양, 기획 및 연출', '공연: 12/27(주일) 예배 시, 연습 일정은 추후 공지'], again: ['2026-11-15'] },
      { c: ['baptism'], t: '하반기 학습·입교·세례식 신청', l: ['신청: 10/25(주일) ~ 11/8(주일) 13시, QR 신청서', '예식: 11/29(주일) 예배 시'] },
      { c: ['word'], t: '한 구절 묵상 11·12월호 배부', l: [] }
    ] },
    { d: '2026-11-15', items: [
      { c: ['etc'], t: '추수감사주일', l: ['감사의 마음을 게시판에 붙여 주세요.', '헌금봉투는 입구 테이블에 있습니다.'] },
      { c: ['christmas'], t: '크리스마스 공연팀 모집', l: ['모집: 11/15(주일) ~ 11/22(주일) 13시', '연주, CCD 워십댄스, 찬양 등 개인 또는 팀', '공연: 12/27 예배 시', '전호진 목사님께 연락 (22일 오후 확정)'] },
      { c: ['schoolprayer'], t: '에클레시아(학교기도운동) 홈페이지 리뉴얼', l: ['학교 현황과 스토리를 볼 수 있습니다. (QR)'] }
    ] },
    { d: '2026-11-29', items: [
      { c: ['baptism'], t: '하반기 세례·입교식', l: ['오늘 예배 시', '1부 조OO, 2부 장OO'] },
      { c: ['christmas'], t: '크리스마스 데코 참여', l: ['12/5(토) 13:30 ~ 17시 (부분 참석 가능), 누구나', '송림 도서관 5층 예배당', '문의: 노수연 선생님 (010-0000-0000)'] },
      { c: ['assembly'], t: '2026년도 제3회 송림 청소년부 학생총회 (27년 학생임원 선출)', l: ['후보 등록: 11/29(주일) ~ 12/6(주일)', '인터뷰: 12/7(월) ~ 12/12(토)', '후보 발표: 12/13(주일)', '연설·투표: 12/20(주일) 1·2부 예배', '자격: 회장 17 ~ 18세(고1 ~ 고2), 부회장·총무 나이 제한 없음, 신앙훈련 수료, 본이 되는 자', '선출: 1·2부 회장(예배 사회, 임원진 대표), 부회장(부대표), 총무(예배 광고, 실무), 중복 출마 가능', '신청서(이름, 학년·1부/2부, 연락처, 부모님 연락처, 부모님 확인)는 출력해 비치'], again: ['2026-12-06'] },
      { c: ['etc'], t: '사역축제 홍보 동참', l: ['오늘 본당 앞에서 선생님을 모집하는 부서 홍보, 예배 후 반별로 동참'] },
      { c: ['training'], t: '하반기 신앙훈련 수료식', l: ["예배 광고 시간에 진행 (주보에는 '내일'로 적혀 있음)", '1부 이OO, 최OO / 2부 김OO, 이OO, 이OO, 이OO, 전OO'] }
    ] },
    { d: '2026-12-06', items: [
      { c: ['christmas'], t: '크리스마스 특별예배', l: ['12/27(주일) 9:30 ~ 12:30', '9:30 찬양과 말씀이 있는 예배 / 10:30 나눔의 식탁교제(포틀럭 파티) / 11:30 성극과 공연이 있는 예배', '준비물: 나눠 먹을 과자 한 봉지, 예수님을 사랑하는 마음', '카드뉴스 참고'] }
    ] }
  ];
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = d => { const [, m, dd] = d.split('-').map(Number); return `${m}/${dd}`; };
  const dayLabel = d => { const x = new Date(d + 'T00:00:00'); const w = x.getDay(); return `${x.getFullYear()}년 ${x.getMonth() + 1}월 ${x.getDate()}일 (${w ? WD[w] : '주일'})`; };
  const all = B.flatMap(b => b.items.map(it => ({ ...it, d: b.d })));
  const months = [...new Set(B.map(b => b.d.slice(0, 7)))]; /* '2025-01' */
  const ymLabel = ym => `${+ym.slice(0, 4)}년 ${+ym.slice(5, 7)}월`;
  const catsUsed = CATS.map(c => c[0]).filter(k => all.some(it => it.c.includes(k)));
  const chipsOf = it => it.c.map(k => `<a class="chip bcat" href="#bulletin-ev-${k}">${h(CAT[k].n)}</a>`).join('');
  const itemHtml = (it, withDate) => `<li class="bit">
      <div class="bit-h">${withDate ? `<span class="bdate">${h(dayLabel(it.d))}</span>` : ''}<b>${h(it.t)}</b>${chipsOf(it)}</div>
      ${it.l.length ? `<ul class="dots">${it.l.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}
      ${it.again ? `<p class="hint">다시 실린 주보: ${it.again.map(md).join(', ')}</p>` : ''}</li>`;
  const page = document.getElementById('p-bulletin');

  function render() {
    const k = location.hash.slice(1);
    if (k !== 'bulletin' && !k.startsWith('bulletin-')) return;
    const evMode = k.startsWith('bulletin-ev');
    const m = !evMode && /^bulletin-m\d{4}-\d{2}$/.test(k) ? k.slice(10) : '';
    const cat = evMode && k.startsWith('bulletin-ev-') ? k.slice(12) : '';
    const filt = evMode
      ? `<a class="chip${cat ? '' : ' on'}" href="#bulletin-ev">전체</a>` + catsUsed.map(c => `<a class="chip${c === cat ? ' on' : ''}" href="#bulletin-ev-${c}">${h(CAT[c].n)} <i>${all.filter(it => it.c.includes(c)).length}</i></a>`).join('')
      : `<a class="chip${m ? '' : ' on'}" href="#bulletin">전체</a>` + months.map((x, i) => `${i === 0 || months[i - 1].slice(0, 4) !== x.slice(0, 4) ? `<b class="byear">${x.slice(0, 4)}</b>` : ''}<a class="chip${x === m ? ' on' : ''}" href="#bulletin-m${x}">${+x.slice(5, 7)}월</a>`).join('');
    let body;
    if (!evMode) {
      body = months.filter(x => !m || x === m).map(x => `<section class="panel bmonth"><div class="cgh"><h2>${ymLabel(x)}</h2><span class="hint">주보 ${B.filter(b => b.d.startsWith(x)).length}주</span></div>
        ${B.filter(b => b.d.startsWith(x)).map(b => `<article class="bday"><div class="bday-h"><h3>${h(dayLabel(b.d))}</h3><button class="btn small" type="button" data-bcopy="${b.d}">이 날 소식 복사</button></div>${b.note ? `<p class="notice">${h(b.note)}</p>` : ''}<ol class="bitems">${b.items.map(it => itemHtml(it, false)).join('')}</ol></article>`).join('')}</section>`).join('');
    } else {
      body = catsUsed.filter(c => !cat || c === cat).map(c => { const its = all.filter(it => it.c.includes(c)); const ev = CAT[c].ev;
        return `<section class="panel"><div class="cgh"><h2>${h(CAT[c].n)}</h2><span class="hint">${its.length}건${ev ? ` · <a href="#ev-${ev}">행사 페이지 →</a>` : ''}</span><button class="btn small" type="button" data-ccopy="${c}">이 행사 소식 복사</button></div><ol class="bitems">${its.map(it => itemHtml(it, true)).join('')}</ol></section>`; }).join('');
    }
    page.innerHTML = `<header class="cover pcover"><div><a class="back" href="#archive">← 아카이브·도구</a><h1>주보 아카이브</h1><p>2025~2026년 주보 ${B.length}주의 교회 소식 · 같은 소식은 처음 실린 주보에 한 번만 적었고, 해마다 비슷한 행사 광고는 2026년 것만 두었습니다.</p></div></header>
      <section class="panel"><nav class="btabs" aria-label="보기 방식"><a href="#bulletin"${evMode ? '' : ' class="on" aria-current="page"'}>월별 보기</a><a href="#bulletin-ev"${evMode ? ' class="on" aria-current="page"' : ''}>행사별 보기</a></nav>
        <div class="chips bfilt">${filt}</div></section>${body}`;
  }
  /* 날짜별 복사: 카톡·문자에 붙여 넣기 좋은 글로 */
  function dayText(b) {
    return `[송림청소년부 교회 소식] ${dayLabel(b.d)}\n\n` + [...b.items, ...all.filter(it => it.again && it.again.includes(b.d))].map((it, i) => `${i + 1}. ${it.t}` + it.l.map(x => `\n- ${x}`).join('')).join('\n\n');
  }
  function catText(c) {
    return `[송림청소년부 교회 소식] ${CAT[c].n}\n\n` + all.filter(it => it.c.includes(c)).map((it, i) => `${i + 1}. ${it.t} (${md(it.d)} 주보${it.again ? ', ' + it.again.map(md).join(', ') + ' 재게재' : ''})` + it.l.map(x => `\n- ${x}`).join('')).join('\n\n');
  }
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
  }
  page.addEventListener('click', async e => {
    const btn = e.target.closest('[data-bcopy], [data-ccopy]'); if (!btn) return;
    let t;
    if (btn.dataset.bcopy) { const b = B.find(x => x.d === btn.dataset.bcopy); if (!b) return; t = dayText(b); }
    else { const c = btn.dataset.ccopy; if (!CAT[c]) return; t = catText(c); }
    const label = btn.textContent, ok = await copyText(t);
    btn.textContent = ok ? '복사됨' : '복사 안 됨'; setTimeout(() => { if (btn.isConnected) btn.textContent = label; }, 1500);
  });
  window.addEventListener('hashchange', render);
  render();
  /* 행사 페이지에서 쓰는 '주보 소식' 목록 */
  window.SC_BUL = {
    all, dayLabel, catName: k => (CAT[k] || {}).n || '',
    count: B.length,
    forEvent(evId) { const ks = CATS.filter(c => c[2] === evId).map(c => c[0]); const its = all.filter(it => it.c.some(c => ks.includes(c)));
      return its.length ? { cat: ks[0], html: `<ol class="bitems">${its.map(it => itemHtml(it, true)).join('')}</ol>` } : null; }
  };
}
</script>
