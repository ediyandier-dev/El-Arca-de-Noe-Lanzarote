/* CATÁLOGO DE MUESTRA. Productos genéricos y precios inventados.
   Para poner uno real: cambia nombre, texto y formatos, y añade foto:'img/archivo.jpg' (sustituye al dibujo). */
window.PRODUCTOS = [
  { id: 'pienso-perro', nombre: 'Pienso para perro adulto', animal: ['perro'], cat: 'Alimentación', texto: 'Croqueta de pollo y arroz para el día a día.', formatos: [['3 kg', 16.9], ['12 kg', 49.9]], arte: ['saco', '#e8502a'], fondo: '#ffd9cb' },
  { id: 'pienso-gato', nombre: 'Pienso para gato esterilizado', animal: ['gato'], cat: 'Alimentación', texto: 'Croqueta pequeña para gatos de interior.', formatos: [['1,5 kg', 13.5], ['7 kg', 44.9]], arte: ['saco', '#1c74c9'], fondo: '#cfe6fa' },
  { id: 'granola', nombre: 'Granola crujiente', animal: ['perro'], cat: 'Alimentación', texto: 'Para poner por encima de la comida o dar de premio.', formatos: [['250 g', 6.9]], arte: ['bolsa', '#c98a2b'], fondo: '#fbe6bd' },
  { id: 'lata-perro', nombre: 'Lata de ternera para perro', animal: ['perro'], cat: 'Alimentación', texto: 'Comida húmeda en trozos.', formatos: [['400 g', 2.6], ['Pack de 6', 14.4]], arte: ['lata', '#a8352c'], fondo: '#f8cfcb' },
  { id: 'lata-gato', nombre: 'Latita de atún para gato', animal: ['gato'], cat: 'Alimentación', texto: 'Comida húmeda en su jugo.', formatos: [['85 g', 1.4], ['Pack de 12', 15.6]], arte: ['lata', '#2f9db0'], fondo: '#cdeef3' },
  { id: 'mixtura-agapornis', nombre: 'Mixtura para agapornis', animal: ['aves'], cat: 'Alimentación', texto: 'Mezcla de semillas para agapornis y periquitos.', formatos: [['1 kg', 4.9], ['4 kg', 16.5]], arte: ['bolsa', '#4f8f29'], fondo: '#dcf0c2' },
  { id: 'mixtura-loros', nombre: 'Mixtura para loros', animal: ['aves'], cat: 'Alimentación', texto: 'Semillas y fruta para aves grandes.', formatos: [['1 kg', 7.5], ['3 kg', 19.9]], arte: ['bolsa', '#e8302a'], fondo: '#ffd6d3' },
  { id: 'algas', nombre: 'Suplemento con algas', animal: ['perro', 'gato'], cat: 'Suplementos', texto: 'En polvo, para mezclar con la comida.', formatos: [['120 g', 18.9]], arte: ['bote', '#0a7a55'], fondo: '#c8ecdc' },
  { id: 'champu', nombre: 'Champú para pelo blanco', animal: ['perro', 'gato'], cat: 'Higiene', texto: 'Para los que salen a la calle y vuelven grises.', formatos: [['250 ml', 9.9], ['1 l', 24.9]], arte: ['botella', '#7a4fb0'], fondo: '#e6daf6' },
  { id: 'spray', nombre: 'Spray desenredante', animal: ['perro', 'gato'], cat: 'Higiene', texto: 'Para cepillar en casa entre baño y baño.', formatos: [['200 ml', 11.5]], arte: ['spray', '#e0698a'], fondo: '#fbd9e3' },
  { id: 'collar', nombre: 'Collar con chapa', animal: ['perro'], cat: 'Accesorios', texto: 'Mide el cuello y deja dos dedos de margen.', formatos: [['S', 8.9], ['M', 9.9], ['L', 11.9]], arte: ['collar', '#e8502a'], fondo: '#cdeef3' },
  { id: 'cuenco', nombre: 'Cuenco antideslizante', animal: ['perro', 'gato'], cat: 'Accesorios', texto: 'Base de goma para que no viaje por la cocina.', formatos: [['350 ml', 6.5], ['900 ml', 9.5]], arte: ['cuenco', '#88bc2b'], fondo: '#fff0b8' },
  { id: 'pelota', nombre: 'Pelota que bota raro', animal: ['perro'], cat: 'Juguetes', texto: 'Nunca sabe por dónde va a salir.', formatos: [['Única', 5.9]], arte: ['pelota', '#c8e03a'], fondo: '#ffd9cb' },
  { id: 'hueso', nombre: 'Mordedor de goma', animal: ['perro'], cat: 'Juguetes', texto: 'Para salvar las patas de las sillas.', formatos: [['S', 6.9], ['L', 9.9]], arte: ['hueso', '#ffffff'], fondo: '#bfe0a0' },
  { id: 'bono', nombre: 'Bono regalo', animal: ['perro', 'gato', 'aves'], cat: 'Regalos', texto: 'Tú pones el importe. Ellos eligen.', formatos: [['20 €', 20], ['30 €', 30], ['50 €', 50]], arte: ['bono', '#23531c'], fondo: '#dcf0c2' },
  { id: 'cesta', nombre: 'Cesta regalo', animal: ['perro', 'gato'], cat: 'Regalos', texto: 'Comida, premio y juguete, ya envuelta.', formatos: [['Pequeña', 24.9], ['Grande', 39.9]], arte: ['cesta', '#c98a2b'], fondo: '#ffe3a3' }
];
