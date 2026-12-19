(() => {
  // Real enquiry: opens WhatsApp to SK Properties with the details filled in,
  // and also sends a copy to the owner's email (via FormSubmit).
  const WHATSAPP = '918920717977';
  const CRM_ENQUIRY_URL = 'https://crm.skpropertieslucknow.com/api/enquiries';
  const EMAIL = 'sushant9959@gmail.com';
  const form = document.querySelector('#enquiry-form');
  if (!form) return;
  let current = null;

  const baseOpen = window.openEnquiry;
  window.openEnquiry = function (item) {
    current = item;
    document.querySelector('#success-message').style.display = 'none';
    return baseOpen.apply(this, arguments);
  };

  form.onsubmit = (event) => {
    event.preventDefault();
    const name = document.querySelector('#enquiry-name').value.trim();
    const phone = document.querySelector('#enquiry-phone').value.trim();
    const note = document.querySelector('#enquiry-message').value.trim();
    const digits = phone.replace(/\D/g, '');
    const success = document.querySelector('#success-message');
    if (name.length < 2 || digits.length < 10) {
      success.style.display = 'block';
      success.style.color = '#b3261e';
      success.textContent = 'Please enter your name and a valid 10-digit mobile number.';
      return;
    }
    const property = current
      ? `${current.bhk} in ${current.area}, ${current.society} (Ref ${current.id}, ₹${new Intl.NumberFormat('en-IN').format(current.price)})`
      : 'General enquiry';
    const text = [
      'Hello SK Properties, I would like to enquire.',
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Property: ${property}`,
      note ? `Requirement: ${note}` : ''
    ].filter(Boolean).join('\n');
    const link = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

    // main route: save the enquiry straight into the CRM (it appears as a New Lead)
    try {
      const crmMessage = [property !== 'General enquiry' ? `Property: ${property}` : '', note ? `Requirement: ${note}` : ''].filter(Boolean).join('\n') || 'Enquiry from website';
      fetch(CRM_ENQUIRY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, phone,
          type: current && current.type === 'Buy' ? 'Sale' : 'Rent',
          message: crmMessage,
          location: current ? `${current.area}, ${current.society}` : '',
          propertyType: current ? current.bhk : '',
          budget: current ? String(current.price) : ''
        }),
        keepalive: true
      }).catch(() => {});
    } catch (e) { /* WhatsApp and email still work */ }

    try {
      fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: `New enquiry from ${name}`, _template: 'table', Name: name, Mobile: phone, Property: property, Requirement: note || '-' }),
        keepalive: true
      }).catch(() => {});
    } catch (e) { /* the WhatsApp message is the main route */ }

    success.style.display = 'block';
    success.style.color = '#197047';
    success.innerHTML = `Thank you! WhatsApp is opening with your details — please press <strong>Send</strong>. If it did not open, <a href="${link}" target="_blank" rel="noopener">tap here to send on WhatsApp</a>.`;
    const opened = window.open(link, '_blank');
    if (opened) { try { opened.opener = null; } catch (e) { /* ignore */ } } else { location.href = link; }
  };

  // show the contact number in the footer
  const foot = document.querySelector('#contact .wrap');
  if (foot && !foot.querySelector('.wa-link')) {
    foot.insertAdjacentHTML('beforeend', ` · <a class="wa-link" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener" style="color:#16483a;font-weight:700">WhatsApp: +91 89207 17977</a>`);
  }
})();
