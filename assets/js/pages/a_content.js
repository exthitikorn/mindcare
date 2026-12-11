// Review and publishing tools for demo learning content.
const ADMIN_CONTENT_TYPES=['ทั้งหมด','บทความ','วิดีโอ','แบบฝึกหัด'];
Object.assign(V, {
  a_content(){
    const rows=adminContentMatches();
    const reviewCount=S.C.filter(item=>item[3]==='รอตรวจสอบ').length;
    return `<div class="admin-page">
      <section class="admin-page-intro"><div><p class="admin-eyebrow">คลังความรู้</p><h2>ตรวจสอบและเผยแพร่เนื้อหา</h2><p>ทบทวนสื่อก่อนเผยแพร่ให้ผู้รับบริการ</p></div><button type="button" class="b" onclick="S.addContent=!S.addContent;render()">${S.addContent?'ปิดฟอร์ม':'＋ เพิ่มเนื้อหาตัวอย่าง'}</button></section>
      <section class="admin-metrics" aria-label="สรุปคลังเนื้อหา"><article class="card admin-metric"><span class="admin-metric-icon">📚</span><span class="admin-metric-copy"><span>เนื้อหาทั้งหมด</span><strong>${S.C.length}</strong><small>ทุกหมวดหมู่</small></span></article><article class="card admin-metric"><span class="admin-metric-icon">🔍</span><span class="admin-metric-copy"><span>รอตรวจสอบ</span><strong>${reviewCount}</strong><small>ต้องพิจารณาอนุมัติ</small></span></article></section>
      ${S.addContent?`<form class="card admin-form admin-form-card" onsubmit="event.preventDefault();addAdminContent()"><div><label for="content-title">ชื่อเนื้อหา</label><input id="content-title" required maxlength="140" placeholder="เช่น แบบฝึกหายใจคลายกังวล"></div><div><label for="content-type">ประเภท</label><select id="content-type">${ADMIN_CONTENT_TYPES.slice(1).map(type=>`<option>${type}</option>`).join('')}</select></div><div><label for="content-category">หมวดหมู่</label><input id="content-category" required maxlength="60" placeholder="เช่น การจัดการความเครียด"></div><div class="admin-form-actions"><button type="button" class="b o" onclick="S.addContent=false;render()">ยกเลิก</button><button class="b" type="submit">บันทึกฉบับร่าง</button></div></form>`:''}
      <section class="card"><div class="tabs" role="group" aria-label="กรองประเภทเนื้อหา">${ADMIN_CONTENT_TYPES.map(type=>`<button type="button" aria-pressed="${S.ct===type}" class="${S.ct===type?'on':''}" onclick="S.ct='${type}';render()">${type}</button>`).join('')}</div><div class="admin-content-filters"><div><label for="content-search">ค้นหาเนื้อหา</label><input id="content-search" type="search" value="${escapeHtml(S.contentQuery||'')}" placeholder="ชื่อหรือหมวดหมู่" oninput="S.contentQuery=this.value;filterAdminContent()"></div><div><label for="content-status">สถานะตรวจสอบ</label><select id="content-status" onchange="S.cs=this.value;render()">${['ทั้งหมด','รอตรวจสอบ','อนุมัติแล้ว','ฉบับร่าง'].map(status=>`<option ${S.cs===status?'selected':''}>${status}</option>`).join('')}</select></div></div><div class="admin-table-card"><div class="wrap"><table class="tb"><thead><tr><th scope="col">เนื้อหา</th><th scope="col">ประเภท</th><th scope="col">หมวดหมู่</th><th scope="col">ผู้เขียน</th><th scope="col">ตรวจสอบ</th><th scope="col">เผยแพร่</th><th scope="col">จัดการ</th></tr></thead><tbody>${adminContentTableRows(rows)}</tbody></table></div></div><p class="m admin-content-count" style="margin-top:10px" aria-live="polite">แสดง ${rows.length} จาก ${S.C.length} รายการ · ข้อมูลจำลอง</p></section>
      ${Number.isInteger(S.previewContent)&&S.C[S.previewContent]?`<section class="card"><div class="row sp"><div><p class="admin-eyebrow">ตัวอย่างเนื้อหา</p><h2>${escapeHtml(S.C[S.previewContent][0])}</h2><p class="m">${escapeHtml(S.C[S.previewContent][1])} · ${escapeHtml(S.C[S.previewContent][2])}</p></div><button type="button" class="b o" onclick="S.previewContent=null;render()">ปิดตัวอย่าง</button></div><p class="admin-audit-note">หน้าตัวอย่างนี้แสดงเฉพาะข้อมูลประกอบในเดโม ไม่มีเนื้อหาจริงแนบอยู่</p></section>`:''}
    </div>`;
  }
});

function filterAdminContent(){
  const body=document.querySelector('.admin-table-card tbody');
  if(!body)return;
  const rows=adminContentMatches();body.innerHTML=adminContentTableRows(rows);
  const count=document.querySelector('.admin-content-count');
  if(count)count.textContent=`แสดง ${rows.length} จาก ${S.C.length} รายการ · ข้อมูลจำลอง`;
}
function adminContentMatches(){
  const query=(S.contentQuery||'').trim().toLocaleLowerCase();
  return S.C.map((item,index)=>[item,index]).filter(([item])=>(S.ct==='ทั้งหมด'||item[1]===S.ct)&&(S.cs==='ทั้งหมด'||item[3]===S.cs)&&`${item[0]} ${item[1]} ${item[2]} ${item[3]} ${item[4]}`.toLocaleLowerCase().includes(query));
}
function adminContentTableRows(rows){
  return rows.map(([item,index])=>`<tr><td><div class="row"><span class="av" aria-hidden="true">${escapeHtml(item[6])}</span><b>${escapeHtml(item[0])}</b></div></td><td>${escapeHtml(item[1])}</td><td>${tag('bl',escapeHtml(item[2]))}</td><td>จิตตาภา ว.</td><td>${tag(item[3]==='รอตรวจสอบ'?'pu':item[3]==='อนุมัติแล้ว'?'ok':'gy',escapeHtml(item[3]))}</td><td>${tag(item[4]==='เผยแพร่แล้ว'?'ok':'wt',escapeHtml(item[4]))}</td><td><div class="admin-inline-actions">${item[3]==='รอตรวจสอบ'?`<button type="button" class="b s" onclick="setAdminContentStatus(${index},'อนุมัติแล้ว')">อนุมัติ</button>`:item[3]==='อนุมัติแล้ว'&&item[4]!=='เผยแพร่แล้ว'?`<button type="button" class="b o s" onclick="publishAdminContent(${index})">เผยแพร่</button>`:''}<button type="button" class="b o s" onclick="previewAdminContent(${index})">ดูตัวอย่าง</button></div></td></tr>`).join('')||'<tr><td class="admin-empty" colspan="7">ไม่พบเนื้อหาที่ตรงกับตัวกรอง</td></tr>';
}
function setAdminContentStatus(index,status){if(!S.C[index])return;S.C[index][3]=status;saveDemoState();toast('อัปเดตสถานะการตรวจสอบแล้ว');render()}
function publishAdminContent(index){if(!S.C[index]||S.C[index][3]!=='อนุมัติแล้ว')return;S.C[index][4]='เผยแพร่แล้ว';saveDemoState();toast('เผยแพร่เนื้อหาตัวอย่างแล้ว');render()}
function previewAdminContent(index){S.previewContent=index;render()}
function addAdminContent(){
  const title=document.querySelector('#content-title'),category=document.querySelector('#content-category');
  if(!title.value.trim())return fieldError(title,'กรุณากรอกชื่อเนื้อหา');
  if(!category.value.trim())return fieldError(category,'กรุณากรอกหมวดหมู่');
  const date=new Intl.DateTimeFormat('th-TH',{day:'numeric',month:'short',year:'numeric'}).format(new Date());
  S.C.unshift([title.value.trim(),document.querySelector('#content-type').value,category.value.trim(),'ฉบับร่าง','ยังไม่เผยแพร่',date,'📝']);
  S.addContent=false;S.ct='ทั้งหมด';S.cs='ทั้งหมด';saveDemoState();toast('บันทึกฉบับร่างตัวอย่างแล้ว');render();
}
