// Store demo state per tab and role; never store login form credentials.
function saveDemoState() {
  if (!window.MINDCARE_ENTRY || window.MINDCARE_ENTRY.reset) return;
  try { sessionStorage.setItem('mindcare-demo-' + S.role, JSON.stringify(S)); }
  catch (error) { console.warn('Demo state could not be saved', error); }
}
