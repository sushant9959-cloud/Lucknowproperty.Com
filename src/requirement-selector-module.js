(() => {
  const tabs = document.querySelector('.listing-head .tabs');
  if (!tabs || tabs.parentElement.classList.contains('requirement-choice')) return;

  const choice = document.createElement('div');
  choice.className = 'requirement-choice';
  choice.innerHTML = '<p class="requirement-choice__label">What is your requirement?</p>';

  tabs.parentNode.insertBefore(choice, tabs);
  choice.appendChild(tabs);
})();
