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


  /* ---------- rate calculator ----------
     Single source of truth for pricing. Change a number here and the whole
     page follows, but remember the rate cards in the HTML are written out
     by hand, so keep those in step. */
  var RATES = {
    base:  { edited: 150, raw: 90 },
    usage: { organic: 0, ads: 50, buyout: 125 },
    addon: { hooks: 35, rawtoo: 40, exclusive: 300 },
    rushPct: 0.25,
    volume: [ {min:8, off:0.20}, {min:5, off:0.15}, {min:3, off:0.10} ]
  };

  var calcRoot = document.getElementById('calculator');
  if (calcRoot) initCalc(calcRoot);

  function initCalc(calcRoot) {

  var elVideos = document.getElementById('c-videos');
  var elCount  = document.getElementById('c-count');
  var elVol    = document.getElementById('c-vol');
  var elLines  = document.getElementById('c-lines');
  var elTotal  = document.getElementById('c-total');
  var elPer    = document.getElementById('c-per');
  var elSend   = document.getElementById('c-send');

  var money = function (n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  };
  var pick = function (name) {
    var el = calcRoot.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : null;
  };
  var addons = function () {
    return [].slice.call(calcRoot.querySelectorAll('input[name="addon"]:checked'))
             .map(function (i) { return i.value; });
  };

  function quote() {
    var n = parseInt(elVideos.value, 10);
    var delivery = pick('delivery');
    var usage = pick('usage');
    var on = addons();

    var baseEach = RATES.base[delivery];
    var base = baseEach * n;

    var tier = RATES.volume.filter(function (t) { return n >= t.min; })[0];
    var discount = tier ? base * tier.off : 0;

    var usageEach = RATES.usage[usage];
    var usageTotal = usageEach * n;

    var hooks = on.indexOf('hooks') > -1 ? RATES.addon.hooks * n : 0;
    var rawtoo = (on.indexOf('rawtoo') > -1 && delivery === 'edited') ? RATES.addon.rawtoo * n : 0;
    var exclusive = on.indexOf('exclusive') > -1 ? RATES.addon.exclusive : 0;

    var subtotal = base - discount + usageTotal + hooks + rawtoo;
    var rush = on.indexOf('rush') > -1 ? subtotal * RATES.rushPct : 0;
    var total = subtotal + rush + exclusive;

    return {
      n: n, delivery: delivery, usage: usage, on: on,
      baseEach: baseEach, base: base, discount: discount, tier: tier,
      usageEach: usageEach, usageTotal: usageTotal,
      hooks: hooks, rawtoo: rawtoo, rush: rush, exclusive: exclusive,
      total: total
    };
  }

  var USAGE_LABEL = {
    organic: 'Organic social use',
    ads: 'Paid ads use, 90 days',
    buyout: 'Full buyout, 12 months'
  };

  function render() {
    var q = quote();
    var rows = [];

    rows.push([
      (q.delivery === 'edited' ? 'Edited video' : 'Raw footage') +
        ' &times; ' + q.n + ' at ' + money(q.baseEach),
      money(q.base), false
    ]);

    if (q.discount) {
      rows.push([
        'Volume discount, ' + Math.round(q.tier.off * 100) + '% off ' + q.n + ' videos',
        '&minus;' + money(q.discount), true
      ]);
    }
    if (q.usageTotal) {
      rows.push([USAGE_LABEL[q.usage] + ' &times; ' + q.n, money(q.usageTotal), false]);
    }
    if (q.hooks)     rows.push(['Extra hook variations &times; ' + q.n, money(q.hooks), false]);
    if (q.rawtoo)    rows.push(['Raw files alongside the edit &times; ' + q.n, money(q.rawtoo), false]);
    if (q.rush)      rows.push(['Rush turnaround, 48 hours', money(q.rush), false]);
    if (q.exclusive) rows.push(['Category exclusivity, 90 days', money(q.exclusive), false]);

    elLines.innerHTML = rows.map(function (r) {
      return '<li' + (r[2] ? ' class="is-off"' : '') + '><span>' + r[0] + '</span><b>' + r[1] + '</b></li>';
    }).join('');

    elTotal.textContent = money(q.total);
    elPer.textContent = money(q.total / q.n) + ' per video';
    elCount.textContent = q.n;

    elVol.textContent = q.tier
      ? Math.round(q.tier.off * 100) + '% off applied for ' + q.n + ' videos'
      : (q.n === 1 ? '3 or more takes 10% off the base rate' : 'One more video unlocks 10% off');

    // the raw-files add-on only means something when you're buying an edit
    var rawToo = calcRoot.querySelector('input[value="rawtoo"]');
    if (rawToo) {
      var off = q.delivery !== 'edited';
      rawToo.disabled = off;
      rawToo.closest('.opt').style.opacity = off ? '.4' : '';
    }

    // a preset stays lit only while the controls still match it
    [].slice.call(calcRoot.querySelectorAll('.preset')).forEach(function (b) {
      var p = PRESETS[b.getAttribute('data-preset')];
      var same = p && p.videos === q.n && p.delivery === q.delivery && p.usage === q.usage &&
                 p.addons.slice().sort().join() === q.on.slice().sort().join();
      b.classList.toggle('is-on', !!same);
    });

    return q;
  }

  var PRESETS = {
    test:     { videos: 1, delivery: 'edited', usage: 'organic', addons: [] },
    starter:  { videos: 3, delivery: 'edited', usage: 'organic', addons: [] },
    campaign: { videos: 5, delivery: 'edited', usage: 'ads', addons: ['rawtoo'] }
  };

  function applyPreset(key) {
    var p = PRESETS[key];
    if (!p) return;
    elVideos.value = p.videos;
    calcRoot.querySelector('input[name="delivery"][value="' + p.delivery + '"]').checked = true;
    calcRoot.querySelector('input[name="usage"][value="' + p.usage + '"]').checked = true;
    [].slice.call(calcRoot.querySelectorAll('input[name="addon"]')).forEach(function (i) {
      i.checked = p.addons.indexOf(i.value) > -1;
    });
    render();
  }

  calcRoot.addEventListener('input', render);
  calcRoot.addEventListener('change', render);
  [].slice.call(calcRoot.querySelectorAll('.preset')).forEach(function (b) {
    b.addEventListener('click', function () { applyPreset(b.getAttribute('data-preset')); });
  });
  render();

  /* Hand the quote to the contact form so nobody retypes it. */
  if (elSend) {
    elSend.addEventListener('click', function () {
      var q = quote();
      var bits = [
        q.n + ' ' + (q.delivery === 'edited' ? 'edited video' : 'raw footage') + (q.n > 1 ? 's' : ''),
        USAGE_LABEL[q.usage].toLowerCase()
      ];
      if (q.hooks)     bits.push('extra hook variations');
      if (q.rawtoo)    bits.push('raw files alongside the edit');
      if (q.rush)      bits.push('48 hour turnaround');
      if (q.exclusive) bits.push('category exclusivity for 90 days');

      var msg = document.getElementById('f-msg');
      var sel = document.getElementById('f-type');
      if (msg) {
        var line = 'Quote from the calculator: ' + bits.join(', ') + '. Estimated ' +
                   money(q.total) + ' total.\n\n';
        msg.value = msg.value.indexOf('Quote from the calculator') === 0 ? line : line + msg.value;
      }
      if (sel) {
        var want = q.delivery === 'raw' ? 'Raw footage only'
                 : q.n === 1 ? 'A single video to test the fit'
                 : q.n <= 5 ? 'A batch of 3 to 5 videos'
                 : 'Ongoing content, month to month';
        [].slice.call(sel.options).forEach(function (o) { if (o.text === want) sel.value = o.value || o.text; });
      }
      document.getElementById('contact').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
      setTimeout(function () { var n = document.getElementById('f-name'); if (n) n.focus({preventScroll:true}); }, reduce ? 0 : 700);
    });
  }

  }

  /* ---------- contact form ---------- */
  var form = document.getElementById('form');
  if (!form) return;   // nothing follows this block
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
