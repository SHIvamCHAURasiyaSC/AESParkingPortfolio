/* Portfolio scripts: mobile menu, design tabs, current-section nav, enquiry form. */
(function () {
  'use strict';

  /* WhatsApp number used by the enquiry form: country code + number, digits only.
     Keep in sync with the wa.me links in index.html. */
  var WHATSAPP_NUMBER = '919769375707';

  var header = document.getElementById('site-header');
  var toggle = header.querySelector('.nav-toggle');
  var brand = header.querySelector('.brand');
  var nav = document.getElementById('site-nav');

  /* ---------------- Mobile menu ---------------- */
  var outside = [document.querySelector('.skip-link'), document.getElementById('main'), document.querySelector('.site-footer')];
  var desktop = window.matchMedia('(min-width: 768px)');

  function menuOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  function menuItems() {
    return [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll('a[href], button:not([disabled])')));
  }

  function focusTarget(hash) {
    var target = hash && hash.charAt(0) === '#' && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!target) { return; }
    var heading = target.querySelector('h1, h2') || target;
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  function setMenu(open, restoreFocus) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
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
    if (!menuOpen()) { return; }
    if (event.key === 'Escape') { setMenu(false, true); return; }
    if (event.key !== 'Tab') { return; }

    var items = menuItems();
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || items.indexOf(active) === -1) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || items.indexOf(active) === -1) {
      event.preventDefault();
      first.focus();
    }
  });

  nav.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (!link || !menuOpen()) { return; }
    var hash = link.getAttribute('href');
    setMenu(false, false);
    /* Defer: the browser's own fragment navigation would otherwise reset focus to the body. */
    if (hash && hash.charAt(0) === '#') {
      window.setTimeout(function () { focusTarget(hash); }, 0);
    }
  });

  if (brand) {
    brand.addEventListener('click', function () {
      if (!menuOpen()) { return; }
      setMenu(false, false);
      window.setTimeout(function () { focusTarget('#home'); }, 0);
    });
  }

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
    /* No scrollIntoView here: on page load it used to pull the visitor down to the
       tabs. Keyboard focus scrolls the tab into view on its own when needed. */
    if (focus) { tabs[index].focus(); }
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

  /* Scroll to the designs section heading, not the panel, and skip smooth animation
     for this correction so deep links land in the right place immediately. */
  function scrollToDesigns() {
    var designs = document.getElementById('designs');
    if (!designs) { return; }
    var root = document.documentElement;
    var offset = parseFloat(window.getComputedStyle(root).scrollPaddingTop) || 0;
    var top = Math.max(0, designs.getBoundingClientRect().top + window.pageYOffset - offset);
    var previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = previous;
  }

  /* Opening the page at #design-… makes the browser focus the panel itself.
     Drop that focus so the whole panel is not outlined. */
  function clearPanelFocus() {
    var active = document.activeElement;
    if (active && active.getAttribute('role') === 'tabpanel') { active.blur(); }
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
      /* Wait for the browser's own fragment scroll on load, then show the heading and tabs. */
      window.addEventListener('load', function () {
        window.setTimeout(function () {
          scrollToDesigns();
          clearPanelFocus();
        }, 0);
      });
    }
  }

  window.addEventListener('hashchange', function () {
    var index = panelIndexFromHash(window.location.hash);
    if (index < 0) { return; }
    selectTab(index, false);
    scrollToDesigns();
    clearPanelFocus();
  });

  clearPanelFocus();
  window.addEventListener('load', clearPanelFocus);

  /* ---------------- Highlight the nav link for the section in view ---------------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('li a[href^="#"]'));
  /* Observe every section so sections without a nav link (such as FAQ) clear the highlight. */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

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
      phone: 'Please enter a phone number with 10 to 13 digits.',
      cars: 'Enter the number of cars as a whole number, 1 or more.'
    };
    var fieldsToValidate = ['name', 'phone', 'cars'];

    function showError(field, message) {
      var error = document.getElementById(field.id + '-error');
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (error) { error.textContent = message || ''; }
    }

    function check(field) {
      var value = field.value.trim();
      if (field.id === 'name') { return value ? '' : messages.name; }
      if (field.id === 'phone') {
        var digits = value.replace(/\D/g, '');
        if (!/^[+\d\s\-().]+$/.test(value) || digits.length < 10 || digits.length > 13) {
          return messages.phone;
        }
      }
      if (field.id === 'cars') {
        if (!value) { return ''; }
        if (!/^\d+$/.test(value) || Number(value) < 1) { return messages.cars; }
      }
      return '';
    }

    fieldsToValidate.forEach(function (id) {
      var field = document.getElementById(id);
      if (!field) { return; }
      field.addEventListener('blur', function () {
        if (field.value.trim() || field.getAttribute('aria-invalid') === 'true') {
          showError(field, check(field));
        }
      });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') { showError(field, check(field)); }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      status.textContent = '';

      var firstInvalid = null;
      fieldsToValidate.forEach(function (id) {
        var field = document.getElementById(id);
        if (!field) { return; }
        var message = check(field);
        showError(field, message);
        if (message && !firstInvalid) { firstInvalid = field; }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var data = new FormData(form);
      function trimmed(key) {
        var value = data.get(key);
        return typeof value === 'string' ? value.trim() : '';
      }

      var lines = [
        'Hello, I would like a parking system quote.',
        '',
        'Name: ' + trimmed('name'),
        'Phone: ' + trimmed('phone')
      ];
      if (trimmed('site')) { lines.push('Site type: ' + trimmed('site')); }
      if (trimmed('system')) { lines.push('System: ' + trimmed('system')); }
      if (trimmed('location')) { lines.push('Location: ' + trimmed('location')); }
      if (trimmed('cars')) { lines.push('Cars to park: ' + trimmed('cars')); }
      if (trimmed('message')) { lines.push('', 'Details: ' + trimmed('message')); }

      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      var win = window.open(url, '_blank');
      if (win) {
        try { win.opener = null; } catch (error) { /* cross-origin window: opener is already cleared */ }
        status.textContent = 'WhatsApp opened in a new tab with your details. Press send there to reach us.';
      } else {
        var fallback = document.createElement('a');
        fallback.href = url;
        fallback.target = '_blank';
        fallback.rel = 'noopener noreferrer';
        fallback.textContent = 'Open WhatsApp';
        status.appendChild(document.createTextNode('Your browser blocked the new tab. '));
        status.appendChild(fallback);
        status.appendChild(document.createTextNode(' to send your details.'));
      }
    });
  }

  /* ---------------- Footer year ---------------- */
  var year = document.getElementById('year');
  if (year) { year.textContent = String(new Date().getFullYear()); }
})();
