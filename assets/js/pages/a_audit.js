// Filterable and downloadable audit trail for the admin demo.
const AUDIT_MONTHS={'ม.ค.':'01','ก.พ.':'02','มี.ค.':'03','เม.ย.':'04','พ.ค.':'05','มิ.ย.':'06','ก.ค.':'07','ส.ค.':'08','ก.ย.':'09','ต.ค.':'10','พ.ย.':'11','ธ.ค.':'12'};
function auditDateKey(value){const match=value.match(/^(\d{1,2})\s+([^ ]+)\s+(\d{4})/);if(!match)return '';return `${Number(match[3])-543}-${AUDIT_MONTHS[match[2]]||'01'}-${String(match[1]).padStart(2,'0')}`}
function filteredAuditRows(){
  const query=(S.auditQuery||'').trim().toLocaleLowerCase();
  return S.AU.map((entry,index)=>[entry,index]).filter(([entry])=>{
    const date=auditDateKey(entry[0]);
    const actor='จิตตาภา วงศ์สกุล admin@mindcare.com';
    return (!S.auditFrom||date>=S.auditFrom)&&(!S.auditTo||date<=S.auditTo)&&(S.ar==='ทั้งหมด'||(S.ar==='สำเร็จ')===(entry[5]==='ok'))&&(!S.auditActor||actor.toLocaleLowerCase().includes(S.auditActor.toLocaleLowerCase()))&&`${entry[0]} ${entry[1]} ${entry[2]} ${entry[3]} ${entry[4]} ${actor}`.toLocaleLowerCase().includes(query);
  });
}
Object.assign(V, {
  a_audit(){
    const rows=filteredAuditRows();
    return `<div class="admin-page">
      <section class="admin-page-intro"><div><p class="admin-eyebrow">ความโปร่งใสและการตรวจสอบ</p><p>ตรวจสอบเหตุการณ์การใช้งานระบบและผลลัพธ์</p></div><button type="button" class="b o" onclick="downloadAuditCsv()">↓ ส่งออก CSV</button></section>
      <section class="card admin-toolbar" aria-label="ตัวกรอง Audit Log"><div><label for="audit-search">ค้นหากิจกรรม</label><input id="audit-search" type="search" value="${escapeHtml(S.auditQuery||'')}" placeholder="เหตุการณ์ เป้าหมาย อุปกรณ์ หรือผู้กระทำ" oninput="S.auditQuery=this.value;filterAuditLog()"></div><div><label for="audit-from">ตั้งแต่วันที่</label><input id="audit-from" type="date" value="${S.auditFrom||''}" onchange="S.auditFrom=this.value;render()"></div><div><label for="audit-to">ถึงวันที่</label><input id="audit-to" type="date" value="${S.auditTo||''}" onchange="S.auditTo=this.value;render()"></div><div><label for="audit-result">ผลลัพธ์</label><select id="audit-result" onchange="S.ar=this.value;render()">${['ทั้งหมด','สำเร็จ','ล้มเหลว'].map(status=>`<option ${S.ar===status?'selected':''}>${status}</option>`).join('')}</select></div><div class="admin-toolbar-actions"><button type="button" class="b o" onclick="resetAuditFilters()">ล้างตัวกรอง</button></div></section>
      <p class="admin-audit-note">Audit Log ตัวอย่าง · ไม่รวมเนื้อหาการปรึกษาหรือข้อมูลสุขภาพของผู้รับบริการ</p>
      <section class="card admin-table-card"><div class="wrap"><table class="tb"><thead><tr><th scope="col">เวลา</th><th scope="col">ผู้กระทำ</th><th scope="col">กิจกรรม</th><th scope="col">เป้าหมาย</th><th scope="col">อุปกรณ์</th><th scope="col">ผลลัพธ์</th></tr></thead><tbody>${rows.map(([entry])=>`<tr><td class="m">${escapeHtml(entry[0])}</td><td><div class="admin-audit-actor"><b>จิตตาภา ว.</b><span class="m">admin@mindcare.com</span></div></td><td><b>${escapeHtml(entry[1])}</b><div class="m">${escapeHtml(entry[2])}</div></td><td>${escapeHtml(entry[3])}</td><td class="m">${escapeHtml(entry[4])}</td><td>${tag(entry[5]==='ok'?'ok':'rd',entry[5]==='ok'?'สำเร็จ':'ล้มเหลว')}</td></tr>`).join('')||'<tr><td class="admin-empty" colspan="6">ไม่พบกิจกรรมที่ตรงกับตัวกรอง</td></tr>'}</tbody></table></div><p class="m admin-table-count" aria-live="polite">แสดง ${rows.length} จาก ${S.AU.length} รายการ</p></section>
    </div>`;
  }
});
function filterAuditLog(){
  const rows=filteredAuditRows(),body=document.querySelector('.admin-table-card tbody');
  if(!body)return;
  body.innerHTML=rows.map(([entry])=>`<tr><td class="m">${escapeHtml(entry[0])}</td><td><div class="admin-audit-actor"><b>จิตตาภา ว.</b><span class="m">admin@mindcare.com</span></div></td><td><b>${escapeHtml(entry[1])}</b><div class="m">${escapeHtml(entry[2])}</div></td><td>${escapeHtml(entry[3])}</td><td class="m">${escapeHtml(entry[4])}</td><td>${tag(entry[5]==='ok'?'ok':'rd',entry[5]==='ok'?'สำเร็จ':'ล้มเหลว')}</td></tr>`).join('')||'<tr><td class="admin-empty" colspan="6">ไม่พบกิจกรรมที่ตรงกับตัวกรอง</td></tr>';
  const count=document.querySelector('.admin-table-count');if(count)count.textContent=`แสดง ${rows.length} จาก ${S.AU.length} รายการ`;
}
function resetAuditFilters(){S.auditQuery='';S.auditFrom='';S.auditTo='';S.ar='ทั้งหมด';S.auditActor='';render()}
function downloadAuditCsv(){
  const rows=filteredAuditRows();
  const csv=[['เวลา','ผู้กระทำ','อีเมล','กิจกรรม','รายละเอียด','เป้าหมาย','อุปกรณ์','ผลลัพธ์'],...rows.map(([entry])=>[entry[0],'จิตตาภา วงศ์สกุล','admin@mindcare.com',entry[1],entry[2],entry[3],entry[4],entry[5]==='ok'?'สำเร็จ':'ล้มเหลว'])].map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(',')).join('\r\n');
  const blob=new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='mindcare-audit-demo.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(`ส่งออก ${rows.length} รายการตัวอย่างแล้ว`);
}
