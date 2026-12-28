/* Citation popup. "Quote": text of the passage and its place on the page. "PDF": the document itself (pdf.js), opened at the page with the passage boxed. */
(() => {
  const root = document.currentScript.dataset.root, D = JSON.parse(document.getElementById('cites').textContent), H = document.documentElement;
  const T = { fr: { q: 'Citation', d: 'PDF', close: 'Fermer', page: 'Page', of: 'sur', open: 'Ouvrir le fichier', key: 'Passage clé de ce travail', direct: 'Passage qui appuie la phrase', rel: "Passage lié : exemple ou contexte, pas une preuve directe", ocr: 'Texte lu par OCR : vérifiez sur la page.', see: 'Voir dans le PDF', load: 'Chargement…', off: "Le lecteur PDF demande le site en ligne. Voici l'image de la page citée ; « Ouvrir le fichier » donne le PDF complet.", err: "Le PDF n'a pas pu être affiché ici. Utilisez « Ouvrir le fichier ».", prev: 'Page précédente', next: 'Page suivante', back: 'Aller au passage', en: 'Texte original' },
    en: { q: 'Quote', d: 'PDF', close: 'Close', page: 'Page', of: 'of', open: 'Open the file', key: 'Key passage of this work', direct: 'Passage supporting the sentence', rel: 'Related passage: an example or context, not direct proof', ocr: 'Text read by OCR: check it on the page.', see: 'See it in the PDF', load: 'Loading…', off: 'The PDF reader needs the online site. This is an image of the cited page; "Open the file" gives the full PDF.', err: 'The PDF could not be shown here. Use "Open the file".', prev: 'Previous page', next: 'Next page', back: 'Go to the passage', en: 'Original text' } };
  const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) x === 'on' ? e.onclick = v : e.setAttribute(x, v); e.append(...k); return e; };
  const dlg = el('dialog', { class: 'vw' }); document.body.append(dlg);
  let keys = [], cur = 0, mode = 'q', pg = 1, zoom = 1, seq = 0, lib, docs = {}, task;
  const t = () => T[H.dataset.l === 'en' ? 'en' : 'fr'], c = () => D[keys[cur]];
  const place = (w, k, [x0, y0, x1, y1], m) => { const e = el('i', { class: k }); e.style.cssText = `left:${x0 - m}%;top:${y0 - m * .6}%;width:${x1 - x0 + 2 * m}%;height:${y1 - y0 + 1.2 * m}%`; w.append(e); };
  const cols = b => { const g = []; b.forEach(x => { const l = g[g.length - 1]; if (l && x[1] >= l[1] - 1 && x[1] - l[3] < 4 && x[0] < l[2] && x[2] > l[0]) { l[0] = Math.min(l[0], x[0]); l[1] = Math.min(l[1], x[1]); l[2] = Math.max(l[2], x[2]); l[3] = Math.max(l[3], x[3]); } else g.push([...x]); }); return g; }; // one outline per column of text
  const boxes = (w, b) => { b.forEach(x => place(w, 'hl', x, 0)); cols(b).forEach(x => place(w, 'bx', x, .8)); };
  const image = q => { const w = el('div', { class: 'pgw' }), im = el('img', { src: root + 'assets/q/' + q.i, alt: `${t().page} ${q.p}` }); im.style.aspectRatio = `1/${q.r}`; w.append(im); boxes(w, q.b); return w; };
  function crop(q) { // the page image, enlarged and moved to the passage
    const m = (f, i) => f(...q.b.map(b => b[i])), x0 = Math.max(0, m(Math.min, 0) - 3), x1 = Math.min(100, m(Math.max, 2) + 3), y0 = Math.max(0, m(Math.min, 1) - 4), y1 = Math.min(100, m(Math.max, 3) + 4), o = el('div', { class: 'crop' }), w = image(q);
    o.style.aspectRatio = `${x1 - x0}/${q.r * (y1 - y0)}`; w.style.cssText = `position:absolute;width:${1e4 / (x1 - x0)}%;left:${-100 * x0 / (x1 - x0)}%;top:${-100 * y0 / (y1 - y0)}%`; o.append(w); return o;
  }
  function draw() {
    const x = c(), L = t(), my = ++seq; if (task) { task.cancel(); task = null; } if (mode === 'q' && !x.q.length) mode = 'd';
    const tabs = keys.length > 1 ? [el('div', { class: 'tabs' }, ...keys.map((k, i) => el('button', { class: i === cur ? 'on' : '', 'aria-pressed': i === cur, on: () => { cur = i; pg = first(); draw(); } }, D[k].a)))] : [];
    const sw = el('div', { class: 'sw' }, ...[['q', L.q], ['d', L.d]].filter(m => m[0] === 'd' || x.q.length).map(([m, n]) => el('button', { class: m === mode ? 'on' : '', 'aria-pressed': m === mode, on: () => { mode = m; draw(); } }, n)));
    const body = el('div', { class: 'vb' });
    dlg.replaceChildren(el('div', { class: 'vh' }, sw, el('a', { href: file(), target: '_blank', rel: 'noopener', class: 'of' }, L.open), el('button', { class: 'cl', 'aria-label': L.close, on: () => dlg.close() }, '✕')), ...tabs, body);
    if (mode === 'q') {
      body.append(el('p', { class: 'wk' }, el('strong', {}, x.a), ' · ' + x.t), el('p', { class: 'sp' + (x.rel ? ' rel' : '') }, x.rel ? L.rel : /^(start|models)\./.test(keys[cur]) ? L.key : L.direct));
      x.q.forEach(q => { body.append(el('blockquote', { lang: 'en' }, '“' + q.t + '”'), el('p', { class: 'mu' }, `${L.page} ${q.p} (PDF)` + (q.ocr ? ' · ' + L.ocr : '')), crop(q), el('button', { class: 'see', on: () => { mode = 'd'; pg = q.p; draw(); } }, L.see)); });
      body.scrollTop = 0;
    } else pdf(body, my);
  }
  const first = () => c().q.length ? c().q[0].p : c().p || 1, file = () => c().f.split('#')[0] + '#page=' + pg;
  async function pdf(body, my) {
    const x = c(), L = t(), st = el('p', { class: 'mu', role: 'status' }, L.load), hold = el('div', { class: 'hold' }); body.append(st, hold);
    const still = m => { st.textContent = m; const q = x.q.find(q => q.p === pg) || x.q[0]; if (q) hold.replaceChildren(image(q)); };
    if (location.protocol === 'file:') return still(L.off);
    try {
      lib ||= await import(new URL(root + 'assets/pdfjs/pdf.min.mjs', location.href)); const base = new URL(root + 'assets/pdfjs/', location.href).href; lib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
      const u = x.f.split('#')[0]; docs[u] ||= lib.getDocument({ url: u, isEvalSupported: false, enableXfa: false, wasmUrl: base + 'wasm/', standardFontDataUrl: base + 'standard_fonts/' }).promise.catch(e => { delete docs[u]; throw e; });
      const doc = await docs[u]; if (my !== seq) return; pg = Math.min(Math.max(1, pg), doc.numPages);
      const go = n => { pg = Math.min(Math.max(1, n), doc.numPages); draw(); }, inp = el('input', { type: 'number', min: 1, max: doc.numPages, value: pg, 'aria-label': L.page, inputmode: 'numeric' }); inp.onchange = () => go(+inp.value || 1);
      const bar = el('div', { class: 'bar' }, el('button', { 'aria-label': L.prev, on: () => go(pg - 1) }, '‹'), inp, el('span', {}, `/ ${doc.numPages}`), el('button', { 'aria-label': L.next, on: () => go(pg + 1) }, '›'), el('button', { 'aria-label': 'zoom -', on: () => { zoom = Math.max(1, zoom - .5); draw(); } }, '−'), el('button', { 'aria-label': 'zoom +', on: () => { zoom = Math.min(3, zoom + .5); draw(); } }, '+'));
      if (x.q.length && !x.q.some(q => q.p === pg)) bar.append(el('button', { class: 'bk', on: () => go(x.q[0].p) }, L.back)); st.replaceWith(bar);
      const page = await doc.getPage(pg); if (my !== seq) return;
      const W = Math.min(hold.clientWidth || 360, 900) * zoom, v0 = page.getViewport({ scale: 1 }), r = Math.min(devicePixelRatio || 1, 3, 4000 / W), v = page.getViewport({ scale: W * r / v0.width }), cv = el('canvas', { width: Math.floor(v.width), height: Math.floor(v.height), role: 'img', 'aria-label': `${L.page} ${pg}` }), w = el('div', { class: 'pgw' }, cv); w.style.width = W + 'px'; hold.replaceChildren(w);
      const bs = x.q.filter(q => q.p === pg).flatMap(q => q.b); boxes(w, bs);
      if (bs.length) { const y = hold.offsetTop + w.offsetHeight * Math.min(...bs.map(b => b[1])) / 100; body.scrollTop = Math.max(0, y - body.clientHeight / 3); if (zoom > 1) hold.scrollLeft = W * Math.min(...bs.map(b => b[0])) / 100 - 10; } else body.scrollTop = 0;
      task = page.render({ canvas: cv, viewport: v }); await task.promise; task = null; w.dataset.done = pg;
    } catch (e) { if (my !== seq || e?.name === 'RenderingCancelledException') return; console.error(e); still(L.err); }
  }
  addEventListener('click', e => { const a = e.target.closest?.('a[data-k]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); keys = a.dataset.k.split(' '); cur = 0; mode = a.dataset.m; zoom = 1; pg = first(); H.style.overflow = 'hidden'; dlg.showModal(); draw(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { if (dlg.open) return; seq++; if (task) { task.cancel(); task = null; } H.style.overflow = ''; dlg.replaceChildren(); });
})();
