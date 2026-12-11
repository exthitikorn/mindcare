function tf(c){const i=S.fac.indexOf(c);i<0?S.fac.push(c):S.fac.splice(i,1);render()}
function flt(v){document.querySelectorAll('.it').forEach(e=>e.style.display=e.textContent.includes(v)?'':'none')}
function doPlan(i){
  if(i===0){
    return openBreathingPractice();
  }
  if(i===1)return go('mood');
  if(i===2)return go('lib');
}
let careBreathingTimer;
let careBreathingPhase=0;
let careBreathingCycle=0;
let careBreathingRemaining=300;
let careBreathingPhaseStartedAt=0;
let careBreathingPhaseDuration=4;
let careBreathingLastDisplayedSecond=null;
const CARE_BREATHING_PHASES=[
  {name:'หายใจเข้า',seconds:4},
  {name:'กลั้นหายใจ',seconds:7},
  {name:'หายใจออก',seconds:8}
];
function openBreathingPractice(){
  if(S.plan[0]>=7)return toast('ทำกิจกรรมนี้ครบตามแผนแล้ว ✓');
  careBreathingPhase=0;
  careBreathingCycle=0;
  careBreathingRemaining=300;
  careBreathingLastDisplayedSecond=null;
  careBreathingPhaseDuration=CARE_BREATHING_PHASES[0].seconds;
  careBreathingPhaseStartedAt=Date.now();
  const dialog=document.createElement('dialog');
  dialog.className='breathing-dialog';
  dialog.setAttribute('aria-labelledby','breathing-title');
  dialog.innerHTML=`<section class="breathing-panel">
    <button type="button" class="breathing-close" aria-label="ปิดการฝึก" onclick="closeBreathingPractice()">×</button>
    <p class="breathing-eyebrow">แบบฝึกหัดดูแลใจ</p>
    <h2 id="breathing-title">ฝึกหายใจ 4-7-8</h2>
    <p class="breathing-instruction">ฝึกต่อเนื่อง 5 นาที หายใจตามจังหวะเท่าที่สบาย ไม่ต้องฝืน</p>
    <p class="breathing-time" id="breathing-time" role="timer" aria-label="เวลาฝึกที่เหลือ 5 นาที 0 วินาที">05:00</p>
    <div class="breathing-orbit" aria-live="off">
      <div class="breathing-circle" id="breathing-circle"><span><b id="breathing-phase">หายใจเข้า</b><strong id="breathing-count">4</strong><small id="breathing-round">รอบที่ 1</small></span></div>
    </div>
    <p class="breathing-progress" id="breathing-progress">ทำแล้ว ${S.plan[0]} / 7 ครั้ง</p>
    <button type="button" class="b ol breathing-stop" onclick="closeBreathingPractice()">หยุดฝึก</button>
  </section>`;
  dialog.addEventListener('click',event=>{if(event.target===dialog)closeBreathingPractice()});
  dialog.addEventListener('close',()=>{clearInterval(careBreathingTimer);dialog.remove()},{once:true});
  document.body.append(dialog);
  dialog.showModal();
  careBreathingTick();
  careBreathingTimer=setInterval(careBreathingTick,1000);
}
function careBreathingTick(){
  const dialog=document.querySelector('.breathing-dialog');
  if(!dialog?.open)return clearInterval(careBreathingTimer);
  const elapsed=Math.floor((Date.now()-careBreathingPhaseStartedAt)/1000);
  careBreathingRemaining=Math.max(0,300-elapsed);
  const minutes=String(Math.floor(careBreathingRemaining/60)).padStart(2,'0');
  const seconds=String(careBreathingRemaining%60).padStart(2,'0');
  const timeLabel=dialog.querySelector('#breathing-time');
  if(careBreathingLastDisplayedSecond!==careBreathingRemaining){
    timeLabel.textContent=`${minutes}:${seconds}`;
    timeLabel.setAttribute('aria-label',`เวลาฝึกที่เหลือ ${Number(minutes)} นาที ${Number(seconds)} วินาที`);
    careBreathingLastDisplayedSecond=careBreathingRemaining;
  }
  if(careBreathingRemaining<=0){
    clearInterval(careBreathingTimer);
    S.plan[0]=Math.min(7,S.plan[0]+1);
    saveMobileState();
    dialog.querySelector('.breathing-panel').innerHTML=`<button type="button" class="breathing-close" aria-label="ปิดหน้าต่าง" onclick="closeBreathingPractice()">×</button><div class="breathing-done-icon" aria-hidden="true">✓</div><h2 id="breathing-title">ทำได้ดีมาก</h2><p class="breathing-instruction">คุณฝึกหายใจครบ 5 นาทีแล้ว พักสักครู่และสังเกตความรู้สึกของตัวเอง</p><p class="breathing-progress">ความคืบหน้า ${S.plan[0]} / 7 ครั้ง</p><button type="button" class="b pr breathing-stop" onclick="closeBreathingPractice()">เสร็จสิ้น</button>`;
    return;
  }
  const phase=CARE_BREATHING_PHASES[careBreathingPhase];
  const phaseElapsed=(Date.now()-careBreathingPhaseStartedAt)% (careBreathingPhaseDuration*1000);
  const remaining=Math.max(1,Math.ceil((careBreathingPhaseDuration*1000-phaseElapsed)/1000));
  const circle=dialog.querySelector('#breathing-circle');
  dialog.querySelector('#breathing-phase').textContent=phase.name;
  dialog.querySelector('#breathing-count').textContent=remaining;
  dialog.querySelector('#breathing-round').textContent=`รอบที่ ${careBreathingCycle+1}`;
  dialog.querySelector('#breathing-progress').textContent=`ทำแล้ว ${S.plan[0]} / 7 ครั้ง`;
  circle.dataset.phase=['inhale','hold','exhale'][careBreathingPhase];
  if(phaseElapsed+1000<careBreathingPhaseDuration*1000)return;
  careBreathingPhase++;
  if(careBreathingPhase>=CARE_BREATHING_PHASES.length){careBreathingPhase=0;careBreathingCycle++}
  careBreathingPhaseDuration=CARE_BREATHING_PHASES[careBreathingPhase].seconds;
  careBreathingPhaseStartedAt=Date.now();
}
function closeBreathingPractice(){
  clearInterval(careBreathingTimer);
  const dialog=document.querySelector('.breathing-dialog');
  if(dialog?.open)dialog.close();
}
function markCareArticle(index){
  if(index<0||index>=4)return;
  S.plan[2]=1;
  toast('บันทึกว่าอ่านบทความแล้ว ✓');
  setTimeout(()=>go('care',1),700);
}
