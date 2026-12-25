# El Arca de Noé Lanzarote

Web de la tienda de animales y peluquería canina y felina de Arrecife. HTML, CSS y JS, sin compilación.

- `js/app.js`: pon el WhatsApp en `CONFIG.whatsapp` y el formulario enviará por ahí.
- `css/styles.css`: los colores de marca están en el primer bloque.
- `version.sh`: ejecútalo antes de publicar cambios en CSS o JS, para que nadie vea la versión antigua.
- `index.html`: quita la etiqueta `noindex` cuando los datos estén confirmados.

Pendiente de confirmar con la tienda: horario, teléfono, dirección, año de inicio, WhatsApp, logo en grande y fotos.

## Tienda (prototipo)

`tienda.html` es una demo: productos genéricos, precios inventados, fotos de prueba generadas (`img/productos/`), sin cobro ni envío de pedidos. El catálogo está en `js/productos.js`; ahí se cambian nombre, formatos, precio y foto.

## Gestión de clientes (prototipo)

`gestion.html`: fichas (con foto) de cliente y mascota, historial y avisos. Los pedidos de `tienda.html` crean o completan la ficha según el teléfono.

Los datos se guardan solo en el navegador (`js/fichas.js`). No usar con clientes reales: antes hace falta una base de datos con acceso por usuario y cumplir el RGPD.

## Stock (prototipo)

Pestaña Stock de `gestion.html` (`js/stock.js`). Se cuenta por formato: los pedidos online y las compras apuntadas en una ficha restan, y borrar una compra devuelve las unidades. Las cantidades iniciales y el mínimo de aviso están en `stock` dentro de `js/productos.js`, y son inventadas.

## Cita online (prototipo)

`cita.html`: reserva de peluquería con horas libres. Los servicios, duraciones, precios, festivos y horario se cambian en `window.AGENDA`, al principio de `js/fichas.js`. Las citas aparecen en la agenda de `gestion.html`. No llegan a la tienda: se guardan solo en el navegador.
