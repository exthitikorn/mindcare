Object.assign(V, {
  chat() {
    const coordination = S.chatRecipient === 'coordination';
    const partnerName = coordination ? 'ทีมประสานงาน MindCare Clinic' : 'นักจิตวิทยา กนกวรรณ C.';
    const messages = S.chat.map((message, index) => {
      const outgoing = index % 2 === 1;
      return `<div class="chat-message ${outgoing ? 'is-outgoing' : 'is-incoming'}">
        <p class="chat-bubble" aria-label="${outgoing ? 'คุณ' : partnerName}: ${escapeHtml(message)}">${escapeHtml(message)}</p>
        <time class="chat-time">${outgoing ? 'คุณ' : coordination ? 'ทีมประสานงาน' : 'นักจิตวิทยา'} · ${outgoing ? 'ส่งแล้ว' : 'ตัวอย่าง'}</time>
      </div>`;
    }).join('');

    return `<section class="chat-screen">
      <h1 class="sr-only">${partnerName}</h1>
      <div class="chat-demo-note" role="note">บทสนทนาตัวอย่าง · ไม่มีการส่งข้อความจริง</div>
      <div id="chat-thread" class="chat-thread" role="log" aria-label="ข้อความในการสนทนา" aria-live="polite">
        <div class="chat-date-divider"><span>วันนี้</span></div>
        ${messages}
      </div>
      <form class="chat-composer" onsubmit="sendC(event)">
        <label class="sr-only" for="ci">พิมพ์ข้อความ</label>
        <input id="ci" name="message" autocomplete="off" placeholder="พิมพ์ข้อความ..." required>
        <button class="chat-send" type="submit" aria-label="ส่งข้อความ">➤</button>
      </form>
    </section>`;
  }
});
