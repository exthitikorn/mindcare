Object.assign(V, {
  home() {
    const visits=S.visits.filter(v=>v.date===CLINIC_DAY && (S.staffRole==='counter' || v.provider==='p1'));
    const counts=[['คิววันนี้',visits.length],['เช็กอินแล้ว',visits.filter(v=>v.status==='checked_in').length],['กำลังรับบริการ',visits.filter(v=>v.status==='in_service').length],['เสร็จสิ้น',visits.filter(v=>v.status==='done').length]];
    return `<h1>ภาพรวม${S.staffRole==='counter'?'เจ้าหน้าที่ต้อนรับ':'นักจิตวิทยา'}</h1><div class="g g4">${counts.map(([label,count])=>`<div class="card"><div class="m">${label}</div><b style="font-size:28px">${count}</b></div>`).join('')}</div><nav class="queue-controls" aria-label="ทางลัด">${getRoleNavigation().filter(n=>n[0]!=='home').map(n=>`<a class="b o" href="${n[0]}.html">${n[2]}</a>`).join('')}</nav>${walkinForm()}${queuePanel()}`;
  }
});
function afterRender() { refreshWalkinSlots(); }
