// Fictional clinic day shared by the staff queue, schedule and reports.
const CLINIC_DAY = '2025-05-18';
const PROVIDERS = [{id:'p1', name:'จิตตาภา วงศ์สกุล'}, {id:'p2', name:'กนกวรรณ C.'}];
const SERVICES = [{id:'consult', name:'ให้คำปรึกษารายบุคคล', minutes:50}, {id:'assess', name:'ประเมินเบื้องต้น', minutes:30}];
const QUEUE_STATUS = {pending:'รอยืนยัน', confirmed:'ยืนยันนัด', checked_in:'เช็กอินแล้ว', in_service:'กำลังรับบริการ', done:'เสร็จสิ้น', cancelled:'ยกเลิก', noshow:'ไม่มาตามนัด'};
const QUEUE_NEXT = {pending:['confirmed','cancelled'], confirmed:['checked_in','cancelled','noshow'], checked_in:['in_service','cancelled'], in_service:['done']};
function initQueue() {
  if (!Array.isArray(S.visits)) S.visits = AP.map((a,i) => ({
    id:'apt-' + i, client:a[1], provider:'p1', service:'consult', minutes:50,
    date:CLINIC_DAY, time:a[0], channel:a[4], source:'appointment',
    status:i < 2 ? 'checked_in' : 'confirmed', arrived:i < 2 ? '08:50' : null
  }));
  if (!Array.isArray(S.clients)) S.clients = JSON.parse(JSON.stringify(P));
  P.splice(0, P.length, ...S.clients);
  while (S.chat.length < P.length) S.chat.push([['เริ่มการสนทนาตัวอย่าง',0]]);
}
function minuteOf(time) { const [h,m] = time.split(':').map(Number); return h*60 + m; }
function timeOf(minutes) { return String(Math.floor(minutes/60)).padStart(2,'0') + ':' + String(minutes%60).padStart(2,'0'); }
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
  return S.visits.filter(v => v.date===CLINIC_DAY && (S.staffRole==='counter' || v.provider==='p1') && (!S.queueChannel || v.channel===S.queueChannel) && (!S.queueSource || v.source===S.queueSource));
}
function queueFilters() {
  return `<div class="queue-controls"><div><label for="queue-channel">ช่องทางบริการ</label><select id="queue-channel" data-queue-filter="queueChannel"><option value="">ทั้งหมด</option>${[['clinic','คลินิก'],['online','ออนไลน์']].map(([v,t])=>`<option value="${v}" ${S.queueChannel===v?'selected':''}>${t}</option>`).join('')}</select></div><div><label for="queue-source">ที่มาของคิว</label><select id="queue-source" data-queue-filter="queueSource"><option value="">ทั้งหมด</option>${[['appointment','นัดล่วงหน้า'],['walk_in','Walk-in']].map(([v,t])=>`<option value="${v}" ${S.queueSource===v?'selected':''}>${t}</option>`).join('')}</select></div></div>`;
}
function visitActions(v) {
  const counter=S.staffRole==='counter';
  const reschedule=counter && v.status==='confirmed' ? `<details><summary>เลื่อนนัด</summary><form data-reschedule="${v.id}"><label for="reschedule-${v.id}">เวลาใหม่วันนี้</label><input id="reschedule-${v.id}" name="time" type="time" min="09:00" max="16:00" required value="${v.time}"><button class="b o s" type="submit">ยืนยันเวลาใหม่</button></form></details>` : '';
  return (QUEUE_NEXT[v.status]||[]).filter(next => counter ? ['confirmed','checked_in','cancelled','noshow'].includes(next) : ['in_service','done'].includes(next)).map(next=>`<button class="b o s" data-visit="${v.id}" data-status="${next}">${next==='in_service' ? (v.channel==='online'?'เริ่มปรึกษาออนไลน์':'เริ่มบริการที่คลินิก') : QUEUE_STATUS[next]}</button>`).join('') + reschedule;
}
function queueRows(visits) {
  return visits.slice().sort((a,b)=>minuteOf(a.time)-minuteOf(b.time)).map(v => {
    const patient=P[v.client];
    const waited=v.arrived ? Math.max(0,minuteOf(v.started || '09:00')-minuteOf(v.arrived)) : 0;
    return `<div class="queue-item"><div class="f1"><b>${escapeHtml(patient[0])}</b><div class="m">${v.time} · ${v.channel==='online'?'ออนไลน์':'คลินิก'} · ${v.source==='walk_in'?'Walk-in':'นัดล่วงหน้า'} · ${escapeHtml(PROVIDERS.find(p=>p.id===v.provider)?.name || '')}</div><div class="m">${v.arrived?'มาถึง '+v.arrived+' · รอ '+waited+' นาที':'ยังไม่เช็กอิน'}</div></div>${tag(v.status==='done'?'ok':'bl',QUEUE_STATUS[v.status])}<div class="actions">${visitActions(v)}</div></div>`;
  }).join('') || '<p class="m">ไม่มีรายการตามตัวกรอง</p>';
}
function queuePanel() {
  const visits=visibleVisits();
  return `<div class="card"><h2>คิววันนี้</h2><p class="m">วันจำลอง 18 พฤษภาคม 2568 เวลา 09:00 · พักกลางวัน 12:00–13:00 · พักระหว่างเคส 10 นาที</p>${queueFilters()}<h3>รอและกำลังรับบริการ</h3>${queueRows(visits.filter(v=>!['done','cancelled','noshow'].includes(v.status)))}<details style="margin-top:16px"><summary>เสร็จสิ้น ยกเลิก และไม่มาตามนัด</summary>${queueRows(visits.filter(v=>['done','cancelled','noshow'].includes(v.status)))}</details></div>`;
}
function walkinForm() {
  if (S.staffRole!=='counter') return '';
  return `<details class="card" style="margin-bottom:16px" id="walkin"><summary>+ รับ Walk-in</summary><form id="walkin-form" class="walkin-form" novalidate>
    <div class="full"><label for="walkin-client">ค้นหาผู้รับบริการเดิม หรือเพิ่มรายใหม่</label><input id="walkin-search" aria-label="ค้นหาชื่อหรือรหัสผู้รับบริการ" placeholder="ค้นหาชื่อหรือรหัส"><select id="walkin-client" name="client"><option value="new">+ ผู้รับบริการใหม่</option>${P.map((p,i)=>`<option value="${i}">${escapeHtml(p[0])} · ${escapeHtml(p[1])}</option>`).join('')}</select></div>
    <div><label for="walkin-name">ชื่อ-นามสกุล (รายใหม่)</label><input id="walkin-name" name="name" autocomplete="name" maxlength="120"></div>
    <div><label for="walkin-phone">เบอร์โทรศัพท์ (รายใหม่)</label><input id="walkin-phone" name="phone" type="tel" autocomplete="tel" maxlength="10"></div>
    <div><label for="walkin-service">บริการ</label><select id="walkin-service" name="service">${SERVICES.map(s=>`<option value="${s.id}">${s.name} (${s.minutes} นาที)</option>`).join('')}</select></div>
    <div><label for="walkin-provider">นักจิตวิทยา</label><select id="walkin-provider" name="provider">${PROVIDERS.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select></div>
    <div class="full"><label for="walkin-time">ช่วงว่างวันนี้ (คลินิก)</label><select id="walkin-time" name="time"></select><p class="m">ไม่เลื่อนนัดเดิมอัตโนมัติ · เรียงตามเวลาบริการ</p></div>
    <div class="full"><button class="b" type="submit">ยืนยันรับเข้าคิว</button><p id="walkin-result" role="status"></p></div>
  </form></details>`;
}
function refreshWalkinSlots() {
  const select=$('#walkin-time');
  if (!select) return;
  const slots=freeSlots($('#walkin-provider').value,$('#walkin-service').value);
  select.replaceChildren(...(slots.length?slots:['']).map(time=>new Option(time || 'ไม่มีช่วงว่าง กรุณาเลือกผู้ให้บริการอื่น',time)));
  select.disabled=!slots.length;
}
function addWalkin(form) {
  if (S.staffRole!=='counter' || form.dataset.busy) return;
  const controls=form.elements;
  let client=controls.client.value;
  const provider=controls.provider.value, service=SERVICES.find(s=>s.id===controls.service.value), time=controls.time.value;
  if (!service || !PROVIDERS.some(p=>p.id===provider) || !time) return fieldError(controls.time,'กรุณาเลือกช่วงว่างและผู้ให้บริการ');
  if (!hasSlot(provider,CLINIC_DAY,time,service.minutes)) return fieldError(controls.time,'ช่วงเวลานี้ไม่ว่าง กรุณาเลือกเวลาอื่น');
  if (client==='new') {
    if (!controls.name.value.trim()) return fieldError(controls.name,'กรุณากรอกชื่อ-นามสกุล');
    if (!/^0\d{9}$/.test(controls.phone.value)) return fieldError(controls.phone,'กรุณากรอกเบอร์โทรศัพท์ 10 หลัก เริ่มด้วย 0');
    if ((S.clientPhones || []).includes(controls.phone.value)) return fieldError(controls.phone,'มีเบอร์นี้แล้ว กรุณาเลือกผู้รับบริการเดิม');
  } else {
    client=Number(client);
    if (!Number.isInteger(client) || !P[client]) return fieldError(controls.client,'กรุณาเลือกผู้รับบริการ');
    if (S.visits.some(v=>v.client===client && v.date===CLINIC_DAY && !['done','cancelled','noshow'].includes(v.status))) return fieldError(controls.client,'ผู้รับบริการนี้มีคิวที่ยังไม่สิ้นสุดวันนี้แล้ว');
  }
  form.dataset.busy='true';
  if (client==='new') {
    client=P.length;
    P.push([controls.name.value.trim(),'DEMO-'+Date.now(),'👤','ยังไม่ประเมิน','gy','-','-','ผู้รับบริการใหม่']);
    (S.clientPhones ||= []).push(controls.phone.value);
    S.clients=JSON.parse(JSON.stringify(P));
    S.chat.push([['เริ่มการสนทนาตัวอย่าง',0]]);
  }
  S.visits.push({id:'walk-'+Date.now(),client,provider,service:service.id,minutes:service.minutes,date:CLINIC_DAY,time,channel:'clinic',source:'walk_in',status:'checked_in',arrived:'09:00'});
  saveDemoState();
  render();
  toast('รับ Walk-in เข้าคิวแล้ว');
}
function changeVisitStatus(id, next) {
  const visit=S.visits.find(v=>v.id===id);
  if (!visit || !(QUEUE_NEXT[visit.status]||[]).includes(next)) return;
  const counter=S.staffRole==='counter';
  if (counter ? !['confirmed','checked_in','cancelled','noshow'].includes(next) : visit.provider!=='p1' || !['in_service','done'].includes(next)) return;
  if (next==='in_service' && S.visits.some(v=>v.provider===visit.provider && v.status==='in_service')) return toast('ผู้ให้บริการกำลังให้บริการคิวอื่น');
  visit.status=next;
  if (next==='checked_in') visit.arrived='09:00';
  if (next==='in_service') visit.started=timeOf(Math.max(540,minuteOf(visit.time)));
  saveDemoState();
  if (next==='in_service' && visit.channel==='online') { S.activeVisitId=id; go('room',visit.client); return; }
  render();
  toast('อัปเดตสถานะเป็น '+QUEUE_STATUS[next]);
}
function finishConsultation() {
  const visit=S.visits.find(v=>v.id===S.activeVisitId);
  if (visit && visit.status==='in_service') changeVisitStatus(visit.id,'done');
  S.activeVisitId=null;
  go('note',S.cl);
}
document.addEventListener('submit', event => {
  if (event.target.id==='walkin-form') { event.preventDefault(); addWalkin(event.target); }
  if (event.target.dataset.reschedule) {
    event.preventDefault();
    const visit=S.visits.find(v=>v.id===event.target.dataset.reschedule), input=event.target.elements.time;
    if (!visit || S.staffRole!=='counter' || visit.status!=='confirmed') return;
    if (!input.value || minuteOf(input.value)<540 || !hasSlot(visit.provider,visit.date,input.value,visit.minutes,visit.id)) return fieldError(input,'เวลาทับซ้อนหรืออยู่นอกเวลาทำการ กรุณาเลือกเวลาอื่น');
    visit.time=input.value;
    saveDemoState();
    render();
    toast('เลื่อนนัดตัวอย่างแล้ว');
  }
});
document.addEventListener('change', event => {
  if (event.target.dataset.queueFilter) { S[event.target.dataset.queueFilter]=event.target.value; render(); }
  if (['walkin-provider','walkin-service'].includes(event.target.id)) refreshWalkinSlots();
});
document.addEventListener('input', event => {
  if (event.target.id==='walkin-search') {
    const query=event.target.value.trim();
    [...$('#walkin-client').options].forEach(option=>option.hidden=option.value!=='new' && !option.textContent.includes(query));
  }
});
document.addEventListener('click', event => {
  const button=event.target.closest('[data-visit][data-status]');
  if (button) changeVisitStatus(button.dataset.visit,button.dataset.status);
});
