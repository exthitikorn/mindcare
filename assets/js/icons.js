/* Shared local SVG icons for dynamically rendered demo screens. */
(() => {
  const paths = {
    user:'M20 21v-2a7 7 0 0 0-14 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    calendar:'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2',
    phone:'M7 2h10v20H7zM11 18h2',
    monitor:'M2 3h20v14H2zM8 22h8m-4-5v5',
    shield:'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6zM8 12l3 3 5-6',
    message:'M3 3h18v14H8l-5 4zM7 8h10M7 12h6',
    chart:'M3 3v18h18M7 17v-5m5 5V7m5 10V4',
    clipboard:'M9 4H5v18h14V4h-4M9 2h6v5H9zM8 12h8m-8 5h6',
    heart:'M20 5c-3-3-7-1-8 1-1-2-5-4-8-1-5 5 1 10 8 16 7-6 13-11 8-16z',
    bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
    check:'M4 12l5 5L20 6',
    close:'M5 5l14 14M5 19 19 5',
    smile:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 8h.01M16 8h.01M7 14q5 6 10 0',
    neutral:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 8h.01M16 8h.01M7 15h10',
    sad:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 8h.01M16 8h.01M7 17q5-6 10 0',
    home:'m2 11 10-9 10 9M5 9v13h14V9M10 22v-8h4v8',
    clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6v6l4 3',
    file:'M4 2h10l6 6v14H4zM14 2v6h6M8 13h8m-8 4h8',
    video:'M2 5h13v14H2zM15 10l7-4v12l-7-4',
    star:'m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z'
  };
  function kind(value) {
    const groups = {monitor:'💻🖥',phone:'📱📞☎',shield:'🛡🔐🔒🔑',calendar:'📅📆🗓',message:'💬📩📨✉',chart:'📊📈📉',clipboard:'📋📝',heart:'💚❤️💙💛💜',bell:'🔔',settings:'⚙🛠',check:'✅✔',close:'❌✖',smile:'😊🙂😄😍',neutral:'😐',sad:'😡😞😢😔',home:'🏠🏡',clock:'⏱⏰🕐',file:'📄📁📂📚',video:'📹🎥',star:'⭐🌟✨'};
    for (const [name, group] of Object.entries(groups)) if (group.includes(value.replace(/[\uFE0F\u200D]/g,''))) return name;
    return /👩|👨|🧑|👤|👥|🧒|👧|👦/.test(value) ? 'user' : 'file';
  }
  const pattern = /(?:\p{Extended_Pictographic})(?:[\uFE0E\uFE0F\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic})*/gu;
  function convert(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement || node.parentElement.closest('script,style,svg,textarea,option')) continue;
      pattern.lastIndex = 0;
      if (pattern.test(node.data)) nodes.push(node);
    }
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      let last = 0;
      pattern.lastIndex = 0;
      for (const match of node.data.matchAll(pattern)) {
        fragment.append(node.data.slice(last, match.index));
        const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
        for (const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'mc-icon'})) svg.setAttribute(key,value);
        const path = document.createElementNS(svg.namespaceURI,'path');
        path.setAttribute('d',paths[kind(match[0])]);
        svg.append(path);
        fragment.append(svg);
        last = match.index + match[0].length;
      }
      fragment.append(node.data.slice(last));
      node.replaceWith(fragment);
    }
  }
  const observer = new MutationObserver(() => {observer.disconnect();convert(document.body);observe();});
  function observe(){observer.observe(document.body,{childList:true,subtree:true,characterData:true});}
  convert(document.body);
  observe();
})();
