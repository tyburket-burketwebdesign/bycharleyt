/* ByCharleyT — shared behaviour */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- current year ---------- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- sticky nav ---------- */
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('is-stuck', (window.scrollY || document.documentElement.scrollTop) > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- mobile sheet ---------- */
  var burger = document.getElementById('burger');
  var sheet = document.getElementById('sheet');
  if (burger && sheet) {
    var close = function () {
      burger.classList.remove('is-open');
      sheet.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    };
    burger.addEventListener('click', function () {
      var open = sheet.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    sheet.addEventListener('click', function (e) { if (e.target.tagName === 'A') close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------- reveals ---------- */
  var rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---------- count-up ---------- */
  var nums = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var dec = (String(target).split('.')[1] || '').length;
    var t0 = null, dur = 1200;
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = target.toFixed(dec) + suffix;
    }
    requestAnimationFrame(frame);
  }
  if (!reduce && 'IntersectionObserver' in window && nums.length) {
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { runCount(e.target); nio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { nio.observe(el); });
  }

  /* ---------- missing images degrade to a styled panel ---------- */
  function flagMissing(img) {
    var host = img.closest('.vid__cover, .hero__photo, .about__img');
    if (host) host.classList.add('is-noimg');
  }
  document.querySelectorAll('.vid__cover img, .hero__photo img, .about__img img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) flagMissing(img);
    img.addEventListener('error', function () { flagMissing(img); });
  });

  /* ---------- click to play ----------
     The TikTok iframe is created only when someone clicks a cover. Six embeds
     on load was the whole reason the page felt slow. */
  document.querySelectorAll('.vid__cover[data-tt]').forEach(function (cover) {
    cover.addEventListener('click', function () {
      if (cover.dataset.playing) return;
      cover.dataset.playing = '1';
      cover.classList.add('is-playing');

      var f = document.createElement('iframe');
      f.src = 'https://www.tiktok.com/embed/v2/' + cover.getAttribute('data-tt') + '?autoplay=1';
      f.setAttribute('allow', 'autoplay; encrypted-media; fullscreen');
      f.setAttribute('title', cover.getAttribute('aria-label') || 'TikTok video');
      cover.appendChild(f);

      // If the embed can't load, send them to TikTok rather than leaving a blank card.
      var ok = false;
      f.addEventListener('load', function () { ok = true; });
      setTimeout(function () {
        if (ok) return;
        window.open('https://www.tiktok.com/@charley_thompson07/video/' +
          cover.getAttribute('data-tt'), '_blank', 'noopener');
        cover.classList.remove('is-playing');
        cover.removeChild(f);
        delete cover.dataset.playing;
      }, 9000);
    });
  });

  /* ---------- contact form ---------- */
  var form = document.getElementById('form');
  if (!form) return;
  var btn = document.getElementById('submit');
  var msg = document.getElementById('msg');
  var MAILTO = 'mailto:bycharleyt@gmail.com?subject=Collab%20with%20Charley';

  function say(kind, html) {
    if (!msg) return;
    msg.className = 'form__msg is-on ' + kind;
    msg.innerHTML = html;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = Object.fromEntries(new FormData(form).entries());

    if (!data.name || !data.brand || !data.email || !data.message) {
      say('err', 'Please fill in your name, brand, email, and what you’re launching.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
      say('err', 'That email address doesn’t look right. Mind checking it?');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Sending…';
    if (msg) msg.className = 'form__msg';

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (res) {
        if (!res.ok || !res.body.ok) throw new Error('Send failed');
        form.reset();
        say('ok', 'Got it, thank you. I’ll come back to you at that email with some ideas.');
      })
      .catch(function () {
        say('err', 'Something went wrong sending that. Email me directly at <a href="' + MAILTO +
          '">bycharleyt@gmail.com</a> and I’ll pick it up from there.');
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Send it over';
      });
  });
})();
