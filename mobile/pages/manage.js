Object.assign(V, {
  manage() {
    const appointment = cur();
    const rosterDays = bookingRosterDays();
    const currentIndex = DAYS.findIndex((day, index) => mobileDateKey(mobileBookingDate(index)) === mobileDateKey(appointment.date));
    const selectedDay = rosterDays.includes(currentIndex) ? currentIndex : rosterDays[0];
    const options = rosterDays.map(index => `<option value="${index}" ${selectedDay === index ? 'selected' : ''}>${mobileBookingDate(index)}</option>`).join('');
    const times = rescheduleTimes(selectedDay, appointment.id);
    const timeOptions = times.length ? times.map(time => `<option ${appointment.t.startsWith(time) && selectedDay === currentIndex ? 'selected' : ''}>${time}</option>`).join('') : '<option value="">ไม่มีเวลาว่าง</option>';

    return `<h1>จัดการนัดหมาย</h1>
      <p class="sub">เลื่อนนัดได้ตามเวรและเวลาว่างของที่ปรึกษาประจำ</p>
      <div class="card">
        <div class="row"><div class="av" aria-hidden="true">${appointment.e}</div><div><b>นักจิตวิทยา ${escapeHtml(appointment.dr)}</b><div class="m">${escapeHtml(appointment.date)}<br>${escapeHtml(appointment.t)}</div></div></div>
      </div>
      <div class="card">
        <h2 style="color:var(--p)">📅 เลื่อนนัด</h2>
        <label for="nd">วันที่ใหม่ · ตามเวรที่ปรึกษา</label>
        <select id="nd" onchange="updateRescheduleTimes(this.value,${appointment.id})">${options}</select>
        <label for="nt">เวลาว่าง</label>
        <select id="nt">${timeOptions}</select>
        <button class="b pr" type="button" onclick="a_res()">ยืนยันการเลื่อนนัด</button>
      </div>
      <div class="card">
        <h2 style="color:var(--r)">✕ ยกเลิกนัด</h2>
        <label for="rs">เหตุผลที่ยกเลิก</label>
        <select id="rs"><option value="">เลือกเหตุผล</option><option>ติดธุระกะทันหัน</option><option>ไม่สะดวกเวลานี้</option><option>อาการดีขึ้นแล้ว</option><option>อื่น ๆ</option></select>
        <button class="b dg" type="button" onclick="a_can()">ยืนยันการยกเลิก</button>
      </div>`;
  }
});
