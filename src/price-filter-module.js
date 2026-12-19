(() => {
  const priceOptions = {
    Rent: [
      ['', 'Any rent'],
      ['0-10000', 'Up to ₹10,000'],
      ['10001-15000', '₹10,000 – ₹15,000'],
      ['15001-25000', '₹15,000 – ₹25,000'],
      ['25001-50000', '₹25,000 – ₹50,000'],
      ['50001-999999999', '₹50,000 and above']
    ],
    Buy: [
      ['', 'Any sale price'],
      ['0-2500000', 'Up to ₹25 Lakh'],
      ['2500001-5000000', '₹25 Lakh – ₹50 Lakh'],
      ['5000001-7500000', '₹50 Lakh – ₹75 Lakh'],
      ['7500001-10000000', '₹75 Lakh – ₹1 Crore'],
      ['10000001-20000000', '₹1 Crore – ₹2 Crore'],
      ['20000001-999999999', 'Above ₹2 Crore']
    ]
  };

  const priceSelect = document.querySelector('#price');

  const setPriceOptions = (type) => {
    priceSelect.innerHTML = priceOptions[type]
      .map(([value, label]) => `<option value="${value}">${label}</option>`)
      .join('');
    priceSelect.value = '';
  };

  setPriceOptions('Rent');

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      setPriceOptions(tab.dataset.type);
      priceSelect.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
})();
