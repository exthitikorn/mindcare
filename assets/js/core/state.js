const $=s=>document.querySelector(s);let tm;
const P=MindCareDemo.staff.P;
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const AP=MindCareDemo.staff.AP;
const QU=MindCareDemo.staff.QU;
const EV=MindCareDemo.staff.EV;
const NAV=MindCareDemo.staff.NAV;
const OF={a_home:'a_home',a_users:'a_users',a_roles:'a_roles',a_content:'a_content',a_audit:'a_audit',home:'home',sched:'sched',clients:'clients',detail:'clients',encounter:'encounter',note:'encounter',room:'sched',msgs:'msgs',report:'report'};
const toast=(t,success=false)=>{const e=$('#toast');e.classList.toggle('auth-success',success);e.setAttribute('role','status');e.textContent=t;e.style.opacity=1;clearTimeout(tm);tm=setTimeout(()=>e.style.opacity=0,success?3000:1800)};
const tag=(c,t)=>`<span class="t ${c}">${t}</span>`;
const av=(e,l)=>`<div class="av ${l?'l':''}">${e}</div>`;
const ANAV=[['a_home','🏠','ภาพรวม'],['a_users','👤','บัญชีผู้ใช้งาน'],['a_roles','🛡️','บทบาทและสิทธิ์'],['a_content','📁','คลังเนื้อหา'],['a_audit','📋','Audit Log']];
const V = {};
const TT={a_home:['สวัสดีค่ะ คุณจิตตาภา ผู้ดูแลระบบ','ภาพรวมการดูแลระบบ MindCare'],a_users:['บัญชีผู้ใช้งาน','จัดการบัญชีผู้ใช้งานของระบบ MindCare Mental Wellness Clinic'],a_roles:['บทบาทและสิทธิ์','จัดการบทบาทและกำหนดสิทธิ์การเข้าถึงตามหลัก Least Privilege'],a_content:['คลังเนื้อหา',''],a_audit:['Audit Log','บันทึกกิจกรรมของผู้ใช้งานในระบบ'],home:['สวัสดีค่ะ คุณจิตตาภา นักจิตวิทยาคลินิก','ยินดีต้อนรับเข้าสู่ระบบ MindCare Mental Wellness Clinic'],sched:['ตารางนัดหมาย','จัดการตารางนัดหมายและช่วงเวลาว่างของคุณ'],clients:['ผู้รับบริการ','ค้นหาและจัดการข้อมูลผู้รับบริการ'],encounter:['บันทึกการปรึกษา','ค้นหาผู้รับบริการด้วย HN เพื่อเริ่มบันทึก'],msgs:['ข้อความ','พูดคุยและติดตามการสื่อสารกับผู้รับบริการ'],report:['รายงานสถานะนัดหมาย','ภาพรวมสถานะนัดหมาย แยกตามคลินิกและช่องทาง']};
let ti;


const S = MindCareDemo.createState();

Object.assign(TT, {login:['เข้าสู่ระบบ',''],otp:['ยืนยันตัวตน',''],detail:['ข้อมูลผู้รับบริการ',''],note:['บันทึกให้คำปรึกษา',''],room:['ห้องปรึกษาจำลอง','']});
