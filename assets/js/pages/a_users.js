// User administration view and local demo interactions.
Object.assign(V, {
  a_users(){
    const roles=['ทั้งหมด','ผู้ดูแลระบบ (Admin)','นักจิตวิทยา','ผู้ช่วยนักจิตวิทยา','แอดมินฝ่ายสนับสนุน'];
    const statuses=['ทั้งหมด','ใช้งาน','ระงับการใช้งาน'];
    return `<div class="admin-page">
      <section class="admin-page-intro"><div><p class="admin-eyebrow">การเข้าถึงระบบ</p><p>ค้นหา เพิ่ม และจัดการสถานะบัญชีในระบบ</p></div><button type="button" class="b" onclick="S.addU=!S.addU;render()">${S.addU?'ปิดฟอร์ม':'＋ เพิ่มผู้ใช้งาน'}</button></section>
      ${S.addU?`<form class="card admin-form admin-form-card" id="admin-user-form" onsubmit="event.preventDefault();addUser()"><div><label for="nn">ชื่อ-นามสกุล</label><input id="nn" name="name" autocomplete="name" required maxlength="120"></div><div><label for="ne">อีเมล</label><input id="ne" name="email" type="email" autocomplete="email" required maxlength="160"></div><div><label for="nr">บทบาท</label><select id="nr" name="role">${roles.slice(1).map(role=>`<option>${role}</option>`).join('')}</select></div><div><label for="nb">สาขา</label><select id="nb" name="branch"><option>กรุงเทพ</option><option>เชียงใหม่</option><option>ภูเก็ต</option></select></div><div class="admin-form-actions"><button class="b o" type="button" onclick="S.addU=0;render()">ยกเลิก</button><button class="b" type="submit">บันทึกบัญชีตัวอย่าง</button></div></form>`:''}
      <section class="card admin-toolbar" aria-label="ค้นหาและกรองบัญชี"><div><label for="uq">ค้นหาบัญชี</label><input id="uq" type="search" placeholder="ชื่อ อีเมล หรือรหัสพนักงาน" value="${escapeHtml(S.uq)}" oninput="S.uq=this.value;urows()"></div><div><label for="user-role-filter">บทบาท</label><select id="user-role-filter" onchange="S.ur=this.value;urows()">${roles.map(role=>`<option ${S.ur===role?'selected':''}>${role}</option>`).join('')}</select></div><div><label for="user-status-filter">สถานะ</label><select id="user-status-filter" onchange="S.us=this.value;urows()">${statuses.map(status=>`<option ${S.us===status?'selected':''}>${status}</option>`).join('')}</select></div><div class="admin-toolbar-actions"><button type="button" class="b o" onclick="S.uq='';S.ur=S.us='ทั้งหมด';render()">ล้างตัวกรอง</button></div></section>
      <section class="card admin-table-card"><div class="wrap"><table class="tb"><thead><tr><th scope="col">ผู้ใช้งาน</th><th scope="col">บทบาท</th><th scope="col">สาขา</th><th scope="col">สถานะ</th><th scope="col">เข้าสู่ระบบล่าสุด</th><th scope="col">จัดการ</th></tr></thead><tbody id="ub"></tbody></table></div><p class="m admin-table-count" id="uc" aria-live="polite"></p></section>
      <p class="admin-audit-note">การเพิ่มบัญชีและการเปลี่ยนสถานะเป็นข้อมูลจำลอง ไม่มีการส่งอีเมลหรือเปลี่ยนสิทธิ์จริง</p>
    </div>`;
  }
});

function urows(){
  const q=(S.uq||'').trim().toLocaleLowerCase();
  const matches=S.U.map((user,index)=>[user,index]).filter(([user])=>`${user[0]} ${user[1]} ${user[2]}`.toLocaleLowerCase().includes(q)&&(S.ur==='ทั้งหมด'||user[3]===S.ur)&&(S.us==='ทั้งหมด'||user[5]===S.us));
  const body=$('#ub');
  if(!body)return;
  body.innerHTML=matches.map(([user,index])=>`<tr><td><div class="row">${av(escapeHtml(user[7]))}<div><b>${escapeHtml(user[0])}</b><div class="m">${escapeHtml(user[1])}<br>รหัสพนักงาน: ${escapeHtml(user[2])}</div></div></div></td><td>${tag(user[3].includes('Admin')?'bl':'pu',escapeHtml(user[3]))}</td><td>${escapeHtml(user[4])}</td><td>${tag(user[5]==='ใช้งาน'?'ok':'rd',escapeHtml(user[5]))}</td><td class="m">${escapeHtml(user[6])}</td><td><div class="admin-inline-actions"><button type="button" class="b ${user[5]==='ใช้งาน'?'d':'o'} s" aria-label="${user[5]==='ใช้งาน'?'ระงับ':'เปิดใช้งาน'}บัญชี ${escapeHtml(user[0])}" onclick="toggleUserStatus(${index})">${user[5]==='ใช้งาน'?'ระงับ':'เปิดใช้งาน'}</button><button type="button" class="b o s" onclick="toast('จำลองการส่งลิงก์รีเซ็ตรหัสผ่าน')">รีเซ็ตรหัส</button></div></td></tr>`).join('')||'<tr><td class="admin-empty" colspan="6">ไม่พบบัญชีที่ตรงกับตัวกรอง</td></tr>';
  $('#uc').textContent=`แสดง ${matches.length} จาก ${S.U.length} บัญชี`;
}

function toggleUserStatus(index){
  const user=S.U[index];
  if(!user)return;
  user[5]=user[5]==='ใช้งาน'?'ระงับการใช้งาน':'ใช้งาน';
  saveDemoState();urows();toast(`เปลี่ยนสถานะบัญชีเป็น${user[5]}แล้ว`);
}

function addUser(){
  const name=$('#nn'),email=$('#ne'),n=name.value.trim(),e=email.value.trim();
  fieldError(name,'');fieldError(email,'');
  if(!n)return fieldError(name,'กรุณากรอกชื่อ-นามสกุล');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return fieldError(email,'กรุณากรอกอีเมลให้ถูกต้อง');
  if(S.U.some(user=>user[1].toLowerCase()===e.toLowerCase()))return fieldError(email,'มีอีเมลนี้ในระบบแล้ว');
  S.U.unshift([n,e,'DEMO-'+Date.now(),$('#nr').value,$('#nb').value,'ใช้งาน','-','👤']);
  S.addU=0;saveDemoState();toast('เพิ่มบัญชีตัวอย่างแล้ว');render();
}

function afterRender(){urows()}
