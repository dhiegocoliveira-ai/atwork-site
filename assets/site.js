/* @work · site no modelo do landonorris.com
   GSAP + ScrollTrigger para as cenas presas à rolagem, Lenis para a rolagem suave,
   canvas 2D para o relevo, a tinta líquida e o radar. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const M = matchMedia('(max-width: 760px)').matches;
  const TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  if (TOUCH) body.classList.add('touch');
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- rolagem suave ---------- */
  let lenis = null;
  if (!RM) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const goTo = target => { const el = typeof target === 'string' ? $(target) : target; if (!el) return;
    lenis ? lenis.scrollTo(el, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) }) : el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };

  /* ---------- ponteiro ---------- */
  const mouse = { x: innerWidth * .58, y: innerHeight * .46, lx: innerWidth * .58, ly: innerHeight * .46, real: false, last: -99 };
  let T = 0;
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (e.pointerType === 'mouse') { mouse.real = true; mouse.last = T; } }, { passive: true });

  /* ---------- canvas ---------- */
  const DPR = Math.min(devicePixelRatio || 1, 2);
  function fit(c) { const w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * DPR) || c.height !== Math.round(h * DPR)) { c.width = Math.round(w * DPR); c.height = Math.round(h * DPR); }
    const x = c.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); return [x, w, h]; }

  // relevo: linhas de nível que respiram devagar
  function drawTopo(c, mx, my, cyK = .52, alpha = 1) {
    const [x, w, h] = fit(c); x.clearRect(0, 0, w, h); x.lineWidth = 1;
    const cx = w * .5 + mx * 18, cy = h * cyK + my * 12, st = M ? 30 : 46;
    for (let i = 1; i < 26; i++) {
      x.strokeStyle = `rgba(8,9,11,${(i % 6 ? .07 : .14) * alpha})`; x.beginPath();
      for (let k = 0; k <= 120; k++) {
        const a = k / 120 * Math.PI * 2, A = 6 + i * 2.4;
        const r = i * st + A * (Math.sin(3 * a + T * .25 + i * .5) * .5 + Math.sin(5 * a - T * .17 + i) * .3 + Math.sin(2 * a + i * 1.7 + T * .1) * .7);
        const px = cx + Math.cos(a) * r * 1.25, py = cy + Math.sin(a) * r * .8; k ? x.lineTo(px, py) : x.moveTo(px, py);
      }
      x.stroke();
    }
  }

  /* ---------- 0. pré-carregamento: acompanha os arquivos de verdade ---------- */
  const pre = $('#pre'), preN = $('#preN'), preBar = $('#preBar');
  const crit = $$('img').filter(i => i.loading !== 'lazy');
  let loaded = 0; const total = crit.length + 1;
  document.fonts.ready.then(() => loaded++);
  crit.forEach(i => { if (i.complete) loaded++; else { const f = () => loaded++; i.addEventListener('load', f, { once: true }); i.addEventListener('error', f, { once: true }); } });
  let shown = 0, entered = false;

  function enter() {
    entered = true;
    const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
    tl.to('.pre-mark', { scale: .6, opacity: 0, duration: .7 }, 0)
      .to('#pre .lab, .pre-n', { opacity: 0, y: -10, duration: .5, stagger: .04 }, 0)
      .to(pre, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1 }, .35)
      .from('.hw i', { yPercent: 105, duration: 1.3, stagger: .06, ease: 'expo.out' }, .9)
      .from('#heroCity', { scale: .72, opacity: 0, duration: 1.6, ease: 'expo.out' }, .85)
      .from('.hero-labels > *', { opacity: 0, y: 14, duration: .9, stagger: .07, ease: 'power3.out' }, 1.3)
      .from('.hd > *', { opacity: 0, y: -16, duration: .9, stagger: .06, ease: 'power3.out' }, 1.2)
      .add(() => { pre.style.display = 'none'; body.classList.remove('loading'); lenis && lenis.start(); ScrollTrigger.refresh(); introAt = T; }, 1.45);
  }
  let introAt = -1;

  /* ---------- 1. início: tinta líquida no modelo do capacete ---------- */
  const heroCard = $('#heroCard'), heroCity = $('#heroCity'), heroWord = $('#heroWord .hw'), topo = $('#topo'), lensC = $('#lens'), cityIa = $('#cityIa');
  gsap.set(heroCity, { xPercent: -50, yPercent: -50 });
  const lensM = document.createElement('canvas'), lt = [];
  let lpx = mouse.lx, lpy = mouse.ly, lsp = 0, lensOn = true, heroP = 0;
  const LIFE = 1.15;
  function drawLens(LR, dt) {
    const [x, w, h] = fit(lensC);
    if (LR < 2) { if (lensOn) { x.clearRect(0, 0, w, h); lt.length = 0; lensOn = false; } return; }
    lensOn = true;
    const cr = heroCity.getBoundingClientRect(), card = heroCard.getBoundingClientRect();
    const hx = mouse.lx - card.left, hy = mouse.ly - card.top, vx = (hx - lpx) / Math.max(dt, 1e-3), vy = (hy - lpy) / Math.max(dt, 1e-3);
    const sp = Math.hypot(vx, vy); lsp += (Math.min(sp / 1400, 1) - lsp) * Math.min(1, dt * 6);
    if (Math.hypot(hx - lpx, hy - lpy) > 1.5) lt.push({ x: hx, y: hy, vx: vx * .22, vy: vy * .22, t: T, r: LR * (.5 + .5 * Math.min(sp / 1400, 1)) });
    lpx = hx; lpy = hy;
    const k = Math.pow(.08, dt);
    lt.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= k; q.vy *= k; });
    while (lt.length && T - lt[0].t > LIFE) lt.shift();
    if (lensM.width !== w || lensM.height !== h) { lensM.width = w; lensM.height = h; }
    const m = lensM.getContext('2d'); m.clearRect(0, 0, w, h);
    if (typeof m.filter === 'string') m.filter = 'url(#goo)';
    m.fillStyle = m.strokeStyle = '#000'; m.lineCap = m.lineJoin = 'round';
    const rad = q => q.r * Math.pow(1 - (T - q.t) / LIFE, .65);
    for (let i = 1; i < lt.length; i++) { const a = lt[i - 1], b = lt[i], r = Math.min(rad(a), rad(b)); if (r < 1) continue;
      m.lineWidth = r * 2; m.beginPath(); m.moveTo(a.x, a.y); m.lineTo(b.x, b.y); m.stroke(); }
    m.beginPath();
    const blob = (cx, cy, r) => { if (r > 1) { m.moveTo(cx + r, cy); m.arc(cx, cy, r, 0, Math.PI * 2); } };
    const HR = LR * (.42 + .58 * lsp);
    blob(hx, hy, HR * (1 + .05 * Math.sin(T * 2.3)));
    for (let i = 0; i < 3; i++) { const a = T * (1.2 + i * .3) + i * 2.1, d = HR * (.32 + .08 * Math.sin(T * 1.7 + i));
      blob(hx + Math.cos(a) * d, hy + Math.sin(a) * d, HR * (.55 + .08 * Math.sin(T * 2.1 + i * 2))); }
    m.fill(); m.filter = 'none';
    // mancha clara no papel e a outra Goiânia dentro do círculo
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(8,9,11,.06)'; x.fillRect(0, 0, w, h);
    const iw = cityIa.naturalWidth || 1, ih = cityIa.naturalHeight || 1, l = cr.left - card.left, t = cr.top - card.top, s = Math.max(cr.width / iw, cr.height / ih);
    x.save(); x.beginPath(); x.arc(l + cr.width / 2, t + cr.height / 2, cr.width / 2, 0, Math.PI * 2); x.clip(); x.clearRect(0, 0, w, h);
    x.drawImage(cityIa, l + (cr.width - iw * s) / 2, t + (cr.height - ih * s) / 2, iw * s, ih * s); x.restore();
    x.globalCompositeOperation = 'destination-in'; x.drawImage(lensM, 0, 0, w, h); x.globalCompositeOperation = 'source-over';
  }

  // cena presa: o início vira cartão, o letreiro passa por trás e o @ é desenhado
  const arc = $('#signArc'), dot = $('#signDot');
  [arc, dot].forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  const heroTl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#inicio', start: 'top top', end: () => '+=' + innerHeight * (M ? 1.6 : 2.3), pin: true, scrub: RM ? true : .8, onUpdate: s => { heroP = s.progress; } } });
  heroTl.to(heroCard, { clipPath: M ? 'inset(12% 5% 12% 5% round 22px)' : 'inset(12% 17% 12% 17% round 26px)', duration: .42 }, 0)
    .to(heroCity, { scale: 1.16, duration: .5 }, 0)
    .to('.hw', { yPercent: -70, opacity: 0, duration: .38 }, 0)
    .to('#heroLabels', { opacity: 0, duration: .14 }, 0)
    .fromTo('.mq', { opacity: 0 }, { opacity: 1, duration: .16 }, .1)
    .fromTo('.mq-1', { xPercent: 0 }, { xPercent: -34, duration: 1 }, 0)
    .fromTo('.mq-2', { xPercent: -34 }, { xPercent: 0, duration: 1 }, 0)
    .to(arc, { strokeDashoffset: 0, duration: .26 }, .44)
    .to(dot, { strokeDashoffset: 0, duration: .12 }, .66)
    .to(heroCard, { clipPath: M ? 'inset(26% 16% 26% 16% round 18px)' : 'inset(27% 36% 27% 36% round 20px)', duration: .3 }, .7)
    .to(heroCity, { scale: .78, duration: .3 }, .7);

  /* ---------- 3. manifesto ---------- */
  const topo2 = $('.topo2');
  $$('.rv').forEach(el => gsap.from($$('.ln > span', el), { yPercent: 110, duration: 1.2, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 80%' } }));
  $$('.rv-p').forEach(el => gsap.from(el, { opacity: 0, y: 24, duration: 1.1, delay: .3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  $$('.ph').forEach(el => {
    gsap.to($('img', el), { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%' } });
    if (!M) gsap.fromTo(el, { y: () => innerHeight * .35 * +el.dataset.speed }, { y: () => -innerHeight * .45 * +el.dataset.speed, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
  $$('.mani-q').forEach(el => gsap.from(el, { opacity: 0, y: 40, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));

  /* ---------- 4. radar ---------- */
  const radarC = $('#radarC'), phone = $('#phone'), app2 = $('#app2'), rcs = $$('.rc');
  const R = { ring: 0, people: 0, fade: 1 };
  const people = [[.62, .55, '#7DF0C8'], [.78, 2.4, '#FFB35C'], [.44, 3.9, '#9A8CFF'], [.86, 5.1, '#7DF0C8'], [.7, 1.4, '#9A8CFF']];
  function drawRadar() {
    const [x, w, h] = fit(radarC); x.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, Rr = Math.min(w, h) * (M ? .46 : .4) * (.85 + .15 * R.ring);
    x.globalAlpha = R.fade; x.lineWidth = 1;
    [1, .66, .33].forEach((f, i) => { x.strokeStyle = `rgba(125,240,200,${(i ? .16 : .55) * R.ring})`; x.beginPath(); x.arc(cx, cy, Rr * f, 0, Math.PI * 2); x.stroke(); });
    const a = T * .9;
    if (x.createConicGradient) { const g = x.createConicGradient(a - .9, cx, cy); g.addColorStop(0, 'rgba(125,240,200,0)'); g.addColorStop(.143, `rgba(125,240,200,${.16 * R.ring})`); g.addColorStop(.144, 'rgba(125,240,200,0)');
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, Rr, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = `rgba(125,240,200,${.85 * R.ring})`; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr); x.stroke();
    const pu = (T * .8) % 1; x.strokeStyle = `rgba(125,240,200,${(1 - pu) * .6 * R.ring})`; x.beginPath(); x.arc(cx, cy, 8 + pu * 40, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#7DF0C8'; x.beginPath(); x.arc(cx, cy, 6 * R.ring, 0, Math.PI * 2); x.fill();
    people.forEach(([r, ang, col], i) => { const v = clamp(R.people * people.length - i); if (v <= 0) return;
      const d = ((a - ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2), lit = Math.exp(-d * 1.6), px = cx + Math.cos(ang) * Rr * r, py = cy + Math.sin(ang) * Rr * r;
      const gr = x.createRadialGradient(px, py, 0, px, py, 26); gr.addColorStop(0, col + 'AA'); gr.addColorStop(1, col + '00');
      x.globalAlpha = R.fade * v * (.35 + .65 * lit); x.fillStyle = gr; x.beginPath(); x.arc(px, py, 26, 0, Math.PI * 2); x.fill();
      x.globalAlpha = R.fade * v; x.fillStyle = col; x.beginPath(); x.arc(px, py, 4, 0, Math.PI * 2); x.fill(); x.globalAlpha = R.fade; });
    x.fillStyle = `rgba(125,240,200,${.8 * R.ring})`; x.font = '500 11px Geist, sans-serif'; x.textAlign = 'center'; x.fillText('RAIO DE 100 M', cx, cy - Rr - 12);
    x.globalAlpha = 1;
  }
  let radarVis = false;
  ScrollTrigger.create({ trigger: '#radar', start: 'top bottom', end: 'bottom top', onToggle: s => { radarVis = s.isActive; } });
  gsap.set(phone, { xPercent: -50, yPercent: 20, rotate: 6, opacity: 0 });
  const radarTl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#radar', start: 'top top', end: () => '+=' + innerHeight * 2.6, pin: true, scrub: RM ? true : .8 } });
  radarTl.to(R, { ring: 1, duration: .18 }, 0)
    .to(R, { people: 1, duration: .2 }, .1)
    .to(rcs[0], { opacity: 1, y: 0, duration: .06 }, .06).to(rcs[0], { opacity: 0, duration: .05 }, .3)
    .to(phone, { yPercent: -50, rotate: 0, opacity: 1, duration: .24, ease: 'power2.out' }, .32)
    .to(R, { fade: .35, duration: .2 }, .34)
    .to(rcs[1], { opacity: 1, duration: .06 }, .4).to(rcs[1], { opacity: 0, duration: .05 }, .62)
    .to(app2, { opacity: 1, duration: .1 }, .66)
    .to(rcs[2], { opacity: 1, duration: .06 }, .7)
    .to(phone, { scale: .92, duration: .2 }, .8);
  gsap.set(rcs, { y: 0 });

  /* ---------- 5. ofereço / procuro ---------- */
  const halves = $$('.half');
  const setHalf = i => halves.forEach((h, k) => h.classList.toggle('on', k === i));
  halves.forEach((h, k) => { h.addEventListener('mouseenter', () => setHalf(k)); h.addEventListener('click', () => setHalf(k)); });
  gsap.from('.half .tt > span', { yPercent: 60, opacity: 0, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#split', start: 'top 70%' } });

  /* ---------- 6. como funciona: galeria por arraste ---------- */
  const steps = [
    ['Fique visível', 'Só quem também está por perto vê você.'],
    ['Veja quem está aqui', 'O que cada um faz, oferece e procura.'],
    ['Conecte com um motivo', 'O pedido diz o porquê. A outra pessoa aceita ou recusa.'],
    ['Converse', 'O chat e o WhatsApp só abrem depois do aceite.'],
  ];
  const howPhone = $('#howPhone'), howImgs = $$('img', howPhone), howBig = $('#howBig'), howN = $('#howN'), howT = $('#howT'), howP = $('#howP'), thumbs = $$('#howThumbs button');
  let hi = 0, busy = false;
  function setStep(n, dir = 1) {
    n = (n + steps.length) % steps.length; if (n === hi || busy) return; busy = true;
    const prev = howImgs[hi], next = howImgs[n];
    const tl = gsap.timeline({ onComplete: () => { busy = false; } });
    tl.to(howPhone, { xPercent: -50 - dir * 6, rotate: -dir * 4, duration: .35, ease: 'power2.in' })
      .to([howBig, howT, howP], { yPercent: -dir * 40, opacity: 0, duration: .3, ease: 'power2.in' }, 0)
      .add(() => { prev.classList.remove('on'); next.classList.add('on'); howBig.textContent = steps[n][0]; howT.textContent = steps[n][0]; howP.textContent = steps[n][1];
        howN.textContent = String(n + 1).padStart(2, '0'); thumbs.forEach((b, k) => b.classList.toggle('on', k === n)); })
      .fromTo(howPhone, { xPercent: -50 + dir * 8, rotate: dir * 4 }, { xPercent: -50, rotate: 0, duration: .8, ease: 'expo.out' })
      .fromTo([howBig, howT, howP], { yPercent: dir * 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .05, ease: 'expo.out' }, '<');
    hi = n;
  }
  gsap.set(howPhone, { xPercent: -50, yPercent: -50, left: '50%', top: M ? '44%' : '50%', x: 0, y: 0 });
  $('#howNext').addEventListener('click', () => setStep(hi + 1, 1));
  $('#howPrev').addEventListener('click', () => setStep(hi - 1, -1));
  thumbs.forEach((b, k) => b.addEventListener('click', () => setStep(k, k > hi ? 1 : -1)));
  const stage = $('#howStage'); let drag = null;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; drag = { x: e.clientX }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; gsap.to(howPhone, { x: dx * .5, rotate: dx * .02, duration: .3, ease: 'power3.out' }); });
  const endDrag = e => { if (!drag) return; const dx = e.clientX - drag.x; drag = null; gsap.to(howPhone, { x: 0, rotate: 0, duration: .6, ease: 'expo.out' });
    if (Math.abs(dx) > 60) setStep(hi + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  gsap.from('.how-hd .tt > span', { yPercent: 60, opacity: 0, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#como', start: 'top 70%' } });
  gsap.from(howPhone, { yPercent: -30, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: stage, start: 'top 75%' } });

  /* ---------- 7. privacidade: lista com imagem no cursor ---------- */
  const rows = $$('#plist li'), pf = $('#pfloat'), pimgs = $$('img', pf);
  let pfx = innerWidth * .7, pfy = innerHeight / 2, pfo = 0, act = -1;
  rows.forEach(li => {
    li.addEventListener('mouseenter', () => { act = +li.dataset.img; li.classList.add('on'); pimgs.forEach((im, i) => im.classList.toggle('on', i === act)); });
    li.addEventListener('mouseleave', () => { act = -1; li.classList.remove('on'); });
    $('.pr-row', li).addEventListener('click', () => { const open = !li.classList.contains('open');
      rows.forEach(o => { if (o !== li && o.classList.contains('open')) { o.classList.remove('open'); gsap.to($('.pr-d', o), { height: 0, duration: .6, ease: 'expo.inOut' }); } });
      li.classList.toggle('open', open); gsap.to($('.pr-d', li), { height: open ? 'auto' : 0, duration: .7, ease: 'expo.inOut', onComplete: () => ScrollTrigger.refresh() }); });
  });
  gsap.from('.priv-hd .tt > span', { yPercent: 60, opacity: 0, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '#privacidade', start: 'top 70%' } });
  gsap.from(rows, { opacity: 0, y: 30, duration: .9, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '#plist', start: 'top 80%' } });

  /* ---------- 8. baixar ---------- */
  gsap.from('.dl .tt > span', { yPercent: 60, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '#baixar', start: 'top 65%' } });
  $$('.dlp').forEach(el => gsap.fromTo(el, { y: () => innerHeight * .25 * +el.dataset.speed }, { y: () => -innerHeight * .25 * +el.dataset.speed, ease: 'none', scrollTrigger: { trigger: '#baixar', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }));

  /* ---------- 9. profissões em movimento ---------- */
  const words = ['Corretor', 'Arquiteta', 'Advogado', 'Designer', 'Investidora', 'Engenheiro', 'Fundadora', 'Contador'];
  const whoTr = $('#whoTr'); const html = words.map(w => `<span>${w}</span><span class="d">·</span>`).join(''); whoTr.innerHTML = html + html;
  let wx = 0, wv = 0;

  /* ---------- 10. rodapé ---------- */
  gsap.from('#ftWord', { yPercent: 100, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ft-word', start: 'top 95%' } });
  gsap.from('.ft-at', { rotate: -360, scale: .4, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ft-panel', start: 'top 75%' } });
  $('#toTop').addEventListener('click', () => goTo('#inicio'));

  /* ---------- cor do cabeçalho conforme o fundo ---------- */
  const themed = $$('main section[data-theme], main footer[data-theme]');
  function themeAt() {
    const y = 40; let dark = false;
    for (const s of themed) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { dark = s.dataset.theme === 'dark'; break; } }
    if ($('#inicio').getBoundingClientRect().bottom > y && heroP > .06) dark = true;
    if (body.classList.contains('menu-open')) dark = true;
    body.classList.toggle('dark', dark);
  }

  /* ---------- menu em tela cheia ---------- */
  const menu = $('#menu'), menuBtn = $('#menuBtn'), links = $$('.menu-list a'), figs = $$('.menu-ph figure');
  const showMenuImg = i => figs.forEach((f, k) => $$('img', f).forEach((im, j) => im.classList.toggle('on', j === (k ? (i + 1) % 6 : i))));
  showMenuImg(0);
  let menuOpen = false;
  function toggleMenu(open = !menuOpen) {
    menuOpen = open; body.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); menu.setAttribute('aria-hidden', !open);
    if (open) { lenis && lenis.stop();
      gsap.timeline().set(menu, { visibility: 'visible' }).to(menu, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'expo.inOut' })
        .fromTo($$('.menu-list a span'), { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .05, ease: 'expo.out' }, .35)
        .fromTo(figs, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, stagger: .1, ease: 'expo.inOut' }, .3)
        .fromTo('.menu-ft', { opacity: 0 }, { opacity: 1, duration: .6 }, .7);
    } else {
      gsap.timeline({ onComplete: () => { menu.style.visibility = 'hidden'; } }).to($$('.menu-list a span'), { yPercent: -110, duration: .5, stagger: .03, ease: 'power3.in' })
        .to(menu, { clipPath: 'inset(0% 0% 100% 0%)', duration: .8, ease: 'expo.inOut' }, .2);
      lenis && lenis.start();
    }
  }
  menuBtn.addEventListener('click', () => toggleMenu());
  links.forEach(a => a.addEventListener('mouseenter', () => showMenuImg(+a.dataset.i)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) toggleMenu(false); });
  $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = a.dataset.go; if (menuOpen) { toggleMenu(false); setTimeout(() => goTo(t), 450); } else goTo(t); }));
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => { const y = innerHeight * .4; let cur = -1;
    ['#inicio', '#manifesto', '#como', '#split', '#privacidade', '#baixar'].forEach((s, i) => { const r = $(s).getBoundingClientRect(); if (r.top < y && r.bottom > y) cur = i; });
    links.forEach((a, i) => a.classList.toggle('cur', i === cur)); } });

  /* ---------- cursor, anel e botões magnéticos ---------- */
  const cur = $('#cur'), ring = $('#ring'), ringB = $('b', ring), ringPos = { x: -99, y: -99 };
  let hovEl = null;
  const HOV = 'a,button,.half,.ph,.dlp,.who-tr span:not(.d),[data-cur]';
  if (!TOUCH) addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(HOV); hovEl = el;
    const lbl = el && !el.matches('a,button') ? (el.closest('[data-cur]')?.dataset.cur || '') : '';
    ringB.textContent = lbl; ring.classList.toggle('lbl', !!lbl); ring.classList.toggle('on', !!el && !lbl); cur.classList.toggle('on', !!el);
  });
  const mags = TOUCH ? [] : $$('.mag').map(el => ({ el, x: 0, y: 0 }));

  /* ---------- quadro a quadro ---------- */
  let lastVel = 0;
  if (lenis) lenis.on('scroll', e => { lastVel = e.velocity || 0; });
  gsap.ticker.add((time, deltaMs) => {
    const dt = Math.min(deltaMs / 1000, .05); T += dt;
    const W = innerWidth, H = innerHeight;

    if (!entered) {
      shown = Math.min(loaded / total, shown + dt * 2.2);
      preN.textContent = Math.round(shown * 100); preBar.style.width = shown * 100 + '%';
      if (shown >= 1) enter();
    }

    // sem mouse (celular ou parado), um ponteiro automático passeia pelo início
    const idle = !mouse.real || T - mouse.last > 2.5;
    let px = mouse.x, py = mouse.y;
    if (idle) { px = W * (.5 + .2 * Math.sin(T * .45) + .06 * Math.sin(T * 1.3)); py = H * ((M ? .44 : .5) + .15 * Math.sin(T * .33 + 1)); }
    mouse.lx += (px - mouse.lx) * Math.min(1, dt * 7); mouse.ly += (py - mouse.ly) * Math.min(1, dt * 7);
    const mx = mouse.lx / W - .5, my = mouse.ly / H - .5;

    // início: relevo, camadas no mouse e tinta
    const heroVisible = heroP < 1 && $('#inicio').getBoundingClientRect().bottom > 0;
    if (heroVisible) {
      drawTopo(topo, mx, my);
      if (!RM) { gsap.set(heroWord, { x: -mx * 36, y: -my * 18 }); gsap.set(heroCity, { x: mx * 18, y: my * 12 }); }
      const intro = introAt < 0 ? 0 : clamp((T - introAt - .2) / .8);
      drawLens((M ? 90 : 150) * intro * (1 - clamp(heroP / .32)), dt);
    }
    // manifesto: relevo de fundo
    if (!M) { const r = topo2.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) drawTopo(topo2, mx * .5, my * .5, .5, .8); }
    if (radarVis) drawRadar();

    // privacidade: imagem que segue o cursor
    if (!TOUCH) {
      pfo += ((act >= 0 ? 1 : 0) - pfo) * Math.min(1, dt * 10);
      pfx += (Math.min(mouse.x + 40, W - 240) - pfx) * Math.min(1, dt * 9); pfy += (mouse.y - 190 - pfy) * Math.min(1, dt * 9);
      pf.style.opacity = pfo; pf.style.transform = `translate(${pfx}px,${pfy}px) rotate(${(mouse.x + 40 - pfx) * .03}deg)`;
    }

    // profissões: andam sozinhas e aceleram com a rolagem
    wv += (clamp(Math.abs(lastVel) / 40, 0, 4) - wv) * Math.min(1, dt * 4);
    const half = whoTr.scrollWidth / 2 || 1; wx = (wx - (60 + wv * 160) * dt) % half; whoTr.style.transform = `translate3d(${wx}px,0,0)`;
    // letreiro do início também anda sozinho um pouco
    if (!RM) { const drift = (T * 16) % 400; gsap.set('.mq-1', { x: -drift }); gsap.set('.mq-2', { x: drift - 400 }); }

    // cursor
    if (!TOUCH) {
      cur.style.transform = `translate(${mouse.x}px,${mouse.y}px)`;
      let tx = mouse.x, ty = mouse.y;
      if (hovEl && hovEl.matches('.mag')) { const r = hovEl.getBoundingClientRect(); tx += (r.left + r.width / 2 - tx) * .5; ty += (r.top + r.height / 2 - ty) * .5; }
      ringPos.x += (tx - ringPos.x) * Math.min(1, dt * 12); ringPos.y += (ty - ringPos.y) * Math.min(1, dt * 12);
      ring.style.transform = `translate(${ringPos.x}px,${ringPos.y}px)`;
      mags.forEach(m => { const r = m.el.getBoundingClientRect(), cx = r.left + r.width / 2 - m.x, cy = r.top + r.height / 2 - m.y;
        const dx = mouse.x - cx, dy = mouse.y - cy, d = Math.hypot(dx, dy), Rm = Math.max(r.width, r.height) * .9 + 30;
        const gx = d < Rm ? dx * .3 : 0, gy = d < Rm ? dy * .3 : 0;
        m.x += (gx - m.x) * Math.min(1, dt * 10); m.y += (gy - m.y) * Math.min(1, dt * 10); m.el.style.translate = `${m.x}px ${m.y}px`; });
    }
    themeAt();
  });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
