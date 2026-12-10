Object.assign(V, {
  summary() {
    const appointment = cur();
    const nextAppointment = S.A.filter(item => ['confirmed', 'wait'].includes(item.st) && mobileAppointmentUpcoming(item))
      .sort((first, second) => mobileAppointmentTimestamp(first) - mobileAppointmentTimestamp(second))[0];
    const service = appointment?.m === 'clinic' ? 'ปรึกษาที่คลินิก' : 'ปรึกษาออนไลน์';
    const duration = Number.isFinite(S.lastCallDuration)
      ? `${String(Math.floor(S.lastCallDuration / 60)).padStart(2, '0')}:${String(S.lastCallDuration % 60).padStart(2, '0')} นาที`
      : '';

    return `<h1>สรุปหลังการปรึกษา</h1>
      <p class="sub">ตัวอย่างหน้าสรุปหลังจบห้องปรึกษาจำลอง</p>
      <div class="card tint">
        <b style="color:var(--p);font-size:var(--text-lg)">${service}เสร็จสิ้น</b>
        <div class="m">ขอบคุณที่ไว้วางใจ MindCare</div>
        <p class="m" style="margin-top:10px">📅 ${escapeHtml(appointment?.date || '')} · 🕐 ${escapeHtml(appointment?.t || '')}${duration ? ` · ⏱ ${duration}` : ''}</p>
      </div>
      <div class="card tint"><b>ข้อมูลตัวอย่าง</b><p class="m">เนื้อหาด้านล่างใช้ประกอบการสาธิตหน้าจอเท่านั้น ไม่ใช่บันทึกการรักษาหรือคำแนะนำจากผู้ให้บริการ</p></div>
      <div class="card"><b>หัวข้อที่อาจสรุปได้</b><p class="m">ตัวอย่าง: ประเด็นที่ผู้รับบริการต้องการพูดคุยและสิ่งที่อยากให้ช่วยดูแล</p></div>
      <div class="card"><b>แผนการดูแล</b><p class="m">ตัวอย่าง: บันทึกอารมณ์ประจำวัน และเลือกเทคนิคผ่อนคลายที่เหมาะกับตนเอง</p></div>
      <div class="card"><b>แบบฝึกหัด</b><p class="m">ตัวอย่าง: บันทึกสิ่งที่รู้สึกและสิ่งที่ช่วยให้ผ่อนคลาย</p></div>
      <div class="card"><b>นัดติดตามครั้งถัดไป</b><p class="m">${nextAppointment ? `${escapeHtml(nextAppointment.date)} · ${escapeHtml(nextAppointment.t)}` : 'ยังไม่มีนัดติดตาม'}</p></div>
      <div class="bt"><button class="b ol" onclick="go('care',1)">📋 ดูแผนดูแล</button><button class="b pr" onclick="go('book')">📅 นัดติดตาม</button></div>
      <button class="b ol" onclick="go('home',1)">🏠 กลับหน้าหลัก</button>`;
  }
});
