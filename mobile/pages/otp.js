Object.assign(V, {
  otp() {
    const authenticator = S.m2 === 'app';
    return `<section class="login-panel otp-panel">
      <div class="login-brand lg"></div>
      <h1>ยืนยันตัวตน 2 ขั้นตอน</h1>
      <p class="sub">${authenticator ? 'เปิดแอป Authenticator แล้วกรอกรหัส 6 หลัก' : 'ส่งรหัส 6 หลักไปที่ 081-xxx-5678'}</p>
      <div class="tabs otp-methods" aria-label="เลือกวิธีรับรหัสยืนยัน">
        <button type="button" class="${!authenticator ? 'on' : ''}" aria-pressed="${!authenticator}" onclick="S.m2='sms';render()">📱 SMS</button>
        <button type="button" class="${authenticator ? 'on' : ''}" aria-pressed="${authenticator}" onclick="S.m2='app';render()">🔑 Authenticator</button>
      </div>
      <div class="otp">${[0,1,2,3,4,5].map((_,i)=>`<input aria-label="รหัสยืนยันหลักที่ ${i+1}" maxlength="1" inputmode="numeric" oninput="otpIn(this)" onkeydown="otpKey(event,this)">`).join('')}</div>
      <p id="oe" class="field-error" role="alert" style="min-height:20px;text-align:center"></p>
      <button class="b pr" onclick="verifyOtp()">ยืนยัน</button>
      <div class="otp-help m">
        ${authenticator ? '<p>รหัสเปลี่ยนทุก 30 วินาที</p>' : `<div class="otp-resend-row">
          <span id="mobile-countdown">ส่งรหัสใหม่ได้ใน <b id="ot">60</b> วินาที</span>
          <button id="mobile-resend" class="otp-resend" type="button" hidden disabled onclick="mobileResendOtp()">ส่งรหัสอีกครั้ง</button>
          <span id="mobile-resend-note" class="sr-only" role="status"></span>
        </div>`}
        <p>รหัสทดลอง: <button type="button" class="otp-demo-code" onclick="fillOtp()">123456</button></p>
      </div>
      <div class="card tint m">รหัสนี้ใช้สาธิตหน้าจอเท่านั้น ไม่ได้ส่ง SMS หรือตรวจสอบตัวตนจริง</div>
    </section>`;
  }
});
