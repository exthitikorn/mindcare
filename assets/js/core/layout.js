function demoNotice(){return "<p class=\"demo-banner\" role=\"note\">ระบบตัวอย่าง · ข้อมูลสมมติ · Login, OTP, การบันทึก และวิดีโอคอลเป็นการจำลอง · ไม่มี backend หรือการยืนยันสิทธิ์จริง</p>"}
function render(){clearInterval(ti);const s=S.scr;if(s=='login'||s=='otp'){$('#app').innerHTML=demoNotice()+V[s]();if(s=='otp')otpTimer();prepareScreen();return}
 const t=TT[s]||['',''];
 $('#app').innerHTML=`${demoNotice()}<div class="sh"><aside id="sb" aria-label="เมนูหลัก"><div class="sidebar-brand"><div class="lg" style="width:120px;height:64px"></div></div><nav class="sidebar-nav">${getRoleNavigation().map(n=>`<button type="button" class="nv ${OF[s]==n[0]?'on':''}" ${OF[s]==n[0]?'aria-current="page"':''} onclick="${n[0]=='sched'?"S.tab='cal';":''}go('${n[0]}')"><span class="nav-icon" aria-hidden="true">${n[1]}</span><span>${n[2]}</span></button>`).join('')}</nav><div class="sidebar-actions"><button type="button" class="nv" onclick="go('login')">ออกจากระบบ</button></div></aside><div class="workspace"><header class="app-navbar"><div class="navbar-location"><span class="navbar-brand">MindCare</span><span class="navbar-divider" aria-hidden="true">/</span><span>${getRoleNavigation().find(n=>n[0]==OF[s])?.[2] || 'พื้นที่ทำงาน'}</span></div>${S.role === 'admin' ? `<div class="me"><div class="navbar-user"><b>จิตตาภา วงศ์สกุล</b><span class="m">ผู้ดูแลระบบ</span></div>${av('👩‍⚕️')}</div>` : `<details class="profile-switch"><summary class="profile-trigger" aria-label="เปิดเมนูโปรไฟล์และเปลี่ยนบทบาท"><span class="navbar-user"><b>จิตตาภา วงศ์สกุล</b><span class="m">${S.staffRole === 'counter' ? 'เจ้าหน้าที่เคาน์เตอร์' : 'นักจิตวิทยาคลินิก'} · สาขา กรุงเทพ</span></span>${av('👩‍⚕️')}</summary><div class="profile-switch-panel"><label for="staff-role">เปลี่ยนบทบาท (เดโม)</label><select id="staff-role" onchange="switchStaffRole(this.value)"><option value="psychologist" ${S.staffRole !== 'counter' ? 'selected' : ''}>นักจิตวิทยา</option><option value="counter" ${S.staffRole === 'counter' ? 'selected' : ''}>เจ้าหน้าที่เคาน์เตอร์</option></select><p class="m">สลับมุมมองจำลอง</p></div></details>`}</header><main id="mainw">${s === 'home' ? '' : `<div class="top"><div><h1>${t[0]}</h1><div class="sub">${t[1]}</div></div></div>`}${V[s]()}</main></div></div>`;

 prepareScreen();
 if (typeof afterRender === "function") afterRender();
 if(s=='room')ti=setInterval(()=>{S.sec++;const e=$('#tm');if(e)e.textContent=String(Math.floor(S.sec/60)).padStart(2,'0')+':'+String(S.sec%60).padStart(2,'0')},1000)}











// Demo navigation only; real authorization belongs on the server.
function getRoleNavigation() {
  if (S.role === 'admin') return ANAV;
  const allowed = S.staffRole === 'counter'
    ? ['home', 'sched', 'clients', 'msgs', 'report']
    : ['home', 'sched', 'clients', 'assess', 'plan', 'msgs'];
  return NAV.filter(item => allowed.includes(item[0]));
}
