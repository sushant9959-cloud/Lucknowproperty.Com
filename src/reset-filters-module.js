(() => {
  const filters = document.querySelector('.filters');
  if (!filters || document.querySelector('#reset-filters')) return;

  const resetButton = document.createElement('button');
  resetButton.id = 'reset-filters';
  resetButton.className = 'reset-filters';
  resetButton.type = 'button';
  resetButton.textContent = 'Reset filters';
  resetButton.setAttribute('aria-label', 'Clear all property filters');

  resetButton.addEventListener('click', () => {
    ['search', 'price', 'radius', 'bhk'].forEach((id) => {
      document.querySelector(`#${id}`).value = '';
    });

    const location = document.querySelector('#near-location');
    location.value = '';
    location.dispatchEvent(new Event('change', { bubbles: true }));
  });

  filters.appendChild(resetButton);
})();
