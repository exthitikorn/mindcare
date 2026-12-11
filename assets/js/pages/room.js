function roomDraft() {
  return getVisitNote(S.activeVisitId) || {};
}

function saveRoomNoteDraft(showToast=true) {
  const form=$('#room-note-form');
  if(!form) return;
  const values=Object.fromEntries([...form.querySelectorAll('[data-note-field]')].map(field=>[field.dataset.noteField,field.value.trim()]));
  const visit=S.visits.find(item=>item.id===S.activeVisitId);
  saveVisitNote(S.activeVisitId,{client:S.cl,visitId:S.activeVisitId || null,date:visit?.date || CLINIC_DAY,time:visit?.time || '',...values});
  saveDemoState();
  if(showToast) toast('บันทึกร่างการปรึกษาแล้ว');
}

Object.assign(V, {
  room(){
    const m=String(Math.floor(S.sec/60)).padStart(2,'0'),s=String(S.sec%60).padStart(2,'0'),p=P[S.cl],draft=roomDraft();
    const visit=S.visits.find(item=>item.id===S.activeVisitId);
    const date=visit?.date || CLINIC_DAY;
    const dateLabel=new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(`${date}T12:00:00Z`));
    const fields=[['goals','เป้าหมายการปรึกษา','ประเด็นหรือเป้าหมายที่ต้องการดูแล'],['observations','ประเด็นสำคัญและสิ่งที่สังเกต','สิ่งที่ผู้รับบริการเล่า อารมณ์ หรือพฤติกรรมที่สังเกต'],['interventions','วิธีการหรือเทคนิคที่ใช้','แนวทางหรือแบบฝึกที่ใช้ระหว่างการปรึกษา'],['progress','ผลและความก้าวหน้า','การตอบสนองหรือการเปลี่ยนแปลงระหว่างครั้งนี้'],['nextSteps','แผนติดตามครั้งถัดไป','สิ่งที่ผู้รับบริการจะลองทำ และแผนการนัดครั้งถัดไป']];
    return `<div class="room-session-status"><div><b>ให้คำปรึกษาผ่านวิดีโอ</b> ${tag('ok','เชื่อมต่อแล้ว')}</div><span class="m" aria-label="ระยะเวลาการปรึกษา">⏱ <span id=tm>${m}:${s}</span></span></div>
      <div class=room>
        <section class="card room-video-card" aria-label="ห้องวิดีโอจำลอง">
          <div class=vid><span class="room-client-avatar" aria-label="ผู้รับบริการ">${p[2]}</span><span class="room-video-caption">${escapeHtml(p[0])} · ผู้รับบริการ</span><div class=pip aria-label="ภาพนักจิตวิทยา">👩‍⚕️<span>คุณ · นักจิตวิทยา</span></div></div>
          <div class=ctl aria-label="ปุ่มควบคุมการสนทนา"><button type="button" aria-label="ปิดไมโครโฟน" title="ปิดไมโครโฟน" onclick="toast('สลับไมโครโฟน (จำลอง)')">🎤</button><button type="button" aria-label="ปิดกล้อง" title="ปิดกล้อง" onclick="toast('สลับกล้อง (จำลอง)')">📹</button><button type="button" aria-label="เปิดข้อความ" title="เปิดข้อความ" onclick="toast('เปิดแชท (จำลอง)')">💬</button><button type="button" class=x aria-label="จบการปรึกษาและเปิดบันทึก" title="จบการปรึกษาและเปิดบันทึก" onclick="finishConsultation()">📞</button></div>
        </section>
        <aside class="room-sidebar">
          <section class="card room-client-summary"><h2>ข้อมูลผู้รับบริการ</h2><div class=row>${av(p[2],1)}<div><b>${escapeHtml(p[0])}</b><div class=m>HN ${escapeHtml(p[1])} · นัดหมาย ${dateLabel} ${visit?.time || ''}</div></div></div></section>
          <form id="room-note-form" class="card room-note-form"><div class="room-note-heading"><div><h2>บันทึกการปรึกษา</h2><p class="m">${visit?.minutes || 50} นาที · ${visit?.channel==='online'?'ออนไลน์':'คลินิก'} · ร่างจะบันทึกในเดโม</p></div><span class="t gy">ร่าง</span></div>
            ${fields.map(([key,label,hint])=>`<div class="room-note-field"><label for="room-note-${key}">${label}</label><textarea id="room-note-${key}" data-note-field="${key}" rows="3" placeholder="${hint}">${escapeHtml(draft[key] || '')}</textarea></div>`).join('')}
            <div class="room-note-actions"><button class="b o" type="submit">บันทึกเป็นร่าง</button><button class="b" type="button" onclick="finishConsultation()">บันทึกและจบการปรึกษา</button></div>
          </form>
        </aside>
      </div>`;
  }
});

document.addEventListener('submit',event=>{
  if(event.target.id!=='room-note-form') return;
  event.preventDefault();
  saveRoomNoteDraft();
});
