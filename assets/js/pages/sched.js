Object.assign(V, {
  sched() {
    const visits=S.visits.filter(v=>v.date===CLINIC_DAY && (S.staffRole==='counter' || v.provider==='p1'));
    const schedule=`<div class="card wrap"><h2>ตารางบริการวันนี้ · 18 พฤษภาคม 2568</h2><table class="tb"><caption>ตารางเวลาของผู้ให้บริการ รวมคลินิกและออนไลน์</caption><thead><tr><th scope="col">เวลา</th>${PROVIDERS.filter(p=>S.staffRole==='counter'||p.id==='p1').map(p=>`<th scope="col">${p.name}</th>`).join('')}</tr></thead><tbody>${Array.from({length:9},(_,i)=>i+8).map(hour=>`<tr><th scope="row">${timeOf(hour*60)}</th>${PROVIDERS.filter(p=>S.staffRole==='counter'||p.id==='p1').map(provider=>`<td>${hour===12?'พักกลางวัน':visits.filter(v=>v.provider===provider.id && Math.floor(minuteOf(v.time)/60)===hour && !['cancelled','noshow'].includes(v.status)).map(v=>`${v.time} · ${escapeHtml(P[v.client][0])} · ${v.channel==='online'?'ออนไลน์':'คลินิก'}`).join('<br>') || '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return `${walkinForm()}${schedule}${queuePanel()}<p class="m">คิวคลินิกและออนไลน์ใช้ตารางผู้ให้บริการร่วมกัน · คิวบนมือถือเป็นข้อมูลเดโมแยกและยังไม่ซิงก์แบบเรียลไทม์</p>`;
  }
});
function afterRender() { refreshWalkinSlots(); }
