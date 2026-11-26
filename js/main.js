/* Kloster Loft & Vacation Retreat – Interaktionen */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* -------------------------------------------------------
     1. Aquarell-Blütenzweige (deterministisch per Seed)
     ------------------------------------------------------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function cubic(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return [0, 1].map(function (i) { return u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]; });
  }
  function cubicTan(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return [0, 1].map(function (i) { return 3 * u * u * (p1[i] - p0[i]) + 6 * u * t * (p2[i] - p1[i]) + 3 * t * t * (p3[i] - p2[i]); });
  }
  function quad(p0, p1, p2, t) {
    var u = 1 - t;
    return [0, 1].map(function (i) { return u * u * p0[i] + 2 * u * t * p1[i] + t * t * p2[i]; });
  }
  function f(n) { return n.toFixed(1); }

  function buildSprig(seed) {
    var r = rng(seed);
    var p0 = [16, 478], p1 = [50 + r() * 40, 350 - r() * 30], p2 = [120 + r() * 50, 200 - r() * 40], p3 = [248 + r() * 24, 26 + r() * 26];
    var stems = '<path class="st st--main" d="M' + f(p0[0]) + ' ' + f(p0[1]) + ' C' + f(p1[0]) + ' ' + f(p1[1]) + ' ' + f(p2[0]) + ' ' + f(p2[1]) + ' ' + f(p3[0]) + ' ' + f(p3[1]) + '"/>';
    var blossoms = [], leaves = [], n = 7;

    for (var i = 0; i < n; i++) {
      var t = 0.2 + i * (0.7 / (n - 1)) + (r() - 0.5) * 0.04;
      var pt = cubic(p0, p1, p2, p3, t), x = pt[0], y = pt[1];
      var tan = cubicTan(p0, p1, p2, p3, t), ang = Math.atan2(tan[1], tan[0]);
      var side = i % 2 ? 1 : -1;
      var a2 = ang + side * (0.55 + r() * 0.45);
      var len = (78 - i * 6) * (0.8 + r() * 0.4);
      var end = [x + Math.cos(a2) * len, y + Math.sin(a2) * len];
      var perp = a2 + side * Math.PI / 2;
      var ctrl = [(x + end[0]) / 2 + Math.cos(perp) * len * 0.16, (y + end[1]) / 2 + Math.sin(perp) * len * 0.16];
      stems += '<path class="st st--br" d="M' + f(x) + ' ' + f(y) + ' Q' + f(ctrl[0]) + ' ' + f(ctrl[1]) + ' ' + f(end[0]) + ' ' + f(end[1]) + '"/>';
      blossoms.push([end[0], end[1], 0.82 + r() * 0.3, r() * 360]);

      var twigs = 1 + Math.floor(r() * 2);
      for (var k = 0; k < twigs; k++) {
        var b = quad([x, y], ctrl, end, 0.4 + r() * 0.4);
        var ta = a2 + (k % 2 ? 1 : -1) * (0.55 + r() * 0.5);
        var tl = 15 + r() * 15;
        var te = [b[0] + Math.cos(ta) * tl, b[1] + Math.sin(ta) * tl];
        stems += '<path class="st st--tw" d="M' + f(b[0]) + ' ' + f(b[1]) + ' L' + f(te[0]) + ' ' + f(te[1]) + '"/>';
        blossoms.push([te[0], te[1], 0.5 + r() * 0.25, r() * 360]);
      }

      if (i < 4 && r() > 0.35) {
        var lp = cubic(p0, p1, p2, p3, t - 0.05);
        var la = (ang - side * (0.7 + r() * 0.4)) * 180 / Math.PI;
        leaves.push('<use href="#kl-leaf" transform="translate(' + f(lp[0]) + ' ' + f(lp[1]) + ') rotate(' + f(la) + ') scale(' + (0.8 + r() * 0.4).toFixed(2) + ')"/>');
      }
    }
    blossoms.push([p3[0], p3[1], 0.9, r() * 360]);

    var bl = blossoms.map(function (q) {
      return '<use href="#kl-blossom" transform="translate(' + f(q[0]) + ' ' + f(q[1]) + ') rotate(' + q[3].toFixed(0) + ') scale(' + q[2].toFixed(2) + ')"/>';
    }).join('');

    return '<svg viewBox="0 0 300 480" focusable="false"><g filter="url(#kl-wc)"><g>' + stems + '</g>' + leaves.join('') + bl + '</g></svg>';
  }

  $$('.sprig[data-seed]').forEach(function (el) { el.innerHTML = buildSprig(+el.dataset.seed); });

  /* -------------------------------------------------------
     2. Header & mobile Navigation
     ------------------------------------------------------- */
  var header = $('#siteHeader');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var toggle = $('.nav-toggle'), nav = $('#siteNav'), toggleLabel = $('.nav-toggle__label');
  function setNav(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    toggleLabel.textContent = open ? 'Schließen' : 'Menü';
  }
  toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); toggle.focus(); }
  });
  var desktopMq = window.matchMedia('(min-width: 1101px)');
  var onMq = function (e) { if (e.matches) setNav(false); };
  if (desktopMq.addEventListener) desktopMq.addEventListener('change', onMq); else desktopMq.addListener(onMq);

  // Aktiver Menüpunkt
  var navLinks = $$('.nav__list a');
  var linkById = {};
  navLinks.forEach(function (a) { linkById[a.getAttribute('href').slice(1)] = a; });
  function setActive(id) {
    navLinks.forEach(function (a) {
      var on = a === linkById[id];
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }

  /* -------------------------------------------------------
     3. Scroll-Reveal, Zähler, Spy
     ------------------------------------------------------- */
  function countUp(el, to, suffix) {
    suffix = suffix || '';
    if (reduceMotion) { el.textContent = to + suffix; return; }
    var t0 = performance.now(), dur = 1300;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  // Gestaffelte Einblendung für Geschwister im selben Raster
  $$('.reveal').forEach(function (el) {
    var sibs = $$(':scope > .reveal', el.parentElement);
    if (sibs.length > 1) el.style.transitionDelay = Math.min(sibs.indexOf(el), 4) * 80 + 'ms';
  });

  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        revealIO.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { revealIO.observe(el); });

    var statEls = $$('.stats strong[data-count]');
    statEls.forEach(function (el) { el.textContent = '0' + (el.dataset.suffix || ''); });
    var statsIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$('strong[data-count]', en.target).forEach(function (el) { countUp(el, +el.dataset.count, el.dataset.suffix); });
        statsIO.unobserve(en.target);
      });
    }, { threshold: 0.4 });
    var stats = $('.stats'); if (stats) statsIO.observe(stats);

    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        if (linkById[id]) setActive(id);
        else if (id === 'top') setActive(null);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spyIO.observe(s); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* -------------------------------------------------------
     4. Detox / Workation
     ------------------------------------------------------- */
  var modeSec = $('#modus');
  if (modeSec) {
    var bgWord = $('.mode__bgword', modeSec);
    var modeBtns = $$('.mode-toggle__btn', modeSec);
    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = btn.dataset.mode;
        if (modeSec.dataset.mode === m) return;
        modeSec.dataset.mode = m;
        modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        $$('.mode__panel', modeSec).forEach(function (p) { p.hidden = p.dataset.panel !== m; });
        bgWord.style.opacity = 0;
        setTimeout(function () { bgWord.textContent = m === 'work' ? 'Online' : 'Offline'; bgWord.style.opacity = 1; }, 220);
      });
    });
  }

  /* -------------------------------------------------------
     5. Pod-Hotspots
     ------------------------------------------------------- */
  var spots = $$('.hotspot'), legendItems = $$('.legend li');
  function activateSpot(n) {
    spots.forEach(function (s) { s.classList.toggle('is-active', s.dataset.spot === n); });
    legendItems.forEach(function (l) { l.classList.toggle('is-active', l.dataset.spot === n); });
  }
  spots.forEach(function (s) {
    ['mouseenter', 'focus', 'click'].forEach(function (ev) { s.addEventListener(ev, function () { activateSpot(s.dataset.spot); }); });
  });
  legendItems.forEach(function (l) { l.addEventListener('mouseenter', function () { activateSpot(l.dataset.spot); }); });
  if (spots.length) activateSpot('1');

  /* -------------------------------------------------------
     6. Aufenthaltsrechner
     ------------------------------------------------------- */
  var calc = $('#calc');
  if (calc) {
    var ROOMS = {
      pod: { min: 35, max: 45, persons: 1, label: 'Privacy-Pod' },
      ez:  { min: 85, max: 110, persons: 1, label: 'Einzelzimmer' },
      dz:  { min: 85, max: 110, persons: 2, label: 'Doppelzimmer' }
    };
    var nf0 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
    var nf2 = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    var num = function (v) { return (Math.round(v * 100) % 100 ? nf2 : nf0).format(v); };
    var eur = function (v) { return num(v) + ' €'; };
    var span = function (a, b) { return a === b ? eur(a) : num(a) + '–' + num(b) + ' €'; };
    var nights = function (n) { return n + (n === 1 ? ' Nacht' : ' Nächte'); };

    var bestPass = function (d) {
      var opts = [{ c: d * 12, t: d + ' × Tagespass' }];
      var w = Math.ceil(d / 7);
      opts.push({ c: w * 50, t: w + ' × Wochenpass' });
      var fw = Math.floor(d / 7), rest = d % 7;
      if (fw > 0 && rest > 0) opts.push({ c: fw * 50 + rest * 12, t: fw + ' × Woche + ' + rest + ' × Tag' });
      return opts.reduce(function (a, b) { return b.c < a.c ? b : a; });
    };
    var setFill = function (input) {
      var p = (input.value - input.min) / (input.max - input.min) * 100;
      input.style.setProperty('--fill', p + '%');
    };

    var els = calc.elements;
    var outN = $('#nightsOut'), outY = $('#yogaOut'), total = $('#calcTotal'), per = $('#calcPer'), linesEl = $('#calcLines');

    var update = function () {
      var room = ROOMS[els.room.value] || ROOMS.pod;
      var n = +els.nights.value, yoga = +els.yoga.value, P = room.persons;
      var pp = P > 1 ? ' × ' + P + ' Pers.' : '';
      outN.textContent = n; outY.textContent = yoga;
      setFill(els.nights); setFill(els.yoga);

      var min = room.min * n, max = room.max * n;
      var lines = [[room.label + ' · ' + nights(n), span(min, max)]];
      if (els.breakfast.checked) {
        var vb = 14.5 * n * P; min += vb; max += vb;
        lines.push(['Frühstück · ' + n + ' × 14,50 €' + pp, eur(vb)]);
      }
      if (els.work.checked) {
        var bp = bestPass(n), vw = bp.c * P; min += vw; max += vw;
        lines.push(['Workation-Pass · ' + bp.t + pp, eur(vw)]);
      }
      if (yoga > 0) {
        var vy = 15 * yoga * P; min += vy; max += vy;
        lines.push(['Yoga & Meditation · ' + yoga + ' × 15 €' + pp, eur(vy)]);
      }

      total.textContent = 'ca. ' + span(min, max);
      per.textContent = nights(n) + ' · ' + P + (P === 1 ? ' Person' : ' Personen') + ' · ⌀ ' + span(Math.round(min / n), Math.round(max / n)) + ' pro Nacht';
      linesEl.innerHTML = lines.map(function (l) { return '<li><span>' + l[0] + '</span><span>' + l[1] + '</span></li>'; }).join('');
    };
    calc.addEventListener('input', update);
    calc.addEventListener('change', update);
    calc.addEventListener('submit', function (e) { e.preventDefault(); });
    update();
  }

  /* -------------------------------------------------------
     7. App-Vorschau (Tabs + Autoplay)
     ------------------------------------------------------- */
  var featuresEl = $('.features');
  if (featuresEl) {
    var feats = $$('.feature', featuresEl), screens = $$('.screen'), dots = $$('.phone__tabbar i');
    var cur = 0, timer = null, stopped = reduceMotion;

    var show = function (i, focus) {
      cur = i;
      feats.forEach(function (ft, k) {
        var on = k === i;
        ft.classList.toggle('is-active', on);
        ft.setAttribute('aria-selected', String(on));
        ft.tabIndex = on ? 0 : -1;
        if (on && focus) ft.focus();
      });
      screens.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    };
    var startAuto = function () {
      if (stopped || timer) return;
      featuresEl.classList.add('is-auto');
      timer = setInterval(function () { show((cur + 1) % feats.length); }, 5500);
    };
    var pauseAuto = function () { clearInterval(timer); timer = null; featuresEl.classList.remove('is-auto'); };
    var stopAuto = function () { stopped = true; pauseAuto(); };

    feats.forEach(function (ft, i) {
      ft.addEventListener('click', function () { stopAuto(); show(i); });
      ft.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (cur + 1) % feats.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (cur - 1 + feats.length) % feats.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = feats.length - 1;
        if (next !== null) { e.preventDefault(); stopAuto(); show(next, true); }
      });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) startAuto(); else pauseAuto(); });
      }, { threshold: 0.35 }).observe($('#app'));
    }
  }

  /* -------------------------------------------------------
     8. Countdown & Meilensteine
     ------------------------------------------------------- */
  var DAY = 864e5;
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var projectStart = new Date(2026, 9, 23), bookingStart = new Date(2027, 4, 4), opening = new Date(2027, 8, 8);
  var dOpen = Math.round((opening - today) / DAY), dBook = Math.round((bookingStart - today) / DAY);

  var cdDays = $('#cdDays'), cdLabel = $('#cdLabel'), cdBooking = $('#cdBooking');
  if (cdDays) {
    if (dOpen > 0) {
      cdLabel.textContent = dOpen === 1 ? 'Tag bis zur Eröffnung' : 'Tage bis zur Eröffnung';
      cdDays.textContent = dOpen;
      if ('IntersectionObserver' in window && !reduceMotion) {
        cdDays.textContent = '0';
        var cdIO = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { countUp(cdDays, dOpen); cdIO.disconnect(); }
        }, { threshold: 0.5 });
        cdIO.observe(cdDays);
      }
    } else {
      cdDays.textContent = 'Offen';
      cdLabel.textContent = 'seit dem 08.09.2027 – schön, dass du da bist';
    }
    if (dBook > 0) cdBooking.textContent = 'Buchungsstart am 04.05.2027 – noch ' + dBook + (dBook === 1 ? ' Tag' : ' Tage');
    else cdBooking.textContent = 'Die Buchung ist geöffnet.';
  }

  var ms = $('#milestones');
  if (ms) {
    var pct = Math.max(0, Math.min(100, (today - projectStart) / (opening - projectStart) * 100));
    ms.style.setProperty('--today', pct.toFixed(1) + '%');
  }

  /* -------------------------------------------------------
     9. Vormerk-Formular (Demo ohne Backend)
     ------------------------------------------------------- */
  var form = $('#signupForm'), done = $('#signupDone');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
  }
  $$('[data-group-link]').forEach(function (a) {
    a.addEventListener('click', function () { var c = $('#groupCheck'); if (c) c.checked = true; });
  });

  /* -------------------------------------------------------
     10. Kleinkram
     ------------------------------------------------------- */
  var year = $('#year'); if (year) year.textContent = new Date().getFullYear();
})();
