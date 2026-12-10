(() => {
  const shortWeekdays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  const fullWeekdays = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
  const shortMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const fullMonths = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(monday.getDate() + ((8 - monday.getDay()) % 7 || 7));
  const year = today.getFullYear() + 543;
  const dateAt = (base, offset) => {
    const date = new Date(base);
    date.setDate(date.getDate() + offset);
    return date;
  };
  const currentMonday = dateAt(today, -((today.getDay() + 6) % 7));
  const shortDate = date => `${shortWeekdays[date.getDay()]} ${date.getDate()} ${shortMonths[date.getMonth()]}`;
  const fullDate = date => `${fullWeekdays[date.getDay()]} ${date.getDate()} ${fullMonths[date.getMonth()]} ${date.getFullYear() + 543}`;

  const mobile = {
    DAYS: Array.from({ length: 7 }, (_, index) => shortDate(dateAt(monday, index))),
    YEARS: Array.from({ length: 7 }, (_, index) => dateAt(monday, index).getFullYear() + 543),
    YEAR: year,
    FULL_MONTHS: fullMonths,
    TIMES: ['09:00', '09:30', '10:00', '10:30', '11:00', '13:00', '13:30', '14:00', '14:30', '15:00'],
    // Example weekly roster for the regular counselor, Monday through Sunday.
    SHIFTS: [
      ['09:00', '09:30', '10:00', '10:30', '11:00', '13:00', '13:30', '14:30', '15:00'],
      ['09:30', '10:30', '11:00', '13:30', '14:30', '15:00'],
      ['09:00', '10:30', '13:00', '14:00', '15:00'],
      [],
      ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'],
      ['09:30', '10:30', '11:00', '13:30', '14:30', '15:00'],
      ['09:00', '10:30', '11:00', '13:00', '14:30']
    ],
    ST: { confirmed: 'ยืนยันแล้ว', wait: 'รอเข้ารับบริการ', done: 'เสร็จสิ้น', cancel: 'ยกเลิก', noshow: 'ไม่มาตามนัด' }
  };
  mobile.DEMO_DATES = {
    nextMonday: fullDate(monday),
    nextWednesday: fullDate(dateAt(monday, 2)),
    lastWeekMonday: fullDate(dateAt(currentMonday, -7)),
    twoWeeksAgo: fullDate(dateAt(currentMonday, -14)),
    lastWeekFriday: fullDate(dateAt(currentMonday, -3))
  };
  window.MindCareDemo.mobile = mobile;

  // Fictional state defaults for the mobile mockup.
  mobile.createState = function () {
    return {
      stack: ['login'], m2: 'sms', after: 'home', ot: 60,
      A: [
        { id: 1, dr: 'กนกวรรณ C.', e: '👨‍⚕️', date: mobile.DEMO_DATES.nextMonday, t: '10:00 - 11:00 น.', m: 'online', st: 'confirmed' },
        { id: 2, dr: 'กนกวรรณ C.', e: '👩‍⚕️', date: mobile.DEMO_DATES.nextWednesday, t: '14:00 - 15:00 น.', m: 'clinic', st: 'wait' },
        { id: 3, dr: 'กนกวรรณ C.', e: '👨‍⚕️', date: mobile.DEMO_DATES.lastWeekMonday, t: '10:00 - 11:00 น.', m: 'online', st: 'done' },
        { id: 4, dr: 'กนกวรรณ C.', e: '👩‍⚕️', date: mobile.DEMO_DATES.twoWeeksAgo, t: '16:00 - 17:00 น.', m: 'clinic', st: 'done' },
        { id: 5, dr: 'กนกวรรณ C.', e: '👨‍⚕️', date: mobile.DEMO_DATES.lastWeekFriday, t: '10:00 - 11:00 น.', m: 'online', st: 'noshow' }
      ],
      cur: 1, tab: 'up', nt: 'all', bm: 'online', bd: 0, bt: '10:00', mood: 2, int: 5,
      fac: ['การทำงาน', 'สุขภาพกาย'], wk: [6, 7, 5.2, 4.5, 7.3, 3.2, 5], plan: [4, 3, 0], q: 0, ans: [],
      queue: 0, sec: 0, mic: 1, cam: 1, speaker: 1, deviceChecks: null, callChatOpen: false, callMessages: [], chat: ['ขอบคุณที่แชร์ความรู้สึกในวันนี้นะครับ'],
      pf: { a: 1, b: 1, c: 1, d: 1 }, bars: 5
    };
  };
})();
