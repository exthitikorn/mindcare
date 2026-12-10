// Render the one screen registered by this route.
function render() {
  const screen = document.body.dataset.mobilePage || 'login';
  const root = ['home', 'appts', 'care', 'msgs', 'profile'].includes(screen);

  clearInterval(ti);
  if (screen === 'otp') otpTimer();
  if (screen === 'call') {
    ti = setInterval(() => {
      S.sec++;
      const timer = $('#tmr');
      if (timer) timer.textContent = String(Math.floor(S.sec / 60)).padStart(2, '0') + ':' + String(S.sec % 60).padStart(2, '0');
      saveMobileState();
    }, 1000);
  }
  const header = $('#hd');
  header.style.display = ['login', 'reg', 'otp', 'call'].includes(screen) ? 'none' : 'flex';
  const main = $('#mn');
  main.innerHTML = V[screen]();
  const hasPageHeader = !['login', 'reg', 'otp', 'call'].includes(screen);
  const pageHeading = root || !hasPageHeader ? null : main.querySelector('h1');
  const pageTitle = pageHeading?.textContent.trim() || ({chat:'การสนทนา',call:'ห้องปรึกษา'}[screen] || 'MindCare');
  pageHeading?.remove();
  header.innerHTML = root
    ? '<span class="mobile-header-spacer" aria-hidden="true"></span><div class="lg mobile-brand" role="img" aria-label="MindCare"></div><button class="ib" type="button" onclick="go(\'notif\')" aria-label="การแจ้งเตือน">🔔<i class="dot"></i></button>'
    : hasPageHeader
      ? `<button class="ib mobile-back" type="button" onclick="back()" aria-label="ย้อนกลับ">←</button><h1 class="mobile-header-title">${escapeHtml(pageTitle)}</h1><button class="ib" type="button" onclick="go('notif')" aria-label="การแจ้งเตือน">🔔<i class="dot"></i></button>`
      : '';

  const bar = $('#bar');
  bar.style.display = NOBAR.includes(screen) ? 'none' : 'flex';
  bar.innerHTML = TABS.map(tab => {
    const active = OF[screen] === tab[0];
    return `<button class="mobile-nav-item ${active ? 'is-current' : ''}" type="button" ${active ? 'aria-current="page"' : ''} onclick="${tab[0] === 'appts' ? "S.tab='up';" : ''}go('${tab[0]}',1)"><span class="mobile-nav-icon" aria-hidden="true"><svg class="mobile-nav-svg" focusable="false"><use href="../assets/icons/lucide/sprite.svg#${tab[1]}"></use></svg></span><span>${tab[2]}</span></button>`;
  }).join('');
}

const renderMobile = render;
render = function () {
  renderMobile();
  prepareScreen();
  saveMobileState();
};
render();
