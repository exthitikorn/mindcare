/* Convert icon emoji to local Lucide SVG symbols; retain expressive content emoji. */
(() => {
  const groups = {
    'user-round': '👤',
    users: '👥',
    'circle-minus': '⛔',
    monitor: '💻🖥',
    smartphone: '📱',
    phone: '📞☎',
    shield: '🛡',
    lock: '🔐🔒',
    key: '🔑',
    'calendar-days': '📅📆🗓',
    'message-square-text': '💬',
    mail: '📩📨✉',
    'chart-no-axes-column': '📊📈📉',
    'clipboard-list': '📋',
    'notebook-pen': '📝',
    heart: '💚❤️💙💛💜😊🙂😄😍☺',
    bell: '🔔',
    settings: '⚙',
    wrench: '🛠',
    check: '✅✔✓',
    x: '❌✖',
    house: '🏠🏡',
    'clock-3': '⏱⏰🕐',
    'file-text': '📄',
    folder: '📁📂🗂',
    'book-open': '📚📖',
    video: '📹🎥',
    camera: '📷',
    star: '⭐🌟',
    sparkles: '✨',
    info: 'ℹⓘ',
    triangle: '⚠',
    search: '🔍',
    plus: '➕',
    'pencil-line': '✏',
    trash: '🗑',
    download: '⬇',
    'map-pin': '📍',
    hospital: '🏥',
    leaf: '🌿',
    sprout: '🌱',
    'cloud-rain': '🌧',
    moon: '😴',
    send: '➤',
    wind: '🌬',
    brain: '🧠',
    'heart-pulse': '🫁',
    activity: '🧘🏃',
    lightbulb: '💡',
    clapperboard: '🎬',
    target: '🎯',
    eye: '👁',
    'mic': '🎤',
    'mic-off': '🔇',
    volume: '🔈',
    'volume-2': '🔊',
    'video-off': '🚫',
    'arrow-left': '←',
    'arrow-right': '→',
    'corner-up-left': '↩',
    'chevron-right': '›'
  };
  const normalizedGroups = Object.entries(groups).map(([name, values]) => [
    name,
    values.replace(/[\uFE0E\uFE0F\u200D]/g, '')
  ]);
  const pattern = /(?:\p{Extended_Pictographic})(?:[\uFE0E\uFE0F\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic})*|[✓⬇➤ⓘ←→↩›]/gu;
  const spriteUrl = /\/(mobile|staff|admin)\//.test(location.pathname)
    ? '../assets/icons/lucide/sprite.svg'
    : 'assets/icons/lucide/sprite.svg';

  function iconName(value) {
    const normalized = value.replace(/[\uFE0E\uFE0F\u200D]/g, '');
    for (const [name, values] of normalizedGroups) {
      if (values.includes(normalized)) return name;
    }
    if (/👩|👨|🧑|👤|👥|🧒|👧|👦/.test(normalized)) return 'user-round';
    return null;
  }

  function isIllustration(node) {
    return node.parentElement?.closest('script,style,svg,textarea,option,.av,.face,.pip,.vid,.msg,.chat-bubble,.call-person,.device-avatar,.illustration,[data-emoji-content]');
  }

  function convert(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (isIllustration(node)) continue;
      pattern.lastIndex = 0;
      if (pattern.test(node.data)) nodes.push(node);
    }

    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      let last = 0;
      pattern.lastIndex = 0;
      for (const match of node.data.matchAll(pattern)) {
        fragment.append(node.data.slice(last, match.index));
        const name = iconName(match[0]);
        if (!name) {
          fragment.append(match[0]);
        } else {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          for (const [key, value] of Object.entries({
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'aria-hidden': 'true',
            focusable: 'false',
            class: 'mc-icon'
          })) svg.setAttribute(key, value);
          const use = document.createElementNS(svg.namespaceURI, 'use');
          use.setAttribute('href', `${spriteUrl}#${name}`);
          svg.append(use);
          fragment.append(svg);
        }
        last = match.index + match[0].length;
      }
      fragment.append(node.data.slice(last));
      node.replaceWith(fragment);
    }
  }

  const observer = new MutationObserver(() => {
    observer.disconnect();
    convert(document.body);
    observe();
  });
  function observe() {
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  convert(document.body);
  observe();
})();
