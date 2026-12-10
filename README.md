# Demo · Tienda de camping (Cumbre)

Demo de portfolio de Zapien: una tienda online de equipo de camping para mostrar cómo queda
una tienda hecha por nosotros. Cumbre es una marca ficticia; productos, precios, stock, envíos
y reseñas son de ejemplo. El carrito funciona, pero "Finalizar compra" y el asistente no envían
nada: muestran un aviso de demo.

## Stack

Sitio estático sin build: `index.html`, `producto.html`, `styles.css`, `main.js`, `data.js`.

```bash
npx serve .
```

## Marca

- **Colores** (cálidos, de carpa al atardecer): crema `#f3eee4` de fondo, casi negro cálido
  `#241f19` para el texto, naranja quemado `#c0501f` para comprar y ocre `#d29a35` para los detalles.
- **Tipografías:** Barlow Condensed en mayúsculas para los títulos, Barlow en el texto.
- **Elemento propio:** "Armá tu salida". Con personas, noches, temperatura mínima y si llegás en
  auto o caminando, arma el equipo completo (carpa, bolsas, aislantes, mochilas, cocina y luz),
  dice cuánto carga cada uno y lo agrega todo al carrito.

## Qué muestra

- **Inicio:** hero con foto a todo el ancho, categorías, Armá tu salida, lo más elegido, banner
  de la noche, la tienda con filtros por categoría, ofertas y orden (también "más liviano"),
  beneficios y reseñas.
- **Ficha** (`producto.html?id=bolsa-tupungato`): en las bolsas, un termómetro con la
  temperatura de confort y la límite; opciones con stock (largo de la bolsa, espalda de la
  mochila; las agotadas tachadas), ficha técnica, cuotas, precio por transferencia, cálculo de
  envío por código postal (Mendoza con moto y retiro en el local) y relacionados.
- **Carrito:** se guarda en el navegador con la opción elegida, respeta el stock y muestra
  cuánto falta para el envío gratis.
- **Asistente 24 hs:** recomienda la bolsa según la temperatura ("¿qué bolsa llevo para 0 °C?"),
  la carpa según cuántos son, y responde sobre viento y lluvia, peso, stock por opción,
  envíos, pagos, cambios y garantía. Las respuestas están armadas a mano; en una tienda real es IA.

Los productos se cargan en `data.js`.

Los links del menú y de las categorías (`index.html?cat=…#tienda`) filtran la tienda sin recargar
la página y bajan directo a ella; desde la ficha, al llegar al inicio aparece directo en la tienda.

## Imágenes

Fotos generadas con Higgsfield (Marketing Studio). Si falta una, la tienda muestra un recuadro con el nombre. Van en:

- `images/productos/<id>.webp`, con el `id` de cada producto de `data.js` (4:5, ~900×1125).
- `images/categorias/<id>.webp`, una por categoría (carpas, dormir, mochilas, cocina; 4:5).
- `images/banners/hero.webp` y `images/banners/noche.webp` (16:9, ~1600×900).
