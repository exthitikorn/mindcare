const go = (screen, client) => {
  if (client !== undefined) S.cl = client;
  S.scr = screen;
  if (window.MINDCARE_ENTRY) {
    if (screen === 'login') {
      S.authenticated = false;
      S.authPending = false;
    }
    saveDemoState();
    const url = new URL(screen + '.html', window.location.href);
    if (['detail', 'note'].includes(screen)) url.searchParams.set('client', S.cl);
    window.location.assign(url.href);
    return;
  }
  render();
};
function openMob(){
  const modal=document.querySelector('#mob'),frame=document.querySelector('#mf'),land=document.querySelector('#land');
  if(!modal||!frame){window.location.href='mobile/index.html';return}
  land.style.display='none';
  modal.style.display='flex';
  frame.src='mobile/index.html';
}
function closeMob(){
  const modal=document.querySelector('#mob'),frame=document.querySelector('#mf'),land=document.querySelector('#land');
  if(!modal||!frame){window.location.href='../index.html';return}
  modal.style.display='none';
  frame.removeAttribute('src');
  land.style.display='flex';
}
function openApp(r){window.location.href=`${r}/login.html`}
function home(){if(window.MINDCARE_ENTRY){window.MINDCARE_ENTRY.reset=true;try { sessionStorage.removeItem('mindcare-demo-' + S.role); } catch {} window.location.href='../index.html';return}$('#app').style.display='none';$('#land').style.display='flex'}
