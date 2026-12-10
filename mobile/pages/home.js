Object.assign(V, {
  home() {
    const appointment = S.A.find(item => item.st === 'confirmed');
    const appointmentCard = appointment
      ? `<div class="card tint">
          <div class="row sp">
            <span style="color:var(--p)">นัดหมายที่กำลังจะถึง</span>
            <span class="tg ok" style="background:#d4f1f7;color:var(--p)">${appointment.m === 'online' ? '📹 ปรึกษาออนไลน์' : '📍 ที่คลินิก'}</span>
          </div>
          <div class="row" style="margin:12px 0">
            <div class="av">${appointment.e}</div>
            <div>
              <b>นักจิตวิทยา ${appointment.dr}</b>
              <div class="m">นักจิตวิทยาประจำ MindCare</div>
              <div class="m">📅 ${appointment.date}<br>🕐 ${appointment.t}</div>
            </div>
          </div>
          <div class="bt" style="margin:0">
            <button class="b ol" onclick="S.cur=${appointment.id};go('detail')">ดูรายละเอียด</button>
            ${appointment.m === 'online' ? `<button class="b pr" onclick="S.cur=${appointment.id};S.deviceChecks=null;go('device')">เตรียมเข้าห้องออนไลน์</button>` : ''}
          </div>
        </div>`
      : '<div class="card tint">ยังไม่มีนัดหมายที่กำลังจะถึง</div>';

    return `<h1 class="sr-only">หน้าหลัก</h1>
      ${appointmentCard}
      <h2>ทำได้ทันที เพื่อใจที่ดีขึ้นในทุกวัน</h2>
      <div class="grid">
        <button type="button" onclick="go('book')"><span aria-hidden="true">📅</span>นัดหมายใหม่</button>
        <button type="button" onclick="go('mood')"><span aria-hidden="true">☺️</span>บันทึกอารมณ์</button>
        <button type="button" onclick="S.q=0;S.ans=[];go('assess')"><span aria-hidden="true">📋</span>แบบประเมิน</button>
        <button type="button" onclick="go('lib')"><span aria-hidden="true">🌱</span>ดูแลตนเอง</button>
      </div>
      <button type="button" class="card tint row home-article" onclick="go('lib')">
        <div class="illustration" aria-hidden="true" style="font-size:50px">🌿</div>
        <div class="f1">
          <small style="color:var(--p)">บทความแนะนำ</small>
          <b><br>5 วิธีจัดการความเครียดในวันที่เหนื่อยล้า</b>
          <div class="m">เทคนิคง่าย ๆ ที่ช่วยให้คุณกลับมาสงบ</div>
        </div>
        <span aria-hidden="true">›</span>
      </button>`;
  }
});
