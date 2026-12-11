// Fictional clinic day shared by the staff queue, schedule and reports.
const CLINIC_DAY = '2025-05-18';
const PROVIDERS = [{id:'p1', name:'จิตตาภา วงศ์สกุล'}, {id:'p2', name:'กนกวรรณ C.'}];
const SERVICES = [{id:'consult', name:'ให้คำปรึกษารายบุคคล', minutes:50}, {id:'assess', name:'ประเมินเบื้องต้น', minutes:30}];
const QUEUE_STATUS = {pending:'รอยืนยัน', confirmed:'ยืนยันนัด', checked_in:'เช็กอินแล้ว', in_service:'กำลังรับบริการ', done:'เสร็จสิ้น', cancelled:'ยกเลิก', noshow:'ไม่มาตามนัด'};
const QUEUE_NEXT = {pending:['confirmed','cancelled'], confirmed:['checked_in','cancelled','noshow'], checked_in:['in_service','cancelled'], in_service:['done']};
const DEMO_MONTH_VISITS = [
  ['2025-05-02','09:00',0,'clinic','confirmed'],['2025-05-02','13:00',3,'online','confirmed'],
  ['2025-05-05','10:00',1,'online','done'],['2025-05-06','14:00',4,'clinic','confirmed'],
  ['2025-05-08','09:30',2,'clinic','confirmed'],['2025-05-09','15:00',5,'online','confirmed'],
  ['2025-05-12','11:00',3,'clinic','confirmed'],['2025-05-14','13:30',0,'online','done'],
  ['2025-05-16','10:00',4,'clinic','confirmed'],['2025-05-20','09:00',1,'clinic','confirmed'],
  ['2025-05-21','14:30',5,'online','confirmed'],['2025-05-23','11:00',2,'clinic','confirmed'],
  ['2025-05-26','15:00',3,'online','confirmed'],['2025-05-28','09:30',0,'clinic','confirmed'],
  ['2025-05-30','13:00',4,'online','confirmed']
];
function initQueue() {
  if (!Array.isArray(S.visits)) S.visits = AP.map((a,i) => ({
    id:'apt-' + i, client:a[1], provider:'p1', service:'consult', minutes:50,
    date:CLINIC_DAY, time:a[0], channel:a[4], source:'appointment',
    status:i < 2 ? 'checked_in' : 'confirmed', arrived:i < 2 ? '08:50' : null
  }));
  if (!Array.isArray(S.clients)) S.clients = JSON.parse(JSON.stringify(P));
  for (const [date,time,client,channel,status] of DEMO_MONTH_VISITS) {
    const id=`demo-${date}-${time}`;
    if (!S.visits.some(visit=>visit.id===id)) S.visits.push({id,client,provider:'p1',service:'consult',minutes:50,date,time,channel,source:'appointment',status,arrived:null});
  }
  P.splice(0, P.length, ...S.clients);
  while (S.chat.length < P.length) S.chat.push([['เริ่มการสนทนาตัวอย่าง',0]]);
}
function minuteOf(time) { const [h,m] = time.split(':').map(Number); return h*60 + m; }
function timeOf(minutes) { return String(Math.floor(minutes/60)).padStart(2,'0') + ':' + String(minutes%60).padStart(2,'0'); }
function getVisitNote(visitId) { return S.visitNotes?.[visitId] || (S.roomNoteDraft?.visitId===visitId ? S.roomNoteDraft : null); }
function saveVisitNote(visitId,note) { S.visitNotes ||= {}; S.visitNotes[visitId]=note; S.roomNoteDraft=note; }
function visitNumber(visit) {
  return S.visits.filter(item=>item.client===visit.client && !['cancelled','noshow'].includes(item.status) && (item.date<visit.date || item.date===visit.date && item.time<=visit.time)).sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time)).findIndex(item=>item.id===visit.id)+1;
}
function hasSlot(provider, date, time, minutes, exclude) {
  const begin=minuteOf(time), end=begin+minutes+10;
  if (!Number.isFinite(begin) || begin < 480 || end > 1020 || (begin < 780 && end > 720)) return false;
  return !S.visits.some(v => v.id !== exclude && v.provider === provider && v.date === date && !['cancelled','noshow'].includes(v.status) && begin < minuteOf(v.time)+v.minutes+10 && end > minuteOf(v.time));
}
function freeSlots(provider, service) {
  const duration=SERVICES.find(s=>s.id===service)?.minutes || 50;
  return Array.from({length:32},(_,i)=>540+i*15).filter(t=>hasSlot(provider,CLINIC_DAY,timeOf(t),duration)).map(timeOf);
}
function visibleVisits() {
  return S.visits.filter(v => v.date===CLINIC_DAY && v.provider==='p1' && (!S.queueChannel || v.channel===S.queueChannel) && (!S.queueSource || v.source===S.queueSource));
}
function queueFilters() {
  return `<div class="queue-controls"><div><label for="queue-channel">ช่องทางบริการ</label><select id="queue-channel" data-queue-filter="queueChannel"><option value="">ทั้งหมด</option>${[['clinic','คลินิก'],['online','ออนไลน์']].map(([v,t])=>`<option value="${v}" ${S.queueChannel===v?'selected':''}>${t}</option>`).join('')}</select></div><div><label for="queue-source">ที่มาของคิว</label><select id="queue-source" data-queue-filter="queueSource"><option value="">ทั้งหมด</option>${[['appointment','นัดล่วงหน้า'],['walk_in','Walk-in']].map(([v,t])=>`<option value="${v}" ${S.queueSource===v?'selected':''}>${t}</option>`).join('')}</select></div></div>`;
}
function visitActions(v) {
  return (QUEUE_NEXT[v.status]||[]).filter(next=>['in_service','done'].includes(next)).map(next=>`<button class="b o s" data-visit="${v.id}" data-status="${next}">${next==='in_service' ? (v.channel==='online'?'เริ่มปรึกษาออนไลน์':'เริ่มบริการที่คลินิก') : QUEUE_STATUS[next]}</button>`).join('');
}
function queueRows(visits) {
  return visits.slice().sort((a,b)=>minuteOf(a.time)-minuteOf(b.time)).map(v => {
    const patient=P[v.client];
    const waited=v.arrived ? Math.max(0,minuteOf(v.started || '09:00')-minuteOf(v.arrived)) : 0;
    const tone={done:'ok',checked_in:'ok',in_service:'bl',cancelled:'gy',noshow:'rd'}[v.status] || 'wt';
    const detail=`<div class="queue-meta">${v.channel==='online'?'ออนไลน์':'คลินิก'} · ${v.source==='walk_in'?'Walk-in':'นัดล่วงหน้า'} · ${escapeHtml(PROVIDERS.find(p=>p.id===v.provider)?.name || '')}</div><div class="queue-arrival">${v.arrived?'มาถึง '+v.arrived+' · รอ '+waited+' นาที':'ยังไม่เช็กอิน'}</div>`;
    return `<tr><td class="queue-time" data-label="เวลา"><strong>${v.time}</strong><span>${v.minutes} นาที</span></td><td class="queue-person" data-label="ผู้รับบริการ"><b>${escapeHtml(patient[0])}</b></td><td class="queue-detail" data-label="รายละเอียดนัด">${detail}</td><td class="queue-state" data-label="สถานะ">${tag(tone,QUEUE_STATUS[v.status])}</td><td class="queue-actions" data-label="การดำเนินการ">${visitActions(v)}</td></tr>`;
  }).join('') || '<tr><td class="queue-empty" colspan="5">ไม่มีรายการตามตัวกรอง</td></tr>';
}
function queueTable(visits) {
  return `<table class="queue-table"><thead><tr><th scope="col">เวลา</th><th scope="col">ผู้รับบริการ</th><th scope="col">รายละเอียดนัด</th><th scope="col">สถานะ</th><th scope="col">การดำเนินการ</th></tr></thead><tbody>${queueRows(visits)}</tbody></table>`;
}
function queuePanel({title='คิววันนี้', description='วันจำลอง 18 พฤษภาคม 2568 · เวลาทำการ 09:00–17:00 · พักกลางวัน 12:00–13:00'}={}) {
  const visits=visibleVisits();
  const open=visits.filter(v=>!['done','cancelled','noshow'].includes(v.status));
  const closed=visits.filter(v=>['done','cancelled','noshow'].includes(v.status));
  return `<div class="card"><div class="queue-heading"><div><h2>${title}</h2><p class="m">${description}</p></div><span class="queue-total">${visits.length} รายการ</span></div>${queueFilters()}<section class="queue-group"><h3>รอและกำลังรับบริการ <span>${open.length}</span></h3>${queueTable(open)}</section><details class="queue-history"><summary>รายการที่ปิดแล้ว <span>${closed.length}</span></summary>${queueTable(closed)}</details></div>`;
}
function walkinForm() { return ''; }
function changeVisitStatus(id, next) {
  const visit=S.visits.find(v=>v.id===id);
  if (!visit || !(QUEUE_NEXT[visit.status]||[]).includes(next)) return;
  if (visit.provider!=='p1' || !['in_service','done'].includes(next)) return;
  if (next==='in_service' && S.visits.some(v=>v.provider===visit.provider && v.status==='in_service')) return toast('ผู้ให้บริการกำลังให้บริการคิวอื่น');
  visit.status=next;
  if (next==='checked_in') visit.arrived='09:00';
  if (next==='in_service') visit.started=timeOf(Math.max(540,minuteOf(visit.time)));
  saveDemoState();
  if (next==='in_service') {
    S.activeVisitId=id;
    S.lastVisitId=id;
    go(visit.channel==='online'?'room':'note',visit.client);
    return;
  }
  render();
  toast('อัปเดตสถานะเป็น '+QUEUE_STATUS[next]);
}
function finishConsultation() {
  if (typeof saveRoomNoteDraft === 'function') saveRoomNoteDraft(false);
  const visit=S.visits.find(v=>v.id===S.activeVisitId);
  if (visit && visit.status==='in_service') { S.lastVisitId=visit.id; changeVisitStatus(visit.id,'done'); }
  S.activeVisitId=null;
  go('note',S.cl);
}
document.addEventListener('change', event => {
  if (event.target.dataset.queueFilter) { S[event.target.dataset.queueFilter]=event.target.value; render(); }
});
document.addEventListener('click', event => {
  const button=event.target.closest('[data-visit][data-status]');
  if (button) changeVisitStatus(button.dataset.visit,button.dataset.status);
});
