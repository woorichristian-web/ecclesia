// node build.js → cards/*.png (1080×1350), web/*.jpg + web/index.html
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const C=require('./prayers.js'),W=1080,H=1350,WD='일월화수목금토';
const font=n=>'file://'+path.join(__dirname,'fonts',n);
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return '#'+a.map((x,i)=>Math.round(x+(b[i]-x)*t).toString(16).padStart(2,'0')).join('')};
// 밤 → 새벽 → 아침: [하늘 위, 하늘 아래, 먼 산, 가까운 눈밭]
const PH=[
 {n:'교사를 위한 기도',from:4,to:10,a:['#0c1738','#2b3f74','#22335f','#8fa3cf'],b:['#14264f','#3d568f','#30477a','#a9bbe0']},
 {n:'학생을 위한 기도',from:11,to:21,a:['#1b2f5c','#56609a','#434e85','#b9c1e2'],b:['#3a3a70','#a85f78','#6d4a78','#efd3da']},
 {n:'수련회를 위한 기도',from:22,to:28,a:['#f3dcd6','#fbc9a4','#c79db0','#ffffff'],b:['#d3e8f5','#ffe2a6','#9db7d3','#ffffff']}];
const rnd=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
function ridge(r,y,amp,n){let p=[];for(let i=0;i<=n;i++)p.push([i*W/n,y+(i%2?-1:1)*amp*(.35+r()*.65)]);
 let d=`M0 ${H}L0 ${p[0][1]}`;for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,e]=p[i],m=(a+c)/2;d+=`C${m} ${b} ${m} ${e} ${c} ${e}`}return d+`L${W} ${H}Z`}
const tree=(x,y,s,c,snow)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-8" width="8" height="14" fill="${c}"/>${[0,1,2].map(i=>`<path d="M0 ${-92+i*24}L${20+i*8} ${-44+i*20}H${-20-i*8}Z" fill="${c}"/><path d="M0 ${-92+i*24}L${11+i*3} ${-65+i*22}Q0 ${-72+i*22} ${-11-i*3} ${-65+i*22}Z" fill="${snow}"/>`).join('')}</g>`;
function scene(d,ph,t,seed){const[s1,s2,far,snow]=ph.a.map((c,i)=>mix(c,ph.b[i],t)),r=rnd(seed*7919+13),day=ph===PH[2],k=PH.indexOf(ph);
 let o=`<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${s1}"/><stop offset=".9" stop-color="${s2}"/></linearGradient><radialGradient id="g"><stop stop-color="#fff3cf" stop-opacity=".95"/><stop offset=".3" stop-color="#ffe3a3" stop-opacity=".5"/><stop offset="1" stop-color="#ffe3a3" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#s)"/>`;
 if(!day)for(let i=0;i<(k?150-t*110:260);i++){const x=r()*W,y=r()*1090;if(seed===3?(x<700&&y>180&&y<900):(y>84&&x<1000))continue;o+=`<circle cx="${x}" cy="${y}" r="${.8+r()*1.6}" fill="#fff" opacity="${.2+r()*.45}"/>`}
 if(day){const y=1190-t*70;o+=`<circle cx="800" cy="${y}" r="330" fill="url(#g)"/><circle cx="800" cy="${y}" r="58" fill="#fffaf0"/>`}
 else if(k)o+=`<ellipse cx="800" cy="1200" rx="${380+t*200}" ry="${130+t*110}" fill="url(#g)" opacity="${.12+t*.4}"/>`;
 o+=`<path d="${ridge(r,1150,34,7)}" fill="${mix(far,s2,.45)}"/><path d="${ridge(r,1185,28,6)}" fill="${far}"/>`;
 const tc=day?'#4c6a86':mix(far,'#0a1230',.55),gy=1238;
 o+=`<path d="M0 ${H}V1236Q270 1196 560 1232T${W} 1216V${H}Z" fill="${snow}"/>`;
 for(const[x,s]of[[60,.95],[118,.7],[176,.85],[1000,.9],[1046,.65]])o+=tree(x+r()*16-8,gy-2+(x>900?-8:0),s,tc,snow);
 const wall=day?'#8a5f58':mix(far,'#0a1230',.35);
 o+=`<path d="M826 1238V1196L868 1166L910 1196V1238Z" fill="${wall}"/><path d="M814 1200L868 1160L922 1200" fill="none" stroke="${snow}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><rect x="840" y="1203" width="16" height="17" fill="#ffd98a"/><path d="M872 1238V1212Q880 1202 888 1212V1238Z" fill="#ffd98a"/>`;
 return `<svg viewBox="0 0 ${W} ${H}">${o}</svg>`}
const css=`@font-face{font-family:B;src:url(${font('GB1.ttf')})}@font-face{font-family:B;font-weight:700;src:url(${font('GB2.ttf')})}@font-face{font-family:D;src:url(${font('GD1.ttf')})}
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;position:relative;font-family:B;word-break:keep-all;overflow:hidden}svg{position:absolute;inset:0}
main{position:absolute;left:92px;right:92px;top:78px;color:#fff}.day main,.day footer{color:#22314f}
.top{display:flex;justify-content:space-between;align-items:baseline;font:30px D}.top b{font:700 46px B}
h1{font-size:62px;line-height:1.25;margin-top:44px;letter-spacing:-.02em}
.v{font-size:29px;line-height:1.55;margin-top:22px}.v span{font:26px D;display:block;margin-top:4px}
.p{font-size:39px;line-height:1.56;margin-top:40px;white-space:pre-line}.p i{display:block;height:26px}
.long .p{font-size:38px;line-height:1.52}.end{margin-top:26px;font-size:33px}
footer{position:absolute;left:92px;right:92px;bottom:34px;display:flex;justify-content:space-between;font:26px D;color:#1d2a4d}
.cover main{top:200px}.cover h1{font-size:112px;line-height:1.2;margin-top:36px}.cover .v{font-size:40px;margin-top:44px}`;
const page=(cls,sv,main,foot)=>`<!DOCTYPE html><meta charset=utf-8><style>${css}</style><body class="${cls}">${sv}<main>${main}</main><footer>${foot}</footer>`;
const list=[{file:'00_표지',web:'00',alt:'표지',html:page('cover',scene(4,PH[0],0,3),`<div class=top><span>송청 수련회</span></div><h1>수련회를<br>준비하는<br>25일의 기도</h1><p class=v>1월 4일부터 28일까지<br>하루 한 장, 함께 기도합니다</p>`,`<span>2027년 1월 29일 – 31일</span><span>매일 한 장</span>`)}];
for(const c of C){const ph=PH.find(p=>c.d<=p.to),t=(c.d-ph.from)/(ph.to-ph.from),wd=WD[new Date(2027,0,c.d).getDay()],last=!c.part||c.part===4;
 const body=c.p.split('\n\n').join('<i></i>');
 list.push({file:`0${1}${String(c.d).padStart(2,'0')}${c.part?'_'+c.part:''}_${c.t.replace(/[ ,]+/g,'_')}`,web:String(c.d).padStart(2,'0')+(c.part?'-'+c.part:''),alt:`1월 ${c.d}일 ${wd}요일 ${c.t}`,text:c,
 html:page((ph===PH[2]?'day ':'')+(c.part?'long':''),scene(c.d,ph,t,c.d),`<div class=top><b>1월 ${c.d}일 ${wd}요일</b><span>${ph.n}</span></div><h1>${c.t}</h1>${c.v?`<p class=v>${c.v.replace(/\n/g,'<br>')}<span>${c.r}</span></p>`:''}<div class=p>${body}</div>${last?'<p class=end>예수님의 이름으로 기도합니다. 아멘.</p>':''}`,`<span>수련회 D-${29-c.d}</span><span>${c.part?`${c.part} / 4`:'송청 수련회'}</span>`)})}
(async()=>{for(const d of['cards','web']){fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d)}
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H}}),tmp=path.join(__dirname,'.tmp.html');
 for(const c of list){fs.writeFileSync(tmp,c.html);await p.goto('file://'+tmp);await p.evaluate(()=>document.fonts.ready);
  const m=await p.evaluate(()=>{const e=document.querySelector('main').getBoundingClientRect(),wrapped=[...document.querySelectorAll('.p')].map(x=>{const lh=parseFloat(getComputedStyle(x).lineHeight),g=x.querySelectorAll('i').length;return Math.round((x.offsetHeight-g*26)/lh)})[0];return{bottom:Math.round(e.bottom),lines:wrapped}});
  const want=c.text?c.text.p.split('\n').filter(x=>x).length:undefined;
  if(m.bottom>1140||m.lines!==want)console.log('CHECK',c.file,m,want);
  await p.screenshot({path:`cards/${c.file}.png`});await p.screenshot({path:`web/${c.web}.jpg`,type:'jpeg',quality:88})}
 fs.unlinkSync(tmp);await b.close();gallery(list);console.log(list.length)})();

function gallery(list){
 const sec=PH.map(p=>`<section><h2>${p.n} <small>1월 ${p.from}일 – ${p.to}일</small></h2><div>${list.filter(c=>c.text&&c.text.d>=p.from&&c.text.d<=p.to).map(c=>`<a href="#d${c.web}" id="t${c.web}"><img loading="lazy" src="${c.web}.jpg" width="1080" height="1350" alt="${c.alt}"></a>`).join('')}</div></section>`).join('');
 const big=list.map(c=>`<figure id="d${c.web}"><img loading="lazy" src="${c.web}.jpg" width="1080" height="1350" alt="${c.alt}${c.text?'. '+c.text.p.replace(/\s+/g,' ').replace(/"/g,'&quot;'):''}"></figure>`).join('');
 fs.writeFileSync('web/index.html',`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>수련회 25일 기도카드</title><meta name="claude:search" content="1월 4일부터 28일까지 하루 한 장씩 넘겨 보는 수련회 준비 기도카드 모음. 교사, 학생, 수련회 전체를 위한 기도문이 밤에서 아침으로 밝아지는 겨울 산 그림 위에 담겨 있다. 카드뉴스, 인스타그램 포스팅용 이미지."><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#0c1738;color:#f3f5fc;font:16px/1.55 "Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;word-break:keep-all}
#rail{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:20px max(16px,calc(50vw - 260px))}
figure{flex:none;margin:0;width:min(520px,calc(100vw - 48px));scroll-snap-align:center}img{display:block;width:100%;height:auto;border-radius:6px}
nav{display:flex;justify-content:center;gap:12px}button{font:inherit;min-height:44px;padding:0 22px;border:0;border-radius:22px;background:#ffd98a;color:#1b2648;cursor:pointer}
:focus-visible{outline:3px solid #fff;outline-offset:3px}nav+p{text-align:center;padding:0 16px}
section{max-width:1240px;margin:auto;padding:28px 16px}h1{font-size:32px;line-height:1.15;text-align:center;margin:28px 16px 0}h2{font-size:22px}small{font-size:15px;font-weight:400;margin-left:6px}
section div{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}</style></head><body><h1>수련회 25일 기도카드</h1><div id="rail" tabindex="0" aria-label="기도카드">${big}</div><nav><button id="prev">이전</button><button id="next">다음</button></nav><p>카드를 길게 누르거나 오른쪽 클릭하면 이미지로 저장할 수 있습니다.</p>${sec}<script>{
const R=document.getElementById('rail'),F=[...R.children],go=(f,b='smooth')=>R.scrollTo({left:f.offsetLeft-R.offsetLeft-(R.clientWidth-f.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':b});
const cur=()=>{const m=R.scrollLeft+R.clientWidth/2+R.offsetLeft;let k=0;F.forEach((f,i)=>{if(Math.abs(f.offsetLeft+f.clientWidth/2-m)<Math.abs(F[k].offsetLeft+F[k].clientWidth/2-m))k=i});return k};
const step=n=>go(F[Math.max(0,Math.min(F.length-1,cur()+n))]);
prev.onclick=()=>step(-1);next.onclick=()=>step(1);R.onkeydown=e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key];if(n){e.preventDefault();step(n)}};
document.querySelectorAll('section a').forEach(a=>a.onclick=e=>{e.preventDefault();go(document.getElementById(a.hash.slice(1)),'auto');scrollTo({top:0})});
const n=new Date();if(n.getFullYear()===2027&&n.getMonth()===0){const f=F.find(f=>f.id.startsWith('d'+String(n.getDate()).padStart(2,'0')));if(f)go(f,'auto')}
}</script></body></html>`)}
