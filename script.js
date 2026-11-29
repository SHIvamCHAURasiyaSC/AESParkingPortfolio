/* Portfolio scripts: mobile menu, design tabs, current-section nav, enquiry form. */
(function () {
  'use strict';

  /* Replace with the real WhatsApp number: country code + number, digits only. */
  var WHATSAPP_NUMBER = '919769375707';

  var header = document.getElementById('site-header');
  var toggle = header.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  /* ---------------- Mobile menu ---------------- */
  var outside = [document.querySelector('.skip-link'), document.getElementById('main'), document.querySelector('.site-footer')];
  var desktop = window.matchMedia('(min-width: 768px)');

  function menuOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  function setMenu(open, restoreFocus) {
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    outside.forEach(function (el) {
      if (el) { el.inert = open; }
    });
    if (open) {
      var first = nav.querySelector('a');
      if (first) { first.focus(); }
    } else if (restoreFocus) {
      toggle.focus();
    }
  }

  toggle.addEventListener('click', function () {
    setMenu(!menuOpen(), true);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menuOpen()) { setMenu(false, true); }
  });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('a') && menuOpen()) { setMenu(false, false); }
  });

  function onBreakpoint(event) {
    if (event.matches && menuOpen()) { setMenu(false, false); }
  }

  if (desktop.addEventListener) {
    desktop.addEventListener('change', onBreakpoint);
  } else if (desktop.addListener) {
    desktop.addListener(onBreakpoint);
  }

  /* ---------------- Design tabs (WAI-ARIA tabs, manual activation) ---------------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (tab) {
    return document.getElementById(tab.getAttribute('aria-controls'));
  });

  function selectTab(index, focus) {
    tabs.forEach(function (tab, i) {
      var selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    if (focus) { tabs[index].focus(); }
    tabs[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { selectTab(index, false); });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowRight') { next = (index + 1) % tabs.length; }
      if (event.key === 'ArrowLeft') { next = (index - 1 + tabs.length) % tabs.length; }
      if (event.key === 'Home') { next = 0; }
      if (event.key === 'End') { next = tabs.length - 1; }
      if (next !== null) {
        event.preventDefault();
        selectTab(next, true);
      }
    });
  });

  function panelIndexFromHash(hash) {
    for (var i = 0; i < panels.length; i++) {
      if ('#' + panels[i].id === hash) { return i; }
    }
    return -1;
  }

  /* Links such as href="#design-tower" open that tab and scroll to the designs section. */
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#design-"]');
    if (!link) { return; }
    var index = panelIndexFromHash(link.getAttribute('href'));
    if (index < 0) { return; }
    event.preventDefault();
    selectTab(index, false);
    document.getElementById('designs').scrollIntoView();
    tabs[index].focus({ preventScroll: true });
    if (history.replaceState) { history.replaceState(null, '', link.getAttribute('href')); }
  });

  if (tabs.length) {
    var start = panelIndexFromHash(window.location.hash);
    selectTab(start < 0 ? 0 : start, false);
    if (start >= 0) {
      document.getElementById('designs').scrollIntoView();
    }
  }

  /* Opening the page at #design-… makes the browser focus the panel itself.
     Drop that focus so the whole panel is not outlined. */
  function clearPanelFocus() {
    var active = document.activeElement;
    if (active && active.getAttribute('role') === 'tabpanel') { active.blur(); }
  }

  clearPanelFocus();
  window.addEventListener('load', clearPanelFocus);

  /* ---------------- Highlight the nav link for the section in view ---------------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('li a[href^="#"]'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  function setCurrent(id) {
    navLinks.forEach(function (link) {
      var current = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-current', current);
      if (current) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setCurrent(entry.target.id); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------------- Enquiry form: validate, then open WhatsApp ---------------- */
  var form = document.getElementById('enquiry-form');

  if (form) {
    var status = document.getElementById('form-status');
    var messages = {
      name: 'Please enter your name.',
      phone: 'Please enter a phone number with at least 10 digits.'
    };

    function showError(field, message) {
      var error = document.getElementById(field.id + '-error');
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (error) { error.textContent = message || ''; }
    }

    function check(field) {
      var value = field.value.trim();
      if (field.id === 'name' && !value) { return messages.name; }
      if (field.id === 'phone' && value.replace(/\D/g, '').length < 10) { return messages.phone; }
      return '';
    }

    ['name', 'phone'].forEach(function (id) {
      var field = document.getElementById(id);
      field.addEventListener('blur', function () {
        if (field.value) { showError(field, check(field)); }
      });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') { showError(field, check(field)); }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      status.textContent = '';

      var firstInvalid = null;
      ['name', 'phone'].forEach(function (id) {
        var field = document.getElementById(id);
        var message = check(field);
        showError(field, message);
        if (message && !firstInvalid) { firstInvalid = field; }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var data = new FormData(form);
      var lines = [
        'Hello, I would like a parking system quote.',
        '',
        'Name: ' + data.get('name'),
        'Phone: ' + data.get('phone')
      ];
      if (data.get('site')) { lines.push('Site type: ' + data.get('site')); }
      if (data.get('system')) { lines.push('System: ' + data.get('system')); }
      if (data.get('location')) { lines.push('Location: ' + data.get('location')); }
      if (data.get('cars')) { lines.push('Cars to park: ' + data.get('cars')); }
      if (data.get('message')) { lines.push('', 'Details: ' + data.get('message')); }

      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      status.textContent = 'WhatsApp opened in a new tab with your details. Press send there to reach me.';
    });
  }

  /* ---------------- Footer year ---------------- */
  var year = document.getElementById('year');
  if (year) { year.textContent = String(new Date().getFullYear()); }
})();
