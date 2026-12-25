(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const P = window.PRODUCTOS, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const euro = n => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const huella = (x, y, w, f) => `<use href="#huella" x="${x}" y="${y}" width="${w}" height="${w}" fill="${f}"/>`;
const hueso = f => `<g fill="${f}"><path d="m66 134 68-68" stroke="${f}" stroke-width="30" stroke-linecap="round"/><circle cx="52" cy="130" r="18"/><circle cx="70" cy="148" r="18"/><circle cx="130" cy="52" r="18"/><circle cx="148" cy="70" r="18"/></g>`;
const ARTE = {
  saco: c => `<path d="M54 44h92l12 124H42z" fill="${c}"/><path d="M54 44h92l-5-20H59z" fill="#0003"/><path d="M54 44h92l-5-20H59z" fill="${c}" opacity=".6"/><circle cx="100" cy="104" r="30" fill="#fff"/>${huella(80, 83, 40, c)}<path d="M60 148h80v8H60z" fill="#fff8"/>`,
  bolsa: c => `<path d="M60 34h80v16l12 104q0 14-14 14H62q-14 0-14-14L60 50z" fill="${c}"/><path d="M60 34h80v14H60z" fill="#0003"/><rect x="66" y="78" width="68" height="60" rx="30" fill="#fff"/><g fill="${c}"><circle cx="88" cy="100" r="7"/><circle cx="108" cy="96" r="7"/><circle cx="118" cy="112" r="7"/><circle cx="98" cy="118" r="7"/><circle cx="82" cy="116" r="5"/></g>`,
  lata: c => `<path d="M44 66v70q0 20 56 20t56-20V66z" fill="${c}"/><path d="M44 84v36q0 20 56 20t56-20V84q0 20-56 20T44 84z" fill="#fff"/><ellipse cx="100" cy="66" rx="56" ry="19" fill="#d9dfe0"/><ellipse cx="100" cy="66" rx="44" ry="13" fill="#b9c3c5"/><ellipse cx="100" cy="62" rx="14" ry="6" fill="none" stroke="#fff" stroke-width="5"/>${huella(86, 107, 28, c)}`,
  bote: c => `<rect x="52" y="56" width="96" height="112" rx="18" fill="#fff"/><rect x="60" y="32" width="80" height="28" rx="7" fill="${c}"/><path d="M52 84h96v56H52z" fill="${c}" opacity=".18"/><path d="M100 136q-30-14-22-48 32 4 22 48zM100 136q30-14 22-48-32 4-22 48z" fill="${c}"/>`,
  botella: c => `<path d="M74 60h52q16 10 16 32v64q0 14-14 14H72q-14 0-14-14V92q0-22 16-32z" fill="${c}"/><rect x="84" y="30" width="32" height="32" rx="6" fill="#2a2c28"/><rect x="58" y="96" width="84" height="46" fill="#fff"/>${huella(84, 103, 32, c)}`,
  spray: c => `<path d="M72 74h56q8 8 8 22v60q0 14-14 14H78q-14 0-14-14V96q0-14 8-22z" fill="${c}"/><path d="M84 44h32v32H84z" fill="#fff"/><path d="M70 26h54q8 0 8 8v14H84L70 42z" fill="#2a2c28"/><path d="M84 48 76 66" stroke="#2a2c28" stroke-width="7" stroke-linecap="round"/><g fill="#fff"><circle cx="54" cy="26" r="4"/><circle cx="44" cy="36" r="5"/><circle cx="54" cy="46" r="4"/></g><rect x="64" y="108" width="72" height="34" fill="#fff"/>`,
  collar: c => `<ellipse cx="100" cy="90" rx="60" ry="42" fill="none" stroke="${c}" stroke-width="20"/><rect x="87" y="120" width="26" height="24" rx="5" fill="#2a2c28"/><circle cx="100" cy="158" r="19" fill="#ffc62e"/>${huella(88, 146, 24, '#7a4a00')}`,
  cuenco: c => `<path d="M34 92h132l-14 60q-2 10-14 10H62q-12 0-14-10z" fill="${c}"/><ellipse cx="100" cy="92" rx="66" ry="20" fill="#fff"/><ellipse cx="100" cy="92" rx="52" ry="13" fill="#7a4a22"/>${huella(82, 116, 36, '#fff')}`,
  pelota: c => `<circle cx="100" cy="100" r="62" fill="${c}"/><path d="M48 66q48 26 46 95M142 54q-20 48 20 72" stroke="#fff" stroke-width="9" fill="none"/>`,
  hueso: c => hueso(c),
  bono: c => `<g transform="rotate(-8 100 100)"><rect x="26" y="54" width="148" height="92" rx="12" fill="${c}"/><path d="M70 54h16v92H70z" fill="#88bc2b"/><path d="M78 80q-34-2-30-20 18-10 30 20 12-30 30-20 4 18-30 20z" fill="none" stroke="#fff" stroke-width="7"/>${huella(112, 82, 42, '#fff')}</g>`,
  cesta: c => `<path d="M50 104Q52 28 100 28t50 76" fill="none" stroke="#8a5a1c" stroke-width="10"/><g transform="translate(40 26) scale(.52)">${hueso('#fff')}</g><circle cx="128" cy="86" r="22" fill="#c8e03a"/><path d="M34 100h132l-14 66H48z" fill="${c}"/><path d="M42 122h116M46 144h108M72 100l6 66M100 100v66M128 100l-6 66" stroke="#8a5a1c" stroke-width="5"/>`
};
const dibujo = p => p.foto ? `<img src="${p.foto}" alt="" loading="lazy">` : `<svg viewBox="0 0 200 200" aria-hidden="true">${ARTE[p.arte[0]](p.arte[1])}</svg>`;

/* Stock: lo que queda de cada formato, con un tope de 20 por pedido */
const S = window.Stock, hay = (p, i) => S.quedan(p.id, p.formatos[i][0]), tope = (p, i) => Math.min(20, hay(p, i));
const queda = (p, i) => { const x = S.todo().find(y => y.p === p && y.formato === p.formatos[i][0]); return !x || x.estado === 'bien' ? '' : x.n ? (x.n === 1 ? 'Queda 1' : `Quedan ${x.n}`) : 'Agotado'; };
const sin = p => p.formatos.every((_, i) => !hay(p, i));

/* Catálogo */
const q = new URLSearchParams(location.search), CATS = [...new Set(P.map(p => p.cat))];
const f = { animal: 'todos', cat: CATS.includes(q.get('cat')) ? q.get('cat') : '', texto: '', orden: '' };
$('#cat').innerHTML += CATS.map(c => `<option${c === f.cat ? ' selected' : ''}>${c}</option>`).join('');
const etiqueta = p => { const t = sin(p) ? 'Agotado' : p.formatos.length === 1 ? queda(p, 0) : ''; return t ? `<span class="queda">${t}</span>` : ''; };
function pinta() {
  let l = P.filter(p => (f.animal === 'todos' || p.animal.includes(f.animal)) && (!f.cat || p.cat === f.cat) && llano([p.nombre, p.texto, p.cat, ...p.animal].join(' ')).includes(llano(f.texto.trim())));
  if (f.orden) l = [...l].sort((a, b) => (a.formatos[0][1] - b.formatos[0][1]) * (f.orden === 'menos' ? 1 : -1));
  $('#cuenta').textContent = l.length === 1 ? '1 producto' : `${l.length} productos`;
  $('#rejilla').innerHTML = l.map(p => `<li class="prod${sin(p) ? ' sin' : ''}" style="--f:${p.fondo}"><button class="prod-ver" data-ver="${p.id}"><span class="prod-arte">${dibujo(p)}</span>${etiqueta(p)}<span class="prod-nom">${p.nombre}</span></button><p class="prod-txt">${p.texto}</p><div class="prod-pie"><p class="precio">${p.formatos.length > 1 ? '<small>desde</small> ' : ''}${euro(p.formatos[0][1])}</p><button class="btn btn-sm" ${sin(p) ? `data-ver="${p.id}">Ver` : p.formatos.length > 1 ? `data-ver="${p.id}">Elegir` : `data-mas="${p.id}">Añadir`}<span class="oculto"> ${p.nombre}</span></button></div></li>`).join('') || '<li class="nada"><p>No hay nada con esos filtros.</p><button class="btn" id="limpiar">Quitar filtros</button></li>';
}
$('#filtros').addEventListener('input', () => { const d = new FormData($('#filtros')); f.animal = d.get('animal'); f.cat = d.get('cat'); f.texto = d.get('texto'); f.orden = d.get('orden'); pinta(); });
$('#filtros').addEventListener('submit', e => e.preventDefault());
$('#rejilla').addEventListener('click', e => {
  const v = e.target.closest('[data-ver]'), m = e.target.closest('[data-mas]');
  if (v) ficha(v.dataset.ver);
  if (m) mete(m.dataset.mas, 0, m.closest('.prod').querySelector('.prod-arte'));
  if (e.target.id === 'limpiar') { $('#filtros').reset(); $('#cat').value = ''; $('#filtros').dispatchEvent(new Event('input')); }
});

/* Ficha */
const dF = $('#ficha'); let actual, cant = 1;
function ficha(id) {
  actual = P.find(p => p.id === id); cant = 1;
  $('#f-arte').style.background = actual.fondo; $('#f-arte').innerHTML = dibujo(actual);
  $('#f-nombre').textContent = actual.nombre; $('#f-texto').textContent = actual.texto;
  const pri = Math.max(0, actual.formatos.findIndex((_, i) => hay(actual, i)));
  $('#f-formatos').innerHTML = actual.formatos.map(([n], i) => `<label><input type="radio" name="formato" value="${i}"${i === pri ? ' checked' : ''}${hay(actual, i) ? '' : ' disabled'}><span>${n}${hay(actual, i) ? '' : ' <small>agotado</small>'}</span></label>`).join('');
  total(); dF.showModal();
}
const fmt = () => +dF.querySelector('[name=formato]:checked').value;
const lleva = (id, i) => carga.find(x => x.id === id && x.i === i)?.n || 0;
function total() {
  const i = fmt(), t = tope(actual, i) - lleva(actual.id, i), no = !hay(actual, i); cant = Math.max(1, Math.min(cant, t));
  $('#f-meter').disabled = t < 1; $('#f-suma').disabled = cant >= t; $('#f-menos').disabled = cant < 2;
  $('#f-meter').textContent = no ? 'Agotado' : t < 1 ? 'Ya llevas el máximo' : 'Añadir'; $('#f-queda').textContent = no ? 'Ahora mismo no queda.' : queda(actual, i) && `${queda(actual, i)} en la tienda.`;
  $('#f-cant').textContent = cant; $('#f-precio').textContent = euro(actual.formatos[i][1] * cant);
}
$('#f-formatos').addEventListener('input', total);
$('#f-menos').onclick = () => { cant = Math.max(1, cant - 1); total(); };
$('#f-suma').onclick = () => { cant++; total(); };
$('#f-meter').onclick = () => { const i = fmt(), n = cant, r = $('#f-arte').getBoundingClientRect(); dF.close(); mete(actual.id, i, $('#f-arte'), n, r); };

/* Carrito: se guarda en este navegador */
let carga = []; const CLAVE = 'arca-demo';
try { carga = JSON.parse(localStorage.getItem(CLAVE) || '[]').filter(x => x.n > 0 && P.find(p => p.id === x.id)?.formatos[x.i]); } catch { carga = []; }
const dato = x => { const p = P.find(p => p.id === x.id); return { p, n: p.formatos[x.i][0], e: p.formatos[x.i][1] }; };
/* Si algo se ha agotado mientras tanto, la carga se ajusta y se avisa */
function encaja() {
  const c = []; carga = carga.filter(x => { const p = dato(x).p, t = tope(p, x.i); if (x.n > t) { c.push(t ? `De ${p.nombre} (${dato(x).n}) solo quedan ${t}.` : `${p.nombre} (${dato(x).n}) se ha agotado.`); x.n = t; } return x.n; });
  $('#cambio').textContent = c.length ? `${c.join(' ')} Hemos ajustado tu carga.` : ''; return c.length;
}
function guarda() {
  try { localStorage.setItem(CLAVE, JSON.stringify(carga)); } catch {}
  const u = carga.reduce((s, x) => s + x.n, 0), t = carga.reduce((s, x) => s + x.n * dato(x).e, 0);
  $('#num').textContent = u; $('#abrir').setAttribute('aria-label', `Abrir tu carga: ${u} ${u === 1 ? 'producto' : 'productos'}`);
  $('#lineas').innerHTML = carga.map((x, k) => { const d = dato(x); return `<li><span class="mini" style="background:${d.p.fondo}">${dibujo(d.p)}</span><div><b>${d.p.nombre}</b><span>${d.n}</span><div class="pasos"><button data-k="${k}" data-s="-1" aria-label="Quitar uno de ${d.p.nombre}">−</button><output>${x.n}</output><button data-k="${k}" data-s="1" aria-label="Añadir uno de ${d.p.nombre}"${x.n >= tope(d.p, x.i) ? ' disabled' : ''}>+</button></div></div><strong>${euro(d.e * x.n)}</strong></li>`; }).join('');
  $('#vacio').hidden = !!carga.length; $('#resumen').hidden = !carga.length; $('#total').textContent = euro(t);
}
function mete(id, i, origen, n = 1, caja) {
  const p = P.find(p => p.id === id), y = carga.find(x => x.id === id && x.i === i), t = tope(p, i), no = (y?.n || 0) >= t;
  if (!no) { y ? y.n = Math.min(t, y.n + n) : carga.push({ id, i, n: Math.min(t, n) }); guarda(); }
  $('#dicho').textContent = no ? (hay(p, i) ? 'Ya llevas todo lo que puedes pedir de este.' : 'Se acaba de agotar.') : `${p.nombre}, a bordo.`;
  clearTimeout(mete.t); $('#dicho').classList.add('on'); mete.t = setTimeout(() => $('#dicho').classList.remove('on'), 2200);
  if (quieto || no) return;
  const a = caja || origen.getBoundingClientRect(), b = $('#abrir').getBoundingClientRect(), g = document.createElement('div');
  g.className = 'vuela'; g.innerHTML = origen.innerHTML; g.style.cssText = `left:${a.left + a.width / 2 - 70}px;top:${a.top + a.height / 2 - 70}px`; document.body.append(g);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  g.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - 120}px) rotate(-14deg) scale(.8)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) rotate(20deg) scale(.15)` }], { duration: 700, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => { g.remove(); $('#abrir svg').animate([{ transform: 'none' }, { transform: 'translateY(5px) rotate(-12deg)' }, { transform: 'rotate(9deg)' }, { transform: 'none' }], { duration: 600 }); };
}
$('#lineas').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = +b.dataset.k, s = b.dataset.s, x = carga[k]; x.n = Math.min(tope(dato(x).p, x.i), x.n + +s); if (!x.n) carga.splice(k, 1); guarda(); ($(`[data-k="${k}"][data-s="${s}"]`) || $('#cerrar')).focus(); });

/* Panel y pedido de muestra */
const dC = $('#carro'), paso = p => { dC.dataset.paso = p; $('#c-tit').textContent = { carga: 'Tu carga', recogida: 'Recogida en tienda', ficha: 'Tu ficha', listo: 'Pedido de muestra' }[p]; };
$('#abrir').onclick = () => { encaja(); guarda(); paso('carga'); dC.showModal(); };
$('#seguir').onclick = () => { paso('recogida'); $('#dia').focus(); };
$('#volver').onclick = () => paso('carga');
$('#volver2').onclick = () => paso('recogida');
$('#pedido').addEventListener('submit', e => { e.preventDefault(); paso('ficha'); $('#cliente').nombre.focus(); });
$$('[data-cerrar]').forEach(b => b.onclick = () => b.closest('dialog').close());
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
/* Próximos días de apertura */
const hoy = new Date(); let ops = '';
for (let i = 1, n = 0; n < 5; i++) { const d = new Date(hoy); d.setDate(hoy.getDate() + i); if (!Fichas.jornada(Fichas.dia(i))) continue; n++; const t = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); ops += `<option data-s="${+(d.getDay() === 6)}">${t[0].toUpperCase() + t.slice(1)}</option>`; }
$('#dia').innerHTML = ops;
const horas = () => $('#hora').innerHTML = ['Por la mañana, de 9:00 a 14:00', ...($('#dia').selectedOptions[0].dataset.s === '1' ? [] : ['Por la tarde, de 14:00 a 20:30'])].map(h => `<option>${h}</option>`).join('');
$('#dia').onchange = horas; horas();
$('#cliente').addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  $('#e-cli').textContent = !d.nombre || !d.mascota ? 'Escribe tu nombre y el de tu animal.' : !Fichas.movil(d.telefono) ? Fichas.TEL_MAL : '';
  if ($('#e-cli').textContent) return;
  const r = Fichas.pedido({ ...d, lineas: carga.map(x => ({ ...Fichas.linea(x.id, x.i, x.n) })), recogida: `${$('#dia').value}. ${$('#hora').value}` });
  if (r.falta) { encaja(); guarda(); pinta(); paso('carga'); $('#c-tit').focus(); return; }
  $('#r-ficha').textContent = `La compra de ${d.mascota} ya está en su ficha.`; $('#r-ir').href = `gestion.html?cliente=${encodeURIComponent(r.cliente)}`; e.target.reset();
  $('#r-lineas').innerHTML = carga.map(x => { const d = dato(x); return `<li><span>${x.n} × ${d.p.nombre}, ${d.n}</span><b>${euro(d.e * x.n)}</b></li>`; }).join('');
  $('#r-total').textContent = $('#total').textContent; $('#r-cuando').textContent = `${$('#dia').value}. ${$('#hora').value}.`;
  carga = []; guarda(); pinta(); paso('listo'); $('#c-tit').focus();
});
encaja(); guarda(); pinta();
addEventListener('storage', e => { if (e.key === 'arca-stock' || e.key === null) { const n = encaja(); guarda(); pinta(); if (dF.open) total(); if (n && dC.open && dC.dataset.paso !== 'listo') { paso('carga'); $('#c-tit').focus(); } } });
})();
