// Fictional demo state. Never put real client records here.
MindCareDemo.createState = function () {
const S={scr:'login',m2:'sms',after:'home',ot:60,tab:'cal',sel:0,cl:0,qs:'',fl:'ทั้งหมด',at:'ทั้งหมด',mst:{},act:0,thr:0,chat:[[['สวัสดีครับคุณหมอ ผมมีคำถามเกี่ยวกับการบ้านเรื่องการหายใจ 4-7-8 ครับ',0],['ยินดีให้คำแนะนำค่ะ ลองฝึกตามขั้นตอนที่แนบให้ได้เลยนะคะ',1]],[['ขอบคุณค่ะคุณหมอ',0]],[['ได้เลยค่ะ',1]],[['รับทราบค่ะ ขอบคุณมากเลยค่ะ',0]],[['ขอบคุณมากค่ะคุณหมอ',0]],[['รับทราบครับ',0]]],sec:1122,avl:1,pl:{}};
if (window.MINDCARE_ENTRY?.role === 'admin') MindCareDemo.extendAdminState(S);
else S.role = 'staff';
return S;
};
