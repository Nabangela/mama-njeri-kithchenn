/* ==========================================================
   Mama Njeri Kitchen - main.js
   1. Helpers & opening hours   5. Menu tabs
   2. Mobile navigation         6. Gallery lightbox
   3. Scroll spy & back-to-top  7. Testimonials slider
   4. Open / closed status      8. Reservation form validation
   ========================================================== */
(function () {
  'use strict';

  /* ---------- 1. HELPERS & OPENING HOURS ---------- */
  // 0 = Sunday ... 6 = Saturday. Must match OPENING_HOURS in php/config.php.
  var HOURS = {
    0: ['09:00', '20:00'], 1: ['07:00', '22:00'], 2: ['07:00', '22:00'], 3: ['07:00', '22:00'],
    4: ['07:00', '22:00'], 5: ['07:00', '22:00'], 6: ['08:00', '23:00']
  };
  var TZ = 'Africa/Nairobi';
  var WEEKDAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $all(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  /** Current date/time in Nairobi, regardless of the visitor's own time zone. */
  function nairobiNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    return {
      day: WEEKDAYS[parts.weekday],
      date: parts.year + '-' + parts.month + '-' + parts.day,
      time: parts.hour + ':' + parts.minute
    };
  }

  function addDays(isoDate, days) {
    var d = new Date(isoDate + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function weekdayOf(isoDate) { return new Date(isoDate + 'T00:00:00Z').getUTCDay(); }

  function to12h(hhmm) {
    var h = parseInt(hhmm.slice(0, 2), 10), m = hhmm.slice(3);
    return ((h + 11) % 12 + 1) + ':' + m + ' ' + (h >= 12 ? 'PM' : 'AM');
  }

  function minusOneHour(hhmm) {
    var h = parseInt(hhmm.slice(0, 2), 10) - 1;
    return (h < 10 ? '0' : '') + h + hhmm.slice(2);
  }

  /* ---------- 2. MOBILE NAVIGATION ---------- */
  var toggle = $('.nav-toggle');
  var nav = $('#primary-nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $all('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });

  /* ---------- 3. SCROLL SPY & BACK-TO-TOP ---------- */
  var navLinks = $all('a', nav);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        navLinks.forEach(function (a) {
          var active = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('is-active', active);
          if (active) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var target = document.getElementById(a.getAttribute('href').slice(1));
      if (target) { spy.observe(target); }
    });
  }

  var toTop = $('#to-top');
  window.addEventListener('scroll', function () { toTop.hidden = window.scrollY < 600; }, { passive: true });
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  /* ---------- 4. OPEN / CLOSED STATUS ---------- */
  function updateOpenStatus() {
    var box = $('#open-status');
    var text = $('#open-status-text');
    if (!box) { return; }
    var now = nairobiNow();
    var today = HOURS[now.day];
    var message, isOpen = false;

    if (now.time >= today[0] && now.time < today[1]) {
      isOpen = true;
      message = "We're open now \u2013 closing at " + to12h(today[1]);
    } else if (now.time < today[0]) {
      message = "We're closed \u2013 opening today at " + to12h(today[0]);
    } else {
      message = "We're closed \u2013 opening tomorrow at " + to12h(HOURS[(now.day + 1) % 7][0]);
    }
    text.textContent = message;
    box.classList.toggle('is-open', isOpen);
    box.classList.toggle('is-closed', !isOpen);

    $all('.hours-table tr').forEach(function (row) {
      row.classList.toggle('is-today', row.getAttribute('data-days').split(',').indexOf(String(now.day)) !== -1);
    });
  }
  updateOpenStatus();
  setInterval(updateOpenStatus, 60000);

  /* ---------- 5. MENU TABS ---------- */
  var tabs = $all('.tab');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) { tab.focus(); }
  }
  tabs.forEach(function (tab, i) {
    $('#' + tab.getAttribute('aria-controls')).hidden = !tab.classList.contains('is-active');
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') { next = tabs[(i + 1) % tabs.length]; }
      if (e.key === 'ArrowLeft') { next = tabs[(i - 1 + tabs.length) % tabs.length]; }
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- 6. GALLERY LIGHTBOX ---------- */
  var box = $('#lightbox');
  var items = $all('.gallery-item');
  var current = 0;

  function showPhoto(index) {
    current = (index + items.length) % items.length;
    var item = items[current];
    var img = $('#lightbox-img');
    img.src = item.getAttribute('data-full');
    img.alt = item.getAttribute('data-caption');
    $('#lightbox-caption').textContent = item.getAttribute('data-caption');
  }
  if (box && typeof box.showModal === 'function') {
    items.forEach(function (item, i) {
      item.addEventListener('click', function () { showPhoto(i); box.showModal(); });
    });
    $('.lb-close', box).addEventListener('click', function () { box.close(); });
    $('.lb-prev', box).addEventListener('click', function () { showPhoto(current - 1); });
    $('.lb-next', box).addEventListener('click', function () { showPhoto(current + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) { box.close(); } });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { showPhoto(current - 1); }
      if (e.key === 'ArrowRight') { showPhoto(current + 1); }
    });
  } else {
    // Very old browsers: open the photo in a new tab instead of a lightbox.
    items.forEach(function (item) {
      item.addEventListener('click', function () { window.open(item.getAttribute('data-full'), '_blank', 'noopener'); });
    });
  }

  /* ---------- 7. TESTIMONIALS SLIDER ---------- */
  var slides = $all('.slide');
  var dotsBox = $('#slider-dots');
  var slider = $('#slider');
  var slideIndex = 0;
  var timer = null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function goTo(index) {
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === slideIndex); });
    $all('button', dotsBox).forEach(function (d, i) {
      if (i === slideIndex) { d.setAttribute('aria-current', 'true'); } else { d.removeAttribute('aria-current'); }
    });
  }
  slides.forEach(function (s, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show testimonial ' + (i + 1) + ' of ' + slides.length);
    dot.addEventListener('click', function () { goTo(i); });
    dotsBox.appendChild(dot);
  });
  $all('.slider-btn').forEach(function (b) {
    b.addEventListener('click', function () { goTo(slideIndex + parseInt(b.getAttribute('data-dir'), 10)); });
  });
  function startAuto() { if (!reduceMotion && !timer) { timer = setInterval(function () { goTo(slideIndex + 1); }, 7000); } }
  function stopAuto() { clearInterval(timer); timer = null; }
  slider.addEventListener('mouseenter', stopAuto);
  slider.addEventListener('mouseleave', startAuto);
  slider.addEventListener('focusin', stopAuto);
  slider.addEventListener('focusout', startAuto);
  goTo(0);
  startAuto();

  /* ---------- 8. RESERVATION FORM VALIDATION ---------- */
  var form = $('#reservation-form');
  var statusBox = $('#form-status');
  var submitBtn = $('#submit-btn');
  var fields = ['name', 'email', 'phone', 'date', 'time', 'guests', 'occasion', 'message'];
  var OCCASIONS = ['none', 'birthday', 'business', 'anniversary', 'family', 'other'];

  // Booking window: today up to 90 days ahead (Nairobi time).
  var dateInput = form.elements.date;
  var today = nairobiNow().date;
  dateInput.min = today;
  dateInput.max = addDays(today, 90);

  /** Each rule returns an error message, or '' when the value is fine. */
  var rules = {
    name: function (v) {
      v = v.trim();
      if (!v) { return 'Please enter your full name.'; }
      if (v.length < 2 || v.length > 60 || !/^[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F .'\-]*$/.test(v)) {
        return 'Use 2-60 letters (spaces, hyphens and apostrophes are fine).';
      }
      return '';
    },
    email: function (v) {
      v = v.trim();
      if (!v) { return 'Please enter your email address.'; }
      if (v.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { return 'Enter a valid email, e.g. name@example.com.'; }
      return '';
    },
    phone: function (v) {
      v = v.replace(/[\s\-()]/g, '');
      if (!v) { return 'Please enter your phone number.'; }
      if (!/^(?:\+?254|0)[17]\d{8}$/.test(v)) { return 'Enter a valid Kenyan number, e.g. 0712 345 678.'; }
      return '';
    },
    date: function (v) {
      if (!v) { return 'Please choose a date.'; }
      if (v < dateInput.min) { return 'The date cannot be in the past.'; }
      if (v > dateInput.max) { return 'We take bookings up to 90 days ahead.'; }
      return '';
    },
    time: function (v) {
      if (!v) { return 'Please choose a time.'; }
      var d = form.elements.date.value;
      if (!d || rules.date(d)) { return ''; } // the date field reports its own problem
      var hrs = HOURS[weekdayOf(d)];
      var last = minusOneHour(hrs[1]);
      if (v < hrs[0] || v > last) { return 'On that day we take bookings from ' + to12h(hrs[0]) + ' to ' + to12h(last) + '.'; }
      if (d === nairobiNow().date && v <= nairobiNow().time) { return 'That time has already passed today.'; }
      return '';
    },
    guests: function (v) {
      if (!/^\d+$/.test(v.trim())) { return 'Enter the number of guests.'; }
      var n = parseInt(v, 10);
      if (n < 1 || n > 20) { return 'Choose between 1 and 20 guests (call us for bigger groups).'; }
      return '';
    },
    occasion: function (v) { return OCCASIONS.indexOf(v) === -1 ? 'Choose an occasion from the list.' : ''; },
    message: function (v) { return v.length > 300 ? 'Keep your message under 300 characters.' : ''; }
  };

  function showError(name, message) {
    var input = form.elements[name];
    var out = $('#' + name + '-error');
    out.textContent = message;
    input.classList.toggle('is-invalid', Boolean(message));
    input.classList.toggle('is-valid', !message && input.value !== '');
    if (message) { input.setAttribute('aria-invalid', 'true'); } else { input.removeAttribute('aria-invalid'); }
  }

  function validateField(name) {
    var message = rules[name](form.elements[name].value);
    showError(name, message);
    return message === '';
  }

  function setStatus(type, message) {
    statusBox.className = 'form-status' + (type ? ' is-' + type : '');
    statusBox.textContent = message;
    if (message) { statusBox.focus(); statusBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  fields.forEach(function (name) {
    var input = form.elements[name];
    input.addEventListener('blur', function () { validateField(name); });
    input.addEventListener('input', function () {
      if (input.classList.contains('is-invalid')) { validateField(name); }
    });
  });
  // Changing the date can make an already-typed time invalid (and vice versa).
  dateInput.addEventListener('change', function () { if (form.elements.time.value) { validateField('time'); } });

  var counter = $('#message-count');
  form.elements.message.addEventListener('input', function () {
    counter.textContent = form.elements.message.value.length + ' / 300';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('', '');

    var firstBad = null;
    fields.forEach(function (name) {
      if (!validateField(name) && !firstBad) { firstBad = form.elements[name]; }
    });
    if (firstBad) {
      setStatus('error', 'Please correct the highlighted fields and try again.');
      firstBad.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending\u2026';

    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (res) {
        return res.json().then(function (data) { return { status: res.status, data: data }; });
      })
      .then(function (result) {
        var data = result.data;
        if (data.ok) {
          setStatus('success', data.message);
          form.reset();
          counter.textContent = '0 / 300';
          fields.forEach(function (n) { showError(n, ''); form.elements[n].classList.remove('is-valid'); });
        } else {
          Object.keys(data.errors || {}).forEach(function (n) { if (form.elements[n]) { showError(n, data.errors[n]); } });
          setStatus('error', data.message || 'Something went wrong. Please try again.');
        }
      })
      .catch(function () {
        setStatus('error', 'We could not reach the server. Please check your connection or call us on +254 712 345 678.');
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Reserve My Table';
      });
  });

  // Result of a no-JavaScript submission (php/reserve.php redirects back with ?reservation=...)
  var outcome = new URLSearchParams(window.location.search).get('reservation');
  if (outcome === 'success') { setStatus('success', 'Thank you! Your table request is received. We will confirm shortly.'); }
  if (outcome === 'error') { setStatus('error', 'We could not process your reservation. Please check your details and try again.'); }
})();
