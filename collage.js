// Outfit Edit collage maker. Run in a de.pinterest.com tab (Amazon + pinimg images allow CORS there).
// Prepend:  const LOOK = {title:'COZY WINTER WEEKEND', items:[{img:'https://m.media-amazon.com/images/I/xxx._AC_SL1000_.jpg', role:'Puffer jacket'}, ...], variant:'light'};
// variant: 'light' (cream grid), 'dark' (espresso grid), 'flat' (flat-lay, no cards, no labels)
// Result of the last expression: JSON {ok, image_url, w, h} — image uploaded to Pinterest, usable as image_url in PinResource/create.
await (async () => {
  const W = 1000, H = 1500;
  const V = LOOK.variant || 'light';
  const pal = V === 'dark'
    ? { bg: '#2b2420', card: '#ffffff', ink: '#f3ece3', sub: '#c9a27e', pill: '#c9a27e', pillInk: '#2b2420' }
    : { bg: '#f5efe7', card: '#ffffff', ink: '#2b2420', sub: '#8a6f5a', pill: '#2b2420', pillInk: '#ffffff' };
  const load = u => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => rej(new Error('img ' + u)); i.src = u; });
  const imgs = await Promise.all(LOOK.items.map(it => load(it.img)));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = pal.bg; g.fillRect(0, 0, W, H);
  // header
  g.textAlign = 'center'; g.fillStyle = pal.sub; g.font = '600 24px Arial';
  g.fillText('T H E   O U T F I T   E D I T', W / 2, 70);
  g.fillStyle = pal.ink; g.font = '64px Georgia';
  const words = LOOK.title.toUpperCase().split(' '); let lines = [''];
  for (const w of words) { const t = (lines[lines.length - 1] + ' ' + w).trim(); if (g.measureText(t).width > 880 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; }
  lines.slice(0, 2).forEach((ln, k) => g.fillText(ln, W / 2, 150 + k * 72));
  const top = lines.length > 1 ? 250 : 190, bottom = H - 150;
  // grid
  const n = imgs.length, cols = 2, rows = Math.ceil(n / cols);
  const gap = 24, padX = 50, cw = (W - 2 * padX - gap) / cols, ch = (bottom - top - gap * (rows - 1)) / rows;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  imgs.forEach((im, k) => {
    const r = Math.floor(k / cols); let col = k % cols;
    const inRow = Math.min(cols, n - r * cols);
    let x = padX + col * (cw + gap); const y = top + r * (ch + gap);
    if (inRow === 1) x = (W - cw) / 2; // centre a lone last item
    const label = V !== 'flat';
    if (V !== 'flat') { g.fillStyle = pal.card; rr(x, y, cw, ch, 22); g.fill(); }
    const ih = ch - (label ? 70 : 20), iw = cw - 30;
    const s = Math.min(iw / im.naturalWidth, ih / im.naturalHeight);
    const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    g.drawImage(im, x + (cw - dw) / 2, y + 12 + (ih - dh) / 2, dw, dh);
    if (label) { g.fillStyle = '#8a6f5a'; g.font = '600 22px Arial'; g.fillText((LOOK.items[k].role || '').toUpperCase(), x + cw / 2, y + ch - 24); }
  });
  // footer pill
  g.fillStyle = pal.pill; rr(W / 2 - 230, H - 115, 460, 72, 36); g.fill();
  g.fillStyle = pal.pillInk; g.font = 'bold 30px Arial'; g.fillText('SHOP EVERY PIECE  →', W / 2, H - 68);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
  const csrf = document.cookie.match(/csrftoken=([^;]+)/)[1];
  const fd = new FormData(); fd.append('img', blob, 'look.jpg');
  const r = await fetch('/upload-image/', { method: 'POST', headers: { 'X-Requested-With': 'XMLHttpRequest', 'X-CSRFToken': csrf }, body: fd });
  const j = await r.json();
  return JSON.stringify({ ok: !!j.success, image_url: j.image_url, w: j.width, h: j.height });
})()
