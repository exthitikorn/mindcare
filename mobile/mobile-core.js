const $=s=>document.querySelector(s);
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const DAYS=MindCareDemo.mobile.DAYS;
const MOBILE_YEAR=MindCareDemo.mobile.YEAR;
const MOBILE_YEARS=MindCareDemo.mobile.YEARS;
const MOBILE_FULL_MONTHS=MindCareDemo.mobile.FULL_MONTHS;
const TIMES=MindCareDemo.mobile.TIMES;
const MOBILE_SHIFTS=MindCareDemo.mobile.SHIFTS;
const MOBILE_STATE_KEY='mindcare-mobile-state-v2';
function loadMobileState(){try{const value=sessionStorage.getItem(MOBILE_STATE_KEY);return value?Object.assign(MindCareDemo.mobile.createState(),JSON.parse(value)):MindCareDemo.mobile.createState()}catch{return MindCareDemo.mobile.createState()}}
const S = loadMobileState();
const DEFAULT_CHAT_THREADS = {
  psychologist: ['ขอบคุณที่แชร์ความรู้สึกในวันนี้นะครับ'],
  coordination: ['สวัสดีค่ะ ทีมประสานงาน MindCare ยินดีช่วยดูแลเรื่องนัดหมายนะคะ']
};
const savedChatThreads = S.chatThreads && typeof S.chatThreads === 'object' ? S.chatThreads : {};
S.chatRecipient = ['psychologist', 'coordination'].includes(S.chatRecipient) ? S.chatRecipient : 'psychologist';
S.chatThreads = {
  psychologist: Array.isArray(savedChatThreads.psychologist) ? savedChatThreads.psychologist : (Array.isArray(S.chat) ? S.chat : DEFAULT_CHAT_THREADS.psychologist),
  coordination: Array.isArray(savedChatThreads.coordination) ? savedChatThreads.coordination : DEFAULT_CHAT_THREADS.coordination
};
S.chat = S.chatThreads[S.chatRecipient];
const MOBILE_CURRENT_PAGE=document.body.dataset.mobilePage||'login';
S.stack=S.stack.at(-1)===MOBILE_CURRENT_PAGE?S.stack:[...S.stack,MOBILE_CURRENT_PAGE];
const ST=MindCareDemo.mobile.ST;
const TABS=[['home','house','หน้าหลัก'],['appts','calendar-days','นัดหมาย'],['care','file-text','ดูแลตนเอง'],['msgs','message-square-text','ข้อความ'],['profile','user-round','โปรไฟล์']];
const OF={home:'home',notif:'home',appts:'appts',detail:'appts',manage:'appts',book:'appts',device:'appts',wait:'appts',care:'care',mood:'care',assess:'care',lib:'care',summary:'care',msgs:'msgs',chat:'msgs',profile:'profile'};
const NOBAR=['login','reg','call','otp'];
let tm,ti;
function saveMobileState(){try{sessionStorage.setItem(MOBILE_STATE_KEY,JSON.stringify(S))}catch{}}
const MOBILE_ROUTES=new Set(['login','reg','otp','home','notif','appts','detail','manage','book','device','wait','call','summary','care','mood','assess','lib','msgs','chat','profile']);
const mobilePageLoads=new Map();
let mobileHistoryDepth=0;
function loadMobilePage(screen){
  if(!MOBILE_ROUTES.has(screen))return Promise.reject(new Error('Unknown mobile screen'));
  if(V[screen])return Promise.resolve();
  if(!mobilePageLoads.has(screen))mobilePageLoads.set(screen,new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=`pages/${screen}.js`;
    script.onload=()=>V[screen]?resolve():reject(new Error('Mobile screen did not register'));
    script.onerror=()=>reject(new Error('Mobile screen failed to load'));
    document.body.append(script);
  }));
  return mobilePageLoads.get(screen);
}
function showMobilePage(screen){
  document.body.dataset.mobilePage=screen;
  render();
}
function go(screen,replace){
  loadMobilePage(screen).then(()=>{
    if(replace){S.stack=[screen];mobileHistoryDepth=0;history.replaceState({screen},'',`${screen}.html`)}
    else{S.stack.push(screen);mobileHistoryDepth++;history.pushState({screen},'',`${screen}.html`)}
    showMobilePage(screen);
    saveMobileState();
  }).catch(()=>toast('โหลดหน้าไม่สำเร็จ กรุณาลองอีกครั้ง'));
}
function back(){
  if(S.stack.length>1&&mobileHistoryDepth>0){history.back();return}
  if(S.stack.length>1){
    const screen=S.stack[S.stack.length-2];
    loadMobilePage(screen).then(()=>{
      S.stack.pop();
      history.replaceState({screen},'',`${screen}.html`);
      showMobilePage(screen);
      saveMobileState();
    }).catch(()=>toast('โหลดหน้าไม่สำเร็จ กรุณาลองอีกครั้ง'));
    return;
  }
  go('login',true);
}
history.replaceState({screen:MOBILE_CURRENT_PAGE},'',`${MOBILE_CURRENT_PAGE}.html`);
window.addEventListener('popstate',event=>{
  mobileHistoryDepth=Math.max(0,mobileHistoryDepth-1);
  const screen=event.state?.screen||location.pathname.split('/').pop().replace(/\.html$/,'');
  loadMobilePage(screen).then(()=>{
    const previousIndex=S.stack.lastIndexOf(screen);
    S.stack=previousIndex>=0?S.stack.slice(0,previousIndex+1):[screen];
    showMobilePage(screen);
    saveMobileState();
  }).catch(()=>go('login',true));
});
function openChat(recipient){if(!['psychologist','coordination'].includes(recipient))return;S.chatRecipient=recipient;S.chat=S.chatThreads[recipient];go('chat')}
function toast(t){const e=$('#toast');e.textContent=t;e.style.opacity=1;clearTimeout(tm);tm=setTimeout(()=>e.style.opacity=0,1800)}
function cur(){return S.A.find(a=>a.id==S.cur)}
function mobileBookingDate(index){return DAYS[index]?`${DAYS[index]} ${MOBILE_YEARS[index]||MOBILE_YEAR}`:''}
function cardA(a){return `<button type="button" class="card appointment-card" aria-label="ดูรายละเอียดนัดหมายกับนักจิตวิทยา ${escapeHtml(a.dr)} วันที่ ${escapeHtml(a.date)} เวลา ${escapeHtml(a.t)} สถานะ${escapeHtml(ST[a.st])}" onclick="S.cur=${a.id};go('detail')"><div class="row"><div class="av" aria-hidden="true">${a.e}</div><div class="f1"><div class="row sp"><b>${escapeHtml(a.dr)}</b><span class="tg ${a.st}">${escapeHtml(ST[a.st])}</span></div><div class="m">นักจิตวิทยา · MindCare</div><div class="m">📅 ${escapeHtml(a.date)}</div><div class="m">🕐 ${escapeHtml(a.t)}</div><div class="m">${a.m==='online'?'💻 ออนไลน์':'📍 MindCare Clinic สาขากรุงเทพ'}</div></div></div><span class="appointment-chevron" aria-hidden="true">›</span></button>`}

const V = {};


