// Admin overview. Page actions use the shared navigation and demo state.
Object.assign(V, {
  a_home(){
    const pending=S.C.filter(item=>item[3]==='รอตรวจสอบ').length;
    const suspended=S.U.filter(user=>user[5]!=='ใช้งาน').length;
    const active=S.U.length-suspended;
    const metrics=[
      ['👥','ผู้ใช้งานทั้งหมด',S.U.length,`${active} บัญชีกำลังใช้งาน`,'a_users'],
      ['⛔','บัญชีระงับ',suspended,'ตรวจสอบสถานะบัญชี','a_users'],
      ['🛡️','บทบาทในระบบ',4,'ตรวจสอบสิทธิ์การเข้าถึง','a_roles'],
      ['📚','เนื้อหารอตรวจ',pending,'รายการที่ต้องดำเนินการ','a_content']
    ];
    const shortcuts=[['➕','เพิ่มผู้ใช้งาน','a_users','S.addU=1;'],['🛡️','จัดการสิทธิ์','a_roles',''],['📚','ตรวจเนื้อหา','a_content',''],['📋','เปิด Audit Log','a_audit','']];
    return `<div class="admin-page">
      <section class="admin-page-intro"><div><p class="admin-eyebrow">ADMIN CONSOLE</p><h2>ภาพรวมระบบ</h2><p>ติดตามบัญชีผู้ใช้งาน เนื้อหา และกิจกรรมสำคัญ</p></div><span class="t gy">ข้อมูลตัวอย่าง</span></section>
      <section class="admin-metrics" aria-label="สรุปข้อมูลระบบ">${metrics.map(([icon,label,value,caption,screen])=>`<button type="button" class="card admin-metric" onclick="go('${screen}')"><span class="admin-metric-icon" aria-hidden="true">${icon}</span><span class="admin-metric-copy"><span>${label}</span><strong>${value}</strong><small>${caption}</small></span></button>`).join('')}</section>
      <div class="admin-grid">
        <section class="card admin-panel"><h2>กิจกรรมล่าสุด</h2><div class="admin-activity">${S.AU.slice(0,5).map(item=>`<article class="admin-activity-row"><time class="admin-activity-time">${escapeHtml(item[0])}</time><div class="admin-activity-copy"><b>${escapeHtml(item[1])}</b><span>${escapeHtml(item[2])} · ${escapeHtml(item[3])}</span></div><span class="admin-status ${item[5]==='ok'?'ok':'rd'}">${item[5]==='ok'?'สำเร็จ':'ล้มเหลว'}</span></article>`).join('')}</div><button type="button" class="b o s" style="margin-top:12px" onclick="go('a_audit')">ดู Audit Log ทั้งหมด →</button></section>
        <section class="card admin-panel"><h2>ทางลัด</h2><div class="admin-shortcuts">${shortcuts.map(([icon,label,screen,action])=>`<button type="button" class="admin-shortcut" onclick="${action}go('${screen}')"><span aria-hidden="true">${icon}</span><b>${label}</b></button>`).join('')}</div><p class="admin-audit-note" style="margin-top:14px">ระบบนี้เป็นตัวอย่าง การจัดการบัญชี สิทธิ์ และ Audit Log ยังไม่เชื่อมต่อ backend จริง</p></section>
      </div>
    </div>`;
  }
});
