Object.assign(V, {
  encounter() {
    const query = S.encounterHN || '';
    const match = S.encounterMatch;
    return `<div class="encounter-layout">
      <section class="card encounter-search-card">
        <div class="encounter-card-heading"><span class="encounter-heading-icon" aria-hidden="true">⌕</span><div><h2>ค้นหาด้วย HN</h2><p class="m">กรอกรหัสผู้รับบริการเพื่อเริ่มบันทึกการปรึกษา</p></div></div>
        <form id="encounter-search" class="encounter-search-form" novalidate>
          <div><label for="encounter-hn">HN (รหัสผู้รับบริการ)</label><input id="encounter-hn" name="hn" value="${escapeHtml(query)}" placeholder="เช่น MC-240523" autocomplete="off" required></div>
          <button class="b" type="submit">ค้นหา HN</button>
        </form>
        ${match === undefined ? '<div class="encounter-search-hint"><b>เริ่มต้นด้วย HN</b><p class="m">เมื่อพบข้อมูล ระบบจะเปิดแบบบันทึกของผู้รับบริการรายนั้นทันที</p></div>' : match === null ? '<p class="encounter-search-error" role="status">ไม่พบ HN นี้ในข้อมูลตัวอย่าง กรุณาตรวจสอบแล้วลองใหม่</p>' : `<div class="encounter-search-hint"><div class="row">${av(match[2])}<div><b>${escapeHtml(match[0])}</b><p class="m">HN ${escapeHtml(match[1])}</p></div></div><button class="b" type="button" onclick="S.encounterFromHN=true;go('note',${S.encounterClient})">เปิดแบบบันทึกการปรึกษา</button></div>`}
        <p class="encounter-demo-note">ข้อมูลผู้รับบริการทั้งหมดในหน้านี้เป็นข้อมูลสมมติสำหรับสาธิต</p>
      </section>
      <aside class="card encounter-demo-list"><div class="encounter-list-heading"><div><h2>HN ตัวอย่าง</h2><p class="m">เลือกผู้รับบริการเพื่อเปิดแบบบันทึกได้ทันที</p></div><span class="queue-total">${P.length} ราย</span></div>
        <div class="encounter-client-list">${P.map(client=>`<button class="encounter-client-option" type="button" data-demo-hn="${escapeHtml(client[1])}" aria-label="เปิดผู้รับบริการ ${escapeHtml(client[0])} HN ${escapeHtml(client[1])}">${av(client[2])}<span><b>${escapeHtml(client[0])}</b><small>HN ${escapeHtml(client[1])}</small></span><span class="encounter-client-arrow" aria-hidden="true">›</span></button>`).join('')}</div>
      </aside>
    </div>`;
  }
});

document.addEventListener('click', event => {
  const button = event.target.closest('[data-demo-hn]');
  if (!button) return;
  $('#encounter-hn').value = button.dataset.demoHn;
  $('#encounter-search').requestSubmit();
});

document.addEventListener('submit', event => {
  if (event.target.id !== 'encounter-search') return;
  event.preventDefault();
  const hn = event.target.elements.hn.value.trim().toUpperCase();
  if (!hn) return fieldError(event.target.elements.hn, 'กรุณากรอก HN');
  const index = P.findIndex(client => client[1].toUpperCase() === hn);
  S.encounterHN = hn;
  S.encounterClient = index;
  S.encounterMatch = index < 0 ? null : P[index];
  saveDemoState();
  if (index >= 0) {
    S.encounterFromHN = true;
    go('note', index);
    return;
  }
  render();
  $('#encounter-hn')?.focus();
});
