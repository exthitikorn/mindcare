Object.assign(V, {
  call() {
    const minutes = String(Math.floor(S.sec / 60)).padStart(2, '0');
    const seconds = String(S.sec % 60).padStart(2, '0');
    const messages = S.callMessages || [];
    return `<h1 class="sr-only">ห้องปรึกษาจำลอง</h1>
      <div class="card tint row call-demo-banner">
        <span aria-hidden="true">ⓘ</span>
        <b>ห้องปรึกษาจำลอง · ไม่มีการเชื่อมต่อวิดีโอจริง</b>
        <span id="tmr" aria-label="ระยะเวลาจำลอง">${minutes}:${seconds}</span>
      </div>
      <div class="call call-stage" aria-label="ภาพประกอบห้องปรึกษาจำลอง">
        <div class="call-person" aria-hidden="true">${S.cam ? '👩‍⚕️' : '📷'}</div>
        <div class="pip" aria-label="ภาพตัวอย่างของคุณ">${S.cam ? '🙂' : 'กล้องปิด'}</div>
        <div class="card call-person-label"><b>นักจิตวิทยา กนกวรรณ C.</b><div class="m">ภาพประกอบ · ไม่ใช่วิดีโอสด</div></div>
      </div>
      ${S.callChatOpen ? `<section class="card call-chat-panel" aria-label="ข้อความในห้องจำลอง">
        <div class="row sp"><b>ข้อความในห้อง</b><button type="button" class="ib" aria-label="ปิดข้อความ" onclick="toggleCallChat()">×</button></div>
        <div class="call-chat-list">${messages.map(message => `<div class="msg me">${escapeHtml(message)}</div>`).join('') || '<div class="msg th">พื้นที่ข้อความตัวอย่าง · ไม่ได้ส่งออกจากอุปกรณ์</div>'}</div>
        <form class="call-chat-form" onsubmit="sendCallMessage(event)"><label class="sr-only" for="call-message">พิมพ์ข้อความ</label><input id="call-message" name="message" placeholder="พิมพ์ข้อความ…" autocomplete="off"><button type="submit" class="b pr">ส่ง</button></form>
      </section>` : ''}
      <div class="ctl call-controls" aria-label="ตัวควบคุมห้องปรึกษา">
        <button type="button" aria-label="ไมโครโฟน ${S.mic ? 'เปิด' : 'ปิด'}" aria-pressed="${!!S.mic}" onclick="toggleCallMic()"><span aria-hidden="true">${S.mic ? '🎤' : '🔇'}</span><b>${S.mic ? 'ปิดไมค์' : 'เปิดไมค์'}</b></button>
        <button type="button" aria-label="กล้อง ${S.cam ? 'เปิด' : 'ปิด'}" aria-pressed="${!!S.cam}" onclick="toggleCallCamera()"><span aria-hidden="true">${S.cam ? '📹' : '🚫'}</span><b>${S.cam ? 'ปิดกล้อง' : 'เปิดกล้อง'}</b></button>
        <button type="button" aria-label="ลำโพง ${S.speaker ? 'เปิด' : 'ปิด'}" aria-pressed="${!!S.speaker}" onclick="toggleCallSpeaker()"><span aria-hidden="true">${S.speaker ? '🔊' : '🔈'}</span><b>${S.speaker ? 'ลำโพง' : 'ปิดเสียง'}</b></button>
        <button type="button" aria-label="${S.callChatOpen ? 'ซ่อน' : 'แสดง'}ข้อความ" aria-pressed="${!!S.callChatOpen}" onclick="toggleCallChat()"><span aria-hidden="true">💬</span><b>ข้อความ</b></button>
        <button type="button" class="x" aria-label="วางสายและดูสรุป" onclick="endCall()"><span aria-hidden="true">📞</span><b>วางสาย</b></button>
      </div>`;
  }
});
