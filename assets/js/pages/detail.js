function clientAssessmentSummary(clientIndex) {
  if(clientIndex!==0) return `<section class="card client-assessment"><div class="row sp"><div><h2>ผลการประเมิน</h2><p class="m">ยังไม่มีผลประเมินในข้อมูลเดโมของผู้รับบริการรายนี้</p></div>${tag('gy','ยังไม่มีข้อมูล')}</div></section>`;
  const scores=[['PHQ-9','ภาวะซึมเศร้า',14,'ปานกลาง','wt'],['GAD-7','ภาวะวิตกกังวล',11,'ปานกลาง','wt'],['DASS-21','ความเครียด',18,'ปานกลาง','wt'],['AIS','ความเสี่ยงฆ่าตัวตาย',2,'ต่ำ','ok']];
  const history=[
    {label:'PHQ-9',color:'#0f9bab',values:[21,20,19,18,18,17,17,16,16,15,15,14,14]},
    {label:'GAD-7',color:'#6f5bd3',values:[18,17,17,16,15,15,14,14,13,13,12,11,11]},
    {label:'DASS-21',color:'#e29336',values:[27,26,25,24,23,23,22,21,21,20,19,18,18]}
  ];
  const lines=history.map(series=>`<polyline points="${series.values.map((value,index)=>`${48+index*40},${120-value/30*100}`).join(' ')}" fill="none" stroke="${series.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const legend=history.map(series=>`<span><i style="--trend-color:${series.color}"></i>${series.label}</span>`).join('');
  return `<section class="card client-assessment"><div class="client-assessment-heading"><div><h2>ผลการประเมินล่าสุด</h2><p class="m">สรุปคะแนนแบบประเมิน · ข้อมูลตัวอย่าง</p></div><span class="t bl">ติดตามต่อเนื่อง</span></div><div class="client-score-grid">${scores.map(([scale,label,score,level,tone])=>`<article class="client-score"><div class="client-score-label"><b>${scale}</b><span class="m">${label}</span></div><div class="client-score-result"><strong>${score}</strong>${tag(tone,level)}</div></article>`).join('')}</div><div class="client-trend"><div class="client-trend-heading"><div><h3>แนวโน้มคะแนนคัดกรอง</h3><p class="m">12 สัปดาห์ล่าสุด · คะแนนตัวอย่าง</p></div>${legend ? `<div class="client-trend-legend">${legend}</div>` : ''}</div><svg class="client-trend-chart" viewBox="0 0 560 155" role="img" aria-label="แนวโน้มตัวอย่างคะแนน PHQ-9, GAD-7 และ DASS-21 ใน 12 สัปดาห์ล่าสุด"><line x1="48" y1="20" x2="528" y2="20"/><line x1="48" y1="70" x2="528" y2="70"/><line x1="48" y1="120" x2="528" y2="120"/><text x="8" y="24">30</text><text x="14" y="74">15</text><text x="20" y="124">0</text>${lines}<text x="48" y="148">12 สัปดาห์ก่อน</text><text x="288" y="148" text-anchor="middle">6 สัปดาห์ก่อน</text><text x="528" y="148" text-anchor="end">ล่าสุด</text></svg></div><p class="client-assessment-note">คะแนนใช้ประกอบการติดตาม ควรพิจารณาร่วมกับการพูดคุยและบริบทของผู้รับบริการ</p></section>`;
}

const CLIENT_CARE_ACTIVITIES=[['🫁','แบบฝึกใจ','ฝึกเทคนิคหายใจ'],['📝','บันทึกอารมณ์','สำรวจอารมณ์ประจำวัน'],['🧠','สติและการอยู่กับปัจจุบัน','ลดความกังวล'],['🏃','กิจกรรมผ่อนคลาย','ผ่อนคลายร่างกายและจิตใจ'],['🎯','เป้าหมายส่วนตัว','ติดตามเป้าหมาย']];

function selectCarePlanActivity(index) {
  S.carePlanDraftActivity=index;
  document.querySelectorAll('.client-plan-activity').forEach(button=>{
    const selected=Number(button.dataset.activityIndex)===index;
    button.classList.toggle('on',selected);
    button.setAttribute('aria-pressed',String(selected));
  });
  updateClientPlanSummary();
}

function updateClientPlanSummary() {
  const activity=CLIENT_CARE_ACTIVITIES[S.carePlanDraftActivity ?? 0] || CLIENT_CARE_ACTIVITIES[0];
  const due=$('#client-plan-due')?.value || S.carePlanDraftDue || '26 พฤษภาคม 2568';
  const summary=$('#client-plan-summary');
  if(summary) summary.textContent=`${activity[1]} · ครบกำหนด ${due}`;
}

function clientCarePlan(clientIndex) {
  const activities=CLIENT_CARE_ACTIVITIES;
  const saved=S.carePlans?.[clientIndex] || {};
  const selected=S.carePlanDraftActivity ?? saved.activity ?? 0;
  const due=S.carePlanDraftDue || saved.due || '26 พฤษภาคม 2568';
  const note=S.carePlanDraftNote ?? saved.note ?? 'ลองฝึกหายใจช้า ๆ วันละ 5-10 นาที และบันทึกอารมณ์ของตัวเองทุกวันนะคะ พี่เป็นกำลังใจให้ค่ะ 💙';
  const latest=S.visits.filter(visit=>visit.client===clientIndex).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))[0];
  const appointmentLabel=latest ? `${latest.date} · ${latest.time} น. · ${latest.channel==='online'?'ออนไลน์':'คลินิก'}` : 'ยังไม่มีนัดหมายที่เชื่อมโยง';
  return `<section class="card client-care-plan"><div class="client-section-heading"><div><h2>แผนการดูแล</h2><p class="m">กำหนดกิจกรรมและคำแนะนำสำหรับผู้รับบริการรายนี้</p></div>${tag(saved.activity!==undefined?'bl':'gy',saved.activity!==undefined?'มีแผน':'ร่างแผน')}</div>
    <div class="client-plan-consult"><b>เชื่อมโยงกับการปรึกษาล่าสุด</b><span class="m">${escapeHtml(appointmentLabel)}</span></div>
    <form id="client-care-plan-form" onsubmit="event.preventDefault();saveClientCarePlan(${clientIndex})">
      <fieldset class="client-plan-fieldset"><legend>เลือกกิจกรรม</legend><div class="client-plan-activities">${activities.map(([icon,title,description],index)=>`<button type="button" class="opt client-plan-activity ${selected===index?'on':''}" data-activity-index="${index}" aria-pressed="${selected===index}" onclick="selectCarePlanActivity(${index})"><i aria-hidden="true">${icon}</i><b>${title}</b><span class="m">${description}</span></button>`).join('')}</div></fieldset>
      <div class="client-plan-fields"><div><label for="client-plan-due">วันครบกำหนด</label><select id="client-plan-due" onchange="S.carePlanDraftDue=this.value;updateClientPlanSummary()"><option ${due==='26 พฤษภาคม 2568'?'selected':''}>26 พฤษภาคม 2568</option><option ${due==='2 มิถุนายน 2568'?'selected':''}>2 มิถุนายน 2568</option></select></div><div class="client-plan-note"><label for="client-plan-note">คำแนะนำสำหรับผู้รับบริการ</label><textarea id="client-plan-note" rows="3" maxlength="500" oninput="S.carePlanDraftNote=this.value">${escapeHtml(note)}</textarea></div></div>
      <div class="client-plan-footer"><div><b>แผนที่จะบันทึก</b><p class="m" id="client-plan-summary">${escapeHtml(activities[selected]?.[1] || activities[0][1])} · ครบกำหนด ${escapeHtml(due)}</p></div><button class="b" type="submit">บันทึกแผนการดูแล</button></div>
    </form>
  </section>`;
}

function saveClientCarePlan(clientIndex) {
  const due=$('#client-plan-due')?.value || S.carePlanDraftDue || '26 พฤษภาคม 2568';
  const note=$('#client-plan-note')?.value || '';
  const activity=S.carePlanDraftActivity ?? S.carePlans?.[clientIndex]?.activity ?? 0;
  S.carePlans ||= {};
  S.carePlans[clientIndex]={activity,due,note,updatedAt:new Date().toISOString()};
  saveDemoState();
  const status=document.querySelector('.client-care-plan .client-section-heading .t');
  if(status){status.className='t bl';status.textContent='มีแผน';}
  toast('บันทึกแผนการดูแลแล้ว (เดโม)');
}

Object.assign(V, {
  detail(){
    const index=S.cl,p=P[index];
    const visits=S.visits.filter(visit=>visit.client===index && visit.provider==='p1');
    const visitList=visits.length ? `<div class="client-visit-list">${visits.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(visit=>`<article class="client-visit"><div class="client-visit-time"><strong>${visit.time}</strong><span>${visit.minutes} นาที</span></div><div class="client-visit-info"><b>${escapeHtml(visit.channel==='online'?'ปรึกษาออนไลน์':'ปรึกษาที่คลินิก')}</b><span class="m">${visit.source==='walk_in'?'Walk-in':'นัดหมาย'} · ${escapeHtml(PROVIDERS.find(provider=>provider.id===visit.provider)?.name || '')}</span><span class="m">${visit.arrived?'มาถึง '+visit.arrived:'ยังไม่เช็กอิน'}</span></div><div class="client-visit-actions">${tag(({done:'ok',checked_in:'ok',in_service:'bl',cancelled:'gy',noshow:'rd'}[visit.status]||'wt'),QUEUE_STATUS[visit.status])}${visitActions(visit)}</div></article>`).join('')}</div>` : '<p class="client-empty">ไม่มีนัดหมายที่เชื่อมกับผู้รับบริการรายนี้</p>';
    const queue=`<details class="card client-collapsible" open><summary><span><b>คิวและนัดหมาย</b><small>รายการที่กำลังดำเนินการและนัดหมายของผู้รับบริการ</small></span><span class="queue-total">${visits.length} รายการ</span></summary>${visitList}</details>`;
    return `<p class="m" style="cursor:pointer;margin-bottom:8px" onclick="go('clients')">← กลับไปรายชื่อผู้รับบริการ</p>
      <section class="card client-profile"><div class="row client-profile-main">${av(p[2],1)}<div class="f1"><div class="row client-profile-title"><h1>${escapeHtml(p[0])}</h1>${tag('bl','ผู้รับบริการ')}</div><p class="m">HN ${escapeHtml(p[1])} · 081-234-5678 · สาขากรุงเทพ</p><p class="m">ผู้ดูแลหลัก: จิตตาภา วงศ์สกุล · ${escapeHtml(p[7])}</p></div><button class="b" onclick="go('note')">บันทึกการปรึกษา</button></div></section>
      ${clientAssessmentSummary(index)}
      ${clientCarePlan(index)}
      ${queue}
      <details class="card client-collapsible"><summary><span><b>ประวัติการนัดหมาย</b><small>สรุปการเข้ารับบริการที่ผ่านมา</small></span><span class="m">4 รายการ</span></summary><div class="client-history-list">${[['14 พ.ค.','นัดหมาย','ครั้งถัดไป · ออนไลน์','bl'],['30 เม.ย.','เข้ารับบริการแล้ว','ครั้งที่ 5 · ออนไลน์','ok'],['16 เม.ย.','เข้ารับบริการแล้ว','ครั้งที่ 4 · คลินิก','ok'],['02 เม.ย.','เข้ารับบริการแล้ว','ครั้งที่ 3 · ออนไลน์','ok']].map(row=>`<div class="client-history-row"><b>${row[0]}</b>${tag(row[3],row[1])}<span class="m">${row[2]}</span></div>`).join('')}</div></details>
      <details class="card client-collapsible"><summary><span><b>ข้อมูลประกอบการดูแล</b><small>ความยินยอม โน้ตล่าสุด และประเด็นติดตาม</small></span><span class="m">ดูข้อมูล</span></summary><div class="client-care-summary"><article><h3>ความยินยอมและข้อตกลง</h3><p class="m">✓ ยินยอมรับบริการทางจิตวิทยา · ✓ ยินยอมให้ใช้ข้อมูลตามข้อตกลง · ✓ ยินยอมรับบริการออนไลน์</p></article><article><h3>สรุปโน้ตล่าสุด</h3><p class="m">ผู้รับบริการมีความกังวลเรื่องการทำงานและคุณค่าตนเอง เริ่มฝึกเทคนิคผ่อนคลายความคิดและวางแผนดูแลตนเอง</p></article><article><h3>ประเด็นที่ต้องติดตาม</h3><p class="m">ความกังวลเรื่องงาน · รูปแบบการนอน · การฝึกจัดการความคิด</p><button class="b o s" style="margin-top:8px" onclick="go('note')">บันทึกโน้ตใหม่</button></article></div></details>`;
  }
});
