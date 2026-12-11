// Permission matrix for the admin demo.
const ADMIN_ROLES=[['ผู้ดูแลระบบ',2,'#e4f7fa'],['นักจิตวิทยา',8,'#fff3e8'],['เจ้าหน้าที่แอดมิน',6,'#f1edff'],['ผู้ใช้ทั่วไป',0,'#eaf8ef']];
const ADMIN_PERMISSION_HINTS={
  'จัดการบัญชีผู้ใช้งาน':'เพิ่ม แก้ไข และเปลี่ยนสถานะบัญชี','กำหนดบทบาทและสิทธิ์':'กำหนดการเข้าถึงตามหน้าที่','ดูข้อมูลโปรไฟล์ผู้ใช้':'ดูรายละเอียดบัญชีผู้ใช้งาน','ดู Audit Log':'ตรวจสอบประวัติการใช้งาน',
  'ดูปฏิทินนัดหมาย':'ดูตารางนัดหมาย','จัดการนัดหมาย':'สร้างหรือเปลี่ยนแปลงนัดหมาย','ดูข้อมูลนัดหมายทั้งหมด':'ดูนัดหมายทุกสาขา','สร้างห้องปรึกษา':'เตรียมห้องปรึกษาออนไลน์','เข้าห้องปรึกษา':'เข้าร่วมการปรึกษาออนไลน์',
  'ดูประวัติผู้รับบริการ':'เปิดข้อมูลและประวัติการดูแล','สร้าง/แก้ไขบันทึก':'จัดทำบันทึกการปรึกษา','ส่งออกข้อมูล':'ดาวน์โหลดข้อมูลจากระบบ'
};
Object.assign(V, {
  a_roles(){
    const saved=S.MSaved||PR0;
    const changed=JSON.stringify(S.M)!==JSON.stringify(saved);
    return `<div class="admin-page">
      <section class="admin-page-intro"><div><p class="admin-eyebrow">การควบคุมการเข้าถึง</p><h2>ตั้งค่าสิทธิ์</h2><p>กำหนดสิทธิ์ให้เหมาะกับหน้าที่ และตรวจสอบการเปลี่ยนแปลงก่อนบันทึก</p></div><span class="t ${changed?'wt':'gy'}">${changed?'มีการแก้ไขที่ยังไม่บันทึก':'สิทธิ์ตัวอย่าง'}</span></section>
      <section class="admin-role-cards" aria-label="จำนวนผู้ใช้ในแต่ละบทบาท">${ADMIN_ROLES.map(([name,count,color])=>`<article class="card admin-role-card"><span class="admin-role-icon" style="background:${color}" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="../assets/icons/lucide/sprite.svg#user-round"></use></svg></span><div><b>${name}</b><span class="m">${count} บัญชี</span></div></article>`).join('')}</section>
      <section class="card"><div class="admin-page-intro"><div><h2>กำหนดสิทธิ์ตามบทบาท</h2><p>เลือกช่องเพื่อปรับสิทธิ์ ตรวจทานรายการที่เปลี่ยน แล้วบันทึก</p></div><span class="t bl">${S.M.reduce((sum,group)=>sum+group[1].length,0)} รายการสิทธิ์</span></div>
        <div class="admin-permission-legend"><span><b class="is-allowed">✓</b> อนุญาต</span><span><b>—</b> ไม่มีสิทธิ์</span><span><b class="is-locked">ล็อก</b> แก้ไขไม่ได้</span></div>
        <div class="admin-permission-wrap" tabindex="0" aria-label="ตารางสิทธิ์ เลื่อนแนวนอนได้"><table class="tb admin-permission-table"><thead><tr><th scope="col">สิทธิ์และการทำงาน</th>${ADMIN_ROLES.map(([name,count],index)=>`<th scope="col"><span>${name}${index===0?' · ล็อก':''}</span><small>${count} บัญชี</small></th>`).join('')}</tr></thead><tbody>${adminPermissionRows()}</tbody></table></div>
        <div class="admin-permission-actions"><p class="m">หลักการ: ให้สิทธิ์เท่าที่จำเป็น · ข้อมูลการเปลี่ยนแปลงเป็นตัวอย่าง</p><div class="admin-inline-actions"><button type="button" class="b o" onclick="resetPermissionChanges()" ${changed?'':'disabled'}>ยกเลิกการแก้ไข</button><button type="button" class="b" onclick="savePermissionChanges()" ${changed?'':'disabled'}>บันทึกการเปลี่ยนแปลง</button></div></div>
      </section>
    </div>`;
  }
});

function adminPermissionRows(){
  return S.M.map((group,groupIndex)=>{
    const permissions=group[1].map((permission,permissionIndex)=>{
      const roles=permission[1].map((allowed,roleIndex)=>`<td><button type="button" class="admin-permission-toggle ${allowed?'is-allowed':''} ${roleIndex===0?'is-locked':''}" data-permission="${groupIndex}-${permissionIndex}-${roleIndex}" aria-label="${escapeHtml(permission[0])} สำหรับ${ADMIN_ROLES[roleIndex][0]}" aria-pressed="${Boolean(allowed)}" ${roleIndex===0?'disabled title="สิทธิ์ผู้ดูแลระบบถูกล็อก"':'title="คลิกเพื่อเปลี่ยนสิทธิ์"'} onclick="togglePermission(${groupIndex},${permissionIndex},${roleIndex})">${allowed?'✓':'—'}</button></td>`).join('');
      return `<tr><th scope="row"><span class="admin-permission-name">${escapeHtml(permission[0])}</span><small>${escapeHtml(ADMIN_PERMISSION_HINTS[permission[0]]||'')}</small></th>${roles}</tr>`;
    }).join('');
    return `<tr class="admin-category-row"><td colspan="5">${escapeHtml(group[0])}</td></tr>${permissions}`;
  }).join('');
}

function togglePermission(groupIndex,permissionIndex,roleIndex){
  if(roleIndex===0)return;
  const current=S.M[groupIndex]?.[1]?.[permissionIndex]?.[1];
  if(!current)return;
  current[roleIndex]=!current[roleIndex];
  const button=document.querySelector(`[data-permission="${groupIndex}-${permissionIndex}-${roleIndex}"]`);
  button?.setAttribute('aria-pressed',String(current[roleIndex]));
  if(button){button.textContent=current[roleIndex]?'✓':'—';button.classList.toggle('is-allowed',current[roleIndex]);}
  const changed=JSON.stringify(S.M)!==JSON.stringify(S.MSaved||PR0);
  const badge=document.querySelector('.admin-page-intro>.t');
  if(badge){badge.className=`t ${changed?'wt':'gy'}`;badge.textContent=changed?'มีการแก้ไขที่ยังไม่บันทึก':'สิทธิ์ตัวอย่าง';}
  document.querySelectorAll('.admin-permission-actions button').forEach(action=>action.disabled=!changed);
}
function resetPermissionChanges(){S.M=JSON.parse(JSON.stringify(S.MSaved||PR0));render();toast('ยกเลิกการแก้ไขสิทธิ์แล้ว')}
function savePermissionChanges(){S.MSaved=JSON.parse(JSON.stringify(S.M));saveDemoState();render();toast('บันทึกสิทธิ์ตัวอย่างแล้ว')}
