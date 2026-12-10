Object.assign(V, {
  report() {
    const visits=visibleVisits();
    const groups=['clinic','online'].flatMap(channel=>['appointment','walk_in'].map(source=>({channel,source,rows:visits.filter(v=>v.channel===channel && v.source===source)})));
    return `<p class="m">สรุปข้อมูลจำลองวันที่ 18 พฤษภาคม 2568 จากคิวชุดเดียวกับหน้าหลัก</p>${queueFilters()}<div class="card wrap"><table class="tb"><caption>คิวตามช่องทางและที่มา</caption><thead><tr><th scope="col">ช่องทาง</th><th scope="col">ที่มา</th><th scope="col">ทั้งหมด</th><th scope="col">เสร็จสิ้น</th><th scope="col">ยกเลิก</th><th scope="col">ไม่มาตามนัด</th><th scope="col">เวลารอเฉลี่ย (นาที)</th></tr></thead><tbody>${groups.map(g=>{
      const started=g.rows.filter(v=>v.arrived && v.started);
      const wait=started.length ? Math.round(started.reduce((sum,v)=>sum+Math.max(0,minuteOf(v.started)-minuteOf(v.arrived)),0)/started.length) : '—';
      return `<tr><td>${g.channel==='clinic'?'คลินิก':'ออนไลน์'}</td><td>${g.source==='walk_in'?'Walk-in':'นัดล่วงหน้า'}</td><td>${g.rows.length}</td><td>${g.rows.filter(v=>v.status==='done').length}</td><td>${g.rows.filter(v=>v.status==='cancelled').length}</td><td>${g.rows.filter(v=>v.status==='noshow').length}</td><td>${wait}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }
});
