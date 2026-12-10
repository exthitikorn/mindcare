// Application entry point. Shared modules and the page renderer load before this file.
if (window.MINDCARE_ENTRY) {
  window.addEventListener('pagehide', saveDemoState);
  document.addEventListener('DOMContentLoaded', () => {
    const entry = window.MINDCARE_ENTRY;
    try {
      const saved = JSON.parse(sessionStorage.getItem('mindcare-demo-' + entry.role) || 'null');
      if (saved && typeof saved === 'object') Object.assign(S, saved);
    } catch (error) { console.warn('Demo state could not be restored', error); }
    S.role = entry.role;
    S.scr = entry.screen;
    if (entry.role === 'staff') initQueue();
    S.after = entry.role === 'admin' ? 'a_home' : 'home';
    if (entry.screen === 'otp' && !S.authPending) { go('login'); return; }
    if (!['login', 'otp'].includes(entry.screen) && !S.authenticated) { go('login'); return; }
    const client = new URLSearchParams(location.search).get('client');
    if (client !== null && /^\d+$/.test(client) && Number(client) < P.length) S.cl = Number(client);
    if (S.cl < 0 || S.cl >= P.length) S.cl = 0;
    $('#app').style.display = 'block';
    document.title = (TT[S.scr]?.[0] || document.title.split(' | ')[0]) + ' | MindCare';
    if (S.role==='staff' && S.staffRole==='counter' && ['note','assess','plan','room'].includes(S.scr)) { go('home'); return; }
    render();
  });
}
