/* «Акустическая энерготерапия» - поведение страницы. Без библиотек.
   Без JS страница тоже работает: кнопки «Записаться» ведут к контактам внизу,
   блоки видны сразу. */
(function () {
  'use strict';
  var html = document.documentElement;
  var tihoe = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tihoe) html.classList.add('bez-dvizh');

  /* --- окно «Запись» --- */
  var okno = document.getElementById('zapis');
  if (okno && typeof okno.showModal === 'function') {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-zapis]');
      if (!a) return;
      e.preventDefault();
      okno.showModal();
    });
    okno.addEventListener('click', function (e) {     // нажатие мимо окна закрывает его
      var r = okno.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) okno.close();
    });
  }

  /* --- видео: запуск со звуком по нажатию --- */
  document.querySelectorAll('.video').forEach(function (ramka) {
    var video = ramka.querySelector('video'), kn = ramka.querySelector('.video__pusk');
    if (!video || !kn) return;
    kn.addEventListener('click', function () {
      ramka.classList.add('idet');
      video.controls = true;
      video.play();
    });
  });

  /* --- плавное появление блоков при прокрутке --- */
  var bloki = document.querySelectorAll('[data-poyav]');
  if (tihoe || !('IntersectionObserver' in window)) {
    bloki.forEach(function (el) { el.classList.add('vidno'); });
    return;
  }
  var nab = new IntersectionObserver(function (zapisi) {
    zapisi.forEach(function (z) {
      if (z.isIntersecting) { z.target.classList.add('vidno'); nab.unobserve(z.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  bloki.forEach(function (el) { nab.observe(el); });
})();
