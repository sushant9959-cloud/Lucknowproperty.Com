(() => {
  // Loads the properties that SK Properties approved for the website from the CRM.
  // Only approved listings are returned by the CRM (no owner details).
  const CRM = 'https://crm.skpropertieslucknow.com';
  const CENTER = [26.8467, 80.9462]; // Lucknow, used only when an area is not in the known list
  const coordsFor = (text) => {
    const t = String(text || '').toLowerCase();
    for (const name of Object.keys(localities)) if (t.includes(name.toLowerCase().slice(0, 5))) return localities[name]; // tolerant to spelling
    return CENTER;
  };
  fetch(CRM + '/api/public/properties', { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : Promise.reject(new Error('CRM ' + r.status))))
    .then(data => {
      const items = Array.isArray(data.properties) ? data.properties : [];
      listings.length = 0;
      items.forEach(p => listings.push({
        id: String(p.id), type: p.type === 'Sale' ? 'Buy' : 'Rent', bhk: p.bhk, area: p.area, society: p.society || 'Society',
        price: Number(p.price) || 0, furnishing: p.furnishing || '', status: p.status || 'Available',
        photos: (p.photos || []).map(u => CRM + u), availableFrom: p.availableFrom || '', parking: p.parking || '', priceLabel: p.priceLabel || '', size: p.size || '', possession: p.possession || '', propertyType: p.propertyType || '', coords: coordsFor(p.area + ' ' + p.society)
      }));
      render();
    })
    .catch(() => { /* keep the friendly "being added" message if the CRM cannot be reached */ });

  // ---- details view: click a card (or "View photos & details") to see every photo and the full details
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const style = document.createElement('style');
  style.textContent = `
    #listing-grid .card{cursor:pointer}
    #listing-grid .card-foot{flex-wrap:wrap}
    .view-details{border:1px solid #cfe0d7;border-radius:7px;padding:8px 10px;background:#fff;color:#16483a;font:700 12px Arial,sans-serif;cursor:pointer}
    .view-details:hover{background:#f1f8f4}
    .card-foot .foot-actions{display:flex;gap:7px;align-items:center}
    #pd-overlay{position:fixed;inset:0;z-index:9;display:none;place-items:center;padding:14px;background:#173d32cc;overflow:auto}
    #pd-overlay.open{display:grid}
    #pd-box{position:relative;width:min(760px,100%);max-height:calc(100vh - 28px);overflow:auto;border-radius:14px;background:#fff;box-shadow:0 12px 40px #0006}
    #pd-close{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;border:0;border-radius:50%;background:#fff;color:#183d32;font-size:22px;line-height:1;cursor:pointer;box-shadow:0 2px 8px #0004}
    #pd-main{position:relative;background:#e5eee9;min-height:200px}
    #pd-main img{display:block;width:100%;max-height:420px;object-fit:contain;background:#102a22}
    #pd-nophoto{display:grid;place-items:center;height:200px;color:#527266;font-weight:700}
    .pd-nav{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border:0;border-radius:50%;background:#ffffffdd;color:#183d32;font-size:20px;cursor:pointer}
    #pd-prev{left:10px}#pd-next{right:10px}
    #pd-count{position:absolute;bottom:10px;right:12px;padding:3px 9px;border-radius:99px;background:#000a;color:#fff;font-size:12px}
    #pd-thumbs{display:flex;gap:6px;padding:8px 14px 0;overflow-x:auto}
    #pd-thumbs img{width:64px;height:48px;object-fit:cover;border-radius:6px;border:2px solid transparent;cursor:pointer;flex:none}
    #pd-thumbs img.on{border-color:#dea32d}
    #pd-info{padding:16px 18px 18px}
    #pd-info h3{margin:0 0 2px;font:700 22px Georgia,serif;color:#183d32}
    #pd-info .pd-sub{margin:0 0 10px;color:#6d8278;font-size:14px}
    #pd-price{margin:0 0 12px;font-size:24px;font-weight:800;color:#173f33}
    #pd-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;margin:0 0 16px;padding:0;list-style:none;font-size:14px;color:#315347}
    #pd-facts b{display:block;color:#6d8278;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
    #pd-enquire{width:100%;border:0;border-radius:8px;padding:13px;background:#dea32d;color:#513500;font:800 15px Arial,sans-serif;cursor:pointer}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'pd-overlay';
  overlay.innerHTML = '<div id="pd-box" role="dialog" aria-modal="true" aria-label="Property details"><button id="pd-close" type="button" aria-label="Close">×</button><div id="pd-main"></div><div id="pd-thumbs"></div><div id="pd-info"></div></div>';
  document.body.appendChild(overlay);
  let item = null, idx = 0;

  const show = () => {
    const photos = item.photos;
    const main = overlay.querySelector('#pd-main');
    main.innerHTML = photos.length
      ? `<img src="${esc(photos[idx])}" alt="${esc(item.bhk)} in ${esc(item.area)}" />` + (photos.length > 1 ? `<button class="pd-nav" id="pd-prev" type="button" aria-label="Previous photo">‹</button><button class="pd-nav" id="pd-next" type="button" aria-label="Next photo">›</button><span id="pd-count">${idx + 1} / ${photos.length}</span>` : '')
      : '<div id="pd-nophoto">Photos will be added soon</div>';
    overlay.querySelector('#pd-thumbs').innerHTML = photos.length > 1 ? photos.map((u, i) => `<img src="${esc(u)}" data-i="${i}" class="${i === idx ? 'on' : ''}" alt="Photo ${i + 1}" />`).join('') : '';
  };
  const open = (it) => {
    item = it; idx = 0;
    const facts = (it.type === 'Buy' ? [['Status', it.status], ['Property type', it.propertyType], ['Area / size', it.size], ['Possession', it.possession], ['Parking', it.parking], ['Reference', it.id]] : [['Status', it.status], ['Furnishing', it.furnishing], ['Available from', it.availableFrom], ['Parking', it.parking], ['Reference', it.id]]).filter(f => f[1]);
    overlay.querySelector('#pd-info').innerHTML = `<h3>${esc(it.bhk)} · ${esc(it.area)}</h3><p class="pd-sub">${esc(it.society)}</p><p id="pd-price">${it.type === 'Buy' ? esc(it.priceLabel || ('₹' + new Intl.NumberFormat('en-IN').format(it.price))) : '₹' + new Intl.NumberFormat('en-IN').format(it.price) + '/month'}</p><ul id="pd-facts">${facts.map(f => `<li><b>${esc(f[0])}</b>${esc(f[1])}</li>`).join('')}</ul><button id="pd-enquire" type="button">Enquire about this property</button>`;
    show();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const close = () => { overlay.classList.remove('open'); document.body.style.overflow = ''; };
  const step = (d) => { if (item && item.photos.length > 1) { idx = (idx + d + item.photos.length) % item.photos.length; show(); } };

  overlay.addEventListener('click', (e) => {
    const t = e.target;
    if (t === overlay || t.id === 'pd-close') return close();
    if (t.id === 'pd-prev') return step(-1);
    if (t.id === 'pd-next') return step(1);
    if (t.dataset && t.dataset.i !== undefined && t.closest('#pd-thumbs')) { idx = Number(t.dataset.i); return show(); }
    if (t.id === 'pd-enquire') { const it = item; close(); if (typeof window.openEnquiry === 'function') window.openEnquiry(it); const m = document.querySelector('#enquiry-modal'); if (m) m.classList.add('open'); }
  });
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
  });

  const grid = document.querySelector('#listing-grid');
  const decorate = () => {
    grid.querySelectorAll('.card').forEach(card => {
      const ref = (card.querySelector('[data-id]') || {}).dataset;
      const it = ref && listings.find(x => x.id === ref.id);
      if (!it || it.type !== 'Buy' || card.dataset.saleFixed) return;
      card.dataset.saleFixed = '1';
      const price = card.querySelector('.price'), meta = card.querySelector('.meta');
      if (price) price.textContent = it.priceLabel || ('₹' + new Intl.NumberFormat('en-IN').format(it.price));
      if (meta) meta.textContent = [it.society, it.propertyType, it.size].filter(Boolean).join(' · ');
    });
    grid.querySelectorAll('.card-foot').forEach(foot => {
      if (foot.querySelector('.view-details')) return;
      const enq = foot.querySelector('[data-id]');
      if (!enq) return;
      const wrap = document.createElement('div');
      wrap.className = 'foot-actions';
      const more = document.createElement('button');
      more.type = 'button'; more.className = 'view-details'; more.textContent = 'View photos & details';
      enq.parentNode.insertBefore(wrap, enq);
      wrap.append(more, enq);
    });
  };
  new MutationObserver(decorate).observe(grid, { childList: true });
  decorate();
  grid.addEventListener('click', (e) => {
    if (e.target.closest('[data-id]')) return; // the Enquire button keeps its own action
    const card = e.target.closest('.card');
    if (!card) return;
    const ref = (card.querySelector('[data-id]') || {}).dataset;
    const it = listings.find(x => ref && x.id === ref.id);
    if (it) open(it);
  });
})();
