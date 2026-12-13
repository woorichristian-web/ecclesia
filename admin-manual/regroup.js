<script>
/* 반편성 Tool: 선생님·학생 명단(1부/2부)을 엑셀로 올리고, 학생 바둑알을 선생님 반으로 끌어 넣는다.
   이름마다 1부 / 2부 / 전체를 고를 수 있다. 상태는 이 브라우저(localStorage)에 저장된다. */
(() => {
  const KEY = 'sc-regroup-v1';
  const DEPTS = ['1부', '2부', '전체'];
  const VIEWS = ['1부', '2부']; /* 전체는 반이 없는 선생님(부장·행정·에클레시아)만: 1부·2부 화면 모두에 보임 */
  const ROLES = ['반사', '부장', '행정', '에클레시아'];
  const root = document.getElementById('toolView');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ko = (a, b) => String(a).localeCompare(String(b), 'ko');
  const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  /* 2027 담임(반사) 명단: 이름이 정해진 선생님만 [반, 이름, 비고]. 처음 열 때 들어가 있고, '2027 담임 명단 넣기'로 빠진 이름을 다시 넣음 */
  const HOMEROOM = {
    '1부': [['중1남', '김희경'], ['중1여1', '이영아'], ['중1여2', '김유인', '후보'], ['중2남1', '권윤주'], ['중2남2', '유병조'], ['중2여', '김민선', '보조: 하성현'], ['중3남', '조현진'], ['중3여', '박향란'], ['고등남', '김민유'], ['고등여', '최은정']],
    '2부': [['중1남1', '박민정'], ['중1남2', '박시홍'], ['중1여', '박경숙'], ['중2남', '곽근준'], ['중2남', '충원필요A', '담임 미정 · 기존 박주리 선생님 반'], ['중2여1', '이명희'], ['중2여', '신상연'], ['중2남3', '최효순'], ['중3남', '전성배', '부장'], ['중3여1', '충원필요B', '담임 미정'], ['중3여2', '충원필요C', '담임 미정'], ['고등남', '김정나'], ['고1여', '김경화'], ['고2·3여', '안선엽']] };
  const SEEDV = 19;
  function homeroom(list) { let n = 0;
    for (const dept of VIEWS) for (const [cls, name, note] of HOMEROOM[dept]) { const t = list.find(x => x.name === name);
      if (!t) { list.push({ id: nid('t'), name, gender: '', grade: '', dept, cls, note: note || '', role: '반사' }); n++; }
      else { if (!t.cls) t.cls = cls; if (note && (!t.note || t.note === '고민중')) t.note = note; } }
    return n; }
  /* 반 이름(예: 중1남, 고2·3여, 고등남)에서 기대하는 성별·학년 */
  function clsSpec(c) { c = String(c || '').replace(/\s+/g, ''); const g = /남/.test(c) ? '남' : /여/.test(c) ? '여' : '';
    const m = c.match(/(중|고)(등)?([\d,·.~\-]*)/); let grades = null;
    if (m) { const ds = (m[3].match(/\d/g) || []); grades = (ds.length ? ds : m[2] || m[1] === '고' ? ['1', '2', '3'] : []).map(d => m[1] + d); if (!grades.length) grades = null; }
    return { g, grades }; }
  const kindOf = t => { const g = clsSpec(t.cls).g; return g === '남' ? '남자반' : g === '여' ? '여자반' : classInfo(t).kind; }; /* 반 이름에 남/여가 있으면 그것으로 묶음 */
  const clsKey = t => { const sp = clsSpec(t.cls); const n = String(t.cls || '').match(/(\d)\s*$/); return (sp.grades ? gradeKey(sp.grades[0]) : 50) * 10 + (sp.g === '남' ? 0 : sp.g === '여' ? 5 : 9) + (n && sp.grades && !/[,·]/.test(t.cls) ? +n[1] / 10 : 0); };
  /* 미리 넣어 둔 학생 명단: [부서, 담임, 이름, 성별, 학년, 이전 반, 비고] */
  function seedRoster(st, teachers) { st.students = []; st.at = {};
    for (const [dept, tn, name, gender, grade, prev, note] of window.SC_RG_ROSTER || []) {
      const s = { id: nid('s'), name, gender: gender || '', grade: grade || '', dept: dept || '1부', note: note || '', prev: prev || '' }; st.students.push(s);
      const t = tn && teachers.find(x => x.name === tn); if (t) st.at[s.id] = t.id; } }
  function addMissing(st) { /* 명단에 다시 들어온 학생을 더함 (한 번만) */
    for (const [dept, , name, gender, grade, prev, note] of window.SC_RG_ROSTER || []) { const dp = dept || '1부';
      if (!st.students.some(x => x.name === name && x.dept === dp)) st.students.push({ id: nid('s'), name, gender: gender || '', grade: grade || '', dept: dp, note: note || '', prev: prev || '' }); } }
  function genderFromClass(st, teachers) { /* 성별이 비어 있는 학생은 들어간 반 이름(남/여)으로 채움 */
    for (const x of st.students) { if (x.gender) continue; const t = teachers.find(y => y.id === st.at[x.id]); const g = t && clsSpec(t.cls).g; if (g) x.gender = g; } }
  function fillPlaces(st, teachers) {
    for (const [dept, , name, , , , note] of window.SC_RG_ROSTER || []) { const x = st.students.find(y => y.name === name && y.dept === (dept || '1부')); if (x && /장결/.test(x.note || '') && !/장결/.test(note || '')) x.note = note || ''; } /* 장결이 풀린 학생 */
    for (const [dept, tn, name] of window.SC_RG_ROSTER || []) { if (!tn) continue;
      const s = st.students.find(x => x.name === name && x.dept === (dept || '1부')), t = teachers.find(x => x.name === tn); if (s && t && !st.at[s.id]) st.at[s.id] = t.id; } }
  let armSeed = false;
  let S = load(), sel = null, armReset = false, filt = { grade: '', g: '' }, toastT;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} /* 바뀐 담임 명단·반 이름을 바로 저장 */

  function load() {
    let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d && typeof d === 'object' ? d : {};
    if (!Array.isArray(d.teachers)) d.teachers = [];
    if ((d.seedV || 0) < 3) for (const t of d.teachers) if (t.name === '김유니') t.name = '김유인'; /* 이름 바로잡기 */
    if ((d.seedV || 0) < 9) for (const t of d.teachers) if (t.name === '충원필요') t.name = '충원필요A';
    if ((d.seedV || 0) < 19) d.teachers = d.teachers.filter(t => t.name !== '박주리'); /* 담임 안 함 */
    if ((d.seedV || 0) < 12) for (const t of d.teachers) if (t.name === '최효순' && t.cls === '중3남2') t.cls = '중2남3';
    if ((d.seedV || 0) < SEEDV) homeroom(d.teachers); /* 담임 명단이 새로 나오면 한 번 채워 줌 */
    const st = { students: d.students || [], at: d.at || {} }; const oldV = d.seedV || 0;
    if (window.SC_RG_GONE && window.SC_RG_GONE.length) { const gone = new Set(window.SC_RG_GONE); /* 타교회로 옮겨 명단에서 빠진 학생: [부서|이름] */
      st.students = st.students.filter(x => !gone.has(x.dept + '|' + x.name)); }
    if (!st.students.length && window.SC_RG_ROSTER) seedRoster(st, d.teachers); /* 처음 열면 반 배치까지 들어간 명단 */
    else if ((d.seedV || 0) < SEEDV && window.SC_RG_ROSTER) { if ((d.seedV || 0) < 14) addMissing(st); fillPlaces(st, d.teachers); } /* 명단이 새로 나오면 아직 반이 없는 학생만 채움 */
    if (oldV < 18 || !d.students || !d.students.length) genderFromClass(st, d.teachers);
    return { seedV: SEEDV, teachers: d.teachers, students: st.students, at: st.at, view: VIEWS.includes(d.view) ? d.view : '1부', tab: d.tab === 'board' ? 'board' : 'roster' };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function toast(m, undo) { let t = document.getElementById('rgToast'); if (!t) { t = document.createElement('div'); t.id = 'rgToast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; if (undo) { const b = document.createElement('button'); b.type = 'button'; b.className = 'rg-undo'; b.textContent = '되돌리기'; b.onclick = () => { undo(); t.hidden = true; }; t.append(' ', b); } t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, undo ? 6000 : 2600); }

  const inView = p => p.dept === S.view || p.dept === '전체';
  const deptsFor = (kind, p) => kind === 't' && !isClass(p) ? DEPTS : VIEWS;
  const isClass = t => !t.role || t.role === '반사';
  const gCode = g => g === '남' ? 'm' : g === '여' ? 'f' : '';
  const gradeKey = g => { const m = String(g || '').match(/(중|고)?\s*(\d)/); if (!m) return 99; return (m[1] === '고' ? 3 : 0) + Number(m[2]); };
  const sortS = (a, b) => gradeKey(a.grade) - gradeKey(b.grade) || ko(a.grade || '', b.grade || '') || ko(a.name, b.name);
  /* 반 구분: 들어간 학생의 성별·학년으로 남자반/여자반과 학년을 정한다 */
  function classInfo(t) {
    const st = S.students.filter(s => S.at[s.id] === t.id).sort(sortS);
    const m = st.filter(s => s.gender === '남').length, f = st.filter(s => s.gender === '여').length;
    const kind = m && f ? '남녀 섞임' : m ? '남자반' : f ? '여자반' : '';
    const grades = [...new Set(st.map(s => s.grade).filter(Boolean))].sort((a, b) => gradeKey(a) - gradeKey(b) || ko(a, b));
    return { st, m, f, kind, grades, grade: grades.join('·') };
  }
  function normGender(v) { v = String(v || '').trim().toLowerCase(); if (/^(남|남자|남성|m|male|형제)$/.test(v)) return '남'; if (/^(여|여자|여성|f|female|자매)$/.test(v)) return '여'; return ''; }
  function normDept(v, def) { v = String(v || '').replace(/\s+/g, ''); if (/전체|공통|모두|1,2|1·2|1\/2/.test(v)) return '전체'; if (/^1|1부/.test(v)) return '1부'; if (/^2|2부/.test(v)) return '2부'; return def; }
  function normRole(v) { v = String(v || '').replace(/\s+/g, ''); if (!v) return '반사'; if (/부장/.test(v)) return '부장'; if (/행정|회계|총무/.test(v)) return '행정'; if (/에클레시아|특별|사역팀/.test(v)) return '에클레시아'; return '반사'; }

  /* ---------- 엑셀 ---------- */
  let xlP;
  function loadExcel() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    if (xlP) return xlP;
    const urls = ['https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'];
    xlP = new Promise((res, rej) => {
      const tryAt = i => { if (i >= urls.length) { xlP = null; rej(new Error('excel')); return; } const s = document.createElement('script'); s.src = urls[i]; s.onload = () => window.ExcelJS ? res(window.ExcelJS) : tryAt(i + 1); s.onerror = () => tryAt(i + 1); document.head.appendChild(s); };
      tryAt(0);
    });
    return xlP;
  }
  function cellText(v) {
    if (v == null) return '';
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if (typeof v === 'object') { if (v.richText) return v.richText.map(x => x.text).join('').trim(); if ('result' in v) return cellText(v.result); if (v.text) return String(v.text).trim(); return ''; }
    return String(v).trim();
  }
  /* 어떤 엑셀이든: '교사' 제목 칸 아래는 교사 이름, '학생' 제목 칸 아래는 학생 이름으로 읽는다.
     같은 제목 줄의 오른쪽 칸(성별·학년·부서·역할 등)은 다음 이름 제목 전까지 그 사람의 정보로 함께 읽는다. */
  const norm = v => String(v == null ? '' : v).replace(/\s+/g, '');
  const T_RE = /^(교사|교사명|교사이름|교사명단|선생님|선생님이름|선생님명단|반사|담임|담임교사)$/;
  const S_RE = /^(학생|학생명|학생이름|학생명단)$/;
  const N_RE = /^(이름|성명)$/;
  function splitNames(v) {
    return String(v == null ? '' : v).split(/[,，、\/\n;]+/).map(x => x.replace(/\(.*?\)|\[.*?\]/g, '').replace(/\s*(선생님|쌤|교사)$/, '').replace(/\s+/g, ' ').trim())
      .filter(x => /^[가-힣A-Za-z][가-힣A-Za-z .]{0,19}$/.test(x) && !/^(합계|총계|소계|계|총|명단|없음|이름|성명|교사|학생)$/.test(x.replace(/\s+/g, '')));
  }
  function extract(rows, sheetName, out) {
    const sk = /교사|선생/.test(sheetName) ? 't' : /학생/.test(sheetName) ? 's' : '';
    const headKind = v => { const k = norm(v); return T_RE.test(k) ? 't' : S_RE.test(k) ? 's' : (N_RE.test(k) && sk) ? sk : ''; };
    const isHead = v => { const k = norm(v); return T_RE.test(k) || S_RE.test(k) || N_RE.test(k); };
    rows.forEach((r, ri) => {
      const heads = []; r.forEach((v, ci) => { const kind = headKind(v); if (kind) heads.push({ ci, kind }); });
      heads.forEach((h, hi) => {
        const end = hi + 1 < heads.length ? heads[hi + 1].ci : Infinity, attrs = {};
        const tcols = h.kind === 's' ? heads.filter(x => x.kind === 't').map(x => x.ci) : [];
        /* 한 줄에 학생과 교사 제목이 함께 있으면(학생별로 교사가 적힌 표) 다른 칸은 모두 학생 정보 */
        const mixed = heads.some(x => x.kind === 's') && heads.some(x => x.kind === 't') && heads.filter(x => x.kind === 's').length === 1;
        r.forEach((v, ci) => { const k = norm(v); if (!k || heads.some(x => x.ci === ci)) return;
          if (!mixed) { if ((ci > h.ci || hi === 0) && ci < end) attrs[ci] = k; return; } /* 첫 제목 왼쪽 칸(예: 부서)도 그 사람 정보 */
          if (h.kind === 's' ? !/^(역할|직분|직책|사역)$/.test(k) : /^(역할|직분|직책|사역|부|부서|소속)$/.test(k)) attrs[ci] = k; });
        for (let i = ri + 1; i < rows.length; i++) {
          const cell = (rows[i] || [])[h.ci]; if (isHead(cell)) break; if (!norm(cell)) continue;
          const o = {}; for (const ci in attrs) o[attrs[ci]] = String((rows[i] || [])[ci] == null ? '' : rows[i][ci]).trim();
          if (tcols.length) { for (const c of tcols) { const tn = splitNames((rows[i] || [])[c])[0]; if (tn) { o.__t = tn; break; } } }
          for (const nm of splitNames(cell)) out[h.kind].push(Object.assign({}, o, { name: nm }));
        }
      });
    });
  }
  function parseCsv(text) { return text.replace(/^﻿/, '').split(/\r?\n/).map(l => { const out = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; } else if (c === '"') q = true; else if (c === ',') { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out; }); }
  async function readFile(file) {
    const out = { t: [], s: [] };
    if (/\.csv$/i.test(file.name)) { extract(parseCsv(await file.text()), file.name, out); return out; }
    const X = await loadExcel(); const wb = new X.Workbook(); await wb.xlsx.load(await file.arrayBuffer());
    for (const ws of wb.worksheets) { const rows = []; ws.eachRow({ includeEmpty: true }, (row, n) => { rows[n - 1] = row.values.slice(1).map(cellText); }); for (let i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = []; extract(rows, ws.name, out); }
    return out;
  }
  const pick = (o, ...ks) => { for (const k of ks) if (o[k]) return o[k]; return ''; };
  /* 한 파일에 1부·2부, 교사, 학생을 모두 적어 올린다. 올리면 지금 명단을 이 파일 내용으로 바꾼다
     (이름이 같은 사람은 그대로 두어 이미 한 배치가 유지됨). 학생 줄에 적힌 교사 이름이 같으면 같은 반으로 먼저 배치. */
  async function importFile(file) {
    let got;
    try { got = await readFile(file); } catch (e) { toast(e && e.message === 'excel' ? '엑셀 기능을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.' : '파일을 읽지 못했어요. .xlsx 또는 .csv 파일인지 확인해 주세요.'); return; }
    if (!got.t.length && !got.s.length) { toast("'교사'나 '학생'이라고 적힌 제목 칸을 찾지 못했어요."); return; }
    const def = S.view === '2부' ? '2부' : '1부';
    const roleOf = r => pick(r, '역할', '직분', '사역', '직책'), deptOf = r => pick(r, '부', '부서', '소속');
    /* 학생 */
    const oldS = new Map(S.students.map(p => [p.name + '|' + p.dept, p])), oldSn = new Map(S.students.map(p => [p.name, p]));
    const students = [], sKey = new Set(), links = [];
    for (const r of got.s) {
      const d0 = normDept(deptOf(r), def), dept = d0 === '전체' ? def : d0, key = r.name + '|' + dept;
      if (!sKey.has(key)) {
        sKey.add(key); const prev = oldS.get(key) || oldSn.get(r.name);
        students.push({ id: prev ? prev.id : nid('s'), name: r.name, gender: normGender(pick(r, '성별', '남녀')), grade: pick(r, '학년'), dept, note: pick(r, '비고', '메모', '특이사항'), prev: pick(r, '이전반', '작년반', '반', '현재반') });
      }
      if (r.__t) links.push([key, r.__t, dept]);
    }
    /* 교사: 교사 칸에 적힌 이름 + 학생 줄의 교사 이름. 부서가 안 적혀 있으면 맡은 학생의 부(둘 다면 전체) */
    const T = new Map();
    const tOf = n => { if (!T.has(n)) T.set(n, { role: '', dept: '', gender: '', note: '', depts: new Map() }); return T.get(n); };
    for (const r of got.t) { const t = tOf(r.name); if (!t.role && roleOf(r)) t.role = normRole(roleOf(r)); if (!t.dept && deptOf(r)) t.dept = normDept(deptOf(r), ''); if (!t.gender) t.gender = normGender(pick(r, '성별')); if (!t.note) t.note = pick(r, '비고', '메모'); }
    for (const [, n, d] of links) { const m = tOf(n).depts; m.set(d, (m.get(d) || 0) + 1); }
    const oldT = new Map(S.teachers.map(p => [p.name, p]));
    const teachers = [...T].map(([name, t]) => { const prev = oldT.get(name); const role = t.role || (t.depts.size ? '반사' : (prev && prev.role)) || '반사';
      const most = [...t.depts].sort((a, b) => b[1] - a[1])[0];
      let dept = t.dept || (most && most[0]) || (prev && prev.dept) || def;
      if (dept === '전체' && role === '반사') dept = (most && most[0]) || def; /* 반사는 1부나 2부 */
      return { id: prev ? prev.id : nid('t'), name, gender: t.gender || (prev && prev.gender) || '', grade: '', dept, cls: (prev && prev.cls) || '', note: t.note || (prev && prev.note) || '', role }; });
    const inFile = new Set(teachers.map(t => t.name)); /* 엑셀에 없는 선생님(예: 미리 넣은 담임 명단)은 그대로 둠 */
    S.teachers = teachers.concat(S.teachers.filter(t => !inFile.has(t.name))); S.students = students;
    clean();
    let linked = 0;
    for (const [key, n] of links) { const st = students.find(x => x.name + '|' + x.dept === key), t = teachers.find(x => x.name === n); if (st && t && isClass(t)) { S.at[st.id] = t.id; linked++; } }
    clean(); save(); render();
    toast(`${teachers.length ? `선생님 ${teachers.length}명, ` : ''}학생 ${students.length}명을 올렸어요.${teachers.length ? '' : ' 선생님 명단은 그대로예요.'}${linked ? ` 교사가 적힌 학생 ${linked}명은 그 반에 먼저 배치했어요.` : ''}`);
  }
  function clean() { const ts = new Set(S.teachers.filter(isClass).map(t => t.id)), ss = new Set(S.students.map(s => s.id)); for (const k in S.at) if (!ss.has(k) || !ts.has(S.at[k])) delete S.at[k]; }
  async function saveFile(name, buf) {
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    let dl = null;
    if (window.claude && typeof window.claude.use === 'function') { try { dl = await window.claude.use('downloads'); } catch (e) { dl = null; } }
    if (dl) { try { await dl.save({ filename: name, data: blob }); toast(`${name} 파일을 저장했어요.`); } catch (e) { if (!(e && e.code === 'declined')) toast('이 화면에서는 파일 저장을 쓸 수 없어요.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function sheet(wb, name, cols, rows) {
    const ws = wb.addWorksheet(name); ws.columns = cols.map(c => ({ header: c, key: c, width: Math.max(10, c.length * 2 + 4) }));
    rows.forEach(r => ws.addRow(r)); ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4C84' } }; ws.views = [{ state: 'frozen', ySplit: 1 }]; return ws;
  }
  async function downloadTemplate() {
    try {
      const X = await loadExcel(); const wb = new X.Workbook();
      sheet(wb, '명단', ['부서', '교사', '학생', '성별', '학년', '역할', '비고'], [['1부', '홍길동', '김예시', '여', '중2', '', '같은 교사 이름을 적은 학생끼리 한 반이 됩니다'], ['1부', '홍길동', '이예시', '남', '중2', '', ''], ['2부', '김교사', '박예시', '남', '고1', '', ''], ['전체', '서부장', '', '', '', '부장', '반이 없는 선생님은 학생 칸을 비우고 역할(부장/행정/에클레시아)을 적어요. 부서 전체는 이 선생님들만 씁니다']]);
      await saveFile('반편성_명단양식.xlsx', await wb.xlsx.writeBuffer());
    } catch (e) { toast('엑셀 기능을 불러오지 못했어요.'); }
  }
  /* 결과 엑셀: 개요 / 1부 반편성 / 2부 반편성 / 전체 학생 */
  const gradeGroup = t => { const sp = clsSpec(t.cls); if (!sp.grades) return '기타'; return sp.grades[0].startsWith('고') ? '고등부' : sp.grades[0]; };
  async function downloadResult() {
    try {
      const X = await loadExcel(); const wb = new X.Workbook();
      const NAVY = 'FF1F4C84', BL = 'FFDCE8F7', PK = 'FFF9DDE6', GR = 'FFF2F4F7';
      const thin = { style: 'thin', color: { argb: 'FFB8C2CF' } }, box = { top: thin, left: thin, bottom: thin, right: thin };
      const fill = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: c } });
      const d0 = new Date(), stamp = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
      const cls = S.teachers.filter(isClass).slice().sort((a, b) => ko(a.dept, b.dept) || clsKey(a) - clsKey(b) || ko(a.name, b.name));
      const stOf = t => S.students.filter(x => S.at[x.id] === t.id).sort(sortS);
      const gOf = (t, x) => x.gender || clsSpec(t && t.cls).g || '';
      const head = (row, c) => { row.eachCell(cell => { cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }; cell.fill = fill(c || NAVY); cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }; cell.border = box; }); };

      /* 1. 개요 */
      const ov = wb.addWorksheet('개요');
      ov.columns = [{ width: 8 }, { width: 9 }, { width: 11 }, { width: 14 }, { width: 26 }, { width: 8 }, { width: 7 }, { width: 7 }];
      ov.addRow([`송림청소년부 2027 반편성 (${stamp})`]).font = { bold: true, size: 14 }; ov.mergeCells('A1:H1'); ov.addRow([]);
      head(ov.addRow(['부서', '반 수', '학생 수', '배치 / 미배치', '', '남', '여', '']));
      for (const d of VIEWS) { const T = cls.filter(t => t.dept === d), St = S.students.filter(x => x.dept === d), placed = St.filter(x => S.at[x.id]).length;
        const r = ov.addRow([d, T.length, St.length, `${placed} / ${St.length - placed}`, '', St.filter(x => gOf(S.teachers.find(t => t.id === S.at[x.id]), x) === '남').length, St.filter(x => gOf(S.teachers.find(t => t.id === S.at[x.id]), x) === '여').length]); r.eachCell(c => { c.border = box; c.alignment = { horizontal: 'center' }; }); }
      ov.addRow([]);
      head(ov.addRow(['부서', '학년', '반', '반사', '비고', '인원', '남', '여']));
      for (const t of cls) { const L = stOf(t); const r = ov.addRow([t.dept, gradeGroup(t), t.cls || '', t.name, t.note || '', L.length, L.filter(x => gOf(t, x) === '남').length, L.filter(x => gOf(t, x) === '여').length]);
        r.eachCell({ includeEmpty: true }, c => { c.border = box; }); [1, 2, 3, 6, 7, 8].forEach(i => { r.getCell(i).alignment = { horizontal: 'center' }; }); const g = clsSpec(t.cls).g; if (g) r.getCell(3).fill = fill(g === '남' ? BL : PK); }
      const staff = S.teachers.filter(t => !isClass(t));
      if (staff.length) { ov.addRow([]); head(ov.addRow(['역할', '이름', '부서', '', '', '', '', ''])); for (const t of staff) ov.addRow([t.role, t.name, t.dept]); }
      const un = S.students.filter(x => !S.at[x.id]); if (un.length) { ov.addRow([]); ov.addRow([`미배치 학생 ${un.length}명: ` + un.map(x => x.name).join(', ')]); }

      /* 2·3. 부서별 반편성: 가로 = 학년별 반과 반사, 세로 = 배정된 학생 */
      for (const d of VIEWS) {
        const T = cls.filter(t => t.dept === d), ws = wb.addWorksheet(`${d} 반편성`); if (!T.length) continue;
        const L = T.map(stOf), n = Math.max(1, ...L.map(x => x.length));
        ws.columns = T.map(() => ({ width: 14 }));
        const r1 = ws.addRow(T.map(gradeGroup)), r2 = ws.addRow(T.map(t => t.cls || '반')), r3 = ws.addRow(T.map(t => /^충원/.test(t.name) ? '담임 충원 필요' : t.name + ' 선생님'));
        let c0 = 1; for (let i = 1; i <= T.length; i++) { if (i === T.length || gradeGroup(T[i]) !== gradeGroup(T[c0 - 1])) { if (i > c0) ws.mergeCells(1, c0, 1, i); c0 = i + 1; } }
        head(r1); head(r2); r3.eachCell(c => { c.font = { bold: true }; c.alignment = { horizontal: 'center', wrapText: true }; c.border = box; c.fill = fill(GR); });
        T.forEach((t, i) => { const g = clsSpec(t.cls).g; if (g) r2.getCell(i + 1).fill = fill(g === '남' ? 'FF2E6FB8' : 'FFC2456E'); if (t.note) r3.getCell(i + 1).note = t.note; });
        for (let k = 0; k < n; k++) { const r = ws.addRow(L.map(x => x[k] ? x[k].name + (x[k].grade && clsSpec(T[L.indexOf(x)].cls).grades && clsSpec(T[L.indexOf(x)].cls).grades.length > 1 ? ` (${x[k].grade})` : '') : ''));
          r.eachCell({ includeEmpty: true }, c => { c.border = box; c.alignment = { horizontal: 'center' }; }); }
        const tot = ws.addRow(L.map((x, i) => `${x.length}명 (남 ${x.filter(y => gOf(T[i], y) === '남').length} · 여 ${x.filter(y => gOf(T[i], y) === '여').length})`));
        tot.eachCell(c => { c.font = { bold: true, size: 10 }; c.alignment = { horizontal: 'center' }; c.border = box; c.fill = fill(GR); });
        ws.views = [{ state: 'frozen', ySplit: 3 }];
      }

      /* 4. 전체 학생 */
      const all = [];
      for (const t of cls) for (const x of stOf(t)) all.push([t.dept, gradeGroup(t), t.cls || '', t.name, x.name, gOf(t, x), x.grade, x.prev || '', x.note]);
      for (const x of S.students.filter(x => !S.at[x.id]).sort((a, b) => ko(a.dept, b.dept) || sortS(a, b))) all.push([x.dept, '', '', '미배치', x.name, x.gender, x.grade, x.prev || '', x.note]);
      const ws = sheet(wb, '전체 학생', ['부서', '학년', '반', '반사', '이름', '성별', '학년(학생)', '이전 반', '비고'], all);
      ws.columns.forEach((c, i) => { c.width = [7, 8, 10, 10, 10, 6, 10, 26, 22][i]; }); ws.autoFilter = { from: 'A1', to: 'I1' };

      await saveFile(`송청 반편성_${stamp}.xlsx`, await wb.xlsx.writeBuffer());
    } catch (e) { console.error(e); toast('엑셀 파일을 만들지 못했어요.'); }
  }

  /* 명단 전체 복사: 엑셀 '부서 반편성' 탭과 같은 모양(가로 = 반·반사, 세로 = 학생)으로 표+글을 함께 복사 → 엑셀·구글시트·한글·카톡에 붙이기 */
  async function copyAll(btn) {
    const e = v => String(v == null ? '' : v).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const td = 'border:1px solid #999;padding:3px 8px;text-align:center;white-space:nowrap';
    const cls = S.teachers.filter(isClass).slice().sort((a, b) => ko(a.dept, b.dept) || clsKey(a) - clsKey(b) || ko(a.name, b.name));
    const stOf = t => S.students.filter(x => S.at[x.id] === t.id).sort(sortS);
    const gOf = (t, x) => x.gender || clsSpec(t && t.cls).g || '';
    const txt = [], html = [];
    for (const d of VIEWS) {
      const T = cls.filter(t => t.dept === d); if (!T.length) continue;
      const L = T.map(stOf), n = Math.max(0, ...L.map(x => x.length)), sum = L.reduce((k, x) => k + x.length, 0);
      const multi = T.map(t => (clsSpec(t.cls).grades || []).length > 1);
      const rows = [T.map(gradeGroup), T.map(t => t.cls || '반'), T.map(t => /^충원/.test(t.name) ? '담임 충원 필요' : t.name + ' 선생님')];
      for (let k = 0; k < n; k++) rows.push(L.map((x, i) => x[k] ? x[k].name + (multi[i] && x[k].grade ? ` (${x[k].grade})` : '') : ''));
      rows.push(L.map((x, i) => `${x.length}명 (남 ${x.filter(y => gOf(T[i], y) === '남').length} · 여 ${x.filter(y => gOf(T[i], y) === '여').length})`));
      const title = `${d} 반편성 · ${T.length}반 · 학생 ${sum}명`;
      txt.push(title, ...rows.map(r => r.join('\t')), '');
      html.push(`<p><b>${e(title)}</b></p><table style="border-collapse:collapse;border:1px solid #999">` + rows.map((r, ri) => '<tr>' + r.map((v, i) => {
        const g = clsSpec(T[i].cls).g;
        const st = ri === 0 ? 'background:#1f4c84;color:#fff;font-weight:bold' : ri === 1 ? `background:${g === '남' ? '#2e6fb8' : g === '여' ? '#c2456e' : '#1f4c84'};color:#fff;font-weight:bold` : ri === 2 || ri === rows.length - 1 ? 'background:#f2f4f7;font-weight:bold' : '';
        return `<td style="${td};${st}">${e(v)}</td>`; }).join('') + '</tr>').join('') + '</table><br>');
    }
    const un = S.students.filter(x => !S.at[x.id]);
    if (un.length) { const m = `미배치 학생 ${un.length}명: ` + un.map(x => x.name).join(', '); txt.push(m); html.push(`<p>${e(m)}</p>`); }
    if (!txt.length) { toast('복사할 반이 없어요.'); return; }
    const ok = await (window.SC_copy ? window.SC_copy(txt.join('\n'), html.join('')) : navigator.clipboard.writeText(txt.join('\n')).then(() => true, () => false));
    toast(ok ? '반편성 명단 전체를 복사했어요. 엑셀·구글시트·한글·카톡에 붙여 넣으세요.' : '복사하지 못했어요. 결과 엑셀 다운로드를 써 주세요.');
  }

  /* ---------- 화면 ---------- */
  const deptSel = (kind, p) => `<select class="inp rg-dept" data-dept="${kind}:${p.id}" aria-label="${esc(p.name)} 부서">${deptsFor(kind, p).map(d => `<option${p.dept === d ? ' selected' : ''}>${d}</option>`).join('')}</select>`;
  const roleSel = p => `<select class="inp rg-role" data-role="${p.id}" aria-label="${esc(p.name)} 역할">${ROLES.map(r => `<option${(p.role || '반사') === r ? ' selected' : ''}>${r}</option>`).join('')}</select>`;
  function stone(s) {
    const tip = [s.name, s.grade, s.gender && s.gender + '학생', s.dept, s.prev && '이전 반 ' + s.prev, s.note].filter(Boolean).join(' · ');
    return `<span class="pc ${gCode(s.gender)}${sel === s.id ? ' sel' : ''}" data-sid="${s.id}" tabindex="0" role="button" title="${esc(tip)}"><span class="st">${esc(s.name.slice(0, 1))}</span><span class="nm">${esc(s.name)}</span>${s.grade ? `<span class="rl">${esc(s.grade)}</span>` : ''}<button type="button" class="rg-x" data-del="s:${s.id}" aria-label="${esc(s.name)} 지우기" title="지우기">×</button></span>`;
  }
  function head() {
    const cnt = d => { const v = S.view; S.view = d; const n = [S.teachers.filter(inView).length, S.students.filter(inView).length]; S.view = v; return n; };
    return `<header class="rg-head">
      <div><h1>반편성 Tool</h1><p class="hint">선생님·학생 명단을 엑셀로 올리고, 학생 바둑알을 선생님 반으로 끌어 넣으세요. 내용은 이 브라우저에 저장됩니다.</p></div>
      <div class="row"><button class="btn small" type="button" data-rg="template">양식 다운로드</button><button class="btn small" type="button" data-rg="copy">명단 전체 복사</button><button class="btn small primary" type="button" data-rg="result">결과 엑셀 다운로드</button></div>
    </header>
    <div class="rg-bar">
      <nav class="rg-tabs" aria-label="단계"><button type="button" class="${S.tab === 'roster' ? 'on' : ''}" data-tab="roster">1. 명단 올리기</button><button type="button" class="${S.tab === 'board' ? 'on' : ''}" data-tab="board">2. 반 배치</button></nav>
      <span class="spacer"></span>
      <div class="rg-views" role="group" aria-label="보기">${VIEWS.map(d => { const [a, b] = cnt(d); return `<button type="button" class="${S.view === d ? 'on' : ''}" data-view="${d}" aria-pressed="${S.view === d}">${d}<small>교사 ${a} · 학생 ${b}</small></button>`; }).join('')}</div>
    </div>`;
  }
  function renderRoster() {
    const T = S.teachers.filter(inView).sort((a, b) => ROLES.indexOf(a.role || '반사') - ROLES.indexOf(b.role || '반사') || clsKey(a) - clsKey(b) || ko(a.name, b.name));
    const St = S.students.filter(inView).sort(sortS);
    
    const tRows = T.map(t => `<tr><td><b>${esc(t.name)}</b></td><td>${esc(t.gender)}</td><td>${roleSel(t)}</td><td>${deptSel('t', t)}</td><td>${isClass(t) ? `<input class="inp rg-cin" data-cls="${t.id}" value="${esc(t.cls || '')}" maxlength="12" placeholder="예: 중1남" aria-label="${esc(t.name)} 반 이름"> ` + (() => { const ci = classInfo(t); return ci.st.length ? `${[ci.kind, ci.grade].filter(Boolean).map(esc).join(' · ')} · ${ci.st.length}명` : '<span class="hint">학생 없음</span>'; })() : ''}</td><td class="rg-note">${esc(t.note)}</td><td><button class="btn small ghost danger" type="button" data-del="t:${t.id}" aria-label="${esc(t.name)} 지우기">지우기</button></td></tr>`).join('');
    const sRows = St.map(s => { const t = S.teachers.find(x => x.id === S.at[s.id]); return `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.gender)}</td><td>${esc(s.grade)}</td><td>${deptSel('s', s)}</td><td>${t ? esc(t.name) + ' 반' : '<span class="hint">미배치</span>'}</td><td><button class="btn small ghost danger" type="button" data-del="s:${s.id}" aria-label="${esc(s.name)} 지우기">지우기</button></td></tr>`; }).join('');
    const addForm = kind => `<form class="rg-add" data-add="${kind}"><input class="inp" name="n" placeholder="${kind === 't' ? '선생님' : '학생'} 이름 직접 추가" aria-label="이름">${kind === 's' ? '<input class="inp rg-gr" name="g" placeholder="학년(예: 중2)" aria-label="학년">' : ''}<select class="inp" name="d" aria-label="부서">${VIEWS.map(d => `<option${S.view === d ? ' selected' : ''}>${d}</option>`).join('')}</select><button class="btn small" type="submit">추가</button></form>`;
    return `<section class="panel"><h2>엑셀로 올리기</h2>
      <p>1부·2부, 교사, 학생을 <b>엑셀 한 파일</b>에 모두 적어 올려요. <b>'교사'</b>라고 적힌 제목 칸 아래 이름은 선생님, <b>'학생'</b>이라고 적힌 제목 칸 아래 이름은 학생으로 읽어요.</p>
      <ul class="dots hint"><li><b>부서</b> 칸에 1부 / 2부를 적어요. <b>전체</b>는 반이 없는 선생님(부장·행정·에클레시아)만 쓰고, 1부·2부 화면에 모두 보여요.</li><li>성별·학년·역할 칸이 있으면 함께 읽어요.</li><li>한 줄에 학생과 교사 이름이 함께 있으면, 교사 이름이 같은 학생끼리 한 반으로 묶어 그 선생님 반에 먼저 배치해요.</li><li>부장·행정·에클레시아 선생님은 학생 칸을 비우고 역할 칸에 적어요.</li><li>다시 올리면 명단이 새 파일 내용으로 바뀌어요. 이름이 같은 학생은 이미 한 배치가 유지돼요.</li></ul>
      <div class="row"><button class="btn primary" type="button" data-up="1">명단 엑셀 올리기</button><button class="btn" type="button" data-rg="template">양식 다운로드</button>${window.SC_RG_ROSTER ? `<button class="btn ghost" type="button" data-rg="seed">${armSeed ? '정말 처음 명단으로 되돌릴까요?' : '2027 명단 처음 상태로'}</button>` : ''}</div>
    </section>
    <section class="panel"><h2>선생님 명단 <span class="chip">${T.length}명</span></h2>
      <p class="hint">역할이 <b>반사</b>인 선생님이 반이 됩니다. 부장·행정·에클레시아는 반 배치 화면 위쪽에 따로 보여요. 이름마다 부서를 바꿀 수 있어요(전체는 반이 없는 선생님만).</p>
      ${T.length ? `<div class="rg-tw"><table class="rg-t"><thead><tr><th>이름</th><th>성별</th><th>역할</th><th>부서</th><th>반</th><th>비고</th><th></th></tr></thead><tbody>${tRows}</tbody></table></div>` : '<p class="hint">아직 없어요.</p>'}
      <div class="row">${addForm('t')}<button class="btn small ghost" type="button" data-rg="homeroom" title="2027 담임 명단 중 아직 없는 선생님만 넣어요">2027 담임 명단 넣기</button></div>
    </section>
    <section class="panel"><h2>학생 명단 <span class="chip">${St.length}명</span></h2>
      ${St.length ? `<div class="rg-tw"><table class="rg-t"><thead><tr><th>이름</th><th>성별</th><th>학년</th><th>부서</th><th>배치</th><th></th></tr></thead><tbody>${sRows}</tbody></table></div>` : '<p class="hint">아직 없어요.</p>'}
      ${addForm('s')}
    </section>
    <div class="row"><span class="spacer"></span><button class="btn primary" type="button" data-tab="board">다음: 반 배치 →</button></div>`;
  }
  function renderBoard() {
    const T = S.teachers.filter(inView);
    const cls = T.filter(isClass).sort((a, b) => ko(a.dept, b.dept) || clsKey(a) - clsKey(b) || ko(a.name, b.name));
    const staff = T.filter(t => !isClass(t));
    const pool = S.students.filter(s => inView(s) && !S.at[s.id]).sort(sortS);
    const grades = [...new Set(pool.map(s => s.grade).filter(Boolean))].sort((a, b) => gradeKey(a) - gradeKey(b) || ko(a, b));
    if (filt.grade && !grades.includes(filt.grade)) filt.grade = '';
    const shown = pool.filter(s => (!filt.grade || s.grade === filt.grade) && (!filt.g || s.gender === filt.g));
    const placed = S.students.filter(s => inView(s) && S.at[s.id]).length;
    const chip = (k, v, label) => `<button type="button" class="rg-f${filt[k] === v ? ' on' : ''}" data-f="${k}" data-v="${esc(v)}" aria-pressed="${filt[k] === v}">${esc(label)}</button>`;
    const card = t => { const { st, m, f, kind, grades, grade } = classInfo(t);
      const tags = `${kind ? `<span class="rg-kind ${kind === '남자반' ? 'm' : kind === '여자반' ? 'f' : 'mix'}">${kind}</span>` : ''}${grade ? `<span class="rg-gtag${grades.length > 1 ? ' mix' : ''}">${esc(grade)}</span>` : ''}`;
      return `<section class="rg-cls ${kind === '남자반' ? 'm' : kind === '여자반' ? 'f' : ''}" data-drop="${t.id}"><header><span class="rg-tav ${gCode(t.gender)}">${esc(t.name.slice(0, 1))}</span><div><b>${t.cls ? `<span class="rg-cname">${esc(t.cls)}</span> ` : ''}${esc(t.name)} 선생님</b><small>${esc(t.dept)}${t.note ? ' · ' + esc(t.note) : ''}</small><span class="rg-tags">${tags}</span></div><span class="spacer"></span><button type="button" class="rg-x rg-tx" data-del="t:${t.id}" aria-label="${esc(t.name)} 선생님 반 지우기" title="반 지우기 (학생은 배치 전으로)">×</button><span class="rg-n"><span><b>${st.length}</b>명</span>${st.length ? `<small>남 ${m} · 여 ${f}</small>` : ''}</span></header>
        <div class="stones">${st.map(stone).join('') || '<span class="rg-empty">학생을 여기로 끌어 넣으세요</span>'}</div></section>`; };
    return `${staff.length ? `<div class="rg-staff"><span class="hint">섬기는 선생님</span>${ROLES.slice(1).map(r => { const l = staff.filter(t => t.role === r); return l.length ? `<span class="rg-sr"><b>${r}</b> ${l.map(t => esc(t.name)).join(', ')}</span>` : ''; }).join('')}</div>` : ''}
    <div class="rg-kpi"><span><b>${cls.length}</b>개 반</span><span><b>${placed}</b>명 배치</span><span class="${pool.length ? 'warn' : ''}"><b>${pool.length}</b>명 남음</span><span class="spacer"></span><span class="hint rg-how">마우스로 끌어 넣거나, 이름을 누른 뒤 반을 누르세요.</span>
      <button class="btn small ${armReset ? 'primary' : 'danger'}" type="button" data-rg="reset">${armReset ? `정말 ${esc(S.view)} 배치를 비울까요?` : '배치 비우기'}</button></div>
    <div class="rg-board">
      <aside class="rg-pool" data-drop="">
        <header><h3>배치 전 학생</h3><span class="chip">${pool.length}명</span></header>
        <div class="rg-fs">${chip('grade', '', '전체 학년')}${grades.map(g => chip('grade', g, g)).join('')}</div>
        <div class="rg-fs">${chip('g', '', '남녀 모두')}${chip('g', '남', '남자 · 남자반')}${chip('g', '여', '여자 · 여자반')}</div>
        <div class="stones">${shown.map(stone).join('') || `<span class="rg-empty">${S.students.filter(inView).length ? (pool.length ? '조건에 맞는 학생이 없어요' : '모두 배치했어요') : '학생 명단을 먼저 올려 주세요'}</span>`}</div>
      </aside>
      <div class="rg-secs">${cls.length ? ['남자반', '여자반', '남녀 섞임', ''].filter(k => !filt.g || k === (filt.g === '남' ? '남자반' : '여자반')).map(k => { const list = cls.filter(t => kindOf(t) === k).sort((a, b) => clsKey(a) - clsKey(b) || gradeKey(classInfo(a).grades[0]) - gradeKey(classInfo(b).grades[0]) || ko(a.name, b.name)); if (!list.length) return '';
        const n = list.reduce((a, t) => a + classInfo(t).st.length, 0);
        return `<section class="rg-sec"><h3 class="${k === '남자반' ? 'm' : k === '여자반' ? 'f' : ''}"><i></i>${k || '아직 학생이 없는 반'}<span>${list.length}개 반${n ? ' · 학생 ' + n + '명' : ''}</span></h3><div class="rg-grid">${list.map(card).join('')}</div></section>`; }).join('') : ''}${cls.length ? '' : `<p class="hint">반이 없어요. 명단 올리기에서 ${esc(S.view)} 선생님 명단을 올려 주세요.</p>`}</div>
    </div>
    <div class="row" style="margin-top:14px"><button class="btn" type="button" data-tab="roster">← 명단 올리기</button></div>`;
  }
  function render() {
    if (!root) return;
    const y = window.scrollY;
    root.innerHTML = `<div class="rg">${head()}${S.tab === 'board' ? renderBoard() : renderRoster()}</div>`;
    window.scrollTo(0, y);
  }

  /* ---------- 배치 ---------- */
  function move(sid, tid) {
    if (tid) { const s = S.students.find(x => x.id === sid), t = S.teachers.find(x => x.id === tid); const info = t && classInfo(t), sp = clsSpec(t && t.cls);
      if (s && t && sp.g && s.gender && s.gender !== sp.g) toast(`${t.name} 선생님 반은 ${t.cls}인데 ${s.name} 학생은 ${s.gender}학생이에요.`);
      else if (s && t && sp.grades && s.grade && gradeKey(s.grade) < 99 && !sp.grades.some(g => gradeKey(g) === gradeKey(s.grade))) toast(`${t.name} 선생님 반은 ${t.cls}인데 ${s.name} 학생은 ${s.grade}예요.`);
      else if (s && info && s.gender && ((info.kind === '남자반' && s.gender === '여') || (info.kind === '여자반' && s.gender === '남'))) toast(`${s.name} 학생은 ${s.gender}학생인데 ${info.kind}에 넣었어요.`);
      else if (s && info && s.grade && info.grades.length && !info.grades.includes(s.grade)) toast(`${t.name} 선생님 반은 ${info.grade}인데 ${s.name} 학생은 ${s.grade}예요.`); }
    if (tid) S.at[sid] = tid; else delete S.at[sid]; sel = null; save(); render(); const el = root.querySelector(`[data-sid="${sid}"]`); if (el) el.focus({ preventScroll: true }); }

  /* 마우스·펜 끌기 (터치는 누른 뒤 반을 누르는 방식) */
  let drag = null, justDragged = false;
  root.addEventListener('pointerdown', e => {
    const st = e.target.closest('.rg .pc[data-sid]'); if (!st || e.target.closest('.rg-x') || e.button > 0 || e.pointerType === 'touch') return;
    drag = { sid: st.dataset.sid, el: st, x: e.clientX, y: e.clientY, ghost: null, over: null };
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; drag.ghost = drag.el.cloneNode(true); drag.ghost.classList.add('rg-ghost'); document.body.appendChild(drag.ghost); drag.el.classList.add('lift'); document.body.classList.add('rg-dragging'); }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    const z = (document.elementFromPoint(e.clientX, e.clientY) || document.body).closest('.rg [data-drop]');
    if (z !== drag.over) { if (drag.over) drag.over.classList.remove('over'); drag.over = z; if (z) z.classList.add('over'); }
    e.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.ghost) return;
    d.ghost.remove(); d.el.classList.remove('lift'); document.body.classList.remove('rg-dragging'); if (d.over) d.over.classList.remove('over');
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    if (d.over && (S.at[d.sid] || '') !== d.over.dataset.drop) move(d.sid, d.over.dataset.drop);
  });

  root.addEventListener('click', e => {
    if (justDragged) return;
    const t = e.target;
    const tab = t.closest('[data-tab]'); if (tab) { S.tab = tab.dataset.tab; sel = null; armReset = false; save(); render(); window.scrollTo({ top: 0 }); return; }
    const v = t.closest('[data-view]'); if (v) { S.view = v.dataset.view; sel = null; armReset = false; save(); render(); return; }
    const f = t.closest('[data-f]'); if (f) { filt[f.dataset.f] = f.dataset.v; render(); return; }
    const up = t.closest('[data-up]'); if (up) { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.csv'; inp.onchange = () => { if (inp.files[0]) importFile(inp.files[0]); }; inp.click(); return; }
    const del = t.closest('[data-del]'); if (del) { e.stopPropagation(); const [kind, id] = del.dataset.del.split(':'); const snap = JSON.stringify({ teachers: S.teachers, students: S.students, at: S.at });
      const p = (kind === 't' ? S.teachers : S.students).find(x => x.id === id); if (!p) return;
      if (kind === 't') S.teachers = S.teachers.filter(x => x.id !== id); else S.students = S.students.filter(x => x.id !== id); if (sel === id) sel = null; clean(); save(); render();
      toast(`${p.name} ${kind === 't' ? '선생님 반을' : '학생을'} 지웠어요.`, () => { Object.assign(S, JSON.parse(snap)); save(); render(); }); return; }
    const rg = t.closest('[data-rg]'); if (rg) {
      const a = rg.dataset.rg;
      if (a === 'seed') { if (!armSeed) { armSeed = true; render(); setTimeout(() => { armSeed = false; render(); }, 4000); return; } armSeed = false; homeroom(S.teachers); seedRoster(S, S.teachers); save(); render(); toast(`학생 ${S.students.length}명과 반 배치를 처음 상태로 되돌렸어요.`); return; }
      if (a === 'homeroom') { const n = homeroom(S.teachers); save(); render(); toast(n ? `담임 선생님 ${n}명을 넣었어요.` : '2027 담임 명단이 이미 모두 있어요.'); return; }
      if (a === 'template') downloadTemplate();
      else if (a === 'result') downloadResult();
      else if (a === 'copy') copyAll(rg);
      else if (a === 'reset') { if (!armReset) { armReset = true; render(); return; } for (const s of S.students) if (inView(s)) delete S.at[s.id]; armReset = false; save(); render(); toast('배치를 비웠어요.'); }
      return;
    }
    const st = t.closest('.pc[data-sid]');
    if (st && (!sel || sel === st.dataset.sid)) { sel = sel === st.dataset.sid ? null : st.dataset.sid; render(); return; }
    const z = t.closest('[data-drop]');
    if (sel && z) { move(sel, z.dataset.drop); return; }
    if (armReset) { armReset = false; render(); }
  });
  root.addEventListener('keydown', e => {
    const st = e.target.closest && !e.target.closest('.rg-x') && e.target.closest('.pc[data-sid]');
    if (st && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); st.click(); }
    if (e.key === 'Escape' && sel) { sel = null; render(); }
  });
  root.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.dept) { const [kind, id] = t.dataset.dept.split(':'); const p = (kind === 't' ? S.teachers : S.students).find(x => x.id === id); if (p) { p.dept = t.value; save(); render(); } }
    else if (t.dataset.cls) { const p = S.teachers.find(x => x.id === t.dataset.cls); if (p) { p.cls = t.value.trim(); save(); render(); } }
    else if (t.dataset.role) { const p = S.teachers.find(x => x.id === t.dataset.role); if (p) { p.role = t.value; if (isClass(p) && p.dept === '전체') p.dept = S.view; clean(); save(); render(); } }
  });
  root.addEventListener('submit', e => {
    const fm = e.target.closest('[data-add]'); if (!fm) return; e.preventDefault();
    const kind = fm.dataset.add, name = fm.n.value.trim(); if (!name) { fm.n.focus(); return; }
    const p = { id: nid(kind), name, gender: '', grade: fm.g ? fm.g.value.trim() : '', dept: fm.d.value, note: '' };
    if (kind === 't') { p.role = '반사'; S.teachers.push(p); } else S.students.push(p);
    save(); render(); const n = root.querySelector(`[data-add="${kind}"] [name="n"]`); if (n) n.focus();
  });

  window.SC_RG = { render };
})();
</script>
