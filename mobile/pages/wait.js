Object.assign(V, {
  wait() {
    const appointment = cur();
    return `<h1>ห้องรอออนไลน์</h1>
      <p class="sub">ตรวจสอบข้อมูลนัดหมาย แล้วเริ่มห้องปรึกษาจำลองได้เลย</p>
      <div class="card wait-status-card">
        <span class="tg ok">✓ พร้อมเข้าห้อง</span>
        <h2>เตรียมตัวก่อนเริ่มปรึกษา</h2>
        <p class="m">หาที่นั่งสบายและอยู่ในบริเวณที่เป็นส่วนตัว</p>
      </div>
      <div class="card">
        <b>นัดหมายของคุณ</b>
        <div class="row wait-appointment">
          <div class="av" aria-hidden="true">${escapeHtml(appointment?.e || '👩‍⚕️')}</div>
          <div class="f1"><b>${escapeHtml(appointment?.dr || 'นักจิตวิทยา กนกวรรณ C.')}</b>
            <div class="m">${escapeHtml(appointment?.date || '')} · ${escapeHtml(appointment?.t || '')}</div>
            <div class="m">ปรึกษาออนไลน์</div>
          </div>
        </div>
      </div>
      <div class="card device-demo-note">ห้องนี้เป็นตัวอย่าง การกดเริ่มจะจำลองว่าที่ปรึกษาเข้าร่วม ไม่มีการโทรหรือเชื่อมต่อวิดีโอจริง</div>
      <button type="button" class="b pr" style="margin-bottom:10px" onclick="startCall()">เริ่มห้องปรึกษาจำลอง</button>
      <button type="button" class="b ol" onclick="exitWaitRoom()">ออกจากห้องรอ</button>`;
  }
});
