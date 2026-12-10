function normalizeBookingSelection() {
  const rosterDays = bookingRosterDays();
  if (!rosterDays.length) {
    S.bd = -1;
    S.bt = '';
    return;
  }
  if (!rosterDays.includes(S.bd)) S.bd = rosterDays[0];
  const available = getBookableTimes(S.bd);
  if (!available.includes(S.bt)) S.bt = available[0] || '';
}

function selectBookingDay(index) {
  if (!counselorShiftTimes(index).length) return;
  S.bd = index;
  const available = getBookableTimes(index);
  if (!available.includes(S.bt)) S.bt = available[0] || '';
  render();
}

function selectBookingTime(time) {
  if (!getBookableTimes(S.bd).includes(time)) return;
  S.bt = time;
  const error = $('#booking-error');
  if (error) error.textContent = '';
  render();
}

Object.assign(V, {
  book() {
    normalizeBookingSelection();
    const clinic = S.bm === 'clinic';
    const rosterDays = bookingRosterDays();
    const selectedDay = DAYS[S.bd] || DAYS[rosterDays[0]] || '';
    const [weekday = '', dayNumber = '', month = ''] = selectedDay.split(' ');
    const monthIndex = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'].indexOf(month);
    const rosterTimes = counselorShiftTimes(S.bd);
    const availableTimes = getBookableTimes(S.bd);
    const selectedAvailable = Boolean(S.bt && availableTimes.includes(S.bt));
    const times = rosterTimes.map(time => {
      const available = availableTimes.includes(time);
      const selected = S.bt === time && available;
      return `<button type="button" class="booking-time ${selected ? 'is-selected' : ''}" aria-pressed="${selected}" ${available ? '' : 'disabled'} onclick="selectBookingTime('${time}')">
        <span>${time}</span>${available ? '' : '<small>จองแล้ว</small>'}
      </button>`;
    }).join('');

    const days = rosterDays.map(index => {
      const [dayName, number, monthName] = DAYS[index].split(' ');
      const selected = S.bd === index;
      const hasOpenTime = getBookableTimes(index).length > 0;
      return `<button type="button" class="booking-day ${selected ? 'is-selected' : ''} ${hasOpenTime ? '' : 'is-full'}" aria-pressed="${selected}" aria-label="${dayName} ${number} ${monthName}${hasOpenTime ? '' : ' ไม่มีเวลาว่าง'}" onclick="selectBookingDay(${index})">
        <span>${dayName}</span><b>${number}</b><small>${hasOpenTime ? monthName : 'เต็ม'}</small>
      </button>`;
    }).join('');
    const timeHeading = selectedDay ? `เวลาว่าง · ${weekday} ${dayNumber} ${month}` : 'เวลาว่าง';
    const noRosterDays = rosterDays.length === 0;
    const noOpenTimes = !noRosterDays && availableTimes.length === 0;

    return `<div class="booking-page">
      <h1>นัดหมายใหม่</h1>
      <p class="sub booking-intro">เลือกช่องทาง แล้วเลือกวันและเวลาตามเวรของที่ปรึกษาประจำ</p>

      <section class="card booking-section">
        <h2><span class="booking-step">1</span> รูปแบบการรับบริการ</h2>
        <div class="booking-service-grid" role="group" aria-label="เลือกรูปแบบการรับบริการ">
          <button type="button" class="booking-service-option ${clinic ? 'is-selected' : ''}" aria-pressed="${clinic}" onclick="S.bm='clinic';render()">
            <span class="booking-service-icon" aria-hidden="true">🏥</span>
            <span class="booking-service-name">พบที่คลินิก</span>
            <span class="booking-service-desc">พูดคุยที่คลินิก</span>
          </button>
          <button type="button" class="booking-service-option ${!clinic ? 'is-selected' : ''}" aria-pressed="${!clinic}" onclick="S.bm='online';render()">
            <span class="booking-service-icon" aria-hidden="true">💻</span>
            <span class="booking-service-name">ปรึกษาออนไลน์</span>
            <span class="booking-service-desc">วิดีโอคอลจากที่บ้าน</span>
          </button>
        </div>
      </section>

      <section class="card booking-section">
        <h2><span class="booking-step">2</span> ที่ปรึกษาประจำ</h2>
        <div class="booking-specialist">
          <div class="av booking-avatar" aria-hidden="true">👩‍⚕️</div>
          <div class="booking-specialist-info">
            <b>นักจิตวิทยา กนกวรรณ C.</b>
            <span class="booking-status">ที่ปรึกษาประจำ</span>
            <div class="booking-tags"><span>ความเครียด</span><span>สุขภาพใจ</span><span>การนอนหลับ</span></div>
          </div>
        </div>
      </section>

      <section class="card booking-section">
        <div class="booking-section-heading">
          <h2><span class="booking-step">3</span> วันที่ว่างของที่ปรึกษา</h2>
          <span class="booking-month">${MOBILE_FULL_MONTHS[monthIndex] || month} ${MOBILE_YEARS[S.bd] || MOBILE_YEAR}</span>
        </div>
        <p class="m booking-help">ตารางเวรตัวอย่าง · แสดงเฉพาะวันที่มีเวร</p>
        <div class="booking-days" role="group" aria-label="เลือกวันที่ตามเวรของที่ปรึกษา">${days}</div>
      </section>

      <section class="card booking-section booking-time-section">
        <h2><span class="booking-step">4</span> ${timeHeading}</h2>
        <p class="m booking-help">แสดงเวลาในเวร · เวลาที่ถูกจองแล้วเลือกไม่ได้</p>
        ${noRosterDays ? '<p class="booking-empty" role="status">ยังไม่มีวันที่เปิดเวร กรุณากลับมาดูอีกครั้ง</p>' : ''}
        ${noOpenTimes ? '<p class="booking-empty" role="status">วันที่เลือกมีเวร แต่เวลาเต็มแล้ว · เลือกวันอื่นได้</p>' : ''}
        <div class="booking-times" role="group" aria-label="เลือกเวลาตามเวรของที่ปรึกษา">${times}</div>
      </section>

      <p id="booking-error" class="field-error" role="alert"></p>
      <div class="booking-sticky">
        <div class="booking-selection" aria-live="polite">
          <b>สรุปนัดหมาย</b>
          <span>${clinic ? 'พบที่คลินิก' : 'ปรึกษาออนไลน์'} · ${selectedDay ? `${weekday} ${dayNumber} ${month}` : 'ไม่มีเวรเปิดรับ'}${selectedAvailable ? ` · ${S.bt} น.` : ' · กรุณาเลือกเวลา'}</span>
        </div>
        <button class="b pr" ${selectedAvailable ? '' : 'disabled'} onclick="a_book()">ยืนยัน</button>
      </div>
    </div>`;
  }
});
