function appointmentsForTab(tab) {
  return S.A.filter(appointment => {
    const active = ['confirmed', 'wait'].includes(appointment.st);
    if (tab === 'up') return active && mobileAppointmentUpcoming(appointment);
    if (tab === 'past') return ['done', 'noshow'].includes(appointment.st) || (active && !mobileAppointmentUpcoming(appointment));
    return appointment.st === 'cancel';
  });
}

Object.assign(V, {
  appts() {
    const items = appointmentsForTab(S.tab);
    const tabs = [['up', 'กำลังจะมาถึง'], ['past', 'ที่ผ่านมา'], ['can', 'ยกเลิกแล้ว']];
    const emptyContent = {
      up: ['📅', 'ยังไม่มีนัดหมายที่กำลังจะมาถึง', 'เลือกวันและเวลาตามเวรของที่ปรึกษาประจำได้เลย'],
      past: ['🗂️', 'ยังไม่มีประวัตินัดหมาย', 'เมื่อมีนัดที่เสร็จสิ้นหรือผ่านมาแล้ว ประวัติจะแสดงที่นี่'],
      can: ['↩️', 'ยังไม่มีนัดหมายที่ยกเลิก', 'นัดที่ยกเลิกแล้วจะแสดงในรายการนี้']
    }[S.tab];

    return `<h1>นัดหมายของฉัน</h1>
      <div class="tabs" role="group" aria-label="ตัวกรองนัดหมาย">
        ${tabs.map(([key, label]) => `<button type="button" class="${S.tab === key ? 'on' : ''}" aria-pressed="${S.tab === key}" onclick="S.tab='${key}';render()">${label}</button>`).join('')}
      </div>
      ${items.length ? items.map(cardA).join('') : `<div class="card appointment-empty"><span aria-hidden="true">${emptyContent[0]}</span><b>${emptyContent[1]}</b><p class="m">${emptyContent[2]}</p></div>`}
      ${S.tab === 'up' && items.length ? `<div class="card tint appointment-tip"><b>จัดการนัดหมาย</b><p class="m">แตะรายการนัดเพื่อดูรายละเอียด เลื่อน หรือยกเลิก</p></div>` : ''}
      <button class="b pr appointment-new" type="button" onclick="go('book')">➕ นัดหมายใหม่</button>`;
  }
});
