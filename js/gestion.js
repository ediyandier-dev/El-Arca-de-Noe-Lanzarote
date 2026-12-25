(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], F = window.Fichas, P = window.PRODUCTOS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const euro = n => (+n || 0).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
const fecha = f => f ? new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const llano = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const num = s => parseFloat(String(s).replace(',', '.'));
const edad = n => { if (!n) return ''; const m = Math.floor(F.dias(n, F.dia(0)) / 30.44); return m < 1 ? 'Menos de un mes' : m < 12 ? `${m} ${m === 1 ? 'mes' : 'meses'}` : `${Math.floor(m / 12)} ${m < 24 ? 'año' : 'años'}`; };
/* Foto: se recorta en cuadrado y se reduce para que ocupe poco */
const HUELLA = '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="27" rx="9" ry="7.5"/><ellipse cx="7" cy="19" rx="3.8" ry="5"/><ellipse cx="15" cy="10" rx="4" ry="5.4"/><ellipse cx="25" cy="10" rx="4" ry="5.4"/><ellipse cx="33" cy="19" rx="3.8" ry="5"/></svg>';
const imagen = f => f ? `<img src="${esc(f)}" alt="">` : HUELLA;
async function reduce(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const i = new Image(); i.src = url; await i.decode();
    const l = Math.min(i.naturalWidth, i.naturalHeight), t = Math.min(480, l), c = document.createElement('canvas'); c.width = c.height = t;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t, t); x.drawImage(i, (i.naturalWidth - l) / 2, (i.naturalHeight - l) / 2, l, l, 0, 0, t, t);
    return c.toDataURL('image/jpeg', .8);
  } finally { URL.revokeObjectURL(url); }
}
const MAL = 'No se puede abrir esa foto. Prueba con una en JPG o PNG.', LLENO = 'No queda sitio en este navegador para más fotos.';
let sel = new URLSearchParams(location.search).get('cliente'), mas = 'todas', tipo = '';
const cli = () => F.leer().find(c => c.id === sel);
const nom = (c, m) => c.mascotas.find(x => x.id === m)?.nombre || '';
const dicho = t => { $('#dicho').textContent = t; $('#dicho').classList.add('on'); clearTimeout(dicho.t); dicho.t = setTimeout(() => $('#dicho').classList.remove('on'), 2400); };
const guarda = t => { dicho(F.guardar() ? t : 'No se ha podido guardar: no queda sitio en este navegador. Quita alguna foto.'); pinta(); };

function lista() {
  const q = llano($('#buscar').value.trim()), d = F.tel(q), l = F.leer().filter(c => !q || llano([c.nombre, c.zona, c.email, ...c.mascotas.flatMap(m => [m.nombre, m.raza, m.chip])].join(' ')).includes(q) || (d.length > 2 && F.tel(c.tel).includes(d)));
  $('#n-fichas').textContent = l.length === 1 ? '1 ficha' : `${l.length} fichas`;
  $('#clientes').innerHTML = l.map(c => `<li><button data-c="${esc(c.id)}" ${c.id === sel ? 'aria-current="true"' : ''}><span class="cara">${imagen(c.mascotas.find(m => m.foto)?.foto)}</span><span class="quien"><b>${esc(c.nombre)}</b><span>${esc(c.mascotas.map(m => m.nombre).join(', ') || 'Sin mascotas')}</span></span></button></li>`).join('');
}
const dato = (t, v, cl = '') => v ? `<div class="${cl}"><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
function detalle() {
  const c = cli(), D = $('#detalle'); $('#v-fichas').classList.toggle('con', !!c);
  if (!c) { D.innerHTML = '<div class="hueco"><h1>Elige una ficha</h1><p>O crea una nueva con el botón de arriba.</p></div>'; return; }
  const compras = c.historial.filter(h => h.tipo === 'Compra'), gasto = c.historial.reduce((s, h) => s + (+h.importe || 0), 0), ult = compras.map(h => h.fecha).sort().at(-1);
  const cuenta = {}; compras.forEach(h => (h.lineas || []).forEach(x => cuenta[x.nombre] = (cuenta[x.nombre] || 0) + x.n));
  const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 5), rep = F.reposicion(c), t = F.movil(c.tel);
  const h = c.historial.filter(x => (mas === 'todas' || x.mascota === mas) && (!tipo || x.tipo === tipo)).map((x, i) => [x, i]).sort((a, b) => b[0].fecha.localeCompare(a[0].fecha) || b[1] - a[1]).map(x => x[0]);
  D.innerHTML = `<button class="x atras" data-a="atras">Todas las fichas</button>
  <div class="f-cab"><div><h1>${esc(c.nombre)}</h1><p>Cliente desde ${fecha(c.alta)}${c.muestra ? '. Ficha de ejemplo' : ''}</p></div><div class="acciones">${t ? `<a class="btn btn-sm" href="tel:+${t}">Llamar</a>` : ''}<button class="btn btn-linea btn-sm" data-a="wa">WhatsApp</button><a class="btn btn-linea btn-sm" href="cita.html?cliente=${encodeURIComponent(c.id)}">Dar cita</a><button class="btn btn-linea btn-sm" data-a="editar">Editar</button><button class="btn btn-linea btn-sm" data-a="imprimir">Imprimir</button></div></div>
  <dl class="fila">${dato('Teléfono', c.tel)}${dato('Email', c.email)}${dato('Zona', c.zona)}${dato('Prefiere', c.contacto)}<div><dt>Permiso para guardar sus datos</dt><dd>${c.consent ? 'Sí, ' + fecha(c.consent) : '<span class="ojo-a">Falta</span>'}</dd></div>${dato('Notas', c.notas, 'ancho')}</dl>
  <div class="sec-cab"><h2>Mascotas</h2><button class="btn btn-linea btn-sm" data-a="mascota">Añadir mascota</button></div>
  <div class="mascotas">${c.mascotas.map(m => { const p = c.historial.filter(x => x.tipo === 'Peso' && x.mascota === m.id).sort((a, b) => a.fecha.localeCompare(b.fecha)), u = p.at(-1), a = p.at(-2), dif = u && a ? Math.round((u.peso - a.peso) * 100) / 100 : 0;
    return `<article class="masc"><label class="foto"><input type="file" accept="image/*" data-foto="${esc(m.id)}" class="oculto"><span class="foto-m">${imagen(m.foto)}</span><span class="foto-t">${m.foto ? 'Cambiar foto' : 'Añadir foto'}<span class="oculto"> de ${esc(m.nombre)}</span></span></label><div class="sec-cab"><h3>${esc(m.nombre)}</h3><button class="x" data-a="mascota" data-m="${esc(m.id)}">Editar<span class="oculto"> a ${esc(m.nombre)}</span></button></div><p>${esc([m.especie, m.raza, m.sexo, edad(m.nac)].filter(Boolean).join(', '))}</p>${m.alergias ? `<p class="alergia"><b>Alergias:</b> ${esc(m.alergias)}</p>` : ''}<dl>${dato('Peso', u ? `${u.peso.toLocaleString('es-ES')} kg${dif ? ` (${dif > 0 ? '+' : '−'}${Math.abs(dif).toLocaleString('es-ES')} desde ${fecha(a.fecha)})` : ''}` : '')}${dato('Qué come', m.dieta)}${dato('Medicación', m.medicacion)}${dato('Esterilizado', m.ester)}${dato('Nº de chip', m.chip)}${dato('Veterinario', m.veterinario)}${dato('En la peluquería', m.caracter)}</dl></article>`; }).join('') || '<p>Todavía no hay mascotas en esta ficha.</p>'}</div>
  <div class="sec-cab"><h2>Lo que compra</h2></div>
  ${compras.length ? `<dl class="fila grande">${dato('Gasto total', euro(gasto))}${dato('Compras', compras.length)}${dato('Última', fecha(ult))}</dl><div class="doble"><div><h3>Lo que más se lleva</h3><ul class="simple">${top.map(([n, k]) => `<li><span>${esc(n)}</span><b>${k}</b></li>`).join('') || '<li>Sin productos apuntados</li>'}</ul></div><div><h3>Cuándo le toca</h3><ul class="simple">${rep.map(r => `<li><span>${esc(r.nombre)}, cada ${r.cada} días</span><b>${fecha(r.toca)}</b></li>`).join('') || '<li>Hacen falta dos compras del mismo producto</li>'}</ul></div></div>` : '<p>Aún no ha comprado nada.</p>'}
  <div class="sec-cab"><h2>Historial</h2><button class="btn btn-sm" data-a="apunte">Añadir al historial</button></div>
  <div class="h-filtros"><label><span class="oculto">Mascota</span><select id="h-mas"><option value="todas">Todas las mascotas</option>${c.mascotas.map(m => `<option value="${esc(m.id)}"${mas === m.id ? ' selected' : ''}>${esc(m.nombre)}</option>`).join('')}</select></label><label><span class="oculto">Tipo</span><select id="h-tipo"><option value="">Todo</option>${TODOS.map(x => `<option${x === tipo ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
  <ol class="historial">${h.map(x => `<li data-t="${esc(x.tipo)}"><time datetime="${esc(x.fecha)}">${fecha(x.fecha)}</time><div><b>${esc(x.tipo)}${nom(c, x.mascota) ? ', ' + esc(nom(c, x.mascota)) : ''}</b>${(x.lineas || []).map(l => `<p>${l.n} × ${esc(l.nombre)}, ${esc(l.formato)}</p>`).join('')}${x.tipo === 'Cita' ? `<p>${esc(x.servicio)}, a las ${F.hora(x.inicio)}</p>` : ''}${x.peso ? `<p>${x.peso.toLocaleString('es-ES')} kg</p>` : ''}${x.texto ? `<p>${esc(x.texto)}</p>` : ''}${x.proxima ? `<p class="prox">Próxima: ${fecha(x.proxima)}</p>` : ''}</div><div class="h-der">${x.importe ? `<strong>${euro(x.importe)}</strong>` : ''}<button class="x" data-a="quitar" data-h="${esc(x.id)}">Borrar<span class="oculto"> ${esc(x.tipo)} del ${fecha(x.fecha)}</span></button></div></li>`).join('') || '<li><p>No hay nada apuntado con ese filtro.</p></li>'}</ol>`;
}
const TIPOS = ['Compra', 'Peluquería', 'Peso', 'Salud', 'Nota'], TODOS = ['Cita', ...TIPOS];
function avisos() {
  const l = F.avisos(); $('#n-avisos').textContent = l.length;
  const cu = n => n < -1 ? `Hace ${-n} días` : n === -1 ? 'Ayer' : n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `En ${n} días`;
  $('#l-avisos').innerHTML = l.map(a => `<li class="${a.en < 0 ? 'tarde' : ''}"><div class="cu"><b>${cu(a.en)}</b><span>${fecha(a.fecha)}</span></div><div><b>${esc(a.tipo)}${a.m ? ', ' + esc(a.m) : ''}</b><p>${esc(a.texto)}</p>${a.tipo === 'Reposición' ? enTienda(a.texto.split(', cada ')[0]) : ''}<p>${esc(a.c.nombre)}</p></div><div class="acciones"><button class="btn btn-linea btn-sm" data-ir="${esc(a.c.id)}">Ver ficha</button><button class="btn btn-linea btn-sm" data-wa="${esc(a.k)}" data-c="${esc(a.c.id)}">WhatsApp</button><button class="btn btn-sm" data-ok="${esc(a.k)}" data-c="${esc(a.c.id)}">Hecho</button></div></li>`).join('') || '<li><p>No hay nada pendiente en los próximos 14 días.</p></li>';
}
/* Stock */
const S = window.Stock, uds = n => `${n} ${n === 1 ? 'unidad' : 'unidades'}`;
const enTienda = nombre => { const l = S.todo().filter(x => x.p.nombre === nombre); return !l.length ? '' : l.some(x => x.n) ? `<p>En tienda: ${l.map(x => `${x.n} de ${esc(x.formato)}`).join(', ')}</p>` : '<p class="ojo-a"><b>Agotado.</b> Pídelo antes de avisar.</p>'; };
/* Vendidas en los últimos 30 días, según el historial de las fichas */
function vendidas() { const r = {}, d = F.dia(-30); F.leer().forEach(c => c.historial.filter(h => h.tipo === 'Compra' && h.fecha > d).forEach(h => (h.lineas || []).forEach(l => { const k = `${l.pid}|${l.formato}`; r[k] = (r[k] || 0) + l.n; }))); return r; }
/* Propuesta: lo justo para volver al doble del mínimo, o a lo vendido en un mes si es más */
const pedir = (x, v) => Math.max(1, Math.max(x.min * 2, v[x.k] || 0) - x.n);
function stock() {
  const l = S.todo(), v = vendidas(), mal = l.filter(x => x.estado !== 'bien'), q = llano($('#s-buscar').value.trim()), ver = $('#s-ver').value;
  $('#n-stock').textContent = mal.length;
  $('#s-resumen').innerHTML = `${dato('Por reponer', String(mal.length))}${dato('Agotados', String(l.filter(x => !x.n).length))}${dato('Valor a precio de venta', euro(l.reduce((s, x) => s + x.n * x.precio, 0)))}`;
  const orden = { agotado: 0, bajo: 1, bien: 2 };
  $('#l-stock').innerHTML = l.filter(x => llano(`${x.p.nombre} ${x.formato} ${x.p.cat}`).includes(q) && (!ver || (ver === 'agotado' ? !x.n : x.estado !== 'bien'))).sort((a, b) => orden[a.estado] - orden[b.estado]).map(x => `<li class="${x.estado === 'bien' ? '' : 'tarde'}"><div class="cu"><b>${x.n}</b><span>${x.estado === 'agotado' ? 'Agotado' : x.estado === 'bajo' ? 'Quedan pocas' : 'En tienda'}</span></div><div class="con-cara"><span class="cara">${x.p.foto ? `<img src="${esc(x.p.foto)}" alt="" loading="lazy">` : HUELLA}</span><div><b>${esc(x.p.nombre)}, ${esc(x.formato)}</b><p>Avisa con ${x.min}. Vendidas en 30 días: ${v[x.k] || 0}</p>${x.estado === 'bien' ? '' : `<p class="prox">Propuesta: pedir ${pedir(x, v)}</p>`}</div></div><div class="acciones"><button class="btn btn-sm" data-entra="${esc(x.k)}">Entrada<span class="oculto"> de ${esc(x.p.nombre)}, ${esc(x.formato)}</span></button><button class="btn btn-linea btn-sm" data-ajusta="${esc(x.k)}">Ajustar<span class="oculto"> ${esc(x.p.nombre)}, ${esc(x.formato)}</span></button></div></li>`).join('') || '<li><p>No hay ningún producto con ese filtro.</p></li>';
  const nombre = k => { const x = l.find(y => y.k === k); return x ? `${x.p.nombre}, ${x.formato}` : k.replace('|', ', '); };
  $('#l-mov').innerHTML = S.leer().mov.slice(0, 30).map(m => `<li><span>${new Date(m.f).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. ${esc(nombre(m.k))}. ${esc(m.motivo)}</span><b>${m.d > 0 ? '+' : '−'}${Math.abs(m.d)}</b></li>`).join('') || '<li><span>Todavía no hay movimientos.</span></li>';
}
$('#s-buscar').oninput = $('#s-ver').onchange = stock;
$('#l-stock').onclick = e => {
  const b = e.target.closest('[data-entra],[data-ajusta]'); if (!b) return;
  const k = b.dataset.entra || b.dataset.ajusta, x = S.todo().find(y => y.k === k), entra = !!b.dataset.entra, ent = t => /^\d{1,4}$/.test(t);
  formulario(`${x.p.nombre}, ${x.formato}`, entra ? [['n', `Unidades que han llegado. Ahora hay ${x.n}`, 'text', 'num', 1], ['texto', 'Proveedor o albarán', 'text']] : [['tipo', 'Qué ha pasado', 'select', [['cuenta', 'He contado y hay otra cantidad'], ['salida', 'Roto, caducado o perdido']]], ['n', 'Unidades', 'text', 'num', 1], ['min', 'Avisar cuando queden', 'text', 'num', 1], ['texto', 'Detalles', 'text']], { tipo: 'cuenta', n: entra ? '' : String(x.n), min: String(x.min) }, d => {
    const hay = S.quedan(x.p.id, x.formato), det = d.texto ? `: ${d.texto}` : ''; if (!ent(d.n) || (entra && !+d.n)) return 'Las unidades tienen que ser un número entero.'; if (!entra && !ent(d.min)) return 'Revisa el número de aviso.';
    if (d.tipo === 'salida' && +d.n > hay) return `Solo hay ${uds(hay)}.`;
    const n = entra ? hay + +d.n : d.tipo === 'salida' ? hay - d.n : +d.n;
    const ok = S.ajusta(k, { n, min: entra ? x.min : +d.min }, (entra ? 'Entrada' : d.tipo === 'salida' ? 'Roto, caducado o perdido' : 'Recuento') + det); pinta(); dicho(ok ? `Ahora hay ${uds(n)}.` : 'No se ha podido guardar en este navegador.');
  });
  if (!entra) $('#d-form').tipo.onchange = e => $('#d-form').n.value = e.target.value === 'cuenta' ? x.n : '1';
};
$('#s-lista').onclick = async () => {
  const v = vendidas(), l = S.todo().filter(x => x.estado !== 'bien'); if (!l.length) return dicho('No hay nada por reponer.');
  const t = `Pedido de El Arca de Noé, Arrecife\n\n${l.map(x => `- ${pedir(x, v)} × ${x.p.nombre}, ${x.formato}`).join('\n')}`;
  formulario('Lista para el proveedor', [['lista', 'Puedes cambiarla antes de copiar', 'textarea', 0, 1]], { lista: t }, d => { navigator.clipboard?.writeText(d.lista).then(() => dicho('Lista copiada. Pégala en WhatsApp o en un correo.'), () => dicho('No se ha podido copiar. Selecciona el texto a mano.')); }, null, 'Copiar'); $('#d-form').lista.rows = 10;
};
$('#s-csv').onclick = () => { const v = vendidas(); baja(`stock-${F.dia(0)}.csv`, '\ufeff' + [['Producto', 'Formato', 'Categoría', 'Unidades', 'Avisar con', 'Vendidas en 30 días', 'Precio'], ...S.todo().map(x => [x.p.nombre, x.formato, x.p.cat, x.n, x.min, v[x.k] || 0, x.precio.toFixed(2).replace('.', ',')])].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n'), 'text/csv'); };
addEventListener('storage', e => { if (e.key === 'arca-stock' || e.key === null) stock(); });
/* Mensajes de WhatsApp: se preparan con los datos de la ficha y se pueden retocar antes de abrir el chat */
function mensajes(c) {
  const hola = `Hola, ${c.nombre.split(' ')[0]}.`, firma = '\n\nEl Arca de Noé, Arrecife', r = [], hoy = F.dia(0);
  F.citas().filter(x => x.c === c && x.h.fecha >= hoy).forEach(({ h, m }) => r.push([h.id, `Recordar la cita de ${m?.nombre || 'su mascota'}`, `${hola} Te recordamos la cita de ${m?.nombre || 'tu mascota'}: ${h.servicio.toLowerCase()}, el ${new Date(h.fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}, a las ${F.hora(h.inicio)}. Estamos en la calle Elguinaguaria, 7. Si no puedes venir, avísanos y buscamos otra hora.${firma}`]));
  F.avisos().filter(a => a.c === c).forEach(a => {
    const m = a.m || 'tu mascota', x = { 'Reposición': [`Reponer: ${a.texto.split(', cada ')[0]}`, `A ${m} se le puede estar acabando: ${a.texto.split(', cada ')[0].toLowerCase()}. ¿Te lo apartamos?`], 'Peluquería': [`Peluquería de ${m}`, `A ${m} ya le va tocando peluquería. Elige día y hora aquí: ${new URL('cita.html', location.href.split(/[?#]/)[0]).href}`], 'Salud': [`Salud de ${m}`, `Tenemos apuntado que a ${m} le toca pronto: ${a.texto.replace(/\.$/, '')}. Confírmalo con su veterinario.`], 'Cumpleaños': [`Cumpleaños de ${m}`, a.en === 0 ? `¡Hoy es el cumpleaños de ${m}! Dale un achuchón de nuestra parte.` : a.en > 0 ? `¡Se acerca el cumpleaños de ${m}! Es el ${new Date(a.fecha + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}. Dale un achuchón de nuestra parte.` : `¡Felicidades atrasadas a ${m}! Dale un achuchón de nuestra parte.`] }[a.tipo];
    if (x) r.push([a.k, x[0], `${hola} ${x[1]}${firma}`]);
  });
  const n = c.mascotas.map(m => m.nombre), y = n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n.at(-1)}` : n[0];
  r.push(['libre', 'Saludo', `${hola} Te escribimos de El Arca de Noé, en Arrecife. ${y ? `¿Qué tal ${n.length > 1 ? 'están' : 'está'} ${y}?` : '¿Qué tal todo?'}`]);
  return r;
}
function whatsapp(c, k) {
  const l = mensajes(c), y = l.find(x => x[0] === k) || l[0], t = F.movil(c.tel);
  formulario(`WhatsApp a ${c.nombre}`, [['motivo', 'Motivo', 'select', l.map(x => [x[0], x[1]])], ['mensaje', 'Mensaje. Puedes cambiarlo', 'textarea', 0, 1]], { motivo: y[0], mensaje: y[2] }, d => {
    if (!t) return c.muestra ? 'Es una ficha de ejemplo y no tiene un teléfono de verdad. Pruébalo con una ficha tuya.' : F.TEL_MAL;
    if (!d.mensaje) return 'Escribe el mensaje.';
    open(`https://wa.me/${t}?text=${encodeURIComponent(d.mensaje)}`, '_blank', 'noopener');
  }, null, 'Abrir WhatsApp');
  const f = $('#d-form'); f.mensaje.rows = 7; f.motivo.onchange = () => f.mensaje.value = l.find(x => x[0] === f.motivo.value)[2];
}
function agenda() {
  const l = F.citas(), hoy = F.dia(0); $('#n-citas').textContent = l.length;
  const g = {}; l.forEach(x => (g[x.h.fecha] ||= []).push(x));
  $('#l-agenda').innerHTML = Object.entries(g).map(([f, xs]) => { const t = new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); return `<section class="dia-a"><h2>${f === hoy ? 'Hoy, ' : f === F.dia(1) ? 'Mañana, ' : ''}${f <= F.dia(1) && f >= hoy ? t : t[0].toUpperCase() + t.slice(1)}${f < hoy ? ' <small>sin cerrar</small>' : ''}</h2><ul>${xs.map(({ c, h, m }) => `<li><div class="cu"><b>${F.hora(h.inicio)}</b><span>hasta las ${F.hora(h.inicio + h.min)}</span></div><div class="con-cara"><span class="cara">${imagen(m?.foto)}</span><div><b>${esc(m?.nombre || 'Mascota')}, ${esc(h.servicio)}</b><p>${esc(c.nombre)}, ${esc(c.tel)}</p>${m?.caracter ? `<p>${esc(m.caracter)}</p>` : ''}${h.texto ? `<p>Nos dice: ${esc(h.texto)}</p>` : ''}${m?.alergias ? `<p class="ojo-a"><b>Alergias:</b> ${esc(m.alergias)}</p>` : ''}</div></div><div class="acciones"><button class="btn btn-linea btn-sm" data-ir="${esc(c.id)}">Ver ficha</button><button class="btn btn-linea btn-sm" data-wa="${esc(h.id)}" data-c="${esc(c.id)}">WhatsApp</button><button class="btn btn-linea btn-sm" data-anula="${esc(h.id)}">Cancelar</button><button class="btn btn-sm" data-hecha="${esc(h.id)}">Terminada</button></div></li>`).join('')}</ul></section>`; }).join('') || '<p>No hay citas. Cuando alguien reserve, aparecerá aquí.</p>';
}
$('#l-agenda').onclick = e => {
  const i = e.target.closest('[data-ir]'), k = e.target.closest('[data-anula],[data-hecha]'); if (i) return abre(i.dataset.ir); if (!k) return;
  const { c, h, m } = F.citas().find(x => x.h.id === (k.dataset.anula || k.dataset.hecha)), n = m?.nombre || 'la mascota';
  if (k.dataset.anula) { if (confirm(`¿Cancelar la cita de ${n} del ${fecha(h.fecha)} a las ${F.hora(h.inicio)}? La hora queda libre. Tienes que avisar tú al cliente.`)) { c.historial = c.historial.filter(x => x !== h); guarda('Cita cancelada.'); } return; }
  formulario(`${n}: cita terminada`, [['importe', 'Importe en €', 'text', 'num', 1], ['proxima', 'Próxima cita recomendada', 'date'], ['texto', 'Qué se le ha hecho', 'textarea']], { importe: (+h.precio || 0).toFixed(2).replace('.', ','), texto: h.servicio }, d => {
    const imp = num(d.importe); if (!(imp >= 0)) return 'Revisa el importe.'; const f = h.fecha > F.dia(0) ? F.dia(0) : h.fecha; if (d.proxima && d.proxima <= f) return 'La próxima fecha tiene que ser posterior.';
    c.historial = c.historial.map(x => x === h ? { id: h.id, fecha: f, tipo: 'Peluquería', mascota: h.mascota, texto: d.texto, importe: imp, ...(d.proxima && { proxima: d.proxima }) } : x); guarda('Guardada en su historial.');
  });
};
const pinta = () => { lista(); detalle(); avisos(); agenda(); stock(); };
const vista = v => { ['fichas', 'agenda', 'avisos', 'stock'].forEach(x => $('#v-' + x).hidden = v !== x); $$('[data-vista]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vista === v)); };
const abre = id => { sel = id; mas = 'todas'; tipo = ''; vista('fichas'); pinta(); scrollTo(0, 0); $('#detalle').focus({ preventScroll: true }); };
$$('[data-vista]').forEach(b => b.onclick = () => vista(b.dataset.vista));
$('#buscar').oninput = lista;
['#l-agenda', '#l-avisos'].forEach(s => $(s).addEventListener('click', e => { const b = e.target.closest('[data-wa]'); if (b) whatsapp(F.leer().find(c => c.id === b.dataset.c), b.dataset.wa); }));
$('#clientes').onclick = e => { const b = e.target.closest('[data-c]'); if (b) abre(b.dataset.c); };
$('#l-avisos').onclick = e => { const i = e.target.closest('[data-ir]'), o = e.target.closest('[data-ok]'); if (i) abre(i.dataset.ir); if (o) { const c = F.leer().find(x => x.id === o.dataset.c); (c.hechos ||= []).push(o.dataset.ok); guarda('Aviso hecho.'); } };

/* Formularios: [nombre, etiqueta, tipo, opciones, obligatorio] */
const CLIENTE = [['nombre', 'Nombre y apellidos', 'text', 0, 1], ['tel', 'Teléfono', 'tel', 0, 1], ['email', 'Email', 'email'], ['zona', 'Zona o dirección', 'text'], ['contacto', 'Cómo prefiere que le avises', 'select', ['', 'WhatsApp', 'Llamada', 'Email']], ['notas', 'Notas del cliente', 'textarea']];
const MASCOTA = [['nombre', 'Nombre', 'text', 0, 1], ['especie', 'Animal', 'select', ['Perro', 'Gato', 'Ave', 'Otro']], ['raza', 'Raza', 'text'], ['sexo', 'Sexo', 'select', ['', 'Hembra', 'Macho']], ['nac', 'Fecha de nacimiento', 'date'], ['ester', 'Esterilizado', 'select', ['', 'Sí', 'No']], ['chip', 'Número de chip', 'text'], ['veterinario', 'Su veterinario', 'text'], ['alergias', 'Alergias', 'text'], ['medicacion', 'Medicación', 'text'], ['dieta', 'Qué come ahora', 'text'], ['caracter', 'Carácter y peluquería', 'textarea'], ['foto', 'Foto', 'foto']];
const CONS = ['consent', 'El cliente ha dado permiso para guardar sus datos', 'checkbox', 0, 1];
const pre = (p, l) => l.map(([n, ...r]) => [p + n, ...r]), hoyMax = n => n.endsWith('nac') || n === 'fecha' ? ` max="${F.dia(0)}"` : '';
let alGuardar, alBorrar;
function campo([n, t, ty, op, ob], v = '') {
  if (ty === 'titulo') return `<h3>${t}</h3>`;
  if (ty === 'foto') return `<div class="ancho foto-f"><input type="hidden" name="${n}" value="${esc(v)}"><span class="foto-m">${imagen(v)}</span><label class="btn btn-linea btn-sm">Elegir o hacer foto<input type="file" accept="image/*" class="oculto" data-elige></label><button type="button" class="x" data-quita${v ? '' : ' hidden'}>Quitar foto</button></div>`;
  if (ty === 'checkbox') return `<label class="check" data-campo="${n}"><input type="checkbox" name="${n}"${v ? ' checked' : ''}${ob ? ' required' : ''}>${t}</label>`;
  const r = ob ? ' required' : '', dentro = ty === 'select' ? `<select name="${n}">${op.map(o => { const [k, x] = Array.isArray(o) ? o : [o, o || 'Sin indicar']; return `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(x)}</option>`; }).join('')}</select>` : ty === 'textarea' ? `<textarea name="${n}" rows="2" maxlength="600">${esc(v)}</textarea>` : `<input type="${ty}" name="${n}" value="${esc(v)}" maxlength="120" autocomplete="off"${ty === 'text' && op === 'num' ? ' inputmode="decimal"' : ''}${r}${hoyMax(n)}>`;
  return `<label class="${ty === 'textarea' ? 'ancho' : ''}" data-campo="${n}">${t}${ob || ['n', 'peso', 'otro'].includes(n) || (ty === 'select' && op[0] !== '') ? '' : ' <small>(opcional)</small>'}${dentro}</label>`;
}
function formulario(titulo, campos, v, ok, borrar, boton = 'Guardar') {
  $('#d-form .acciones .btn').textContent = boton;
  $('#d-tit').textContent = titulo; $('#d-campos').innerHTML = campos.map(c => campo(c, v[c[0]])).join(''); $('#d-error').textContent = '';
  alGuardar = ok; alBorrar = borrar; $('#d-borrar').hidden = !borrar; $('#dlg').showModal(); $('#dlg').scrollTop = 0;
}
const ponFoto = (caja, f) => { caja.querySelector('[type=hidden]').value = f; caja.querySelector('.foto-m').innerHTML = imagen(f); caja.querySelector('[data-quita]').hidden = !f; };
$('#d-campos').addEventListener('change', async e => {
  if (!e.target.matches('[data-elige]') || !e.target.files[0]) return;
  const caja = e.target.closest('.foto-f'), b = $('#d-form .acciones .btn'); b.disabled = true; $('#d-error').textContent = '';
  try { ponFoto(caja, await reduce(e.target.files[0])); } catch { $('#d-error').textContent = MAL; }
  e.target.value = ''; b.disabled = false;
});
$('#d-campos').addEventListener('click', e => { if (e.target.matches('[data-quita]')) { ponFoto(e.target.closest('.foto-f'), ''); $('#d-campos [data-elige]').focus(); } });
$('#d-x').onclick = () => $('#dlg').close();
$('#d-form').onsubmit = e => { e.preventDefault(); const d = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()])); const er = alGuardar(d); if (er) { $('#d-error').textContent = er; return; } $('#dlg').close(); };
$('#d-borrar').onclick = () => { if (alBorrar()) $('#dlg').close(); };
const sin = (d, p) => Object.fromEntries(Object.entries(d).filter(([k]) => k.startsWith(p)).map(([k, v]) => [k.slice(p.length), v]));
const telMal = (t, yo) => !F.movil(t) ? F.TEL_MAL : F.leer().find(c => c.id !== yo && F.tel(c.tel) === F.tel(t)) ? 'Ya hay una ficha con ese teléfono. Búscala y añade ahí la mascota.' : '';

$('#nuevo').onclick = () => formulario('Nueva ficha', [['', 'Cliente', 'titulo'], ...pre('c_', CLIENTE), ['', 'Su mascota', 'titulo'], ...pre('m_', MASCOTA), ['peso', 'Peso en kg, si lo sabes', 'text', 'num'], CONS], {}, d => {
  const er = telMal(d.c_tel); if (er) return er; const kg = num(d.peso); if (d.peso && !(kg > 0 && kg < 200)) return 'Revisa el peso.';
  const m = { id: F.id(), ...sin(d, 'm_') }, c = { id: F.id(), ...sin(d, 'c_'), alta: F.dia(0), consent: F.dia(0), mascotas: [m], historial: [] };
  if (kg) c.historial.push({ id: F.id(), fecha: F.dia(0), tipo: 'Peso', mascota: m.id, texto: '', peso: kg });
  F.leer().unshift(c); sel = c.id; mas = 'todas'; tipo = ''; $('#buscar').value = ''; vista('fichas'); guarda('Ficha creada.'); scrollTo(0, 0);
});
function apunte(c) {
  if (!c.mascotas.length) { dicho('Añade antes una mascota.'); return; }
  const prods = P.flatMap(p => p.formatos.map((f, i) => [`${p.id}|${i}`, `${p.nombre}, ${f[0]}`]));
  formulario('Añadir al historial', [['tipo', 'Qué apuntas', 'select', TIPOS], ['mascota', 'Mascota', 'select', c.mascotas.map(m => [m.id, m.nombre])], ['fecha', 'Fecha', 'date', 0, 1], ['prod', 'Producto', 'select', [...prods, ['otro', 'Otro producto']]], ['otro', 'Nombre del producto', 'text'], ['n', 'Cantidad', 'text', 'num'], ['importe', 'Importe en €', 'text', 'num'], ['peso', 'Peso en kg', 'text', 'num'], ['proxima', 'Próxima cita o revisión', 'date'], ['texto', 'Detalles', 'textarea'], ['resta', 'Restar del stock', 'checkbox']], { resta: true, fecha: F.dia(0), n: '1', mascota: mas === 'todas' ? c.mascotas[0].id : mas, tipo: TIPOS.includes(tipo) ? tipo : 'Compra' }, d => {
    const h = { id: F.id(), fecha: d.fecha, tipo: d.tipo, mascota: d.mascota, texto: d.texto }, imp = num(d.importe);
    if (d.importe && !(imp >= 0)) return 'Revisa el importe.';
    if (d.tipo === 'Compra') { const n = +d.n; if (!(Number.isInteger(n) && n > 0 && n < 100)) return 'La cantidad tiene que ser un número entero.'; if (d.prod === 'otro' && !d.otro) return 'Escribe el nombre del producto.';
      const [pid, i] = d.prod.split('|'); const l = d.prod === 'otro' ? { pid: '', nombre: d.otro, formato: 'unidad', n, precio: (imp || 0) / n } : F.linea(pid, +i, n); if (imp >= 0) l.precio = imp / n; h.lineas = [l]; h.importe = l.precio * n;
      if (d.resta && pid !== 'otro') { if (S.falta([l]).length) return `Solo quedan ${S.quedan(l.pid, l.formato)} en stock. Corrige el stock o desmarca «Restar del stock».`; h.stock = true; S.mueve([l], -1, 'Venta en tienda'); } }
    if (d.tipo === 'Peluquería' && imp) h.importe = imp;
    if (d.tipo === 'Peso') { h.peso = num(d.peso); if (!(h.peso > 0 && h.peso < 200)) return 'Escribe el peso en kilos.'; }
    if (['Peluquería', 'Salud'].includes(d.tipo) && d.proxima) { if (d.proxima <= d.fecha) return 'La próxima fecha tiene que ser posterior.'; h.proxima = d.proxima; }
    if (['Salud', 'Nota'].includes(d.tipo) && !d.texto) return 'Escribe los detalles.';
    c.historial.push(h); guarda('Apuntado en el historial.');
  });
  const fm = $('#d-form'), ve = (k, v) => $(`[data-campo=${k}]`).hidden = !v;
  const precio = () => { const [pid, i] = fm.prod.value.split('|'), p = P.find(x => x.id === pid); fm.importe.value = p ? (p.formatos[i][1] * (+fm.n.value || 1)).toFixed(2).replace('.', ',') : ''; };
  const aj = () => { const t = fm.tipo.value; ve('prod', t === 'Compra'); ve('otro', t === 'Compra' && fm.prod.value === 'otro'); ve('n', t === 'Compra'); ve('resta', t === 'Compra' && fm.prod.value !== 'otro' && Number.isFinite(S.quedan(fm.prod.value.split('|')[0], P.find(p => p.id === fm.prod.value.split('|')[0]).formatos[fm.prod.value.split('|')[1]][0]))); ve('importe', t === 'Compra' || t === 'Peluquería'); ve('peso', t === 'Peso'); ve('proxima', t === 'Peluquería' || t === 'Salud'); };
  fm.tipo.onchange = () => { aj(); t0(); }; const t0 = () => fm.tipo.value === 'Compra' ? precio() : fm.importe.value = ''; fm.prod.onchange = () => { aj(); precio(); }; fm.n.oninput = precio; fm.fecha.onchange = () => fm.resta.checked = fm.fecha.value === F.dia(0); aj(); t0();
}
$('#detalle').addEventListener('change', async e => {
  const f = e.target.dataset.foto && e.target.files[0]; if (!f) return;
  const c = cli(), m = c.mascotas.find(x => x.id === e.target.dataset.foto), antes = m.foto;
  let n; try { n = await reduce(f); } catch { dicho(MAL); return; }
  m.foto = n; if (F.guardar()) { pinta(); dicho(`Foto de ${m.nombre} guardada.`); } else { m.foto = antes; dicho(LLENO); }
});
$('#detalle').addEventListener('change', e => { if (e.target.id === 'h-mas') mas = e.target.value; else if (e.target.id === 'h-tipo') tipo = e.target.value; else return; const i = e.target.id; detalle(); $('#' + i).focus(); });
$('#detalle').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'), c = cli(); if (!b) return; const a = b.dataset.a;
  if (a === 'atras') { sel = null; pinta(); scrollTo(0, 0); }
  if (a === 'imprimir') print();
  if (a === 'wa') whatsapp(c);
  if (a === 'apunte') apunte(c);
  if (a === 'editar') formulario('Editar cliente', [...CLIENTE, CONS], c, d => { const er = c.muestra ? '' : telMal(d.tel, c.id); if (er) return er; delete d.consent; Object.assign(c, d, { consent: c.consent || F.dia(0) }); guarda('Ficha guardada.'); }, () => { if (!confirm(`¿Borrar la ficha de ${c.nombre} con sus mascotas y todo su historial? No se puede deshacer.`)) return false; F.cambiar(F.leer().filter(x => x !== c)); sel = null; guarda('Ficha borrada.'); return true; });
  if (a === 'mascota') { const m = c.mascotas.find(x => x.id === b.dataset.m); formulario(m ? `Editar a ${m.nombre}` : 'Añadir mascota', MASCOTA, m || {}, d => { m ? Object.assign(m, d) : c.mascotas.push({ id: F.id(), ...d }); guarda('Mascota guardada.'); }, m && (() => { if (!confirm(`¿Borrar a ${m.nombre} y su historial? No se puede deshacer.`)) return false; c.mascotas = c.mascotas.filter(x => x !== m); c.historial = c.historial.filter(h => h.mascota !== m.id); mas = 'todas'; guarda('Mascota borrada.'); return true; })); }
  if (a === 'quitar') { const h = c.historial.find(x => x.id === b.dataset.h); if (confirm(`¿Borrar este apunte (${h.tipo}, ${fecha(h.fecha)})?${h.stock ? ' Sus productos vuelven al stock.' : ''}`)) { c.historial = c.historial.filter(x => x !== h); if (h.stock) S.mueve(h.lineas, 1, 'Compra borrada'); guarda('Apunte borrado.'); } }
});

/* Copias */
const baja = (n, t, m) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: m })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
$('#copia').onclick = () => baja(`fichas-${F.dia(0)}.json`, JSON.stringify({ fichas: F.leer(), stock: S.leer() }, null, 1), 'application/json');
$('#csv').onclick = () => { const q = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }; const f = [['Cliente', 'Teléfono', 'Zona', 'Mascota', 'Animal', 'Fecha', 'Tipo', 'Detalle', 'Importe']];
  F.leer().forEach(c => { const o = m => [c.nombre, c.tel, c.zona, m?.nombre, m?.especie]; if (!c.historial.length) (c.mascotas.length ? c.mascotas : [null]).forEach(m => f.push([...o(m), '', '', '', ''])); c.historial.forEach(h => f.push([...o(c.mascotas.find(m => m.id === h.mascota)), h.fecha, h.tipo, [h.servicio ? `${h.servicio}, ${F.hora(h.inicio)}` : '', ...(h.lineas || []).map(l => `${l.n} × ${l.nombre}, ${l.formato}`), h.peso ? h.peso.toLocaleString('es-ES') + ' kg' : '', h.texto].filter(Boolean).join('. '), h.importe ? h.importe.toFixed(2).replace('.', ',') : ''])); });
  baja(`fichas-${F.dia(0)}.csv`, '\ufeff' + f.map(r => r.map(q).join(';')).join('\r\n'), 'text/csv'); };
$('#importar').onchange = async e => { const a = e.target.files[0]; e.target.value = ''; if (!a) return; try { const j = JSON.parse(await a.text()), l = Array.isArray(j) ? j : j.fichas, st = Array.isArray(j) ? null : j.stock, s = v => typeof v === 'string', D = /^\d{4}-\d\d-\d\d$/;
    if ((st && !S.vale(st)) || !Array.isArray(l) || !l.every(c => s(c.id) && s(c.nombre) && Array.isArray(c.mascotas) && c.mascotas.every(m => s(m.id) && s(m.nombre) && (!m.foto || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.foto))) && Array.isArray(c.historial) && c.historial.every(h => s(h.id) && D.test(h.fecha) && TODOS.includes(h.tipo) && (h.tipo !== 'Cita' || (Number.isFinite(h.inicio) && Number.isFinite(h.min) && s(h.servicio))) && (h.lineas || []).every(x => s(x.nombre) && Number.isFinite(x.n)) && (h.peso === undefined || Number.isFinite(h.peso))))) throw 0;
    if (!confirm(`¿Cambiar las fichas actuales por las ${l.length} de la copia?${st ? ' También cambia el stock.' : ''}`)) return; F.cambiar(l); if (st) S.guardar(st); sel = null; guarda('Copia recuperada.'); } catch { dicho('Ese archivo no es una copia válida.'); } };
$('#reiniciar').onclick = () => { if (confirm('¿Borrar las fichas y el stock de este navegador y volver a los ejemplos? No se puede deshacer.')) { F.reiniciar(); S.reiniciar(); sel = null; pinta(); dicho('Has vuelto a los ejemplos.'); } };
if (['#agenda', '#stock'].includes(location.hash)) vista(location.hash.slice(1));
if (!cli()) sel = innerWidth > 900 ? F.leer()[0]?.id : null;
pinta();
})();
