(() => {
  const bhkSelect = document.querySelector('#bhk');
  const selectedValue = bhkSelect.value;

  ['4 BHK', '5 BHK'].forEach((bhk) => {
    if ([...bhkSelect.options].some((option) => option.value === bhk)) return;

    const option = document.createElement('option');
    option.value = bhk;
    option.textContent = bhk;
    bhkSelect.appendChild(option);
  });

  bhkSelect.value = selectedValue;
})();
