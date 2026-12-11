Object.assign(V, {
  home() {
    const visits=S.visits.filter(v=>v.date===CLINIC_DAY && v.provider==='p1');
    const counts=[
      ['คิววันนี้',visits.length,'📋','total'],
      ['เช็กอินแล้ว',visits.filter(v=>v.status==='checked_in').length,'✓','arrived'],
      ['กำลังรับบริการ',visits.filter(v=>v.status==='in_service').length,'◷','active'],
      ['เสร็จสิ้น',visits.filter(v=>v.status==='done').length,'✓','done']
    ];
    const date=new Intl.DateTimeFormat('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Bangkok'}).format(new Date(CLINIC_DAY+'T12:00:00+07:00'));
    return `<section class="home-intro"><div><h1>ภาพรวมวันนี้</h1><p class="sub">${date} <span aria-hidden="true">·</span> ตรวจดูคิวและสถานะการให้บริการ</p></div><span class="home-date" aria-label="วันที่ให้บริการ">${date}</span></section>
      <section class="home-summary" aria-label="สรุปคิววันนี้">${counts.map(([title,count,icon,kind])=>`<article class="card home-stat home-stat-${kind}"><div class="home-stat-icon" aria-hidden="true">${icon}</div><div class="home-stat-copy"><div class="m">${title}</div><strong>${count}</strong></div></article>`).join('')}</section>
      <div class="home-queue">${queuePanel()}</div>`;
  }
});
