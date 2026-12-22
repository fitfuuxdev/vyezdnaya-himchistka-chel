(function () {
  'use strict';
  var doc = document.documentElement;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (RM) return;
  var FINE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

  /* 0. Штамп: подгоняем надпись ровно по окружности */
  var fitStamps = function () {
    [].slice.call(document.querySelectorAll('.v12-stamp')).forEach(function (svg) {
      var txt = svg.querySelector('text'), tp = svg.querySelector('textPath'), p = svg.querySelector('defs path');
      if (!txt || !tp || !p) return;
      var len = p.getTotalLength ? p.getTotalLength() : 326.7;
      var w = txt.getComputedTextLength ? txt.getComputedTextLength() : 0;
      if (!w) return;
      var cs = window.getComputedStyle(txt);
      if (w > len * 0.985) {
        var fs = parseFloat(cs.fontSize) || 10;
        txt.style.fontSize = (fs * (len * 0.98) / w).toFixed(2) + 'px';
      } else if (w < len) {
        var ls = parseFloat(cs.letterSpacing) || 0;
        var n = Math.max(1, tp.textContent.length);
        txt.style.letterSpacing = (ls + (len - w) / n).toFixed(2) + 'px';
      }
    });
  };
  fitStamps();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitStamps);
  window.addEventListener('load', fitStamps);
  window.addEventListener('resize', fitStamps);

  /* 1. Коллаж-фото в герое: лёгкий параллакс за мышью */
  if (FINE) {
    var hero = document.querySelector('.hero');
    var photo = hero && hero.querySelector('.v12-photo');
    if (hero && photo) {
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      var loop = function () {
        raf = 0;
        cx += (tx - cx) * .08; cy += (ty - cy) * .08;
        photo.style.transform = 'translate3d(' + (cx * 16).toFixed(2) + 'px,' + (cy * 12).toFixed(2) + 'px,0) rotate(' + (-5 + cx * 3).toFixed(2) + 'deg)';
        if (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) raf = requestAnimationFrame(loop);
      };
      var wake = function () { if (!raf) raf = requestAnimationFrame(loop); };
      hero.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - .5) * 2;
        ty = ((e.clientY - r.top) / r.height - .5) * 2;
        wake();
      }, { passive: true });
      hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; wake(); });
    }
  }

  /* 2. 3D-наклон карточек услуг (движок app.js обрабатывает всё с классом .fx-tilt) */
  if (FINE && doc.classList.contains('fx-3d')) {
    var sel = '.srv, .svc, .step, .fact, .pcard, .pack, .type, .unit';
    [].slice.call(document.querySelectorAll(sel)).forEach(function (el) {
      if (el.closest && el.closest('.lb, [data-folio], .hero')) return;
      if (el.offsetWidth > 80) el.classList.add('fx-tilt');
    });
  }

  /* 3. Гигантское слово в подвале: выплывает при приближении */
  var word = document.querySelector('.v12-word');
  if (word) {
    var wTick = false;
    var wordRun = function () {
      wTick = false;
      var r = word.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      if (r.top > vh + 120) return;
      var k = (vh - r.top) / (vh * .78);
      if (k < 0) k = 0; if (k > 1) k = 1;
      var e = 1 - Math.pow(1 - k, 3);
      word.style.transform = 'translateY(' + ((1 - e) * .22).toFixed(3) + 'em)';
      word.style.opacity = (0.1 * e).toFixed(3);
    };
    window.addEventListener('scroll', function () { if (!wTick) { wTick = true; requestAnimationFrame(wordRun); } }, { passive: true });
    window.addEventListener('resize', wordRun);
    wordRun();
  }
})();
