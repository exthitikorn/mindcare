// Shared form feedback and keyboard support for dynamically rendered demo screens.
function fieldError(input, message) {
  if (!input) return false;
  if (!input.id) input.id = 'field-' + Math.random().toString(36).slice(2);
  const id = input.id + '-error';
  let error = document.getElementById(id);
  if (!error) {
    error = document.createElement('p');
    error.id = id;
    error.className = 'field-error';
    error.setAttribute('role', 'alert');
    input.insertAdjacentElement('afterend', error);
  }
  error.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  input.setAttribute('aria-describedby', id);
  if (message) input.focus();
  return !message;
}
function prepareScreen() {
  document.querySelectorAll('.sidebar-nav button[onclick]').forEach(button => {
    const route = button.getAttribute('onclick').match(/go\('([a-z_]+)'\)/)?.[1];
    if (!route) return;
    const link = document.createElement('a');
    link.href = route + '.html';
    link.className = button.className;
    link.innerHTML = button.innerHTML;
    if (button.hasAttribute('aria-current')) link.setAttribute('aria-current', 'page');
    button.replaceWith(link);
  });
  document.querySelectorAll('input:not([type=hidden]), select, textarea').forEach((input, i) => {
    if (!input.id) input.id = 'screen-field-' + i;
    const label = input.previousElementSibling;
    if (label?.tagName === 'LABEL') label.htmlFor = input.id;
    if (!input.labels?.length && !input.hasAttribute('aria-label')) {
      const name = input.placeholder || input.closest('div')?.querySelector('label')?.textContent;
      if (name) input.setAttribute('aria-label', name);
    }
  });
  document.querySelectorAll('[onclick]:not(button):not(a):not(input):not(select):not(textarea):not(option)').forEach(element => {
    element.setAttribute('role', 'button');
    element.tabIndex = 0;
  });
  document.querySelectorAll('button').forEach(button => {
    if (!button.hasAttribute('type')) button.type = 'button';
    const iconNames={'🎤':'สลับไมโครโฟน','📹':'สลับกล้อง','💬':'เปิดข้อความ','📞':'จบการปรึกษา','🔔':'การแจ้งเตือน','←':'ย้อนกลับ'};
    const name=iconNames[button.textContent.trim()];
    if (name && !button.hasAttribute('aria-label')) button.setAttribute('aria-label',name);
  });
  document.querySelectorAll('main h1').forEach((heading,i) => {
    if (!i) return;
    const replacement=document.createElement('h2');
    replacement.innerHTML=heading.innerHTML;
    heading.replaceWith(replacement);
  });
}
document.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[role=button][onclick]')) {
    if (event.target.getAttribute('aria-disabled') === 'true') return;
    event.preventDefault();
    event.target.click();
  }
});
