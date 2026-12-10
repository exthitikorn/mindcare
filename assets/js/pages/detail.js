// Rendering and interactions for the detail screen.
Object.assign(V, {
  detail(){const p=P[S.cl];return `<p class=m style="cursor:pointer;margin-bottom:8px" onclick="go('clients')">← กลับ</p><div class="card row" style="gap:20px;flex-wrap:wrap">${av(p[2],1)}<div class=f1><h1>${escapeHtml(p[0])} ${tag('bl','ผู้รับบริการปัจจุบัน')}</h1><p class=m style="line-height:1.9">รหัส ${p[1]} · หญิง/ชาย · 081-234-5678<br>ผู้ดูแลหลัก: จิตตาภา วงศ์สกุล · สาขา กรุงเทพ · ติดตาม ${p[7]}</p></div><div><button class=b onclick="go('note')">📝 บันทึกผลให้คำปรึกษา</button></div></div><div class="g g3" style="margin-top:14px"><div class=card><h2>ความยินยอมและข้อตกลง</h2><p class=m style="line-height:2">✅ ยินยอมรับบริการทางจิตวิทยา<br>✅ ยินยอมให้เก็บ ใช้ และเปิดเผยข้อมูลส่วนบุคคล<br>✅ ยินยอมรับบริการผ่านสื่ออิเล็กทรอนิกส์</p></div><div class=card><h2>สรุปโน้ตล่าสุด</h2><p class=m>ผู้รับบริการมีความกังวลเรื่องการทำงานและคุณค่าตนเอง สัมพันธ์กับความเครียดสะสม เริ่มฝึกเทคนิคผ่อนคลายความคิด และวางแผนกิจกรรมดูแลตนเอง</p></div><div class=card><h2>ประเด็นที่ต้องติดตาม</h2><p class=m style="line-height:2">• ความกังวลเรื่องประสิทธิภาพการทำงาน<br>• รูปแบบการนอนและพฤติกรรมก่อนนอน<br>• การฝึกจัดการความคิดอัตโนมัติ</p><button class="b o w" style="margin-top:8px" onclick="go('note')">+ บันทึกโน้ตใหม่</button></div></div><div class=card><h2>ประวัติการนัดหมาย</h2>${[['14 พ.ค.','นัดหมาย','ครั้งถัดไป (Telehealth)','bl'],['30 เม.ย.','เข้ารับบริการแล้ว','ครั้งที่ 5 (Telehealth)','ok'],['16 เม.ย.','เข้ารับบริการแล้ว','ครั้งที่ 4 (In-person)','ok'],['02 เม.ย.','เข้ารับบริการแล้ว','ครั้งที่ 3 (Telehealth)','ok']].map(r=>`<div class=tl><b>${r[0]}</b>${tag(r[3],r[1])}<span class=f1>${r[2]}</span><button class="b o s" onclick="toast('เปิดรายละเอียด')">ดูรายละเอียด</button></div>`).join('')}</div>`}
});

const clinicalClientDetail = V.detail;
V.detail = function () {
  const visits=S.visits.filter(v=>v.client===S.cl && (S.staffRole==='counter' || v.provider==='p1'));
  const summary=`<section class="card"><h2>คิวของผู้รับบริการ</h2>${queueRows(visits)}</section>`;
  if (S.staffRole==='counter') return `<h2>${escapeHtml(P[S.cl][0])}</h2><p class="m">${escapeHtml(P[S.cl][1])} · ข้อมูลสำหรับจัดนัดและคิว</p>${summary}`;
  return clinicalClientDetail() + summary;
};
