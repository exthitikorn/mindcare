const SCHEDULE_WEEKDAYS = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'];
let schedulePageInitialized = false;

function scheduleDateKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth()+1).padStart(2,'0')}-${String(date.getUTCDate()).padStart(2,'0')}`;
}

function scheduleVisits(date) {
  return S.visits.filter(visit => visit.date===date && visit.provider==='p1');
}

function monthCalendar() {
  const monthKey=S.calendarMonth || CLINIC_DAY.slice(0,7);
  const [year,month]=monthKey.split('-').map(Number);
  const first=new Date(Date.UTC(year,month-1,1));
  const days=new Date(Date.UTC(year,month,0)).getUTCDate();
  const offset=(first.getUTCDay()+6)%7;
  const selected=S.calendarDate || CLINIC_DAY;
  const monthLabel=new Intl.DateTimeFormat('th-TH',{month:'long',year:'numeric',timeZone:'UTC'}).format(first);
  const cells=Array.from({length:Math.ceil((offset+days)/7)*7},(_,cell)=>{
    const day=cell-offset+1;
    if(day<1||day>days) return '<div class="month-day month-day-empty" aria-hidden="true"></div>';
    const date=scheduleDateKey(new Date(Date.UTC(year,month-1,day)));
    const visits=scheduleVisits(date);
    const shown=visits.slice().sort((a,b)=>a.time.localeCompare(b.time)).slice(0,2);
    const snippets=shown.map(visit=>`<span class="month-event ${visit.channel==='online'?'online':''}"><b>${visit.time}</b> ${escapeHtml(P[visit.client]?.[0] || 'ผู้รับบริการ')}</span>`).join('');
    const more=visits.length>2?`<span class="month-more">+${visits.length-2} นัด</span>`:'';
    return `<button type="button" class="month-day ${date===selected?'is-selected':''} ${date===CLINIC_DAY?'is-today':''}" data-calendar-date="${date}" aria-pressed="${date===selected}" aria-label="${day} ${monthLabel}, ${visits.length} นัด"><span class="month-day-number">${day}</span>${snippets}${more}${visits.length?`<span class="month-count">${visits.length} นัด</span>`:''}</button>`;
  }).join('');
  return `<section class="card month-calendar-card" aria-label="ปฏิทินนัดหมายรายเดือน">
    <div class="month-calendar-heading"><div><p class="home-eyebrow">ปฏิทินนัดหมาย</p><h2>${monthLabel}</h2></div><div class="month-controls"><button type="button" class="b o s" data-calendar-shift="-1" aria-label="เดือนก่อนหน้า">‹</button><button type="button" class="b o s" data-calendar-today>วันนี้</button><button type="button" class="b o s" data-calendar-shift="1" aria-label="เดือนถัดไป">›</button></div></div>
    <div class="month-grid month-weekdays" aria-hidden="true">${SCHEDULE_WEEKDAYS.map(day=>`<div>${day}</div>`).join('')}</div>
    <div class="month-grid">${cells}</div>
    <div class="month-legend"><span><i></i> คลินิก</span><span><i class="online"></i> ออนไลน์</span></div>
  </section>`;
}

Object.assign(V, {
  sched() {
    const selected=S.calendarDate || CLINIC_DAY;
    const date=new Date(`${selected}T12:00:00Z`);
    const label=new Intl.DateTimeFormat('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(date);
    const visits=scheduleVisits(selected);
    return `<div class="schedule-month-layout"><div>${monthCalendar()}</div><aside class="card month-agenda" aria-label="นัดหมายของวันที่เลือก"><div class="month-agenda-heading"><div><p class="home-eyebrow">รายการของวันที่เลือก</p><h2>${label}</h2><p class="m">${visits.length} รายการ</p></div></div>${visits.length ? `<div class="month-agenda-list">${visits.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(visit=>`<article class="month-visit"><div class="month-visit-time"><strong>${visit.time}</strong><span>${visit.minutes} นาที</span></div><div class="month-visit-main"><b>${escapeHtml(P[visit.client]?.[0] || 'ผู้รับบริการ')}</b><span class="m">${visit.channel==='online'?'ออนไลน์':'คลินิก'} · ${escapeHtml(PROVIDERS.find(provider=>provider.id===visit.provider)?.name || '')}</span><span class="m">${visit.source==='walk_in'?'Walk-in':'นัดล่วงหน้า'}${visit.arrived?` · มาถึง ${visit.arrived}`:''}</span></div><div class="month-visit-status">${tag(({done:'ok',checked_in:'ok',in_service:'bl',cancelled:'gy',noshow:'rd'}[visit.status]||'wt'),QUEUE_STATUS[visit.status])}${visitActions(visit)?`<div class="month-visit-actions">${visitActions(visit)}</div>`:''}</div></article>`).join('')}</div>` : '<div class="month-agenda-empty"><span aria-hidden="true">📅</span><b>ไม่มีนัดหมายในวันนี้</b><p class="m">เลือกวันที่มีนัดในปฏิทินเพื่อดูรายการ</p></div>'}</aside></div>`;
  }
});

document.addEventListener('click', event => {
  const day=event.target.closest('[data-calendar-date]');
  if(day){S.calendarDate=day.dataset.calendarDate;S.calendarMonth=day.dataset.calendarDate.slice(0,7);saveDemoState();render();return;}
  const shift=event.target.closest('[data-calendar-shift]');
  if(shift){
    const [year,month]=(S.calendarMonth || CLINIC_DAY.slice(0,7)).split('-').map(Number);
    const next=new Date(Date.UTC(year,month-1+Number(shift.dataset.calendarShift),1));
    S.calendarMonth=`${next.getUTCFullYear()}-${String(next.getUTCMonth()+1).padStart(2,'0')}`;
    S.calendarDate=`${S.calendarMonth}-01`;
    saveDemoState();render();return;
  }
  if(event.target.closest('[data-calendar-today]')){S.calendarMonth=CLINIC_DAY.slice(0,7);S.calendarDate=CLINIC_DAY;saveDemoState();render();}
});

function afterRender() {
  if(schedulePageInitialized) return;
  const main=$('#mainw');
  if(main) main.scrollTop=0;
  schedulePageInitialized=true;
}
