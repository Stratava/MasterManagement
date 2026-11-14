// Master Management site: nav menus, Book a demo modal, FAQ accordion, contact form, pricing calculator and Try Manje.
(function () {
  var LEAD_EMAIL = 'hello@mastermanagement.africa';

  function mailto(subject, fields) {
    var body = fields.map(function (f) { return f[0] + ': ' + (f[1] || ''); }).join('\n');
    return 'mailto:' + LEAD_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function val(form, name) {
    var el = form.elements[name];
    return el ? el.value.trim() : '';
  }

  // Required fields: mark what is missing next to the field and move focus to the first problem
  function validate(form, rules) {
    var firstBad = null;
    rules.forEach(function (rule) {
      var input = form.elements[rule[0]];
      var value = input.value.trim();
      var ok = rule[0] === 'email' ? /^\S+@\S+\.\S+$/.test(value) : value !== '';
      var errId = input.id + '-error';
      var err = document.getElementById(errId);
      if (ok) {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        if (err) err.remove();
        return;
      }
      if (!err) {
        err = document.createElement('p');
        err.id = errId;
        err.className = 'field-error';
        input.parentNode.appendChild(err);
      }
      err.textContent = rule[1];
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', errId);
      if (!firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function clearErrors(form) {
    form.querySelectorAll('.field-error').forEach(function (e) { e.remove(); });
    form.querySelectorAll('[aria-invalid]').forEach(function (e) {
      e.removeAttribute('aria-invalid');
      e.removeAttribute('aria-describedby');
    });
  }

  // Nav dropdowns: the login menu, and the section menu shown on narrower screens. One open at a time.
  var menus = [
    { toggle: document.getElementById('login-toggle'), menu: document.getElementById('login-menu') },
    { toggle: document.getElementById('nav-toggle'), menu: document.getElementById('nav-menu') }
  ];
  function setOne(m, open) {
    m.menu.hidden = !open;
    m.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function setMenu(open) {
    // Kept for callers that only need everything closed
    menus.forEach(function (m) { setOne(m, false); });
  }
  menus.forEach(function (m) {
    m.toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = m.menu.hidden;
      setMenu(false);
      setOne(m, open);
    });
    m.menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOne(m, false);
    });
  });
  document.addEventListener('click', function (e) {
    menus.forEach(function (m) {
      if (!m.menu.hidden && !m.menu.contains(e.target)) setOne(m, false);
    });
  });

  // Book a demo modal
  var modal = document.getElementById('demo-modal');
  var demoForm = document.getElementById('demo-form');
  var demoDone = document.getElementById('demo-done');
  var lastFocus = null;

  function openDemo(e) {
    // The triggers are links to the contact form, so the page still works if this script does not run
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    setMenu(false);
    demoForm.hidden = false;
    demoDone.hidden = true;
    demoError.hidden = true;
    clearErrors(demoForm);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    // The form's first inputs are hidden (form name and honeypot), so name the visible one
    var first = demoForm.elements.name;
    if (first) first.focus();
  }

  function closeDemo() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll('[data-open-demo]').forEach(function (el) {
    el.addEventListener('click', openDemo);
  });
  modal.querySelectorAll('[data-close-demo]').forEach(function (el) {
    el.addEventListener('click', closeDemo);
  });
  modal.querySelector('[data-demo-backdrop]').addEventListener('click', function (e) {
    if (e.target === e.currentTarget) closeDemo();
  });
  // Keep Tab inside the dialog while it is open
  modal.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var focusable = Array.prototype.filter.call(
      modal.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]):not([tabindex="-1"]), textarea'),
      function (n) { return n.offsetParent !== null; }
    );
    if (!focusable.length) return;
    var first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // Submissions go to Netlify Forms, which emails them on. If that fails, offer the email route instead.
  var demoError = document.getElementById('demo-error');
  var demoSubmit = demoForm.querySelector('[type="submit"]');

  function demoMailto() {
    var company = val(demoForm, 'company');
    return mailto('Demo request' + (company ? ': ' + company : ''), [
      ['Name', val(demoForm, 'name')],
      ['Company', company],
      ['Email', val(demoForm, 'email')],
      ['Mobile', val(demoForm, 'phone')],
      ['Schemes under management', val(demoForm, 'schemes')],
      ['Message', val(demoForm, 'msg')]
    ]);
  }

  function postForm(form) {
    return fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
    });
  }

  // A failed send keeps what the visitor typed and offers their email app as a way through
  function showSendError(el, text, href, linkText) {
    var a = document.createElement('a');
    a.href = href;
    a.textContent = linkText;
    el.textContent = text;
    el.append(' Please try again, or ', a, '.');
    el.classList.add('form-status-error');
    el.hidden = false;
  }

  demoForm.addEventListener('submit', function (e) {
    e.preventDefault();
    demoError.hidden = true;
    if (!validate(demoForm, [['name', 'Add your name.'], ['email', 'Add a valid work email.']])) return;
    demoSubmit.disabled = true;
    demoSubmit.textContent = 'Sending…';
    postForm(demoForm).then(function () {
      demoForm.reset();
      demoForm.hidden = true;
      demoDone.hidden = false;
      document.getElementById('demo-done-title').focus();
    }).catch(function () {
      showSendError(demoError, 'Your request didn’t send.', demoMailto(), 'email your request instead');
    }).then(function () {
      demoSubmit.disabled = false;
      demoSubmit.textContent = 'Request demo';
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!modal.hidden) closeDemo();
    else menus.forEach(function (m) {
      if (!m.menu.hidden) { setOne(m, false); m.toggle.focus(); }
    });
  });

  // FAQ accordion: one open at a time
  document.querySelectorAll('[data-faq]').forEach(function (faq) {
    var items = faq.querySelectorAll('.mm-faq-item');
    items.forEach(function (item) {
      item.querySelector('.mm-faq-q').addEventListener('click', function () {
        var wasOpen = item.classList.contains('mm-faq-open');
        items.forEach(function (other) {
          other.classList.remove('mm-faq-open');
          other.querySelector('.mm-faq-q').setAttribute('aria-expanded', 'false');
          other.querySelector('.mm-faq-a').hidden = true;
        });
        if (!wasOpen) {
          item.classList.add('mm-faq-open');
          item.querySelector('.mm-faq-q').setAttribute('aria-expanded', 'true');
          item.querySelector('.mm-faq-a').hidden = false;
        }
      });
    });
  });

  // Contact form: sent through Netlify Forms, like the demo request
  var contact = document.getElementById('contact-form');
  var contactStatus = document.getElementById('contact-status');
  var contactSubmit = contact.querySelector('[type="submit"]');

  function contactMailto() {
    var company = val(contact, 'company');
    return mailto(val(contact, 'topic') + (company ? ': ' + company : ''), [
      ['Name', val(contact, 'name')],
      ['Company', company],
      ['Email', val(contact, 'email')],
      ['Schemes under management', val(contact, 'schemes')],
      ['Message', val(contact, 'msg')]
    ]);
  }

  contact.addEventListener('submit', function (e) {
    e.preventDefault();
    contactStatus.hidden = true;
    if (!validate(contact, [['name', 'Add your name.'], ['email', 'Add a valid work email.'], ['msg', 'Tell us how we can help.']])) return;
    contactSubmit.disabled = true;
    contactSubmit.textContent = 'Sending…';
    postForm(contact).then(function () {
      contact.reset();
      contactStatus.classList.remove('form-status-error');
      contactStatus.textContent = 'Thank you. Your message has reached us and we’ll reply within one working day.';
      contactStatus.hidden = false;
    }).catch(function () {
      showSendError(contactStatus, 'Your message didn’t send.', contactMailto(), 'email us instead');
    }).then(function () {
      contactSubmit.disabled = false;
      contactSubmit.textContent = 'Send message';
    });
  });

  // Buttons such as "Register as a provider" take the visitor to the contact form with the topic chosen
  document.querySelectorAll('[data-topic]').forEach(function (link) {
    link.addEventListener('click', function () {
      contact.elements.topic.value = link.getAttribute('data-topic');
      setTimeout(function () { contact.elements.name.focus({ preventScroll: true }); }, 0);
    });
  });

  // Pricing calculator: Standard is free; Plus is floor area x the rate for the chosen complexity (minimum fee applies); modules are priced by unit band
  var calcEl = document.getElementById('price-calc');
  if (calcEl) {
    var LEVELS = [
      { name: 'Low', rate: 0.15 },
      { name: 'Moderate', rate: 0.25 },
      { name: 'High', rate: 0.40 },
      { name: 'Very high', rate: 0.58 }
    ];
    var MIN_FEE = 1500;
    var FOUNDERS_OFF = 0.15;
    // Findings, CSOS filings, Finance insights: up to 100, 101 to 250, 251+ units
    var MODULES = [[750, 1250, 1950], [350, 350, 450], [650, 1050, 1500]];
    var fmt = function (n) { return 'R' + Math.round(n).toLocaleString('en-US'); };
    var el = function (id) { return document.getElementById(id); };
    var lastQuote = '';

    function recalc() {
      var sqm = Math.max(0, parseFloat(el('p-sqm').value) || 0);
      var units = Math.max(0, parseInt(el('p-units').value, 10) || 0);
      var picked = calcEl.querySelector('input[name="p-level"]:checked');
      var level = LEVELS[picked ? parseInt(picked.value, 10) : 1];
      var isPlus = calcEl.querySelector('input[name="p-plan"]:checked').value === 'plus';
      el('p-levels').disabled = !isPlus;
      el('p-sqm').disabled = !isPlus;
      var raw = Math.round(sqm * level.rate);
      var plus = isPlus ? Math.max(raw, MIN_FEE) : 0;
      var band = units <= 100 ? 0 : units <= 250 ? 1 : 2;
      var mods = 0, chosen = [];
      calcEl.querySelectorAll('[data-module]').forEach(function (c) {
        if (c.checked) { mods += MODULES[c.getAttribute('data-module')][band]; chosen.push(c.parentNode.textContent.trim()); }
      });
      var monthly = plus + mods;
      var year = monthly * 12;
      var off = Math.round(year * FOUNDERS_OFF);
      var upfront = year - off;

      el('r-tier').textContent = isPlus ? level.name + ' complexity' : 'Standard';
      el('r-plus-label').textContent = isPlus ? 'Plus at R' + level.rate.toFixed(2) + ' per sqm' : 'Standard platform';
      el('r-plus').textContent = isPlus ? fmt(plus) : 'Free';
      el('r-founders').hidden = monthly === 0;
      el('r-mods').textContent = fmt(mods);
      el('r-mods-row').hidden = chosen.length === 0;
      el('r-monthly').textContent = fmt(monthly);
      el('r-unit').textContent = units ? 'R' + (monthly / units).toFixed(2) : 'n/a';
      el('r-year').textContent = fmt(year);
      el('r-off').textContent = '\u2212' + fmt(off);
      el('r-upfront').textContent = fmt(upfront);
      el('r-permonth').textContent = fmt(upfront / 12);

      var notes = [];
      if (!isPlus) notes.push(monthly ? 'Standard is free. You pay only for the premium modules you switch on.' : 'Standard is free. Add premium modules or choose Plus to see a price.');
      if (isPlus && raw < MIN_FEE) notes.push('The minimum fee of ' + fmt(MIN_FEE) + ' per scheme per month applies.');
      if (isPlus && level === LEVELS[3]) notes.push('Very high complexity schemes are priced on quote. This is an indication.');
      var note = el('r-note');
      note.textContent = notes.join(' ');
      note.hidden = notes.length === 0;

      lastQuote = 'Pricing estimate: ' + (isPlus ? sqm + ' sqm, ' : '') + units + ' units' + (isPlus ? ', ' + level.name.toLowerCase() + ' complexity. ' : '. ') +
        (isPlus ? 'Plus ' + fmt(plus) + '/month' : 'Standard, free') + (chosen.length ? ', with ' + chosen.join(', ') + ' ' + fmt(mods) + '/month' : '') +
        ': ' + fmt(monthly) + '/month excl. VAT.';
    }

    calcEl.addEventListener('input', recalc);
    calcEl.addEventListener('change', recalc);
    el('r-quote').addEventListener('click', function () {
      var msg = document.getElementById('d-msg');
      if (msg) msg.value = lastQuote;
    });
    recalc();
  }

  // Try Manje: the demo panel slides up after a moment, and stays closed once the visitor closes it
  var manjeLauncher = document.getElementById('manje-launcher');
  var manjePanel = document.getElementById('manje-panel');
  var MANJE_KEY = 'mm-manje-closed';
  function setManje(open, remember) {
    manjePanel.hidden = !open;
    manjeLauncher.hidden = open;
    manjeLauncher.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (remember) {
      try { if (open) localStorage.removeItem(MANJE_KEY); else localStorage.setItem(MANJE_KEY, '1'); } catch (err) { /* storage blocked: fine */ }
    }
  }
  manjeLauncher.addEventListener('click', function () { setManje(true, true); });
  manjePanel.querySelector('[data-manje-close]').addEventListener('click', function () {
    setManje(false, true);
    manjeLauncher.focus();
  });
  document.addEventListener('keydown', function (e) {
    // Escape closes the panel only when the visitor is in it, not when they are closing the demo dialog or a menu
    if (e.key === 'Escape' && !manjePanel.hidden && manjePanel.contains(document.activeElement)) { setManje(false, true); manjeLauncher.focus(); }
  });
  var manjeClosed = false;
  try { manjeClosed = localStorage.getItem(MANJE_KEY) === '1'; } catch (err) { /* storage blocked */ }
  // On small screens the panel would cover the hero, so it waits behind the launcher there
  var roomForPanel = window.matchMedia('(min-width: 721px)').matches;
  if (!manjeClosed && roomForPanel) setTimeout(function () { if (manjePanel.hidden && modal.hidden) setManje(true, false); }, 1500);
})();
