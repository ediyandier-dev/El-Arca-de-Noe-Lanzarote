/* DATOS QUE FALTAN: rellena el WhatsApp (con 34 delante, sin espacios) y el formulario lo usará solo. */
const CONFIG = { whatsapp: '', instagram: 'elarcadenoelanzarote' };

(() => {
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const root = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* Hora de Lanzarote: cielo de la portada y abierto/cerrado */
function reloj() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Atlantic/Canary', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min = +p.hour * 60 + +p.minute;
  const forzado = new URLSearchParams(location.search).get('cielo');
  root.dataset.sky = ['dia', 'tarde', 'noche'].includes(forzado) ? forzado : min < 420 || min >= 1230 ? 'noche' : min >= 1080 ? 'tarde' : 'dia';
  const cierre = dia === 0 ? 0 : dia === 6 ? 840 : 1230, abierto = cierre && min >= 540 && min < cierre;
  const hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const el = $('#abierto'); el.hidden = false; el.classList.toggle('si', !!abierto);
  el.textContent = abierto ? `Abierto hasta las ${hora(cierre)}` : cierre && min < 540 ? 'Cerrado. Abre hoy a las 9:00' : dia === 6 || dia === 0 ? 'Cerrado. Abre el lunes a las 9:00' : 'Cerrado. Abre mañana a las 9:00';
  $$('tr[data-dias]').forEach(t => t.classList.toggle('hoy', t.dataset.dias.includes(dia)));
}
reloj(); setInterval(reloj, 60000);

/* Menú */
const mb = $('.menu-btn');
const menu = v => { root.classList.toggle('menu-abierto', v); mb.setAttribute('aria-expanded', v); mb.textContent = v ? 'Cerrar' : 'Menú'; if (lenis) v ? lenis.stop() : lenis.start(); };
mb.onclick = () => menu(!root.classList.contains('menu-abierto'));
$$('.nav a').forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-abierto')) { menu(false); mb.focus(); } });
const baja = () => $('.barra').classList.toggle('baja', scrollY > innerHeight * .75);
addEventListener('scroll', baja, { passive: true }); baja();

/* Tarjeta de embarque */
const pase = $('#pase'), cap = s => s[0].toUpperCase() + s.slice(1);
function texto() {
  const d = new FormData(pase), n = d.get('nombre').trim(), a = d.get('animal'), m = d.get('motivo');
  $('#o-nombre').textContent = n || (a === 'otro animal' ? 'Tu animal' : `Tu ${a}`);
  $('#o-motivo').textContent = cap(m);
  const quien = a === 'otro animal' ? 'mi animal' : `mi ${a}`;
  const t = `Hola, escribo por ${quien}${n ? `, ${n}` : ''}. ${m === 'peluquería' ? 'Quería pedir cita de peluquería. ¿Qué hueco tenéis?' : `Busco ${m}. ¿Me ayudáis?`}`;
  $('#mensaje').textContent = t; return t;
}
pase.addEventListener('input', texto); texto();
if (CONFIG.whatsapp) $('#enviar').textContent = 'Enviar por WhatsApp';
pase.addEventListener('submit', async e => {
  e.preventDefault(); const t = texto(), aviso = $('#aviso');
  if (CONFIG.whatsapp) { open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); return; }
  let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; }
  aviso.textContent = ok ? 'Mensaje copiado. Pégalo en el chat de Instagram.' : 'No se ha podido copiar. Selecciona el texto y cópialo a mano.';
  if (ok) open(`https://ig.me/m/${CONFIG.instagram}`, '_blank', 'noopener');
});

/* Mapa: solo se carga si lo piden */
$('#ver-mapa').onclick = () => { $('#mapa').innerHTML = '<iframe title="Mapa de El Arca de Noé en Arrecife" src="https://www.google.com/maps?q=Calle+Elguinaguaria+7,+35500+Arrecife&z=16&output=embed" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>'; };

/* Baño */
const perro = $('#perro'), limpio = $('#limpio'), burb = $('#burbujas'), estado = $('#estado'), sil = $('#sil'), NS = 'http://www.w3.org/2000/svg';
let puntos = [], total = 0, hecho = false, ult = null;
const circ = (g, x, y, r, f) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r); if (f) c.setAttribute('fill', f); g.append(c); return c; };
for (let x = 90; x < 440; x += 24) for (let y = 60; y < 480; y += 24) { const p = perro.createSVGPoint(); p.x = x; p.y = y; if (sil.isPointInFill(p)) puntos.push([x, y]); }
total = puntos.length;
function fin() {
  if (hecho) return; hecho = true; estado.textContent = 'Listo. Como nuevo.'; $('#lavar').textContent = 'Ensuciarlo otra vez'; $('#lengua').setAttribute('opacity', 1);
  if (quieto || !window.gsap) { $('#barro').style.opacity = 0; return; }
  gsap.to('#barro', { opacity: 0, duration: .5 }); gsap.fromTo(perro, { rotation: -4 }, { rotation: 4, duration: .07, repeat: 9, yoyo: true, clearProps: 'transform' });
  for (let i = 0; i < 26; i++) pompa(100 + Math.random() * 320, 80 + Math.random() * 380);
}
function pompa(x, y) {
  if (quieto || !window.gsap || burb.childElementCount > 60) return;
  const c = circ(burb, x, y, 6 + Math.random() * 16, '#fff'); c.setAttribute('stroke', '#5a9a2c'); c.setAttribute('stroke-width', 3);
  gsap.to(c, { attr: { cy: y - 90 - Math.random() * 120, cx: x + (Math.random() - .5) * 90 }, opacity: 0, duration: 1 + Math.random(), ease: 'power1.out', onComplete: () => c.remove() });
}
perro.addEventListener('pointermove', e => {
  if (hecho) return;
  const p = perro.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(perro.getScreenCTM().inverse());
  if (ult && Math.hypot(q.x - ult.x, q.y - ult.y) < 12) return;
  ult = q; circ(limpio, q.x, q.y, 40);
  const antes = puntos.length; puntos = puntos.filter(([x, y]) => Math.hypot(x - q.x, y - q.y) > 38);
  if (puntos.length < antes) pompa(q.x, q.y);
  const pc = Math.round((1 - puntos.length / total) * 100); if (pc) estado.textContent = `${pc} % limpio`;
  if (pc >= 85) fin();
});
const todos = puntos.slice();
$('#lavar').onclick = () => {
  if (!hecho) return fin();
  hecho = false; puntos = todos.slice(); limpio.replaceChildren(); if (window.gsap) gsap.killTweensOf('#barro'); $('#barro').style.opacity = 1; $('#lengua').setAttribute('opacity', 0); estado.textContent = 'Frota al perro'; $('#lavar').textContent = 'Lavarlo de golpe';
};

/* Los animales te siguen con la mirada */
let pend = false;
addEventListener('pointermove', e => {
  if (pend || quieto) return; pend = true;
  requestAnimationFrame(() => { pend = false; $$('.pupila').forEach(o => { const r = o.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const a = Math.atan2(e.clientY - r.top, e.clientX - r.left); o.style.transform = `translate(${Math.cos(a) * 4}px,${Math.sin(a) * 4}px)`; }); });
}, { passive: true });

/* A partir de aquí, solo movimiento */
var lenis;
if (!window.gsap || !window.ScrollTrigger || quieto) { $('.carga').style.display = 'none'; return; }
gsap.registerPlugin(ScrollTrigger);
if (window.Lenis) {
  lenis = new Lenis({ anchors: true }); lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}

gsap.timeline({ delay: .5 })
  .to('.carga', { yPercent: -115, duration: .9, ease: 'power3.inOut' })
  .set('.carga', { display: 'none' })
  .from('.linea>span', { yPercent: 115, duration: .9, stagger: .12, ease: 'power4.out' }, '-=.4')
  .from('.arca-caja', { x: '70vw', duration: 1.6, ease: 'power3.out' }, '<')
  .from('.bicho', { y: 190, duration: .7, stagger: .1, ease: 'back.out(1.5)' }, '-=.7')
  .from('.intro,.titular .acciones', { opacity: 0, y: 20, duration: .6, stagger: .1 }, '<');

const st = (t, o = {}) => ({ trigger: t, start: 'top bottom', end: 'bottom top', scrub: true, ...o });
gsap.to('.titular', { yPercent: 45, ease: 'none', scrollTrigger: st('.portada', { start: 'top top' }) });
gsap.to('.volcanes', { yPercent: 22, ease: 'none', scrollTrigger: st('.portada', { start: 'top top' }) });
gsap.to('.astro', { y: 260, ease: 'none', scrollTrigger: st('.portada', { start: 'top top' }) });

const cinta = $('.cinta-in'); cinta.innerHTML += cinta.innerHTML;
gsap.to(cinta, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });

const mm = gsap.matchMedia();
mm.add('(min-width:900px)', () => {
  const pista = $('.pista'), largo = () => pista.scrollWidth - innerWidth;
  const h = gsap.to(pista, { x: () => -largo(), ease: 'none', scrollTrigger: { trigger: '.bodega', start: 'top top', end: () => '+=' + largo(), pin: true, scrub: true, invalidateOnRefresh: true } });
  $$('.ojo-buey').forEach(o => gsap.fromTo(o, { rotation: 40, scale: .7 }, { rotation: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: o.parentNode, containerAnimation: h, start: 'left 105%', end: 'left 55%', scrub: true } }));
});

const n = { v: 1960 }, anio = $('#anio');
gsap.to(n, { v: 2001, ease: 'none', onUpdate: () => anio.textContent = Math.round(n.v), scrollTrigger: { trigger: '.anos', start: 'top 85%', end: 'top 20%', scrub: true } });
gsap.from('.pase', { rotation: -5, y: 140, ease: 'none', scrollTrigger: { trigger: '.pase', start: 'top bottom', end: 'top 45%', scrub: true } });
gsap.fromTo('.mapa', { clipPath: 'inset(18% 18% 18% 18% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.mapa', start: 'top 90%', end: 'top 25%', scrub: true } });
gsap.from('.pie-g', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.pie', start: 'top bottom', end: 'bottom bottom', scrub: true } });

if (fino) {
  const c = $('.cursor'), cx = gsap.quickTo(c, 'x', { duration: .25 }), cy = gsap.quickTo(c, 'y', { duration: .25 });
  addEventListener('pointermove', e => { cx(e.clientX + 20); cy(e.clientY + 22); c.style.opacity = 1; c.classList.toggle('on', !!e.target.closest('a,button,label,#perro')); });
  document.addEventListener('pointerleave', () => c.style.opacity = 0);
  $$('.iman').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }));
  });
  pase.addEventListener('pointermove', e => { const r = pase.getBoundingClientRect(); gsap.to(pase, { rotationY: ((e.clientX - r.left) / r.width - .5) * 5, rotationX: (.5 - (e.clientY - r.top) / r.height) * 5, transformPerspective: 1200, duration: .5 }); });
  pase.addEventListener('pointerleave', () => gsap.to(pase, { rotationX: 0, rotationY: 0, duration: .7 }));
}
document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
