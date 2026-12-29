// 문제 은행 형식 검사: node check.js
global.window={};require('./bank-middle.js');require('./bank.js');let n=0,bad=0;
for(const[k,B]of Object.entries(window.BANK)){let m=0;for(const[t,,l,qs]of B.units)for(const[q,c,w]of qs){m++;if(c.length!==4||w.length!==4||new Set(c).size!==4||!l.length){bad++;console.log('확인:',t,q)}}console.log(B.name,B.units.length+'단원',m+'문제')}
process.exit(bad?1:0)
