function togglePassword(){const input=$('#staffPassword'),button=document.querySelector('.password-toggle'),show=input.type==='password';input.type=show?'text':'password';button.classList.toggle('is-visible',show);button.setAttribute('aria-label',show?'ซ่อนรหัสผ่าน':'แสดงรหัสผ่าน');button.querySelector('use').setAttribute('href',`../assets/icons/lucide/sprite.svg#${show?'eye-off':'eye'}`)}
function otpIn(el){el.value=el.value.replace(/\D/g,'').slice(0,1);if(el.value&&el.nextElementSibling)el.nextElementSibling.focus()}
function otpKey(e,el){if(e.key=='Backspace'&&!el.value&&el.previousElementSibling)el.previousElementSibling.focus()}
function fillOtp(){document.querySelectorAll('.otp input').forEach((e,i)=>e.value='123456'[i])}
function verifyOtp() {
  const card = document.querySelector('.otp-card');
  if (!card || card.getAttribute('aria-busy') === 'true') return;
  const code = [...card.querySelectorAll('.otp input')].map(input => input.value).join('');
  if (code !== '123456') {
    $('#oe').textContent = code.length < 6 ? 'กรุณากรอกรหัสให้ครบ 6 หลัก' : 'รหัสไม่ถูกต้อง กรุณาลองใหม่';
    return;
  }
  const destination = S.after;
  clearInterval(ti);
  $('#oe').textContent = '';
  card.setAttribute('aria-busy', 'true');
  card.querySelectorAll('input, button').forEach(control => control.disabled = true);
  card.querySelectorAll('.tabs>div').forEach(tab => tab.removeAttribute('onclick'));
  card.querySelectorAll('[onclick]').forEach(control => control.removeAttribute('onclick'));
  const button = card.querySelector('.b.w');
  button.innerHTML = '<span class="login-spinner" aria-hidden="true"></span><span role="status">กำลังยืนยันตัวตน...</span>';
  setTimeout(() => {
    if (!card.isConnected || S.scr !== 'otp') return;
    S.authenticated = true;
    S.authPending = false;
    go(destination, 1);
    toast('ยืนยันตัวตนสำเร็จ', true);
  }, 900);
}
function updateOtpCountdown(){
  const count = $('#otp-countdown'), resend = $('#otp-resend'), seconds = $('#ot');
  if (seconds) seconds.textContent = S.ot;
  if (count) count.hidden = S.ot === 0;
  if (resend) resend.hidden = S.ot > 0;
}
function otpTimer(){
  clearInterval(ti);
  if (S.m2 === 'app') return;
  S.ot = 60;
  updateOtpCountdown();
  ti = setInterval(() => {
    S.ot = Math.max(0, S.ot - 1);
    updateOtpCountdown();
    if (S.ot === 0) clearInterval(ti);
  }, 1000);
}
function resendOtp(){
  if (S.ot > 0 || S.m2 === 'app') return;
  otpTimer();
  toast('ส่งรหัสใหม่แล้ว');
}
function submitLogin(button) {
  if (button.disabled) return;
  const email = $('#staffEmail'), password = $('#staffPassword');
  fieldError(email, '');
  fieldError(password, '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return fieldError(email, 'กรุณากรอกอีเมลให้ถูกต้อง');
  if (!password.value) return fieldError(password, 'กรุณากรอกรหัสผ่าน');
  const card = button.closest('.card');
  const role = S.role;
  card.setAttribute('aria-busy', 'true');
  card.querySelectorAll('input, button').forEach(control => control.disabled = true);
  button.innerHTML = '<span class="login-spinner" aria-hidden="true"></span><span role="status">กำลังเข้าสู่ระบบ...</span>';
  setTimeout(() => {
    if (!button.isConnected || S.scr !== 'login' || S.role !== role) return;
    S.after = role === 'admin' ? 'a_home' : 'home';
    S.authenticated = false;
    S.authPending = true;
    go('otp');
  }, 900);
}
document.addEventListener('submit', event => {
  if (event.target.id !== 'staff-login-form') return;
  event.preventDefault();
  submitLogin(event.target.querySelector('button[type=submit]'));
});
