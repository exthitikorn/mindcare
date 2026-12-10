Object.assign(V, {
  device() {
    const checks = S.deviceChecks || {};
    const items = [
      ['camera', 'กล้อง', 'ภาพตัวอย่างจะแสดงแทนกล้องจริง'],
      ['microphone', 'ไมโครโฟน', 'ตรวจระดับเสียงจำลอง'],
      ['speaker', 'ลำโพง', 'ทดสอบเสียงจำลอง'],
      ['network', 'อินเทอร์เน็ต', 'ตรวจสัญญาณจำลอง']
    ];
    const ready = items.every(([key]) => checks[key]);

    return `<h1>ตรวจสอบอุปกรณ์</h1>
      <p class="sub">เตรียมความพร้อมก่อนเข้าห้องปรึกษาออนไลน์</p>
      <div class="card tint device-preview" role="img" aria-label="ตัวอย่างภาพจำลอง ไม่ได้เปิดกล้องจริง">
        <div class="device-avatar" aria-hidden="true">☺</div>
        <b>ตัวอย่างภาพในห้อง</b>
        <div class="m">หน้านี้เป็นเดโมและไม่เปิดกล้องจริง</div>
      </div>
      <div class="card device-check-list">
        ${items.map(([key, label, hint]) => `<div class="row device-check-row">
          <div class="f1"><b>${label}</b><div class="m">${checks[key] ? 'ทดสอบจำลองแล้ว' : hint}</div></div>
          <span class="tg ${checks[key] ? 'ok' : 'wait'}">${checks[key] ? '✓ ผ่าน' : 'รอตรวจ'}</span>
        </div>`).join('')}
      </div>
      <div class="card tint device-demo-note">การทดสอบนี้เปลี่ยนสถานะในตัวอย่างเท่านั้น ไม่มีการขอสิทธิ์หรือเชื่อมต่อกล้อง ไมโครโฟน และอินเทอร์เน็ตจริง</div>
      <button type="button" class="b ol" style="margin-bottom:10px" onclick="runDeviceCheck()">${ready ? 'ทดสอบอุปกรณ์อีกครั้ง' : 'เริ่มทดสอบอุปกรณ์จำลอง'}</button>
      <button type="button" class="b pr" ${ready ? 'onclick="enterWaitRoom()"' : 'disabled aria-disabled="true"'}>${ready ? 'ผ่านแล้ว · เข้าห้องรอ' : 'ทดสอบอุปกรณ์ก่อนเข้าห้องรอ'}</button>
      <button type="button" class="b ol" style="margin-top:10px" onclick="back()">กลับไปหน้ารายละเอียดนัดหมาย</button>`;
  }
});
