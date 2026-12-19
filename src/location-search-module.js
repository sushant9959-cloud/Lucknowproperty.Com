(() => {
  // "Search by location": customer sets where they are, then sees only nearby properties.
  const filters = document.querySelector('.filters');
  const areaSelect = document.querySelector('#near-location');
  const radiusSelect = document.querySelector('#radius');
  const gpsButton = document.querySelector('#use-current-location');
  const note = document.querySelector('#nearby-note');
  if (!filters || !areaSelect || !radiusSelect || !gpsButton || !note || document.querySelector('#location-search')) return;

  const DEFAULT_RADIUS = '10';
  const IDLE = 'Choose your area or use your current location, then click <strong>Search nearby</strong>.';
  let pending = null, pendingName = '', appliedName = '';

  const make = (tag, className, html) => {
    const el = document.createElement(tag);
    el.className = className;
    if (html) el.innerHTML = html;
    return el;
  };
  const field = (label, control) => {
    const wrap = make('label', 'loc-field', `<span>${label}</span>`);
    wrap.appendChild(control);
    return wrap;
  };
  const say = (html) => { note.innerHTML = html; };

  areaSelect.options[0].textContent = 'Choose your area';

  const searchButton = make('button', 'loc-search', 'Search nearby');
  const clearButton = make('button', 'loc-clear', 'Clear');
  searchButton.type = clearButton.type = 'button';
  searchButton.id = 'loc-search';
  clearButton.id = 'loc-clear';

  const panel = make('section', 'loc-panel');
  panel.id = 'location-search';
  panel.appendChild(make('div', 'loc-head', '<h3>⌖ Search by location</h3><p>Set where you are, then see only the properties near you.</p>'));
  const row = make('div', 'loc-row');
  row.append(gpsButton, make('span', 'loc-or', 'or'), field('Your area', areaSelect), field('Distance', radiusSelect));
  const actions = make('div', 'loc-actions');
  actions.append(searchButton, clearButton);
  row.appendChild(actions);
  note.className = 'loc-status';
  panel.append(row, note);
  filters.parentNode.insertBefore(panel, filters);
  const oldBar = document.querySelector('.nearby-tools');
  if (oldBar) oldBar.remove();
  say(IDLE);

  const radiusText = () => (radiusSelect.value ? `within <strong>${radiusSelect.value} km</strong> of` : 'from');

  function runSearch() {
    if (!pending) { say('Please choose your area or use your current location first.'); return; }
    origin = pending;
    appliedName = pendingName;
    if (!radiusSelect.value) radiusSelect.value = DEFAULT_RADIUS;
    render();
    say(`Showing properties ${radiusText()} <strong>${appliedName}</strong>, nearest first.`);
    document.querySelector('#listing-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function clearLocation() {
    pending = null; pendingName = ''; appliedName = ''; origin = null;
    areaSelect.value = ''; radiusSelect.value = '';
    say(IDLE);
    render();
  }

  areaSelect.onchange = () => {
    if (!areaSelect.value) { clearLocation(); return; }
    pending = localities[areaSelect.value];
    pendingName = areaSelect.value;
    say(`<strong>${pendingName}</strong> selected. Click <strong>Search nearby</strong> to see properties around it.`);
  };

  gpsButton.onclick = () => {
    if (!navigator.geolocation) { say('Current location is not supported on this device. Please choose your area instead.'); return; }
    say('Finding your location…');
    navigator.geolocation.getCurrentPosition((position) => {
      pending = [position.coords.latitude, position.coords.longitude];
      pendingName = 'your current location';
      areaSelect.value = '';
      runSearch();
    }, () => say('Location permission was not allowed. Please choose your area instead.'));
  };

  radiusSelect.addEventListener('input', () => {
    if (origin && appliedName) say(`Showing properties ${radiusText()} <strong>${appliedName}</strong>, nearest first.`);
  });
  searchButton.onclick = runSearch;
  clearButton.onclick = clearLocation;

  // When nothing is within the chosen distance, tell the customer how far the nearest property is.
  const baseRender = window.render;
  window.render = function () {
    baseRender.apply(this, arguments);
    const empty = document.querySelector('#listing-grid .empty');
    if (!empty || !origin) return;
    const km = listings.filter((x) => x.type === currentType).map((x) => distance(origin, x.coords));
    if (km.length) empty.textContent = `No property matches within this distance. The nearest ${currentType === 'Rent' ? 'rental' : 'sale'} property is ${Math.min(...km).toFixed(1)} km away. Try a larger distance or change the other filters.`;
  };
})();
