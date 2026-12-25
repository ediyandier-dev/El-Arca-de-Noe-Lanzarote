(() => {
const $ = s => document.querySelector(s), F = window.Fichas, A = window.AGENDA, f = $('#reserva');
const euro = n => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 });
const dura = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
const D = x => new Date(x + 'T12:00'), largo = x => { const t = D(x).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1); };
let fecha = '', inicio = null, cuantos = 12, hecha;
const servs = () => A.servicios[f.especie.value], tam = () => f.especie.value === 'Gato' ? 0 : +f.tam.value;
const serv = () => { const s = servs()[+f.servicio.value]; return { n: s.n, min: s.min[tam()], precio: s.precio[tam()] }; };

function servicios() {
  const y = f.servicio ? +f.servicio.value : 0; $('#caja-tam').hidden = f.especie.value === 'Gato';
  $('#servicios').innerHTML = servs().map((s, i) => `<label><input type="radio" name="servicio" value="${i}"${i === y ? ' checked' : ''}><span><b>${s.n}</b><span>${s.t}</span><span class="s-pie"><strong>${euro(s.precio[tam()])}</strong><span>${dura(s.min[tam()])}</span></span></span></label>`).join('');
}
function dias() {
  const { min } = serv(), l = []; for (let n = 1; l.length < cuantos && n < 120; n++) if (F.jornada(F.dia(n))) l.push(F.dia(n));
  const con = l.map(x => [x, F.libres(x, min).length]);
  if (!con.some(([x, n]) => x === fecha && n)) fecha = con.find(x => x[1])?.[0] || '';
  $('#dias').innerHTML = con.map(([x, n]) => `<label><input type="radio" name="dia" value="${x}" aria-label="${largo(x)}${n ? '' : ', completo'}"${x === fecha ? ' checked' : ''}${n ? '' : ' disabled'}><span><span>${D(x).toLocaleDateString('es-ES', { weekday: 'short' })}</span><b>${D(x).getDate()}</b><span>${n ? D(x).toLocaleDateString('es-ES', { month: 'short' }) : 'Lleno'}</span></span></label>`).join('');
  $('#mas-dias').hidden = cuantos >= 48;
}
function horas() {
  const l = fecha ? F.libres(fecha, serv().min) : []; if (!l.includes(inicio)) inicio = null;
  const g = (t, x) => x.length ? `<p>${t}</p><div class="chips">${x.map(h => `<label><input type="radio" name="hora" value="${h}"${h === inicio ? ' checked' : ''}><span>${F.hora(h)}</span></label>`).join('')}</div>` : '';
  $('#horas').innerHTML = g('Por la mañana', l.filter(h => h < 840)) + g('Por la tarde', l.filter(h => h >= 840)) || '<p>No quedan horas libres. Prueba con otro día u otro servicio.</p>';
}
function resumen() {
  const s = serv(); $('#s-serv').textContent = s.n; $('#s-dura').textContent = dura(s.min); $('#s-precio').textContent = euro(s.precio);
  $('#s-cuando').textContent = !fecha ? 'Elige día' : `${largo(fecha)}${inicio === null ? '. Elige hora' : `, a las ${F.hora(inicio)}`}`;
}
const todo = () => { servicios(); dias(); horas(); resumen(); };
f.addEventListener('change', e => {
  const n = e.target.name; $('#error').textContent = '';
  if (n === 'especie') { f.querySelector('[name=servicio]').checked = true; todo(); } else if (n === 'tam') todo();
  else if (n === 'servicio') { dias(); horas(); resumen(); }
  else if (n === 'dia') { fecha = e.target.value; horas(); resumen(); }
  else if (n === 'hora') { inicio = +e.target.value; resumen(); }
});
$('#mas-dias').onclick = () => { const y = cuantos; cuantos += 12; dias(); $('#dias').children[y]?.querySelector('input:not(:disabled)')?.focus(); };
/* El aviso del navegador no ve las horas: se comprueba antes */
f.querySelector('.resumen-c .btn').addEventListener('click', e => { if (inicio === null) { e.preventDefault(); $('#error').textContent = 'Elige una hora para seguir.'; ($('#horas input') || $('#dias input')).focus(); } });
f.addEventListener('submit', e => {
  e.preventDefault(); if (inicio === null) return;
  const d = Object.fromEntries(['nombre', 'telefono', 'mascota', 'raza', 'texto'].map(k => [k, f[k].value.trim()])), s = serv();
  if (!d.nombre || !d.mascota) { $('#error').textContent = 'Escribe tu nombre y el de tu animal.'; return; }
  if (F.tel(d.telefono).length !== 9) { $('#error').textContent = 'El teléfono tiene que llevar 9 cifras.'; f.telefono.focus(); return; }
  const r = F.reserva({ ...d, especie: f.especie.value, fecha, inicio, min: s.min, servicio: s.n, precio: s.precio });
  if (!r) { dias(); horas(); resumen(); $('#error').textContent = 'Esa hora ya no está libre. Elige otra.'; return; }
  hecha = { ...r, fecha, inicio, min: s.min, titulo: `${d.mascota}: ${s.n}` };
  $('#h-que').textContent = `${d.mascota}, ${s.n.toLowerCase()}`; $('#h-cuando').textContent = `${largo(fecha)}, a las ${F.hora(inicio)}`;
  f.hidden = true; $('#hecha').hidden = false; $('#tit').textContent = 'Cita reservada'; $('#sub').textContent = `Te esperamos, ${d.mascota}.`; scrollTo(0, 0); $('#tit').focus({ preventScroll: true });
});
$('#anular').onclick = () => { if (!confirm('¿Cancelar esta cita?')) return; F.anula(hecha.cita); f.hidden = false; $('#hecha').hidden = true; $('#tit').textContent = 'Pide cita'; $('#sub').textContent = 'Cita cancelada. Si quieres, elige otra hora.'; inicio = null; todo(); $('#tit').focus(); };
/* Archivo de calendario, en hora de Canarias */
const utc = (dia, m) => { const d = new Date(`${dia}T${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00Z`), h = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Atlantic/Canary', hour: '2-digit', hourCycle: 'h23' }).format(d); d.setUTCHours(d.getUTCHours() - (h - d.getUTCHours())); return d.toISOString().replace(/[-:]|\.\d+/g, ''); };
$('#calendario').onclick = () => {
  const e = s => s.replace(/[\\;,]/g, '\\$&').replace(/\s+/g, ' '), t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//El Arca de Noe//Demo//ES', 'BEGIN:VEVENT', `UID:${hecha.cita}@arca-demo`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${utc(hecha.fecha, hecha.inicio)}`, `DTEND:${utc(hecha.fecha, hecha.inicio + hecha.min)}`, `SUMMARY:${e(hecha.titulo)} (demo)`, 'LOCATION:Calle Elguinaguaria\\, 7\\, 35500 Arrecife', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'cita-arca-de-noe.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
/* Desde la gestión: rellena los datos de la ficha */
const c = F.leer().find(x => x.id === new URLSearchParams(location.search).get('cliente'));
if (c) {
  f.nombre.value = c.nombre; f.telefono.value = c.tel; c.mascotas.forEach(m => { const o = document.createElement('option'); o.value = m.nombre; $('#mascotas').append(o); });
  const m = c.mascotas.find(x => A.servicios[x.especie]); if (m) { f.mascota.value = m.nombre; f.raza.value = m.raza || ''; f.especie.value = m.especie; }
  f.permiso.checked = !!c.consent;
}
todo();
})();
