/* =========================================================
   MARCONDES — motion system (GSAP + Lenis)
   ========================================================= */
(function () {
  'use strict';
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CAN_HOVER = matchMedia('(hover:hover)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- DATA ---------- */
  const WORK = [
    { img: '8',  tag: 'Performance & IA', title: 'Seu problema não é falta de tempo' },
    { img: '50', tag: 'Antifrágil',       title: 'O caos não te para, te fortalece' },
    { img: '39', tag: 'Inteligência Art.',title: 'O mercado de IA está chato' },
    { img: '35', tag: 'Filosofia',        title: 'Procrastinar é sintoma. Trate a raiz' },
    { img: '40', tag: 'Estratégia',       title: 'Esteja no lugar certo, não em todos' },
    { img: '16', tag: 'Performance & IA', title: 'Produtivo nas coisas erradas' },
    { img: '37', tag: 'Tecnologia',       title: 'Anos 90: tecnologia e mentalidade' },
    { img: '21', tag: 'Inteligência Art.',title: 'Apostando contra o inevitável' },
    { img: '1',  tag: 'Filosofia',        title: 'Você não precisa de motivação diária' },
    { img: '2',  tag: 'Produtividade',    title: 'Perfeccionismo é medo disfarçado' },
  ];
  const PILLARS = [
    { n: '01', h: 'Autonomia > esforço', p: 'Você não precisa de mais disciplina. Precisa de sistemas que tornem o caminho certo o caminho fácil.' },
    { n: '02', h: 'O repetitivo não é seu trabalho', p: 'Tudo que se repete pode ser delegado. O que sobra é exatamente o que só você faz.' },
    { n: '03', h: 'Construir, não assistir', p: 'A IA não vem te substituir. Vem separar quem constrói de quem apenas assiste.' },
    { n: '04', h: 'Profundidade > volume', p: 'Os dias de se gabar do tamanho da equipe acabaram. Um squad bem desenhado vale mais que cem mãos ocupadas.' },
    { n: '05', h: 'Antifrágil por design', p: 'O caos não te para. Bem arquitetado, ele te fortalece.' },
  ];

  const track = $('#galleryTrack');
  if (track) {
    track.innerHTML = WORK.map((w, i) => `
      <article class="gcard" data-cursor="hover" data-cursor-label="ver">
        <div class="gcard__media">
          <span class="gcard__num">(${String(i + 1).padStart(2, '0')})</span>
          <img src="assets/work/${w.img}.webp" alt="${w.title}" loading="lazy" />
        </div>
        <div class="gcard__foot">
          <h3 class="gcard__title">${w.title}</h3>
          <span class="gcard__tag">${w.tag}</span>
        </div>
      </article>`).join('');
  }
  const plist = $('#pillarsList');
  if (plist) {
    plist.innerHTML = PILLARS.map(p => `
      <li class="pillar" data-cursor="hover">
        <span class="pillar__idx">${p.n}</span>
        <h3>${p.h}</h3>
        <p>${p.p}</p>
        <span class="pillar__plus">+</span>
      </li>`).join('');
  }

  /* ---------- Split helpers ---------- */
  $$('.words').forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(w => `<span class="word">${w}</span>`).join(' ');
  });

  /* ---------- Custom cursor + magnetic ---------- */
  if (CAN_HOVER && !REDUCE) {
    const cur = $('.cursor'), dot = $('.cursor-dot'), label = $('.cursor__label');
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    });
    (function loop() {
      cx += (mx - cx) * 0.16; cy += (my - cy) * 0.16;
      cur.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor]');
      if (!t) return;
      const type = t.dataset.cursor;
      cur.classList.toggle('is-hover', type === 'hover');
      cur.classList.toggle('is-drag', type === 'drag');
      label.textContent = type === 'drag' ? 'arraste' : (t.dataset.cursorLabel || '');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest('[data-cursor]')) { cur.classList.remove('is-hover', 'is-drag'); label.textContent = ''; }
    });
    // magnetic
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.35;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.45;
        el.style.transform = `translate(${x}px,${y}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (window.Lenis && !REDUCE) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true, lerp: 0.09 });
    window.__lenis = lenis;
    lenis.stop();
    // Lenis é dirigido pelo gsap.ticker em buildScene() — sem raf manual (evita double-drive)
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const el = $(id);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0 }); }
    }));
  }

  /* ---------- GSAP scene ---------- */
  function buildScene() {
    if (!window.gsap) return;
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // progress bar
    gsap.to('#progress', { width: '100%', ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true } });

    if (REDUCE) return;

    // generic reveals
    $$('.reveal').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

    // mask-up reveals (exceto hero, tratado na intro)
    $$('.mask .up').forEach(up => {
      if (up.closest('.hero') || up.closest('.loader')) return;
      gsap.to(up, { y: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: up.closest('.mask'), start: 'top 92%' } });
    });

    // word reveals
    $$('.words').forEach(block => {
      gsap.to(block.querySelectorAll('.word'), { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: block, start: 'top 82%', end: 'top 36%', scrub: true } });
    });

    // parallax via data-speed
    $$('[data-speed]').forEach(el => {
      const sp = parseFloat(el.dataset.speed);
      gsap.to(el, { yPercent: (1 - sp) * 26, ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // counters
    $$('[data-count]').forEach(el => {
      const end = +el.dataset.count, suf = el.dataset.suffix || '';
      const o = { v: 0 };
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () =>
        gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } }) });
    });

    // marquee loop
    const mt = $('.marquee__track');
    if (mt) gsap.to(mt, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });

    // statement gentle scale
    gsap.from('.statement__text', { scale: .96, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'top center', scrub: true } });

    // HORIZONTAL gallery (desktop)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 821px)', () => {
      if (!track) return;
      // ENTRADA: os assets "correm" pra dentro conforme o scroll se aproxima da seção
      gsap.from('.gcard', {
        xPercent: 70, scale: .88, autoAlpha: 0, stagger: 0.06, ease: 'none',
        scrollTrigger: { trigger: '.gallery', start: 'top 92%', end: 'top 6%', scrub: true }
      });
      const amount = () => track.scrollWidth - innerWidth;
      const tween = gsap.to(track, {
        x: () => -amount(), ease: 'none',
        scrollTrigger: { trigger: '.gallery', start: 'top top', end: () => '+=' + amount(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
      });
      $$('.gcard__media img').forEach(img => {
        gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.gcard'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
    });

    // nav hide on scroll down
    let last = 0;
    const nav = $('#nav');
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: self => {
      const y = self.scroll();
      if (nav) nav.style.transform = (y > last && y > 240) ? 'translateY(-130%)' : 'translateY(0)';
      last = y;
    }});

    ScrollTrigger.refresh();
  }

  /* ---------- Hero intro ---------- */
  function heroIntro() {
    if (!window.gsap || REDUCE) return;
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero__title .up', { y: 0, duration: 1.3, stagger: 0.08 })
      .from('.hero__bg', { scale: 1.18, duration: 1.6, ease: 'power3.out' }, 0)
      .to('.hero .split-up', { opacity: 1, y: 0, duration: 1, stagger: 0.1, onStart() {
        $$('.hero .split-up').forEach(e => e.style.opacity = 1);
      } }, '-=1');
    // estado inicial dos split-up do hero
    gsap.set('.hero .split-up', { opacity: 0, y: 24 });
  }

  /* ---------- Loader ---------- */
  function runLoader() {
    const loader = $('#loader'), num = $('#loaderNum'), fill = $('#loaderFill');
    function finish() {
      document.body.removeAttribute('data-loading');
      if (lenis) lenis.start();
      buildScene();
      if (window.gsap && !REDUCE) {
        gsap.timeline()
          .to('.loader__char', { y: 0, duration: .9, stagger: .04, ease: 'power4.out' })
          .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: 'power3.inOut', onComplete: () => loader && (loader.style.display = 'none') }, '+=.25')
          .add(heroIntro, '-=.4');
      } else if (loader) { loader.style.display = 'none'; }
    }
    if (!loader || REDUCE || !window.gsap) { document.body.removeAttribute('data-loading'); if (lenis) lenis.start(); buildScene(); heroIntro(); if (loader) loader.style.display = 'none'; return; }
    let p = 0;
    const iv = setInterval(() => {
      p += Math.max(1, Math.round((100 - p) * 0.09));
      if (p >= 100) { p = 100; clearInterval(iv); }
      num.textContent = p;
      gsap.to(fill, { scaleX: p / 100, duration: .3, ease: 'power1.out' });
      if (p === 100) setTimeout(finish, 300);
    }, 70);
  }

  if (document.readyState === 'complete') runLoader();
  else addEventListener('load', runLoader);
  addEventListener('resize', () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
