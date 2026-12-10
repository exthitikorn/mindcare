function submitLogin(){const user=$('#loginEmail'),pass=$('#loginPassword');fieldError(user,'');fieldError(pass,'');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.value.trim())&&!/^0\d{9}$/.test(user.value.trim()))return fieldError(user,'กรุณากรอกอีเมลหรือเบอร์โทรศัพท์ 10 หลัก');if(!pass.value)return fieldError(pass,'กรุณากรอกรหัสผ่าน');S.after='home';go('otp')}
function togglePassword(){const e=$('#loginPassword'),b=document.querySelector('.password-toggle');const show=e.type==='password';e.type=show?'text':'password';b.setAttribute('aria-label',show?'ซ่อนรหัสผ่าน':'แสดงรหัสผ่าน');b.querySelector('use').setAttribute('href',`../assets/icons/lucide/sprite.svg#${show?'eye-off':'eye'}`)}
function submitRegister(){const fields=['regName','regEmail','regPhone','regPassword','regPasswordConfirm'];fields.forEach(id=>fieldError($('#'+id),''));for(const id of fields)if(!$('#'+id).value.trim())return fieldError($('#'+id),'กรุณากรอกข้อมูลนี้');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#regEmail').value.trim()))return fieldError($('#regEmail'),'กรุณากรอกอีเมลให้ถูกต้อง');if(!/^0\d{9}$/.test($('#regPhone').value))return fieldError($('#regPhone'),'กรุณากรอกเบอร์โทรศัพท์ 10 หลัก');if($('#regPassword').value.length<8)return fieldError($('#regPassword'),'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');if($('#regPassword').value!==$('#regPasswordConfirm').value)return fieldError($('#regPasswordConfirm'),'รหัสผ่านยืนยันไม่ตรงกัน');if(!$('#ck').checked)return fieldError($('#ck'),'กรุณายอมรับข้อตกลงก่อน');S.after='home';go('otp')}
function otpIn(el){el.value=el.value.replace(/\D/g,'').slice(0,1);if(el.value&&el.nextElementSibling)el.nextElementSibling.focus()}
function otpKey(e,el){if(e.key=='Backspace'&&!el.value&&el.previousElementSibling)el.previousElementSibling.focus()}
function fillOtp(){document.querySelectorAll('.otp input').forEach((e,i)=>e.value='123456'[i])}
function verifyOtp(){const c=[...document.querySelectorAll('.otp input')].map(i=>i.value).join('');if(c=='123456'){toast('ยืนยันตัวตนสำเร็จ ✓');go(S.after,1)}else{$('#oe').textContent=c.length<6?'กรุณากรอกรหัสให้ครบ 6 หลัก':'รหัสไม่ถูกต้อง กรุณาลองใหม่'}}
function updateMobileOtpCountdown() {
  const seconds = $('#ot'), countdown = $('#mobile-countdown'), resend = $('#mobile-resend');
  if (seconds) seconds.textContent = S.ot;
  if (countdown) countdown.hidden = S.ot === 0;
  if (resend) {
    resend.hidden = S.ot > 0;
    resend.disabled = S.ot > 0;
  }
  const note = $('#mobile-resend-note');
  if (note) note.textContent = S.ot === 0 ? 'สามารถขอรหัสใหม่ได้แล้ว' : '';
}
function otpTimer() {
  clearInterval(ti);
  if (S.m2 === 'app') return;
  S.ot = 60;
  updateMobileOtpCountdown();
  ti = setInterval(() => {
    S.ot = Math.max(0, S.ot - 1);
    updateMobileOtpCountdown();
    if (S.ot === 0) clearInterval(ti);
  }, 1000);
}
function mobileResendOtp() {
  if (S.ot > 0 || S.m2 === 'app' || document.body.dataset.mobilePage !== 'otp') return;
  document.querySelectorAll('.otp input').forEach(input => input.value = '');
  $('#oe').textContent = '';
  otpTimer();
  toast('ส่งรหัสตัวอย่างอีกครั้งแล้ว');
  document.querySelector('.otp input')?.focus();
}
