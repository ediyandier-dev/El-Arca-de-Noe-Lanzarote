/* STOCK DE MUESTRA: unidades por producto y formato, guardadas en este navegador.
   Las cantidades iniciales salen de stock:[[unidades, mínimo]] en js/productos.js. Un producto sin stock (como el bono) no se cuenta. */
window.Stock = (() => {
const CLAVE = 'arca-stock', P = window.PRODUCTOS;
const clave = (pid, formato) => `${pid}|${formato}`;
const base = () => ({ u: Object.fromEntries(P.flatMap(p => (p.stock || []).map(([n, min], i) => [clave(p.id, p.formatos[i][0]), { n, min }]))), mov: [] });
const entero = n => Number.isInteger(n) && n >= 0 && n < 1e5;
const vale = x => !!x && typeof x.u === 'object' && x.u !== null && Object.values(x.u).every(v => v && entero(v.n) && entero(v.min)) && Array.isArray(x.mov) && x.mov.every(m => m && typeof m.k === 'string' && typeof m.motivo === 'string' && Number.isInteger(m.d) && Number.isFinite(m.f));
/* Se lee siempre de nuevo: la tienda y la gestión pueden estar abiertas a la vez */
function leer() { const b = base(); try { const x = JSON.parse(localStorage.getItem(CLAVE)); if (vale(x)) return { u: { ...b.u, ...x.u }, mov: x.mov }; } catch {} return b; }
function guardar(s) { s.mov = s.mov.slice(0, 200); try { localStorage.setItem(CLAVE, JSON.stringify(s)); return true; } catch { return false; } }
const reiniciar = () => { try { localStorage.removeItem(CLAVE); } catch {} };
const quedan = (pid, formato) => leer().u[clave(pid, formato)]?.n ?? Infinity;
/* Una fila por formato, con lo que hay y cuándo avisar */
function todo() {
  const { u } = leer();
  return P.flatMap(p => p.formatos.map(([formato, precio]) => { const k = clave(p.id, formato), x = u[k]; return x && { k, p, formato, precio, n: x.n, min: x.min, estado: !x.n ? 'agotado' : x.n <= x.min ? 'bajo' : 'bien' }; })).filter(Boolean);
}
/* Líneas de un pedido que no se pueden servir */
const falta = lineas => { const { u } = leer(); return lineas.filter(l => (u[clave(l.pid, l.formato)]?.n ?? Infinity) < l.n); };
function mueve(lineas, signo, motivo) {
  const s = leer();
  lineas.forEach(l => { const k = clave(l.pid, l.formato), x = s.u[k]; if (!x) return; const antes = x.n; x.n = Math.max(0, x.n + signo * l.n); s.mov.unshift({ f: Date.now(), k, d: x.n - antes, motivo }); });
  return guardar(s);
}
function ajusta(k, { n, min }, motivo) {
  const s = leer(), x = s.u[k], d = n - x.n;
  x.n = n; x.min = min; if (d) s.mov.unshift({ f: Date.now(), k, d, motivo });
  return guardar(s);
}
return { leer, guardar, vale, reiniciar, quedan, todo, falta, mueve, ajusta };
})();
