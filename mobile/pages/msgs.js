Object.assign(V, {
  msgs() {
    const psychologistMessage = S.chatThreads.psychologist.at(-1) || 'ยังไม่มีข้อความ';
    const coordinationMessage = S.chatThreads.coordination.at(-1) || 'เริ่มบทสนทนากับทีมประสานงาน';

    return `<h1>ข้อความ</h1>
      <label class="sr-only" for="message-search">ค้นหาข้อความ</label>
      <input id="message-search" placeholder="ค้นหาข้อความ">
      <h2>การสนทนาของฉัน</h2>
      <button type="button" class="card row mobile-conversation" onclick="openChat('psychologist')">
        <div class="av" aria-hidden="true">👨‍⚕️</div>
        <div class="f1"><b>นักจิตวิทยา กนกวรรณ C.</b><div class="m">นักจิตวิทยาประจำ MindCare</div><div class="m">${escapeHtml(psychologistMessage)}</div></div>
        <span class="tg" style="background:var(--color-brand-700);color:#fff">2</span>
      </button>
      <button type="button" class="card row mobile-conversation" onclick="openChat('coordination')">
        <div class="av" style="font-size:var(--text-display)" aria-hidden="true">🏥</div>
        <div class="f1"><b>ทีมประสานงาน MindCare Clinic</b><div class="m">สอบถามเรื่องนัดหมายและการเข้ารับบริการ</div><div class="m">${escapeHtml(coordinationMessage)}</div></div>
        <span class="tg" style="background:var(--color-brand-700);color:#fff">1</span>
      </button>
      <div class="card tint"><b style="color:var(--color-brand-700)">ข้อความตัวอย่าง</b><div class="m">หน้านี้เป็นข้อมูลจำลองในเบราว์เซอร์ ยังไม่มีการส่งข้อความหรือจัดเก็บข้อมูลจริง</div></div>`;
  }
});
