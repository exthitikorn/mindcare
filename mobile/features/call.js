function runDeviceCheck() {
  S.deviceChecks = { camera: true, microphone: true, speaker: true, network: true };
  toast('ทดสอบอุปกรณ์จำลองผ่านแล้ว');
  render();
}

function enterCallRoom() {
  const appointment = cur();
  if (!appointment || appointment.m !== 'online') {
    toast('ไม่พบนัดหมายออนไลน์');
    return;
  }
  if (!Object.values(S.deviceChecks || {}).length || Object.values(S.deviceChecks).some(value => !value)) {
    toast('กรุณาทดสอบอุปกรณ์ก่อน');
    go('device');
    return;
  }
  startCall();
}

function exitWaitRoom() {
  go('detail', 1);
}

function enterWaitRoom() {
  enterCallRoom();
}

function openMobileNotification(screen) {
  if (screen === 'detail') {
    S.cur = 1;
    go('detail');
    return;
  }
  if (screen === 'device') {
    S.cur = 1;
    S.deviceChecks = null;
    go('device');
    return;
  }
  if (screen === 'wait') {
    S.cur = 1;
    enterCallRoom();
    return;
  }
  go(screen);
}

function startCall() {
  S.sec = 0;
  S.mic = true;
  S.cam = true;
  S.speaker = true;
  S.callChatOpen = false;
  S.callMessages = [];
  go('call');
}

function toggleCallMic() {
  S.mic = !S.mic;
  toast(S.mic ? 'เปิดไมโครโฟนจำลอง' : 'ปิดไมโครโฟนจำลอง');
  render();
}

function toggleCallCamera() {
  S.cam = !S.cam;
  toast(S.cam ? 'เปิดภาพตัวอย่าง' : 'ปิดภาพตัวอย่าง');
  render();
}

function toggleCallSpeaker() {
  S.speaker = !S.speaker;
  toast(S.speaker ? 'เปิดเสียงจำลอง' : 'ปิดเสียงจำลอง');
  render();
}

function toggleCallChat() {
  S.callChatOpen = !S.callChatOpen;
  render();
  if (S.callChatOpen) document.querySelector('#call-message')?.focus();
}

function sendCallMessage(event) {
  event.preventDefault();
  const field = document.querySelector('#call-message');
  const message = field?.value.trim();
  if (!message) return;
  S.callMessages = [...(S.callMessages || []), message].slice(-20);
  render();
  document.querySelector('#call-message')?.focus();
}

function endCall() {
  clearInterval(ti);
  const appointment = cur();
  if (appointment) appointment.st = 'done';
  S.lastCallDuration = S.sec;
  S.callChatOpen = false;
  go('summary', 1);
}
