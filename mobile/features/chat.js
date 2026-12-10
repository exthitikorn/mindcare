function scrollChatToEnd() {
  const thread = $('#chat-thread');
  if (thread) thread.scrollTop = thread.scrollHeight;
}

function sendC(event) {
  event?.preventDefault();
  const input = $('#ci');
  const value = input.value.trim();
  if (!value) return;
  S.chat.push(value);
  saveMobileState();
  render();
  requestAnimationFrame(scrollChatToEnd);
  $('#ci')?.focus();
  setTimeout(() => {
    S.chat.push(S.chatRecipient === 'coordination'
      ? 'รับทราบค่ะ ข้อความตอบกลับนี้เป็นตัวอย่างจากทีมประสานงาน'
      : 'รับทราบครับ แล้วคุยกันในนัดถัดไปนะครับ');
    saveMobileState();
    if (document.body.dataset.mobilePage === 'chat') {
      render();
      requestAnimationFrame(scrollChatToEnd);
    }
  }, 1200);
}
