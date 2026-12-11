Object.assign(V, {
  note(){
    const p=P[S.cl];
    const activeVisit=S.visits.find(visit=>visit.id===S.activeVisitId);
    const noteVisit=activeVisit || S.visits.find(visit=>visit.id===S.lastVisitId && visit.client===S.cl);
    const draft=noteVisit ? getVisitNote(noteVisit.id) : (S.roomNoteDraft?.client===S.cl ? S.roomNoteDraft : null);
    if(activeVisit?.channel==='clinic' && activeVisit.status==='in_service'){
      const fields=[['goals','1. เป้าหมายการปรึกษา','ประเด็นหรือเป้าหมายที่ต้องการดูแล'],['observations','2. ประเด็นสำคัญและสิ่งที่สังเกต','สิ่งที่ผู้รับบริการเล่า อารมณ์ หรือพฤติกรรมที่สังเกต'],['interventions','3. วิธีการหรือเทคนิคที่ใช้','แนวทางหรือแบบฝึกที่ใช้ระหว่างการปรึกษา'],['progress','4. ผลและความก้าวหน้า','การตอบสนองหรือการเปลี่ยนแปลงระหว่างครั้งนี้'],['nextSteps','5. แผนติดตามครั้งถัดไป','สิ่งที่ผู้รับบริการจะลองทำ และแผนการนัดครั้งถัดไป']];
      const visitDate=new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(`${activeVisit.date}T12:00:00Z`));
      return `<p class="m" style="cursor:pointer" onclick="go('home')">← กลับไปคิววันนี้</p><h1 style="margin:6px 0">บันทึกการปรึกษา ${tag('bl','กำลังรับบริการ')}</h1><section class="card"><div class="row sp"><div><h2>${escapeHtml(p[0])}</h2><p class="m">HN ${escapeHtml(p[1])} · ${visitDate} เวลา ${activeVisit.time} · คลินิก</p></div>${av(p[2])}</div><form id="clinic-note-form" class="room-note-form" style="margin-top:18px">${fields.map(([key,label,hint])=>`<div class="room-note-field"><label for="clinic-note-${key}">${label}</label><textarea id="clinic-note-${key}" data-note-field="${key}" rows="3" placeholder="${hint}">${escapeHtml(draft?.[key]||'')}</textarea></div>`).join('')}<div class="room-note-actions"><button class="b o" type="button" onclick="saveClinicNoteDraft()">บันทึกร่าง</button><button class="b" type="button" onclick="finishClinicConsultation()">บันทึกและจบการปรึกษา</button></div></form></section>`;
    }
    const fields=[
      ['goals','1. เป้าหมายการปรึกษา','ช่วยให้ผู้รับบริการจัดการความวิตกกังวลและความเครียดจากการทำงานได้ดีขึ้น'],
      ['observations','2. ประเด็นสำคัญและสิ่งที่สังเกต','ผู้รับบริการมีความกังวลเรื่องงานและการสื่อสารกับหัวหน้า นอนหลับไม่สนิท'],
      ['interventions','3. วิธีการหรือเทคนิคที่ใช้','ใช้เทคนิค CBT ระบุความคิดอัตโนมัติ รวมถึงฝึกหายใจ 4-7-8'],
      ['progress','4. ผลและความก้าวหน้า','ระดับความกังวลลดลงจาก 7 เป็น 5 (จาก 0-10)'],
      ['nextSteps','5. แผนติดตามครั้งถัดไป','นัดหมายครั้งถัดไปในสัปดาห์หน้า ฝึกหายใจและบันทึกความคิดทุกวัน']
    ];
    return `<p class=m style="cursor:pointer" onclick="go('${S.encounterFromHN?'encounter':'detail'}')">← ${S.encounterFromHN?'กลับไปค้นหา HN':escapeHtml(p[0])}</p>
      <h1 style="margin:6px 0">บันทึกผลการให้คำปรึกษา ${tag('gy','ร่าง')}</h1>
      <div class="g g2" style="margin-top:12px">
        <section class=card>
          <div class=fl><div><label>วันที่</label><input value="${escapeHtml(draft?.date || '16/05/2568')}" readonly></div><div><label>เวลา</label><input value="${escapeHtml(draft?.time || '10:00')}" readonly></div><div><label>HN</label><input value="${escapeHtml(p[1])}" readonly></div></div>
          ${fields.map(([key,label,fallback])=>`<label style="margin-top:8px">${label}</label><textarea rows=3 readonly>${escapeHtml(draft ? (draft[key] ?? '') : fallback)}</textarea>`).join('')}
          <div class=row style="justify-content:flex-end;margin-top:14px"><button class="b o" onclick="go('detail')">ปิด</button><button class=b onclick="toast('บันทึกผลการให้คำปรึกษาแล้ว ✓');go('detail')">ยืนยันบันทึก</button></div>
        </section>
        <aside><div class=card><div class=row>${av(p[2],1)}<div><b>${escapeHtml(p[0])}</b><div class=m>HN ${escapeHtml(p[1])}</div></div></div><p class=m style="line-height:2;margin-top:8px">แผนการดูแล: แผน 6 ครั้ง<br>PHQ-9 = 11 (ปานกลาง)<br>ระดับความกังวล: 5 (ลดจาก 7)</p></div></aside>
      </div>`;
  }
});

function saveClinicNoteDraft(finish=false){
  const form=$('#clinic-note-form');
  const visit=S.visits.find(item=>item.id===S.activeVisitId);
  if(!form||!visit||visit.channel!=='clinic'||visit.status!=='in_service')return;
  const values=Object.fromEntries([...form.querySelectorAll('[data-note-field]')].map(field=>[field.dataset.noteField,field.value.trim()]));
  saveVisitNote(visit.id,{client:S.cl,visitId:visit.id,date:visit.date,time:visit.time,...values});
  if(finish){visit.status='done';S.lastVisitId=visit.id;S.activeVisitId=null;}
  saveDemoState();
  if(finish){go('home');toast('บันทึกแล้ว · คิวเสร็จสิ้น');}
  else{toast('บันทึกร่างการปรึกษาแล้ว');}
}
function finishClinicConsultation(){saveClinicNoteDraft(true)}
