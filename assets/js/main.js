/* FORTE – site scripts (AOS, Swiper, video modal, counters, pricing toggle, header, progress bar) */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- AOS (scroll animations) ---------- */
  if (window.AOS) {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      disable: function () { return reduceMotion; }
    });
    window.addEventListener('load', function () { AOS.refresh(); });
    // AOS overrides transition-property/duration/delay on its elements, which makes hover effects
    // (lift, shadow) jump or lag. Once an element has finished animating in, hand it back to normal CSS.
    document.addEventListener('aos:in', function (e) {
      var el = e.detail;
      if (!el || !el.getAttribute) return;
      var wait = (parseInt(el.getAttribute('data-aos-delay'), 10) || 0) + 800;
      setTimeout(function () {
        ['data-aos', 'data-aos-delay', 'data-aos-duration', 'data-aos-easing', 'data-aos-offset', 'data-aos-anchor'].forEach(function (a) { el.removeAttribute(a); });
        el.classList.remove('aos-init', 'aos-animate');
      }, wait);
    });
  }

  /* ---------- Swiper sliders ---------- */
  function autoplay(delay) {
    return reduceMotion ? false : { delay: delay, disableOnInteraction: false, pauseOnMouseEnter: true };
  }
  // Each slider lives inside a [data-slider] wrapper that holds its own .sw-prev / .sw-next / .sw-pagination
  function initSliders(selector, options) {
    if (!window.Swiper) return;
    document.querySelectorAll(selector).forEach(function (el) {
      var root = el.closest('[data-slider]') || el.parentElement;
      var cfg = Object.assign({
        spaceBetween: 24,
        pagination: root.querySelector('.sw-pagination') ? { el: root.querySelector('.sw-pagination'), clickable: true } : undefined,
        navigation: { prevEl: root.querySelector('.sw-prev') || root.parentElement.querySelector('.sw-prev'), nextEl: root.querySelector('.sw-next') || root.parentElement.querySelector('.sw-next') }
      }, options);
      new Swiper(el, cfg);
    });
  }

  if (window.Swiper && document.querySelector('.hero-swiper')) {
    new Swiper('.hero-swiper', {
      loop: true,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      speed: 900,
      autoplay: autoplay(6500),
      pagination: { el: '.hero-pagination', clickable: true },
      navigation: { prevEl: '.hero-prev', nextEl: '.hero-next' }
    });
  }
  initSliders('.review-swiper', {
    loop: true,
    slidesPerView: 1,
    autoplay: autoplay(6000)
  });

  /* ---------- YouTube modal (Preline overlay + lazy iframe) ---------- */
  var frame = document.getElementById('video-frame');
  var videoModal = document.getElementById('video-modal');
  if (frame && videoModal) {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-video]');
      if (!btn) return;
      frame.src = 'https://www.youtube-nocookie.com/embed/' + btn.getAttribute('data-video') + '?autoplay=1&rel=0';
    });
    // Stop playback whenever the modal is hidden (close button, backdrop or Esc)
    new MutationObserver(function () {
      if (videoModal.classList.contains('hidden')) frame.src = '';
    }).observe(videoModal, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- Counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = target.toLocaleString() + suffix; return; }
    var start = null, dur = 1800;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { io.observe(c); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- Pricing toggle (monthly / yearly) ---------- */
  var toggles = document.querySelectorAll('#billing-toggle');
  toggles.forEach(function (toggle) {
    var knob = toggle.querySelector('#billing-knob');
    toggle.addEventListener('click', function () {
      var yearly = toggle.getAttribute('aria-checked') !== 'true';
      toggle.setAttribute('aria-checked', String(yearly));
      if (knob) knob.style.transform = yearly ? 'translateX(24px)' : 'translateX(0)';
      document.querySelectorAll('[data-price]').forEach(function (p) {
        p.textContent = yearly ? p.getAttribute('data-year') : p.getAttribute('data-month');
      });
    });
  });

  /* ---------- Reading progress bar (blog details) ---------- */
  var prog = document.getElementById('read-progress');
  var articleEl = document.getElementById('article-body');
  if (prog && articleEl) {
    var updateProgress = function () {
      var rect = articleEl.getBoundingClientRect();
      var p = (window.innerHeight * 0.3 - rect.top) / rect.height;
      prog.style.width = (Math.min(Math.max(p, 0), 1) * 100) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  /* ---------- Header shadow + back to top ---------- */
  var header = document.getElementById('site-header');
  var backTop = document.getElementById('back-top');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('shadow-lg', y > 20);
    if (backTop) {
      var show = y > 600;
      backTop.classList.toggle('opacity-0', !show);
      backTop.classList.toggle('pointer-events-none', !show);
      backTop.classList.toggle('translate-y-4', !show);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Timetable filter ---------- */
  var filterBtns = document.querySelectorAll('[data-filter]');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      document.querySelectorAll('[data-cat]').forEach(function (c) {
        c.classList.toggle('is-dim', f !== 'all' && c.getAttribute('data-cat') !== f);
      });
    });
  });

  /* ---------- BMI + BMR calculator ---------- */
  var bmiForm = document.getElementById('bmi-form');
  if (bmiForm) {
    bmiForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var age = parseFloat(document.getElementById('bmi-age').value);
      var h = parseFloat(document.getElementById('bmi-height').value);
      var w = parseFloat(document.getElementById('bmi-weight').value);
      var act = parseFloat(document.getElementById('bmi-activity').value);
      var male = bmiForm.querySelector('input[name="sex"]:checked').value === 'male';
      var label = document.getElementById('bmi-label');
      if (!(age > 0 && h > 0 && w > 0)) { label.textContent = 'Please fill in age, height and weight.'; return; }
      var bmi = w / Math.pow(h / 100, 2);
      var bmr = 10 * w + 6.25 * h - 5 * age + (male ? 5 : -161);
      var key = bmi < 18.5 ? 'under' : bmi < 25 ? 'normal' : bmi < 30 ? 'over' : 'obese';
      var names = { under: 'Underweight', normal: 'Healthy weight', over: 'Overweight', obese: 'Obese' };
      document.getElementById('bmi-value').textContent = bmi.toFixed(1);
      document.getElementById('bmr-value').textContent = Math.round(bmr).toLocaleString();
      document.getElementById('cal-value').textContent = Math.round(bmr * act).toLocaleString();
      label.textContent = 'Your BMI is in the "' + names[key] + '" range.';
      document.querySelectorAll('[data-bmi-row]').forEach(function (r) {
        r.classList.toggle('is-active', r.getAttribute('data-bmi-row') === key);
      });
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
