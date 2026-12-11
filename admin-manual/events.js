<script>
/* 행사별 페이지: #ev-<id> 주소로 열리고, 준비 사항·일정·공지 초안과 함께 db의 notices 컬렉션에 올린 공지를 보여 줍니다. */
{
  const EVENTS = [
    { id: 'winter', name: '겨울 수련회', when: '1월', sum: '연말·연시와 겹쳐 준비 착수가 늦어지기 쉬우므로 11월 기획, 12월 신청으로 일찍 시작합니다.',
      prep: ['수련회 TF(전체총괄·행정·미디어/예배) 구성, 기획안(목적·일정·장소·예산) 승인과 장소 계약', '반교사 참석 조사: 전참 / 불참 / 부분참, 이동 수단, 카풀, 자녀 동반 여부', '학생 신청·회비 수납, 보호자 동의서·건강 조사서 회수, 여행자보험 가입', '수련회 준비 Tool로 조 편성, 버스·숙소 배정, 날짜별 인원(식수) 집계', '종료 후 2주 안에 회계 정산과 결과 보고서 제출'],
      steps: [['11월', '기획안·장소 계약, TF 구성'], ['5주 전', '준비 체계 구축'], ['3~4주 전', '신청 개시, 회비 안내'], ['2~3주 전', '프로그램 확정, 동의서 회수'], ['1~2주 전', '조·버스·숙소 배정, 보험'], ['종료 2주 안', '정산·결과 보고']],
      links: [['#m-retreat', '수련회 - 프로세스'], ['#m-rsheet', '수련회 - 통합시트·조 편성']], tool: true,
      drafts: [
        { to: '학생·학부모', title: '겨울 수련회 안내', body: '[송림청소년부] 겨울 수련회 안내\n\n일시: ○월 ○일(○) ~ ○일(○)\n장소: ○○\n회비: ○○원 (○월 ○일까지, 계좌 ○○)\n신청: ○월 ○일까지 담당 선생님께\n준비물: 성경, 필기도구, 세면도구, 개인 상비약\n\n보호자 동의서와 건강 조사서를 함께 제출해 주세요.\n문의: 송림청소년부 행정팀' },
        { to: '교사', title: '겨울 수련회 참석 조사', body: '[교사 공지] 겨울 수련회 참석 조사\n\n수련회 일정: ○월 ○일 ~ ○일\n○월 ○일까지 아래 내용을 행정팀에 알려 주세요.\n1. 참석 여부: 전참 / 부분참 / 불참\n2. 부분참이면 오는 날짜와 이동 수단(카풀 가능 여부)\n3. 자녀 동반 여부\n\n반 학생 신청도 ○월 ○일까지 함께 받아 주세요.' }
      ] },
    { id: 'school-send', name: '스쿨파송 예배', when: '2월 (새 학기 직전)', sum: '새 학기를 앞두고 학생들을 각자의 학교로 파송하며 함께 기도하는 예배입니다.',
      prep: ['학교별 학생 명단 정리(행정시트의 학교 칸 기준, 신입생 포함)', '학교기도모임과 연계해 학교별 기도 제목과 리더 확인', '파송 순서(학교별 호명, 축복 기도)와 준비물(파송장, 선물 등)을 교역자와 확정', '예배 후 학교별 사진 등 기록 담당 정하기'],
      steps: [['3주 전', '순서·준비물 확정'], ['2주 전', '학교별 명단 정리'], ['1주 전', '학생·학부모 안내'], ['당일', '파송 예배']],
      links: [['#m-sheet', '행정시트 관리']],
      drafts: [{ to: '학생·학부모', title: '스쿨파송 예배 안내', body: '[송림청소년부] 스쿨파송 예배\n\n일시: 2월 ○일 주일 예배 시\n새 학기를 앞두고 우리가 다니는 학교로 파송받는 예배입니다.\n학교별로 함께 축복하고 기도하니 꼭 참석해 주세요.' }] },
    { id: 'kings', name: '왕의 자녀 서약식', when: '3월 첫 주 주일', sum: '개학 시즌에 왕의 자녀로 살겠다고 서약하는 예배입니다.',
      prep: ['예배실 데코 계획(창고 물품 활용, 예배 후 정리·철수 필수)', '뱃지 확인: 주로 교역자가 주문하고 행정팀은 수량 점검', '서약 학생 명단(신입생·진급생) 확인', '교사 드레스코드 안내(가급적 정장·세미정장)'],
      steps: [['3주 전', '뱃지 주문 여부 확인'], ['2주 전', '데코 계획, 창고 물품 점검'], ['1주 전', '드레스코드 안내, 뱃지 수량 점검'], ['당일', '데코 설치 → 서약식 → 철수']],
      links: [['#m-att', '출석부 관리 / 출결 정리']],
      drafts: [{ to: '교사', title: '왕의 자녀 서약식 안내', body: '[교사 공지] 왕의 자녀 서약식\n\n일시: 3월 ○일 주일 예배 시\n드레스코드: 가급적 정장 또는 세미정장\n데코 설치: 예배 ○분 전, 예배 후 정리·철수에 함께해 주세요.' }] },
    { id: 'training', name: '10주 신앙훈련 · 홀리틴즈', when: '3월~5월', sum: '3월부터 10주간 진행하고, 첫 4주는 홀리틴즈로 합니다.',
      prep: ['참가 명단과 주차별 출석은 행정시트에 별도 탭으로 관리', '첫 4주 홀리틴즈 일정과 장소 확정', '수료 선물 등은 교사회비 규정에 따라 부장 선생님과 협의'],
      steps: [['2월', '일정·장소 확정, 참가 안내'], ['3월 1주', '훈련 시작(홀리틴즈 1주차)'], ['3월 4주', '홀리틴즈 마무리'], ['5월', '10주 훈련 마무리, 수료']],
      links: [['#m-sheet', '행정시트 관리'], ['#m-fee', '교사회비 관리 / 집행']],
      drafts: [{ to: '학생·학부모', title: '10주 신앙훈련 안내', body: '[송림청소년부] 10주 신앙훈련 안내\n\n기간: 3월 ○일부터 10주간 (첫 4주는 홀리틴즈)\n시간·장소: 매주 ○요일 ○시, ○○\n신청: ○월 ○일까지 담당 선생님께\n\n문의: 송림청소년부 행정팀' }] },
    { id: 'teachers-day', name: '스승의날 주일', when: '5월', sum: '5월 스승의날 주일에 선생님들을 위한 순서를 준비합니다.',
      prep: ['당일 순서와 담당자 확정', '학생 편지·선물 등 준비물과 예산 확인(회계와 소통)', '간식·꽃 등 구매 영수증은 영수증 처리 규정대로'],
      steps: [['4주 전', '순서·담당 확정'], ['2주 전', '학생 참여 안내'], ['당일', '진행 후 영수증 전달']],
      links: [['#m-receipt', '영수증 처리']],
      drafts: [{ to: '교사', title: '스승의날 주일 안내', body: '[교사 공지] 스승의날 주일 안내\n\n일시: 5월 ○일 주일\n순서: ○○\n반별 준비: ○○\n\n준비 관련 문의는 행정팀으로 부탁드립니다.' }] },
    { id: 'summer', name: '여름 수련회', when: '7월', sum: '준비 기간은 보통 2달입니다. 5월 기획안, 6월 신청·조 편성 순서로 진행합니다.',
      prep: ['수련회 TF 구성, 기획안(목적·일정·장소·예산) 승인과 장소 계약', '반교사 참석 조사와 학생 신청·회비 수납', '보호자 동의서·건강 조사서 회수, 여행자보험 가입', '수련회 준비 Tool로 조 편성, 버스·숙소 배정, 날짜별 인원(식수) 집계', '선발대·본대 출발 준비, 종료 후 철수 점검, 2주 안 정산'],
      steps: [['5월', '기획안·장소 계약'], ['5주 전', '준비 체계 구축'], ['3~4주 전', '신청 개시'], ['2~3주 전', '프로그램 확정'], ['1~2주 전', '조·버스·숙소 배정'], ['종료 2주 안', '정산·결과 보고']],
      links: [['#m-retreat', '수련회 - 프로세스'], ['#m-rsheet', '수련회 - 통합시트·조 편성']], tool: true,
      drafts: [
        { to: '학생·학부모', title: '여름 수련회 안내', body: '[송림청소년부] 여름 수련회 안내\n\n일시: 7월 ○일(○) ~ ○일(○)\n장소: ○○\n회비: ○○원 (○월 ○일까지, 계좌 ○○)\n신청: ○월 ○일까지 담당 선생님께\n준비물: 성경, 필기도구, 세면도구, 여벌 옷, 개인 상비약\n\n보호자 동의서와 건강 조사서를 함께 제출해 주세요.\n문의: 송림청소년부 행정팀' },
        { to: '교사', title: '여름 수련회 참석 조사', body: '[교사 공지] 여름 수련회 참석 조사\n\n수련회 일정: 7월 ○일 ~ ○일\n○월 ○일까지 참석 여부(전참 / 부분참 / 불참), 부분참 날짜와 이동 수단, 자녀 동반 여부를 알려 주세요.' }
      ] },
    { id: 'leadership', name: '리더십 캠프', when: '8월', sum: '학생임원, 사역팀, 신앙훈련생 등 학생 리더를 세우는 캠프입니다. 서현·송림 청소년부가 함께합니다.',
      prep: ['대상 확인: 학생임원, 사역팀, 신앙훈련 수료생', '일정·장소와 신청 기간 확정(서현 청소년부와 조율)', '신청 명단과 회비, 보호자 동의서 회수', '여름 수련회 정산과 일정이 겹치지 않게 확인'],
      steps: [['6주 전', '일정·대상 확정'], ['4주 전', '신청 시작'], ['2주 전', '명단 확정, 동의서 회수'], ['당일', '캠프 진행'], ['이후', '정산']],
      links: [['#m-train', '10주 신앙훈련 / 홀리틴즈']],
      drafts: [{ to: '학생·학부모', title: '리더십 캠프 신청 안내', body: '[송림청소년부] 청소년 학생 리더십 캠프\n\n일정: 8월 ○일(○) ~ ○일(○)\n대상: 학생임원, 사역팀, 신앙훈련생\n신청: ○/○(주일) ~ ○/○(주일)\n회비: ○○원\n문의: 담당 선생님' }] },
    { id: 'festival', name: '새생명 축제', when: '10월', sum: '외부 학생을 초청하는 새친구 초청 잔치입니다. 반들이 추가 인원을 받을 수 있는지 먼저 점검합니다.',
      prep: ['현재 반들이 추가 인원을 소화할 수 있는지 점검', '내용(야외 예배 여부, 간식 등), 타이틀, 새친구·인도자 선물 결정', '초청 명단과 새친구 등록 카드 준비', '축제 후 새 친구 반 배정 절차 진행'],
      steps: [['8주 전', '타이틀·내용 결정'], ['4주 전', '초청 명단 취합 시작'], ['1주 전', '등록 카드·선물 준비'], ['당일', '등록 카드 작성, 교역자 심방'], ['이후', '반 배정']],
      links: [['#m-new', '새친구 등록']],
      drafts: [{ to: '학생·학부모', title: '새생명 축제 초청', body: '[송림청소년부] 새생명 축제에 친구를 초대해요\n\n일시: 10월 ○일 주일 ○시\n장소: ○○\n함께 오는 친구와 인도한 친구 모두에게 선물이 있어요.\n초청할 친구 이름을 ○월 ○일까지 반 선생님께 알려 주세요.' }] },
    { id: 'assembly', name: '정기총회(학생총회)', when: '12월 셋째 주 주일(보통) · 2026년 12/20', sum: '다음 해 학생임원(1·2부 회장, 부회장, 총무)을 뽑는 학생총회입니다. 3주 전 후보 등록부터 시작합니다.',
      prep: ['학생총회 안내문과 후보 신청서(이름, 학년·1부/2부, 연락처, 부모님 연락처·확인) 출력해 비치', '후보 자격 확인: 회장 17~18세(고1~고2), 부회장·총무 나이 제한 없음, 신앙훈련 수료, 본이 되는 자', '후보 인터뷰 일정을 교역자와 조율', '연설 순서, 투표용지·투표함, 개표 인원 준비(1·2부 예배 각각)', '선출 결과 공지와 새 임원 인수인계 일정'],
      steps: [['3주 전 주일', '안내·후보 등록 시작 (2026: 11/29~12/6)'], ['2주 전 주중', '후보 인터뷰 (12/7~12/12)'], ['1주 전 주일', '후보 발표 (12/13)'], ['당일', '1·2부 예배 연설·투표 (12/20)'], ['이후', '결과 공지, 인수인계']],
      links: [['#m-train', '신앙훈련(수료 여부 확인)']],
      drafts: [{ to: '학생·학부모', title: '학생총회 후보 등록 안내', body: '[송림청소년부] ○○년 학생임원 선출 학생총회\n\n후보 등록: ○/○(주일) ~ ○/○(주일)\n인터뷰: ○/○(월) ~ ○/○(토)\n후보 발표: ○/○(주일)\n연설·투표: ○/○(주일) 1·2부 예배\n\n자격: 회장 고1~고2, 부회장·총무 나이 제한 없음, 신앙훈련 수료자\n선출: 1·2부 회장, 부회장, 총무 (중복 출마 가능)\n신청서는 예배실 입구에 있습니다. 부모님 확인을 받아 제출해 주세요.' }] },
    { id: 'christmas', name: '크리스마스 연합예배', when: '12월', sum: '학생 연습 시간 등 고려할 것이 많아 적어도 2달 전(10월)부터 본격적으로 준비합니다.',
      prep: ['교사·반사 대상 공연 컨텐츠 모집, 장소 데코 계획', '연습 시간·장소 사전 조정 후 학생 모집', '부서 예산을 어디서 추가로 확보할지 미리 확인', '연습 간식비와 소품 비용을 고려해 예산을 남겨 둠', '당일 전체 간식(예: 피자) 여부 결정'],
      steps: [['10월', '컨텐츠 모집, 예산 확인'], ['11월', '학생 모집, 연습 시작'], ['12월 초', '리허설·소품 점검'], ['당일', '연합예배 진행']],
      links: [['#m-xmas', '크리스마스 연합예배 / 연말 행사']],
      drafts: [{ to: '학생·학부모', title: '크리스마스 연합예배 공연 모집', body: '[송림청소년부] 크리스마스 연합예배 공연팀 모집\n\n모집: 찬양 / 워십 / 연극 등\n연습: 11월부터 매주 ○요일 ○시, ○○\n신청: ○월 ○일까지 담당 선생님께\n연합예배: 12월 ○일' }] },
    { id: 'awards', name: '연말 시상식', when: '12월', sum: '개근 등 한 해를 정리하는 시상입니다. 출결 정리가 12월까지 끝나 있어야 합니다.',
      awards: [['개근상', '100% 출석 완료'], ['정근상', '3회 이하 결석 (출석체크 기준)'], ['말씀상 (1) 매일 한 구절 묵상', '1년 동안 묵상을 꾸준히 한 친구'], ['말씀상 (2) 잘 한 구절 묵상', '6개월 이상 성실히 한 친구'], ['전도상', '예수님을 믿지 않던 친구를 전도하여 정착한 경우'], ['선한 사마리아상', '선행과 이웃사랑을 실천한 학생 (선생님 추천 또는 도움을 받았던 친구가 추천 사유를 반 선생님에게 전달)']],
      awardsNote: '시상 대상 마감: 시상식 전 월요일 18시까지 (예: 22일(월) 18시)',
      prep: ['담임 교사들에게 출석앱의 출석 정보 확인 안내', '출석앱 기준으로 개근·정근 대상 산출', '시상 부문(개근·정근·말씀·전도·선한 사마리아상)별 대상자 취합과 확정(교역자·부장 확인)', '상장·선물 준비와 예산 확인'],
      steps: [['11월', '담임 교사 출석 확인 안내'], ['11월 말', '출결 정리 마감'], ['12월 초', '대상자 확정'], ['1주 전', '상장·선물 준비'], ['당일', '시상']],
      links: [['#m-att', '출석부 관리 / 출결 정리']],
      drafts: [{ to: '교사', title: '연말 시상 대상 확인', body: '[교사 공지] 연말 시상 대상 확인\n\n출결 기준으로 산출한 개근·정근 대상 명단을 공유합니다.\n반별로 확인하시고 빠진 학생이 있으면 ○월 ○일까지 행정팀에 알려 주세요.' }] },
    { id: 'teacher-mt', name: '교사 단합대회', when: '상반기 1회, 하반기 1회', sum: '날짜는 1월 연간 일정 공지 때 정하고, 비용은 교사회비에서 집행합니다.',
      prep: ['날짜·장소 확정과 참석 조사', '교사회비 잔액 확인(회계)', '스탭 후원금이 있으면 스탭을 위해 사용'],
      steps: [['4주 전', '날짜·장소 공지'], ['2주 전', '참석 인원 확정'], ['당일', '진행 후 영수증 정리']],
      links: [['#m-fee', '교사회비 관리 / 집행'], ['#m-dona', '후원금 관리']],
      drafts: [{ to: '교사', title: '교사 단합대회 안내', body: '[교사 공지] 교사 단합대회 안내\n\n일시: ○월 ○일(○) ○시\n장소: ○○\n참석 여부를 ○월 ○일까지 알려 주세요.' }] }
  ];
  window.SC_EVENTS = EVENTS;
  const AUD = ['전체', '교사', '학생·학부모'];
  const $ = s => document.querySelector(s);
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const view = $('#evView'), grid = $('#evGrid');
  let db = null, usr = null, me = '', notes = [], loaded = false, failed = false, names = {}, cur = null, editing = null, draftFill = null;

  grid.innerHTML = EVENTS.map(e => `<a class="evcard" href="#ev-${e.id}"><b>${h(e.name)}</b><span>${h(e.when)}</span><i data-count="${e.id}"></i></a>`).join('');

  const fmt = t => { const d = new Date(t); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };
  function counts() { for (const i of document.querySelectorAll('[data-count]')) { const n = notes.filter(x => x.ev === i.dataset.count).length; i.textContent = n ? `공지 ${n}` : ''; } }

  function render() {
    const e = cur; if (!e) return;
    const mine = notes.filter(x => x.ev === e.id).sort((a, b) => b.at - a.at);
    const state = !db ? '<div class="notice">공지 저장은 Claude에 로그인한 상태에서 이 페이지 링크로 열었을 때 됩니다. 아래 공지 초안은 지금도 복사해 쓸 수 있습니다.</div>'
      : failed ? '<div class="notice">공지를 불러오지 못했어요. 페이지를 새로 열어 주세요.</div>'
      : !loaded ? '<p class="hint">공지를 불러오는 중…</p>'
      : !mine.length ? '<p class="hint">아직 올라온 공지가 없습니다. 아래에서 첫 공지를 올려 주세요.</p>' : '';
    const ed = editing ? notes.find(x => x.id === editing) : null;
    const pre = ed || draftFill || {};
    const bul = window.SC_BUL ? window.SC_BUL.forEvent(e.id) : null;
    const docs = window.SC_DOCS ? window.SC_DOCS.forEvent(e.id) : [];
    view.innerHTML = `
      <header class="cover evcover"><div><a class="back" href="#p-events">← 행사별 페이지</a><h1>${h(e.name)}</h1><p>${h(e.when)} · ${h(e.sum)}</p></div>
        ${e.tool ? '<a class="btn" href="https://claude.ai/artifact/8gD8DFmKsoMYDW6PpJHVwd" target="_blank" rel="noopener">수련회 준비 Tool 열기 ↗</a>' : ''}</header>
      <section class="panel"><div class="cgh"><h2>공지</h2><span class="hint">${mine.length ? mine.length + '건, 최신순' : ''}</span></div>
        ${state}
        <div class="notes">${mine.map(n => `<article class="note"><header><span class="chip ok">${h(n.to)}</span><h3>${h(n.title)}</h3><span class="hint">${fmt(n.at)}${names[n.by] ? ' · ' + h(names[n.by]) : ''}</span></header>
          <p class="nbody">${h(n.body)}</p>
          <div class="row"><button class="btn small" type="button" data-copy="${h(n.id)}">복사</button>${db ? `<button class="btn small ghost" type="button" data-edit="${h(n.id)}">수정</button><button class="btn small ghost danger" type="button" data-del="${h(n.id)}">삭제</button>` : ''}</div></article>`).join('')}</div>
        ${db ? `<form class="nform" id="nform"><h3>${ed ? '공지 수정' : '공지 올리기'}</h3>
          <div class="form-grid"><div class="fld"><label for="nTo">대상</label><select class="inp" id="nTo">${AUD.map(a => `<option${(pre.to || '전체') === a ? ' selected' : ''}>${a}</option>`).join('')}</select></div>
          <div class="fld wide"><label for="nTitle">제목</label><input class="inp" id="nTitle" maxlength="80" required value="${h(pre.title || '')}"></div></div>
          <div class="fld"><label for="nBody">내용</label><textarea class="inp" id="nBody" rows="7" maxlength="4000" required>${h(pre.body || '')}</textarea></div>
          <div class="row"><button class="btn primary" type="submit">${ed ? '수정 저장' : '공지 올리기'}</button>${ed || draftFill ? '<button class="btn ghost" type="button" id="nCancel">취소</button>' : ''}<span class="hint" id="nSt"></span></div></form>` : ''}
      </section>
      <div class="cols">
        <section class="panel"><h2>준비 사항</h2><ul class="ck">${e.prep.map(x => `<li>${h(x)}</li>`).join('')}</ul>
          <p class="hint">관련 매뉴얼: ${e.links.map(([a, t]) => `<a href="${a}">${h(t)}</a>`).join(' · ')}</p></section>
        <section class="panel"><h2>준비 일정</h2><ol class="tline vert">${e.steps.map(([w, t]) => `<li><b>${h(w)}</b><span>${h(t)}</span></li>`).join('')}</ol></section>
      </div>
      ${e.awards ? `<section class="panel awardlist"><div class="cgh"><h2>시상 부문</h2><span class="spacer"></span><button class="btn small" type="button" data-acopy>복사</button></div>
        <div class="tw"><table class="tbl"><tbody>${e.awards.map(([n, c]) => `<tr><th scope="row">${h(n)}</th><td>${h(c)}</td></tr>`).join('')}</tbody></table></div>
        ${e.awardsNote ? `<p class="hint">* ${h(e.awardsNote)}</p>` : ''}</section>` : ''}
      ${docs.length ? `<section class="panel"><div class="cgh"><h2>관련 문서</h2><span class="hint">원문 보기·복사</span></div><ul class="dots">${docs.map(d => `<li><a href="#doc-${d.id}">${h(d.title)}</a> <span class="hint">${h(d.kind)} · ${h(d.date)}</span></li>`).join('')}</ul></section>` : ''}
      ${bul ? `<section class="panel"><div class="cgh"><h2>주보 소식</h2><span class="hint">주보에 실린 관련 소식 · <a href="#bulletin-ev-${bul.cat}">주보 아카이브에서 보기 →</a></span></div>${bul.html}</section>` : ''}
      <section class="panel"><div class="cgh"><h2>공지 초안</h2><span class="hint">예시입니다. ○ 부분을 채워 쓰세요.</span></div>
        <div class="cols">${e.drafts.map((d, i) => `<article class="note draft"><header><span class="chip">${h(d.to)}</span><h3>${h(d.title)}</h3></header><p class="nbody">${h(d.body)}</p>
          <div class="row"><button class="btn small" type="button" data-dcopy="${i}">복사</button>${db ? `<button class="btn small" type="button" data-duse="${i}">이 초안으로 공지 쓰기</button>` : ''}</div></article>`).join('')}</div></section>`;
  }

  function show() {
    const k = location.hash.slice(1);
    const e = k.startsWith('ev-') ? EVENTS.find(x => x.id === k.slice(3)) : null;
    if (e !== cur) { editing = null; draftFill = null; }
    cur = e || null;
    if (e) { render(); document.title = e.name + ' · 송청 행정 매뉴얼 & 아카이브'; }
  }
  window.addEventListener('hashchange', show);

  async function copy(t, btn, html) { btn.textContent = (await window.SC_copy(t, html)) ? '복사됨' : '복사 안 됨'; setTimeout(() => { btn.textContent = '복사'; }, 1500); }
  view.addEventListener('click', async ev => {
    const t = ev.target;
    const c = t.closest('[data-copy]'); if (c) { const n = notes.find(x => x.id === c.dataset.copy); if (n) copy(n.title + '\n\n' + n.body, c); return; }
    const ac = t.closest('[data-acopy]'); if (ac && cur.awards) { copy('[연말 시상]\n' + cur.awards.map(([n, c], i) => `${i + 1}) ${n}: ${c}`).join('\n') + (cur.awardsNote ? '\n* ' + cur.awardsNote : ''), ac, '<b>[연말 시상]</b>' + SC_table([['부문', '기준']].concat(cur.awards.map(([n, c]) => [n, c]))) + (cur.awardsNote ? '<p>* ' + cur.awardsNote.replace(/</g, '&lt;') + '</p>' : '')); return; }
    const dc = t.closest('[data-dcopy]'); if (dc) { copy(cur.drafts[+dc.dataset.dcopy].body, dc); return; }
    const du = t.closest('[data-duse]'); if (du) { editing = null; draftFill = cur.drafts[+du.dataset.duse]; render(); $('#nTitle').focus(); $('#nform').scrollIntoView({ block: 'center' }); return; }
    const ed = t.closest('[data-edit]'); if (ed) { editing = ed.dataset.edit; draftFill = null; render(); $('#nform').scrollIntoView({ block: 'center' }); return; }
    if (t.id === 'nCancel') { editing = null; draftFill = null; render(); return; }
    const dl = t.closest('[data-del]'); if (dl) {
      if (dl.dataset.sure !== '1') { dl.dataset.sure = '1'; dl.textContent = '정말 삭제'; setTimeout(() => { if (dl.isConnected) { dl.dataset.sure = ''; dl.textContent = '삭제'; } }, 4000); return; }
      try { await db.doc('notices/' + dl.dataset.del).delete(); } catch (e) { dl.textContent = '삭제 못 함'; }
    }
  });
  view.addEventListener('submit', async ev => {
    ev.preventDefault(); if (!db || !cur) return;
    const st = $('#nSt'), btn = ev.target.querySelector('[type=submit]');
    const rec = { ev: cur.id, to: $('#nTo').value, title: $('#nTitle').value.trim(), body: $('#nBody').value.trim() };
    if (!rec.title || !rec.body) return;
    btn.disabled = true; st.textContent = '저장 중…';
    try {
      if (editing) { const old = notes.find(x => x.id === editing) || {}; await db.doc('notices/' + editing).set({ ...rec, at: old.at || Date.now(), by: old.by || me, editedAt: Date.now() }); }
      else { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await db.doc('notices/' + id).set({ ...rec, at: Date.now(), by: me }); }
      editing = null; draftFill = null; render();
    } catch (e) { btn.disabled = false; st.textContent = (e && e.code === 'permission-denied') ? '공지를 올릴 권한이 없어요. 편집 권한이 있는 분께 부탁해 주세요.' : '저장하지 못했어요. 다시 눌러 주세요.'; }
  });

  async function initDb() {
    if (!(window.claude && typeof window.claude.use === 'function')) return;
    try { db = await window.claude.use('db'); } catch (e) { db = null; }
    try { usr = await window.claude.use('user'); } catch (e) { usr = null; }
    if (usr) { try { me = (await usr.id()) || ''; } catch (e) {} }
    if (!db) { if (cur) render(); return; }
    if (cur) render();
    const timer = setTimeout(() => { if (!loaded) { failed = true; if (cur) render(); } }, 10000);
    db.collection('notices').onSnapshot(async snap => {
      clearTimeout(timer); loaded = true; failed = false;
      notes = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(n => n && typeof n.title === 'string');
      counts();
      const ids = [...new Set(notes.map(n => n.by).filter(x => x && !(x in names)))];
      if (usr && ids.length) { try { const ps = await usr.profiles(ids); for (const i of ids) names[i] = (ps[i] && ps[i].name) || ''; } catch (e) {} }
      const typing = document.activeElement && view.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (cur && !typing) render();
    }, () => { clearTimeout(timer); failed = true; if (cur) render(); });
  }
  show();
  initDb();
}
</script>
