/* Catálogo de la demo (Cumbre, equipo de camping desde Mendoza).
   - opciones: variantes con su stock (largo de la bolsa, espalda de la mochila...). Todas al mismo precio.
     Si hay una sola ("Única"), la ficha no muestra el selector.
   - specs: lo que se muestra en la ficha técnica y en la card.
   - Las bolsas llevan confort y limite (°C): la ficha los dibuja en un termómetro.
   - Las fotos van en images/productos/<id>.webp */
window.TIENDA = {
  marca: 'Cumbre',
  envioGratisDesde: 150000,
  cuotasSinInteres: 6,
  descuentoTransferencia: 0.1,

  categorias: [
    { id: 'carpas', nombre: 'Carpas', bajada: '1 a 3 personas', tono: '#d9cdb6' },
    { id: 'dormir', nombre: 'Bolsas y aislantes', bajada: 'De 10 °C a −11 °C', tono: '#cdbfa6' },
    { id: 'mochilas', nombre: 'Mochilas', bajada: '40 y 65 litros', tono: '#d6c4a8' },
    { id: 'cocina', nombre: 'Cocina y luz', bajada: 'Calentador y frontal', tono: '#ded2bd' },
  ],

  productos: [
    {
      id: 'carpa-aconcagua', nombre: 'Carpa Aconcagua 2', categoria: 'carpas',
      precio: 289900, badge: 'Más elegido', personas: 2, peso: 2400, estaciones: 4,
      opciones: { 'Única': 6 }, opcionNombre: 'Modelo',
      specs: [['Personas', '2'], ['Peso', '2,4 kg'], ['Uso', '4 estaciones'], ['Lluvia', '5000 mm']],
      descripcion: 'Carpa de alta montaña con varillas de aluminio y faldones para la nieve. Aguanta el viento zonda y se arma en 6 minutos.',
      detalles: ['Doble techo de poliéster con costuras selladas', 'Dos ábsides para dejar las mochilas afuera', 'Garantía de 2 años en varillas'],
    },
    {
      id: 'carpa-uspallata', nombre: 'Carpa Uspallata 3', categoria: 'carpas',
      precio: 219900, personas: 3, peso: 3100, estaciones: 3,
      opciones: { 'Única': 9 }, opcionNombre: 'Modelo',
      specs: [['Personas', '3'], ['Peso', '3,1 kg'], ['Uso', '3 estaciones'], ['Lluvia', '3000 mm']],
      descripcion: 'La carpa para el camping con auto: entran tres con sus bolsos y se puede estar sentado adentro.',
      detalles: ['Altura interior de 1,30 m', 'Mosquitero en las dos puertas', 'Se arma entre dos en 10 minutos'],
    },
    {
      id: 'carpa-lihue', nombre: 'Carpa Lihué 1', categoria: 'carpas',
      precio: 249900, badge: 'Nuevo', personas: 1, peso: 1100, estaciones: 3,
      opciones: { 'Única': 4 }, opcionNombre: 'Modelo',
      specs: [['Personas', '1'], ['Peso', '1,1 kg'], ['Uso', '3 estaciones'], ['Lluvia', '3000 mm']],
      descripcion: 'Ultraliviana para travesías: pesa lo mismo que una botella de 1 litro de agua y entra en el fondo de la mochila.',
      detalles: ['Se arma con un solo parante central', 'Funda compresora incluida', 'Ideal para trekking de varios días'],
    },
    {
      id: 'bolsa-penitentes', nombre: 'Bolsa Penitentes −5 °C', categoria: 'dormir',
      precio: 239900, badge: 'Nuevo', confort: -5, limite: -11, peso: 1200,
      opciones: { 'Regular (hasta 1,80 m)': 5, 'Largo (hasta 1,95 m)': 2 }, opcionNombre: 'Largo',
      specs: [['Confort', '−5 °C'], ['Límite', '−11 °C'], ['Relleno', 'Pluma 650'], ['Peso', '1,2 kg']],
      descripcion: 'Bolsa de pluma para alta montaña y noches bajo cero. Comprimida queda del tamaño de una pelota de fútbol.',
      detalles: ['Capucha con cordón y cuello térmico', 'Cierre con solapa para que no entre el frío', 'Funda de compresión incluida'],
    },
    {
      id: 'bolsa-tupungato', nombre: 'Bolsa Tupungato 0 °C', categoria: 'dormir',
      precio: 129900, badge: 'Más elegido', confort: 0, limite: -6, peso: 1600,
      opciones: { 'Regular (hasta 1,80 m)': 11, 'Largo (hasta 1,95 m)': 6 }, opcionNombre: 'Largo',
      specs: [['Confort', '0 °C'], ['Límite', '−6 °C'], ['Relleno', 'Sintético'], ['Peso', '1,6 kg']],
      descripcion: 'La bolsa para casi todo el año en la montaña de Mendoza. Relleno sintético: abriga aunque se humedezca.',
      detalles: ['Se puede lavar en lavarropas', 'Bolsillo interno para el celular', 'Se une con otra igual para hacer una doble'],
    },
    {
      id: 'bolsa-potrerillos', nombre: 'Bolsa Potrerillos 5 °C', categoria: 'dormir',
      precio: 89900, precioAnterior: 104900, confort: 5, limite: 0, peso: 1100,
      opciones: { 'Regular (hasta 1,80 m)': 8, 'Largo (hasta 1,95 m)': 0 }, opcionNombre: 'Largo',
      specs: [['Confort', '5 °C'], ['Límite', '0 °C'], ['Relleno', 'Sintético'], ['Peso', '1,1 kg']],
      descripcion: 'Liviana y barata, para el verano y el camping con auto. Abierta se usa como acolchado.',
      detalles: ['Cierre completo de dos vías', 'Se puede lavar en lavarropas', 'Precio de oferta hasta agotar stock'],
    },
    {
      id: 'aislante-inflable', nombre: 'Aislante inflable Vallecitos', categoria: 'dormir',
      precio: 109900, r: 4.2, peso: 520,
      opciones: { 'Regular (1,83 m)': 7, 'Largo (1,98 m)': 3 }, opcionNombre: 'Largo',
      specs: [['Aislación', 'R 4,2'], ['Espesor', '7 cm'], ['Peso', '520 g'], ['Inflado', '12 soplidos']],
      descripcion: 'Aislante de 7 cm que te separa del frío del suelo. Sin aislante, ninguna bolsa abriga lo que dice.',
      detalles: ['Bolsa de inflado incluida', 'Parche de reparación incluido', 'Sirve con temperaturas bajo cero'],
    },
    {
      id: 'aislante-espuma', nombre: 'Aislante de espuma plegable', categoria: 'dormir',
      precio: 34900, r: 2, peso: 410,
      opciones: { 'Única': 20 }, opcionNombre: 'Modelo',
      specs: [['Aislación', 'R 2'], ['Espesor', '2 cm'], ['Peso', '410 g'], ['Inflado', 'No necesita']],
      descripcion: 'Indestructible: no se pincha, no se infla y se usa también para sentarse en el fogón.',
      detalles: ['Se pliega en acordeón', 'Para verano o debajo del inflable en invierno', 'Cara reflectiva que devuelve el calor'],
    },
    {
      id: 'mochila-plata', nombre: 'Mochila Cerro Plata 65 L', categoria: 'mochilas',
      precio: 199900, badge: 'Más elegido', litros: 65, peso: 1900,
      opciones: { 'Espalda S/M': 4, 'Espalda M/L': 5 }, opcionNombre: 'Espalda',
      specs: [['Capacidad', '65 L'], ['Peso', '1,9 kg'], ['Espalda', 'Regulable'], ['Funda de lluvia', 'Incluida']],
      descripcion: 'Para travesías de 3 noches o más: la carga se apoya en la cadera y no en los hombros.',
      detalles: ['Acceso por arriba y por el frente', 'Cinturón con bolsillos para el celular y snacks', 'Compatible con bolsa de hidratación'],
    },
    {
      id: 'mochila-vallecitos', nombre: 'Mochila Vallecitos 40 L', categoria: 'mochilas',
      precio: 139900, litros: 40, peso: 1200,
      opciones: { 'Espalda S/M': 6, 'Espalda M/L': 3 }, opcionNombre: 'Espalda',
      specs: [['Capacidad', '40 L'], ['Peso', '1,2 kg'], ['Espalda', 'Regulable'], ['Funda de lluvia', 'Incluida']],
      descripcion: 'Para salidas de una o dos noches o para cumbres de un día con mucho abrigo.',
      detalles: ['Espalda ventilada con malla', 'Porta bastones y piqueta', 'Entra como equipaje de mano'],
    },
    {
      id: 'calentador-kit', nombre: 'Calentador con olla de 1 L', categoria: 'cocina',
      precio: 69900, badge: 'Más elegido', peso: 380,
      opciones: { 'Única': 14 }, opcionNombre: 'Modelo',
      specs: [['Hierve 1 L', '3 minutos'], ['Peso', '380 g'], ['Gas', 'Cartucho roscado'], ['Olla', 'Aluminio 1 L']],
      descripcion: 'El calentador entra adentro de la olla. Hierve el agua para el mate en 3 minutos, incluso con viento.',
      detalles: ['Encendido piezoeléctrico', 'Cartucho de gas no incluido (se vende en el local)', 'Tapa con colador'],
    },
    {
      id: 'linterna-frontal', nombre: 'Linterna frontal 400 lúmenes', categoria: 'cocina',
      precio: 39900, precioAnterior: 46900, peso: 85,
      opciones: { 'Única': 25 }, opcionNombre: 'Modelo',
      specs: [['Luz', '400 lúmenes'], ['Peso', '85 g'], ['Batería', 'Recargable USB-C'], ['Dura', '40 h en mínimo']],
      descripcion: 'Para armar la carpa de noche y salir sin despertar a nadie: tiene luz roja.',
      detalles: ['Resiste la lluvia (IPX4)', 'Bloqueo para que no se prenda en la mochila', 'Indicador de batería'],
    },
  ],
};
