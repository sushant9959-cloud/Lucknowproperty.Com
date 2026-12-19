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
        photos: (p.photos || []).map(u => CRM + u), coords: coordsFor(p.area + ' ' + p.society)
      }));
      render();
    })
    .catch(() => { /* keep the friendly "being added" message if the CRM cannot be reached */ });
})();
