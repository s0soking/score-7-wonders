// Fabrique d'éléments. Les textes passent toujours par textContent : un nom de joueur ne peut pas injecter de code.
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'style') for (const [n, x] of Object.entries(v)) el.style.setProperty(n, x);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export function icon(d, size, width = 2.2) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
  const a = { width: size, height: size, viewBox: `0 0 ${size} ${size}`, fill: 'none', stroke: 'currentColor', 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
  for (const [k, v] of Object.entries(a)) svg.setAttribute(k, v);
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
}

// Fenêtre avec un titre et des boutons. `body` peut contenir du texte ou des éléments.
export function openDialog(title, body, buttons) {
  const d = h('dialog', { 'aria-label': title },
    h('h2', null, title), body,
    buttons && h('div', { class: 'stack' }, buttons.map((b) =>
      h('button', { type: 'button', class: b.kind || 'ghost', onclick: () => { if (b.act?.() !== false) d.close(); } }, b.label))));
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}
