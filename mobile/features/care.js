function tf(c){const i=S.fac.indexOf(c);i<0?S.fac.push(c):S.fac.splice(i,1);render()}
function flt(v){document.querySelectorAll('.it').forEach(e=>e.style.display=e.textContent.includes(v)?'':'none')}
function doPlan(i){if(i==0){S.plan[0]=Math.min(7,S.plan[0]+1);toast('ฝึกหายใจ 4-7-8: หายใจเข้า 4 – กลั้น 7 – ออก 8 ✓')}else if(i==1)go('mood');else go('lib');render()}
