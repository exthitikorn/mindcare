const PROFILE_DEFAULTS = {
  hn: 'MC-000123',
  name: 'ส้มโอ ใจดี',
  email: 'somo@mindcare.co.th',
  phone: '081-234-5678',
  emergencyName: 'สมชาย ใจดี',
  emergencyRelation: 'บิดา',
  emergencyPhone: '089-876-5432'
};

function profileRecord() {
  return { ...PROFILE_DEFAULTS, ...(S.profile || {}) };
}

function startProfileEdit() {
  S.profileDraft = { ...profileRecord(), pf: { ...S.pf } };
  S.profileEditing = true;
  render();
}

function cancelProfileEdit() {
  S.profileEditing = false;
  delete S.profileDraft;
  render();
}

function saveProfile(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  S.profile = {
    name: data.get('name').trim(),
    email: data.get('email').trim(),
    phone: data.get('phone').trim(),
    emergencyName: data.get('emergencyName').trim(),
    emergencyRelation: data.get('emergencyRelation').trim(),
    emergencyPhone: data.get('emergencyPhone').trim()
  };
  S.pf = { ...S.profileDraft.pf };
  S.profileEditing = false;
  delete S.profileDraft;
  render();
  toast('บันทึกข้อมูลตัวอย่างไว้ในแท็บนี้แล้ว');
}

Object.assign(V, {
  profile() {
    const consentOptions = [
      ['a', 'บริการสุขภาพทางไกล', 'รับบริการปรึกษาออนไลน์ผ่าน MindCare'],
      ['b', 'การใช้ข้อมูลสุขภาพ', 'ใช้ข้อมูลเพื่อการดูแลและพัฒนาบริการ'],
      ['c', 'การแจ้งเตือน', 'รับการแจ้งเตือนผ่านแอปและอีเมล'],
      ['d', 'การยืนยันตัวตน 2 ขั้นตอน', 'ขอรหัส OTP เมื่อเข้าสู่ระบบ']
    ];
    const data = S.profileEditing
      ? { ...profileRecord(), ...S.profileDraft }
      : profileRecord();
    const consentState = S.profileEditing ? S.profileDraft.pf : S.pf;
    const toggle = ([key, label, description]) => `<div class="profile-setting">
      <div class="f1"><b>${label}</b><p class="m">${description}</p></div>
      <button type="button" class="tg2 ${consentState[key] ? 'on' : ''}" role="switch" aria-checked="${Boolean(consentState[key])}" aria-label="${label}" onclick="S.profileDraft.pf.${key}=!S.profileDraft.pf.${key};render()"></button>
    </div>`;

    if (S.profileEditing) {
      return `<h1>โปรไฟล์ของฉัน</h1>
        <p class="sub">แก้ไขข้อมูลส่วนตัวและผู้ติดต่อฉุกเฉิน</p>
        <p class="sub profile-demo-note">ข้อมูลนี้เป็นตัวอย่าง การบันทึกจะอยู่ในแท็บนี้เท่านั้น และไม่ส่งไปยังบริการจริง</p>
        <form class="profile-edit-form" onsubmit="saveProfile(event)">
          <section class="card profile-card">
            <h2 class="profile-section-title">ข้อมูลส่วนตัว</h2>
            <div class="profile-hn-readonly"><span>HN</span><b>${escapeHtml(data.hn)}</b><small>รหัสผู้รับบริการตัวอย่าง · แก้ไขไม่ได้</small></div>
            <label for="profile-name">ชื่อ-นามสกุล</label>
            <input id="profile-name" name="name" autocomplete="name" required value="${escapeHtml(data.name)}">
            <label for="profile-email">อีเมล</label>
            <input id="profile-email" name="email" type="email" autocomplete="email" required value="${escapeHtml(data.email)}">
            <label for="profile-phone">เบอร์โทรศัพท์</label>
            <input id="profile-phone" name="phone" type="tel" autocomplete="tel" required value="${escapeHtml(data.phone)}" style="margin-bottom:0">
          </section>
          <section class="card">
            <h2>ผู้ติดต่อฉุกเฉิน</h2>
            <label for="emergency-name">ชื่อผู้ติดต่อ</label>
            <input id="emergency-name" name="emergencyName" autocomplete="off" required value="${escapeHtml(data.emergencyName)}">
            <label for="emergency-relation">ความสัมพันธ์</label>
            <input id="emergency-relation" name="emergencyRelation" required value="${escapeHtml(data.emergencyRelation)}">
            <label for="emergency-phone">เบอร์โทรศัพท์</label>
            <input id="emergency-phone" name="emergencyPhone" type="tel" autocomplete="off" required value="${escapeHtml(data.emergencyPhone)}" style="margin-bottom:0">
          </section>
          <section class="card">
            <h2>ความเป็นส่วนตัวและการตั้งค่า</h2>
            ${consentOptions.map(toggle).join('')}
          </section>
          <div class="bt profile-edit-actions">
            <button class="b ol" type="button" onclick="cancelProfileEdit()">ยกเลิก</button>
            <button class="b pr" type="submit">บันทึกข้อมูลตัวอย่าง</button>
          </div>
        </form>
        <button class="b dg profile-logout" type="button" onclick="go('login',1)">ออกจากระบบ</button>`;
    }

    return `<h1>โปรไฟล์ของฉัน</h1>
      <p class="sub">ข้อมูลบัญชีและการตั้งค่าของคุณ</p>
      <section class="card profile-card">
        <div class="profile-identity">
          <div class="av profile-avatar" aria-hidden="true">👩</div>
          <div><h2>${escapeHtml(data.name)}</h2><p class="m">สมาชิก MindCare</p></div>
        </div>
        <h2 class="profile-section-title">ข้อมูลส่วนตัว</h2>
        <dl class="profile-summary-list">
          <div><dt>HN · หมายเลขผู้รับบริการ</dt><dd>${escapeHtml(data.hn)}</dd></div>
          <div><dt>อีเมล</dt><dd>${escapeHtml(data.email)}</dd></div>
          <div><dt>เบอร์โทรศัพท์</dt><dd>${escapeHtml(data.phone)}</dd></div>
        </dl>
      </section>
      <section class="card profile-checkin-card">
        <div class="row sp"><div><h2>QR code สำหรับเช็กอิน</h2><p class="m">แสดงรหัสนี้ที่จุดลงทะเบียน</p></div><span class="tg wait">ตัวอย่าง</span></div>
        <div class="profile-qr-wrap"><img src="assets/checkin-demo.svg" width="192" height="192" alt="QR code สำหรับเช็กอินด้วย HN ${escapeHtml(data.hn)}"></div>
        <p class="profile-checkin-hn">HN ${escapeHtml(data.hn)}</p>
        <p class="m profile-checkin-note">HN และ QR code นี้เป็นข้อมูลจำลอง ใช้เช็กอินที่คลินิกจริงไม่ได้</p>
      </section>
      <section class="card">
        <div class="row sp"><div><h2>ผู้ติดต่อฉุกเฉิน</h2><p class="m">ใช้ติดต่อเมื่อจำเป็น</p></div><span class="ic" aria-hidden="true">☎</span></div>
        <div class="profile-contact"><b>${escapeHtml(data.emergencyName)}</b><span class="m">${escapeHtml(data.emergencyRelation)} · ${escapeHtml(data.emergencyPhone)}</span></div>
      </section>
      <section class="card">
        <h2>ความเป็นส่วนตัวและการตั้งค่า</h2>
        ${consentOptions.map(([key, label]) => `<div class="profile-setting"><div class="f1"><b>${label}</b></div><span class="profile-state ${S.pf[key] ? 'is-enabled' : ''}">${S.pf[key] ? 'เปิด' : 'ปิด'}</span></div>`).join('')}
      </section>
      <p class="sub profile-demo-note">ข้อมูลในหน้านี้เป็นตัวอย่าง การบันทึกจะอยู่ในแท็บนี้เท่านั้น</p>
      <button class="b pr" type="button" onclick="startProfileEdit()">แก้ไขข้อมูล</button>
      <button class="b dg profile-logout" type="button" onclick="go('login',1)">ออกจากระบบ</button>`;
  }
});
