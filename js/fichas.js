/* ALMACÉN DE MUESTRA: guarda las fichas en este navegador (localStorage).
   Para usarlo con clientes reales hay que cambiar leer() y guardar() por una base de datos con usuario y contraseña. */
window.Fichas = (() => {
const CLAVE = 'arca-fichas', P = window.PRODUCTOS;
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dia = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); };
const dias = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const tel = t => String(t || '').replace(/\D/g, '').replace(/^(00)?34(?=\d{9}$)/, '');
const linea = (pid, i, n = 1) => { const p = P.find(x => x.id === pid); return { pid, nombre: p.nombre, formato: p.formatos[i][0], n, precio: p.formatos[i][1] }; };
const compra = (f, m, ...l) => ({ id: id(), fecha: dia(f), tipo: 'Compra', mascota: m, texto: '', lineas: l, importe: l.reduce((s, x) => s + x.n * x.precio, 0) });
const nota = (f, tipo, m, texto, x = {}) => ({ id: id(), fecha: dia(f), tipo, mascota: m, texto, ...x });

function muestra() {
  const cumple = (anios, n) => { const d = new Date(); d.setDate(d.getDate() + n); d.setFullYear(d.getFullYear() - anios); return iso(d); };
  return [
    { id: 'm1', muestra: true, nombre: 'Clienta de ejemplo 1', tel: '000 000 001', email: '', zona: 'Arrecife', contacto: 'WhatsApp', notas: 'Suele venir los sábados.', alta: dia(-210), consent: dia(-210),
      mascotas: [{ id: 'm1a', nombre: 'Lola', especie: 'Perro', raza: 'Bichón', sexo: 'Hembra', nac: cumple(6, 9), chip: '', ester: 'Sí', alergias: 'Pescado', dieta: 'Pienso de adulto, 3 kg', medicacion: '', veterinario: '', caracter: 'Le asusta el secador. Empezar por las patas.' }, { id: 'm1b', nombre: 'Kiko', especie: 'Ave', raza: 'Agapornis', sexo: 'Macho', nac: '', chip: '', ester: '', alergias: '', dieta: 'Mixtura', medicacion: '', veterinario: '', caracter: '' }],
      historial: [compra(-94, 'm1a', linea('pienso-perro', 0), linea('champu', 0)), compra(-63, 'm1a', linea('pienso-perro', 0)), compra(-31, 'm1a', linea('pienso-perro', 0), linea('granola', 0)), compra(-31, 'm1b', linea('mixtura-agapornis', 0)), nota(-52, 'Peluquería', 'm1a', 'Baño y corte. Nudos detrás de las orejas.', { importe: 32, proxima: dia(3) }), nota(-120, 'Peso', 'm1a', '', { peso: 6.1 }), nota(-52, 'Peso', 'm1a', '', { peso: 6.6 }), nota(-355, 'Salud', 'm1a', 'Vacuna anual, según su cartilla.', { proxima: dia(10) })] },
    { id: 'm2', muestra: true, nombre: 'Cliente de ejemplo 2', tel: '000 000 002', email: '', zona: 'Playa Honda', contacto: 'Llamada', notas: '', alta: dia(-140), consent: dia(-140),
      mascotas: [{ id: 'm2a', nombre: 'Mojo', especie: 'Gato', raza: 'Común europeo', sexo: 'Macho', nac: cumple(4, 120), chip: '', ester: 'Sí', alergias: '', dieta: 'Pienso esterilizado y latita por la noche', medicacion: '', veterinario: '', caracter: 'Mejor con transportín cerrado.' }],
      historial: [compra(-88, 'm2a', linea('pienso-gato', 0), linea('lata-gato', 1)), compra(-46, 'm2a', linea('pienso-gato', 0), linea('lata-gato', 1)), compra(-4, 'm2a', linea('pienso-gato', 0)), nota(-46, 'Peso', 'm2a', '', { peso: 5.2 })] },
    { id: 'm3', muestra: true, nombre: 'Clienta de ejemplo 3', tel: '000 000 003', email: '', zona: 'Costa Teguise', contacto: 'WhatsApp', notas: 'Compró un bono regalo para su hermana.', alta: dia(-60), consent: dia(-60),
      mascotas: [{ id: 'm3a', nombre: 'Bruma', especie: 'Perro', raza: 'Labrador', sexo: 'Hembra', nac: cumple(2, 60), chip: '', ester: 'No', alergias: '', dieta: 'Pienso de adulto, 12 kg', medicacion: '', veterinario: '', caracter: 'Tranquila.' }],
      historial: [compra(-58, 'm3a', linea('pienso-perro', 1), linea('collar', 2)), compra(-20, 'm3a', linea('pienso-perro', 1), linea('pelota', 0)), nota(-20, 'Nota', 'm3a', 'Muerde fuerte. Recomendar mordedor grande.')] }
  ];
}
let datos;
function leer() { if (datos) return datos; try { const x = JSON.parse(localStorage.getItem(CLAVE)); if (Array.isArray(x)) return datos = x; } catch {} return datos = muestra(); }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(leer())); return true; } catch { return false; } }
const cambiar = l => { datos = l; return guardar(); };
const reiniciar = () => { try { localStorage.removeItem(CLAVE); } catch {} datos = null; return leer(); };

/* Pedido desde la tienda: si el teléfono ya existe se suma a su ficha; si no, crea una */
function pedido({ nombre, telefono, mascota, especie, raza, alergias, lineas, recogida }) {
  const l = leer(), igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  let c = l.find(x => tel(x.tel) === tel(telefono)), nueva = !c;
  if (!c) { c = { id: id(), nombre, tel: telefono, email: '', zona: '', contacto: '', notas: 'Alta desde la tienda online.', alta: dia(0), consent: dia(0), mascotas: [], historial: [] }; l.unshift(c); }
  let m = c.mascotas.find(x => igual(x.nombre, mascota));
  if (!m) { m = { id: id(), nombre: mascota, especie, raza, sexo: '', nac: '', chip: '', ester: '', alergias, dieta: '', medicacion: '', veterinario: '', caracter: '' }; c.mascotas.push(m); }
  else { if (raza && !m.raza) m.raza = raza; if (alergias && !m.alergias) m.alergias = alergias; }
  c.historial.push({ id: id(), fecha: dia(0), tipo: 'Compra', mascota: m.id, texto: `Tienda online. Recogida: ${recogida}`, lineas, importe: lineas.reduce((s, x) => s + x.n * x.precio, 0) });
  guardar(); return { cliente: c.id, nueva };
}

/* Cada cuánto repite un producto y cuándo le tocaría */
function reposicion(c) {
  const g = {};
  c.historial.filter(h => h.tipo === 'Compra').forEach(h => (h.lineas || []).forEach(x => { const k = h.mascota + '|' + x.nombre; (g[k] ||= { nombre: x.nombre, mascota: h.mascota, f: new Set() }).f.add(h.fecha); }));
  return Object.values(g).filter(x => x.f.size > 1).map(x => { const f = [...x.f].sort(), cada = Math.max(1, Math.round(dias(f[0], f.at(-1)) / (f.length - 1))); const d = new Date(f.at(-1) + 'T12:00'); d.setDate(d.getDate() + cada); return { nombre: x.nombre, mascota: x.mascota, cada, toca: iso(d) }; });
}
function avisos() {
  const r = [], hoy = dia(0);
  leer().forEach(c => {
    const pon = (tipo, fecha, m, texto) => { const k = [c.id, tipo, m, texto, fecha].join('|'), en = dias(hoy, fecha); if (en <= 14 && en >= -60 && !(c.hechos || []).includes(k)) r.push({ k, c, tipo, fecha, en, texto, m: c.mascotas.find(x => x.id === m)?.nombre || '' }); };
    c.historial.filter(h => h.proxima && !c.historial.some(o => o.tipo === h.tipo && o.mascota === h.mascota && o.fecha > h.fecha)).forEach(h => pon(h.tipo, h.proxima, h.mascota, h.tipo === 'Salud' ? h.texto || 'Revisión' : 'Próxima cita'));
    reposicion(c).forEach(x => pon('Reposición', x.toca, x.mascota, `${x.nombre}, cada ${x.cada} días`));
    c.mascotas.filter(m => m.nac).forEach(m => { const h = new Date(hoy + 'T12:00'), n = new Date(m.nac + 'T12:00'), q = new Date(h.getFullYear(), n.getMonth(), n.getDate(), 12); if (q < h) q.setFullYear(q.getFullYear() + 1); if (q.getFullYear() > n.getFullYear()) pon('Cumpleaños', iso(q), m.id, `Cumple ${q.getFullYear() - n.getFullYear()}`); });
  });
  return r.sort((a, b) => a.fecha.localeCompare(b.fecha));
}
return { leer, guardar, cambiar, reiniciar, pedido, reposicion, avisos, id, dia, dias, tel, linea };
})();
