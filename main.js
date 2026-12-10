(() => {
  'use strict';

  const T = window.TIENDA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const money = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const params = new URLSearchParams(location.search);
  const byId = (id) => T.productos.find((p) => p.id === id);
  const stockTotal = (p) => Object.values(p.opciones).reduce((a, b) => a + b, 0);
  const catName = (id) => (T.categorias.find((c) => c.id === id) || {}).nombre || '';
  const imgOf = (p) => `images/productos/${p.id}.webp`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const grados = (n) => `${n < 0 ? '−' : ''}${Math.abs(n)} °C`;
  const kg = (g) => (g >= 1000 ? `${(g / 1000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} kg` : `${g} g`);
  const unica = (p) => Object.keys(p.opciones).length === 1;
  const primeraOpcion = (p) => (Object.entries(p.opciones).find(([, s]) => s) || Object.entries(p.opciones)[0])[0];

  // Si todavía no hay foto, la card muestra un fondo con el nombre en lugar de una imagen rota
  const watchImages = (root = document) => {
    $$('img[data-fallback]', root).forEach((img) => {
      const fail = () => img.closest('[data-media]')?.classList.add('is-missing');
      if (img.complete && !img.naturalWidth && img.getAttribute('src')) fail();
      img.addEventListener('error', fail, { once: true });
    });
  };

  // Lo más importante de cada producto, en una línea (va en la card)
  const resumen = (p) => {
    if (p.personas) return `${p.personas} ${p.personas === 1 ? 'persona' : 'personas'}, ${kg(p.peso)}`;
    if (p.confort !== undefined) return `Confort ${grados(p.confort)}, ${kg(p.peso)}`;
    if (p.r) return `Aislación R ${String(p.r).replace('.', ',')}, ${kg(p.peso)}`;
    if (p.litros) return `${p.litros} litros, ${kg(p.peso)}`;
    return kg(p.peso);
  };

  /* ---------- Armá tu salida ---------- */
  // Con personas, noches, temperatura mínima y si llegás en auto o caminando, arma el equipo completo
  const SALIDA = { personas: 2, noches: 2, temp: 0, modo: 'auto' };
  const LIMITES = { personas: [1, 4, 1], noches: [1, 7, 1], temp: [-10, 15, 5] };
  const kit = (s) => {
    const out = [];
    const add = (id, qty, nota) => out.push({ p: byId(id), qty, nota });
    const caminando = s.modo === 'caminando';
    if (s.temp < 0) add('carpa-aconcagua', Math.ceil(s.personas / 2), 'Cuatro estaciones: aguanta nieve y viento.');
    else if (s.personas === 1) add('carpa-lihue', 1, '1,1 kg: casi no la sentís en la mochila.');
    else if (s.personas === 2 && caminando) add('carpa-aconcagua', 1, 'Para dos, más liviana que la de tres.');
    else add('carpa-uspallata', Math.ceil(s.personas / 3), 'Entran tres con los bolsos adentro.');

    const bolsas = T.productos.filter((p) => p.confort !== undefined).sort((a, b) => b.confort - a.confort);
    const bolsa = bolsas.find((b) => b.confort <= s.temp) || bolsas[bolsas.length - 1];
    add(bolsa.id, s.personas, bolsa.confort <= s.temp
      ? `Confort ${grados(bolsa.confort)}: dormís bien con ${grados(s.temp)}.`
      : `La más abrigada. Con ${grados(s.temp)}, dormí con ropa térmica.`);
    add(s.temp < 5 ? 'aislante-inflable' : 'aislante-espuma', s.personas,
      s.temp < 5 ? 'Sin aislante, el frío del suelo pasa igual.' : 'Para el verano alcanza con espuma.');
    if (caminando) {
      add(s.noches >= 3 ? 'mochila-plata' : 'mochila-vallecitos', s.personas,
        s.noches >= 3 ? `Para ${s.noches} noches hace falta lugar para la comida.` : 'Para una o dos noches alcanza con 40 litros.');
    }
    add('calentador-kit', Math.ceil(s.personas / 2), 'Uno cada dos personas.');
    add('linterna-frontal', s.personas, 'Una por persona.');
    return out;
  };
  const mountSalida = (box) => {
    if (!box) return;
    const render = () => {
      $('[data-val="personas"]', box).textContent = SALIDA.personas;
      $('[data-val="noches"]', box).textContent = SALIDA.noches;
      $('[data-val="temp"]', box).textContent = grados(SALIDA.temp);
      $$('[data-modo]', box).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === SALIDA.modo)));
      const items = kit(SALIDA);
      const total = items.reduce((s, i) => s + i.p.precio * i.qty, 0);
      const peso = items.reduce((s, i) => s + i.p.peso * i.qty, 0) / SALIDA.personas;
      $('[data-kit]', box).innerHTML = items.map((i) => `
        <li>
          <span><span><a href="producto.html?id=${i.p.id}">${esc(i.p.nombre)}</a>${i.qty > 1 ? ` <em>× ${i.qty}</em>` : ''}</span><small>${esc(i.nota)}</small></span>
          <b>${money(i.p.precio * i.qty)}</b>
        </li>`).join('');
      $('[data-kit-total]', box).textContent = money(total);
      $('[data-kit-peso]', box).textContent = SALIDA.modo === 'caminando'
        ? `Cada uno carga unos ${kg(Math.round(peso / 100) * 100)} de equipo, sin contar comida ni agua.`
        : `O ${T.cuotasSinInteres} cuotas sin interés de ${money(total / T.cuotasSinInteres)}.`;
    };
    box.addEventListener('click', (e) => {
      const step = e.target.closest('[data-step]');
      const modo = e.target.closest('[data-modo]');
      if (step) {
        const k = step.dataset.key;
        const [min, max, paso] = LIMITES[k];
        SALIDA[k] = Math.min(max, Math.max(min, SALIDA[k] + paso * +step.dataset.step));
      } else if (modo) SALIDA.modo = modo.dataset.modo;
      else if (e.target.closest('[data-kit-add]')) {
        const ok = kit(SALIDA).map((i) => addToCart(i.p.id, primeraOpcion(i.p), i.qty, false));
        if (ok.some(Boolean)) { toast('Agregaste el equipo para tu salida'); setPanel(drawer, true); }
        return;
      } else return;
      render();
    });
    render();
  };

  /* ---------- Shell: carrito, asistente, aviso de demo ---------- */
  const shell = $('[data-shell]');
  shell.innerHTML = `
    <div class="overlay" data-overlay hidden></div>

    <aside class="drawer" data-drawer aria-label="Carrito" aria-hidden="true">
      <header class="drawer__head">
        <h2>Tu carrito</h2>
        <button type="button" class="icon-btn" data-close-cart aria-label="Cerrar carrito">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <div class="drawer__ship" data-free-ship></div>
      <ul class="drawer__items" data-cart-items></ul>
      <p class="drawer__empty" data-cart-empty>Tu carrito está vacío. <a href="index.html#tienda">Ver el equipo</a></p>
      <footer class="drawer__foot" data-cart-foot>
        <p class="drawer__row"><span>Subtotal</span><b data-cart-subtotal></b></p>
        <p class="drawer__row drawer__row--muted"><span>Pagando por transferencia</span><span data-cart-transfer></span></p>
        <p class="drawer__row drawer__row--muted"><span data-cart-cuotas-label></span><span data-cart-cuotas></span></p>
        <button type="button" class="btn btn--accent btn--block" data-checkout>Finalizar compra</button>
        <button type="button" class="link-btn drawer__keep" data-close-cart>Seguir comprando</button>
      </footer>
    </aside>

    <button type="button" class="chat-fab" data-open-chat aria-label="Abrir asistente">
      <span class="chat-fab__dot" aria-hidden="true"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>
      <span class="chat-fab__label">¿Dudas con el equipo? Preguntame</span>
    </button>

    <section class="chat" data-chat aria-label="Asistente de Cumbre" aria-hidden="true">
      <header class="chat__head">
        <div class="chat__avatar" aria-hidden="true">
          <svg viewBox="0 0 32 20"><path d="M1 19 11 4l6 8 4-5 10 12z"/></svg>
        </div>
        <div>
          <p class="chat__name">Asistente Cumbre</p>
          <p class="chat__status">En línea · responde las 24 hs</p>
        </div>
        <button type="button" class="icon-btn" data-close-chat aria-label="Cerrar asistente">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <ol class="chat__log" data-chat-log aria-live="polite"></ol>
      <div class="chat__quick" data-chat-quick></div>
      <form class="chat__form" data-chat-form>
        <input type="text" name="q" placeholder="Escribí tu consulta…" autocomplete="off" aria-label="Tu consulta" />
        <button type="submit" class="icon-btn" aria-label="Enviar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
        </button>
      </form>
      <p class="chat__note">Demo del asistente con IA de Zapien: respuestas simuladas.</p>
    </section>

    <dialog class="modal" data-modal>
      <form method="dialog">
        <p class="kicker" data-modal-kicker>Demo</p>
        <h2 data-modal-title>Esto es una tienda de demostración</h2>
        <div data-modal-body></div>
        <button class="btn btn--dark btn--block" value="ok">Entendido</button>
      </form>
    </dialog>

    <p class="toast" data-toast role="status" hidden></p>
  `;

  const overlay = $('[data-overlay]');
  const modal = $('[data-modal]');
  const showModal = (title, html, kicker = 'Demo') => {
    $('[data-modal-kicker]').textContent = kicker;
    $('[data-modal-kicker]').hidden = !kicker;
    $('[data-modal-title]').textContent = title;
    $('[data-modal-body]').innerHTML = html;
    modal.showModal();
  };
  const demoModal = () => showModal('Esto es una tienda de demostración',
    '<p>En una tienda real, acá encontrarías esta información. Esta demo la hizo <a href="https://zapien-desarrollo.vercel.app" target="_blank" rel="noopener">Zapien</a> para mostrar cómo puede quedar la tuya.</p>');
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-demo]')) { e.preventDefault(); demoModal(); }
  });

  let toastTimer;
  const toast = (msg) => {
    const t = $('[data-toast]');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  };

  /* ---------- Menú móvil ---------- */
  const menuBtn = $('.header__menu');
  const menu = $('#menu');
  menuBtn?.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Paneles laterales (carrito y asistente) ---------- */
  const drawer = $('[data-drawer]');
  const chat = $('[data-chat]');
  const setPanel = (panel, open) => {
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    overlay.hidden = !(drawer.classList.contains('is-open') || (chat.classList.contains('is-open') && matchMedia('(max-width: 640px)').matches));
    document.body.classList.toggle('no-scroll', !overlay.hidden);
  };
  overlay.addEventListener('click', () => { setPanel(drawer, false); setPanel(chat, false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer.classList.contains('is-open')) setPanel(drawer, false);
    if (chat.classList.contains('is-open')) setPanel(chat, false);
  });

  /* ---------- Carrito (se guarda en el navegador) ---------- */
  const KEY = 'cumbre-carrito';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cart = []; }
  cart = cart.filter((i) => byId(i.id) && i.opcion in byId(i.id).opciones);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} };
  const subtotal = () => cart.reduce((s, i) => s + byId(i.id).precio * i.qty, 0);
  const enCarrito = (id, opcion) => cart.filter((i) => i.id === id && i.opcion === opcion).reduce((s, i) => s + i.qty, 0);

  const renderCart = () => {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    $$('[data-cart-count]').forEach((el) => { el.textContent = count; el.hidden = !count; });
    const list = $('[data-cart-items]');
    list.innerHTML = cart.map((i, idx) => {
      const p = byId(i.id);
      return `
        <li class="line">
          <a class="line__img" data-media href="producto.html?id=${p.id}"><img data-fallback src="${imgOf(p)}" alt="" width="80" height="80" /></a>
          <div class="line__info">
            <a class="line__name" href="producto.html?id=${p.id}">${esc(p.nombre)}</a>
            <p class="line__meta">${unica(p) ? esc(resumen(p)) : i.opcion.startsWith(p.opcionNombre) ? esc(i.opcion) : `${esc(p.opcionNombre)}: ${esc(i.opcion)}`}</p>
            <div class="qty qty--sm">
              <button type="button" data-line="${idx}" data-delta="-1" aria-label="Restar uno">−</button>
              <output>${i.qty}</output>
              <button type="button" data-line="${idx}" data-delta="1" aria-label="Sumar uno">+</button>
            </div>
          </div>
          <div class="line__end">
            <b>${money(p.precio * i.qty)}</b>
            <button type="button" class="link-btn" data-remove="${idx}">Quitar</button>
          </div>
        </li>`;
    }).join('');
    watchImages(list);
    const sub = subtotal();
    $('[data-cart-empty]').hidden = !!cart.length;
    $('[data-cart-foot]').hidden = !cart.length;
    $('[data-cart-subtotal]').textContent = money(sub);
    $('[data-cart-transfer]').textContent = money(sub * (1 - T.descuentoTransferencia));
    $('[data-cart-cuotas-label]').textContent = `${T.cuotasSinInteres} cuotas sin interés de`;
    $('[data-cart-cuotas]').textContent = money(sub / T.cuotasSinInteres);

    // Barra de envío gratis: empuja a sumar un producto más
    const free = $('[data-free-ship]');
    const falta = T.envioGratisDesde - sub;
    const pct = Math.min(100, (sub / T.envioGratisDesde) * 100);
    free.hidden = !cart.length;
    free.innerHTML = falta > 0
      ? `<p>Te faltan <b>${money(falta)}</b> para el <b>envío gratis</b></p><div class="bar"><span style="width:${pct}%"></span></div>`
      : `<p><b>¡Tenés envío gratis!</b></p><div class="bar"><span style="width:100%"></span></div>`;
  };

  const addToCart = (id, opcion, qty = 1, open = true) => {
    const p = byId(id);
    const ya = cart.find((i) => i.id === id && i.opcion === opcion);
    const max = p.opciones[opcion] ?? 0;
    const suma = Math.min(qty, max - enCarrito(id, opcion));
    if (suma <= 0) { toast(`No hay más stock de ${p.nombre}${unica(p) ? '' : `, ${opcion}`}`); return false; }
    if (suma < qty) toast(`De ${p.nombre} quedaban ${suma}: agregamos esas`);
    if (ya) ya.qty += suma; else cart.push({ id, opcion, qty: suma });
    save();
    renderCart();
    if (open) setPanel(drawer, true);
    return true;
  };

  $('[data-cart-items]').addEventListener('click', (e) => {
    const d = e.target.closest('[data-delta]');
    const r = e.target.closest('[data-remove]');
    if (d) {
      const line = cart[+d.dataset.line];
      const max = byId(line.id).opciones[line.opcion] - enCarrito(line.id, line.opcion) + line.qty;
      line.qty = Math.max(1, Math.min(max, line.qty + +d.dataset.delta));
    } else if (r) {
      cart.splice(+r.dataset.remove, 1);
    } else return;
    save();
    renderCart();
  });
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => setPanel(drawer, true)));
  $$('[data-close-cart]').forEach((b) => b.addEventListener('click', () => setPanel(drawer, false)));
  $('[data-checkout]').addEventListener('click', () => {
    const sub = subtotal();
    showModal('Así sigue la compra', `
      <ol class="steps-list">
        <li><b>Datos y envío.</b> El cliente completa su dirección y elige envío a domicilio, a sucursal o retiro en el local.</li>
        <li><b>Pago.</b> Paga con Mercado Pago, tarjeta (hasta ${T.cuotasSinInteres} cuotas sin interés de ${money(sub / T.cuotasSinInteres)}) o transferencia con 10% off.</li>
        <li><b>Listo.</b> El stock se descuenta solo y vos recibís el pedido para prepararlo.</li>
      </ol>
      <p>Es una demo: no se cobra nada. La hizo <a href="https://zapien-desarrollo.vercel.app" target="_blank" rel="noopener">Zapien</a>.</p>`);
  });
  renderCart();

  /* ---------- Cards de producto ---------- */
  const card = (p) => {
    const total = stockTotal(p);
    const off = p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const badge = !total ? 'Sin stock' : off ? `-${off}%` : p.badge || '';
    return `
      <article class="card${total ? '' : ' is-out'}">
        <a class="card__media" data-media href="producto.html?id=${p.id}" data-name="${esc(p.nombre)}">
          <img data-fallback src="${imgOf(p)}" alt="${esc(p.nombre)}" width="900" height="1125" loading="lazy" decoding="async" />
          ${badge ? `<span class="badge${off ? ' badge--sale' : ''}">${badge}</span>` : ''}
        </a>
        <div class="card__body">
          <p class="card__cat">${esc(catName(p.categoria))}</p>
          <h3 class="card__name"><a href="producto.html?id=${p.id}">${esc(p.nombre)}</a></h3>
          <p class="card__spec">${esc(resumen(p))}</p>
          <div class="price">
            <b>${money(p.precio)}</b>
            ${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}
          </div>
          <p class="card__cuotas">${T.cuotasSinInteres} x ${money(p.precio / T.cuotasSinInteres)} sin interés</p>
        </div>
      </article>`;
  };
  const renderGrid = (el, list) => { el.innerHTML = list.map(card).join(''); watchImages(el); };

  /* ---------- Página: inicio ---------- */
  if (document.body.dataset.page === 'inicio') {
    watchImages($('.hero'));
    watchImages($('.noche'));
    mountSalida($('[data-salida]'));

    $('[data-categorias]').innerHTML = T.categorias.map((c) => `
      <a class="cat" href="index.html?cat=${c.id}#tienda">
        <span class="cat__media" data-media data-name="${c.nombre}" style="background:${c.tono}"><img data-fallback src="images/categorias/${c.id}.webp" alt="" width="900" height="1125" loading="lazy" /></span>
        <span class="cat__text"><b>${c.nombre}</b><span>${c.bajada}</span></span>
      </a>`).join('');
    watchImages($('[data-categorias]'));

    renderGrid($('[data-destacados]'), T.productos.filter((p) => p.badge).slice(0, 4));

    const grid = $('[data-catalogo]');
    const chips = $$('[data-filter-cat] .chip');
    const orden = $('[data-filter-orden]');
    const state = { cat: params.get('cat') || '' };

    const apply = () => {
      chips.forEach((c) => {
        const on = c.dataset.value === state.cat;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      let list = T.productos.filter((p) =>
        (!state.cat || (state.cat === 'ofertas' ? p.precioAnterior : p.categoria === state.cat)));
      if (orden.value === 'precio-asc') list = [...list].sort((a, b) => a.precio - b.precio);
      if (orden.value === 'precio-desc') list = [...list].sort((a, b) => b.precio - a.precio);
      if (orden.value === 'peso') list = [...list].sort((a, b) => a.peso - b.peso);
      renderGrid(grid, list);
      $('[data-count]').textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;
      $('[data-empty]').hidden = !!list.length;
    };
    chips.forEach((c) => c.addEventListener('click', () => {
      state.cat = c.dataset.value;
      const url = new URL(location.href);
      if (state.cat) url.searchParams.set('cat', state.cat); else url.searchParams.delete('cat');
      history.replaceState(null, '', url);
      apply();
    }));
    orden.addEventListener('change', apply);
    $('[data-clear]').addEventListener('click', () => { state.cat = ''; apply(); });
    apply();

    // Los links a la tienda (menú, categorías, ofertas) filtran sin recargar la página:
    // así bajan directo desde donde estás, en vez de volver arriba y bajar de nuevo.
    const toTienda = (smooth) => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('#tienda').scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'instant' });
    };
    const samePage = (url) => url.origin === location.origin &&
      url.pathname.replace(/index(\.html)?$/, '') === location.pathname.replace(/index(\.html)?$/, '');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target) return;
      const url = new URL(a.href, location.href);
      if (!samePage(url) || url.hash !== '#tienda') return;
      e.preventDefault();
      state.cat = url.searchParams.get('cat') || '';
      history.pushState(null, '', `${location.pathname}${url.search}${url.hash}`);
      apply();
      menu?.classList.remove('is-open');
      menuBtn?.setAttribute('aria-expanded', 'false');
      toTienda(true);
    });
    addEventListener('popstate', () => {
      state.cat = new URLSearchParams(location.search).get('cat') || '';
      apply();
    });
    // Si llegás desde otra página (por ejemplo, la ficha), aparece directo en la tienda
    if (location.hash === '#tienda') requestAnimationFrame(() => toTienda(false));
  }

  /* ---------- Página: producto ---------- */
  let current = null;
  if (document.body.dataset.page === 'producto') {
    current = byId(params.get('id')) || T.productos[0];
    const p = current;
    document.title = `${p.nombre} · Cumbre`;
    $('[data-crumbs]').innerHTML = `<a href="index.html">Inicio</a><span>/</span><a href="index.html?cat=${p.categoria}#tienda">${catName(p.categoria)}</a><span>/</span><span aria-current="page">${esc(p.nombre)}</span>`;

    const img = $('[data-pdp-img]');
    img.src = imgOf(p);
    img.alt = p.nombre;
    img.dataset.fallback = '';
    const media = $('.pdp__media');
    media.dataset.media = '';
    media.dataset.name = p.nombre;
    watchImages(media);

    const off = p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const badge = $('[data-pdp-badge]');
    if (off || p.badge) { badge.textContent = off ? `-${off}%` : p.badge; badge.classList.toggle('badge--sale', !!off); badge.hidden = false; }

    $('[data-pdp-cat]').textContent = catName(p.categoria);
    $('[data-pdp-name]').textContent = p.nombre;
    $('[data-pdp-sub]').textContent = resumen(p);
    $('[data-pdp-price]').innerHTML = `<b>${money(p.precio)}</b>${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}`;
    $('[data-pdp-cuotas]').innerHTML = `<b>${T.cuotasSinInteres} cuotas sin interés</b> de ${money(p.precio / T.cuotasSinInteres)}`;
    $('[data-pdp-transfer]').innerHTML = `<b>${money(p.precio * (1 - T.descuentoTransferencia))}</b> pagando por transferencia`;
    $('[data-pdp-desc]').textContent = p.descripcion;
    $('[data-pdp-details]').innerHTML = p.detalles.map((d) => `<li>${esc(d)}</li>`).join('');

    // Ficha técnica y, en las bolsas, el termómetro con confort y límite
    $('[data-pdp-specs]').innerHTML = `<dl>${p.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    const termo = $('[data-pdp-termo]');
    if (p.confort !== undefined) {
      const pos = (t) => ((15 - t) / 30) * 100; // escala de 15 °C a −15 °C
      termo.hidden = false;
      termo.innerHTML = `
        <p class="termo__title">¿Hasta qué temperatura abriga?</p>
        <div class="termo__scale" aria-hidden="true">
          <span class="termo__ok" style="width:${pos(p.confort)}%"></span>
          <span class="termo__lim" style="left:${pos(p.confort)}%;width:${pos(p.limite) - pos(p.confort)}%"></span>
        </div>
        <div class="termo__ticks" aria-hidden="true">${[15, 10, 5, 0, -5, -10, -15].map((t) => `<span>${grados(t)}</span>`).join('')}</div>
        <p class="termo__note"><b>Confort ${grados(p.confort)}:</b> dormís toda la noche sin frío. <b>Límite ${grados(p.limite)}:</b> aguantás, pero no dormís cómodo. Siempre con aislante abajo.</p>`;
    }

    // Opciones: las sin stock quedan tachadas; si hay una sola, no se muestra el selector
    let opcion = null;
    let qty = 1;
    const opts = $('[data-pdp-opts]');
    const stockMsg = $('[data-pdp-stock]');
    const qtyOut = $('[data-qty-value]');
    const entradas = Object.entries(p.opciones);
    $('[data-pdp-opt-name]').textContent = p.opcionNombre;
    opts.innerHTML = entradas.map(([o, s]) => `
      <button type="button" class="size" data-opt="${esc(o)}" ${s ? '' : 'disabled'} aria-pressed="false">${esc(o)}</button>`).join('');
    const pick = (o) => {
      opcion = o;
      qty = 1;
      qtyOut.textContent = qty;
      $$('.size', opts).forEach((b) => {
        const on = b.dataset.opt === o;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const s = p.opciones[o];
      stockMsg.textContent = s <= 3 ? `¡Quedan solo ${s}!` : `Hay stock (${s} unidades)`;
      stockMsg.classList.toggle('is-low', s <= 3);
      $('[data-opt-error]').hidden = true;
    };
    opts.addEventListener('click', (e) => { const b = e.target.closest('.size'); if (b && !b.disabled) pick(b.dataset.opt); });
    const disponibles = entradas.filter(([, s]) => s);
    if (unica(p)) {
      $('.sizes').classList.add('is-single');
      if (disponibles.length) pick(disponibles[0][0]);
    }
    if (!disponibles.length) { stockMsg.textContent = 'Sin stock por ahora.'; $('[data-add]').disabled = true; }

    $$('[data-qty]').forEach((b) => b.addEventListener('click', () => {
      const max = opcion ? p.opciones[opcion] : 1;
      qty = Math.max(1, Math.min(max, qty + +b.dataset.qty));
      qtyOut.textContent = qty;
    }));
    $('[data-add]').addEventListener('click', () => {
      if (!opcion) { $('[data-opt-error]').hidden = false; return; }
      if (addToCart(p.id, opcion, qty)) toast(`Agregaste ${p.nombre}${unica(p) ? '' : `, ${opcion}`}`);
    });

    // Envío según código postal (tarifas de ejemplo)
    $('[data-ship]').addEventListener('submit', (e) => {
      e.preventDefault();
      const cp = e.target.cp.value.trim();
      const out = $('[data-ship-options]');
      out.hidden = false;
      if (!/^\d{4}$/.test(cp)) { out.innerHTML = '<li class="ship__err">Ingresá un código postal de 4 números.</li>'; return; }
      const gratis = p.precio >= T.envioGratisDesde;
      const cerca = +cp >= 5500 && +cp < 5600; // Gran Mendoza
      const op = [
        cerca && { n: 'Moto en el día', d: 'Comprando antes de las 13 h', c: 4500 },
        { n: 'Correo a domicilio', d: cerca ? '1 a 2 días hábiles' : '3 a 6 días hábiles', c: cerca ? 6500 : 9900 },
        { n: 'Retiro en sucursal del correo', d: cerca ? '1 a 2 días hábiles' : '3 a 6 días hábiles', c: cerca ? 5200 : 7400 },
        { n: 'Retiro en el local', d: 'Mendoza centro, lunes a sábado', c: 0 },
      ].filter(Boolean);
      out.innerHTML = op.map((o) => `<li><span><b>${o.n}</b>${o.d}</span><b>${!o.c ? 'Gratis' : gratis ? '<s>' + money(o.c) + '</s> Gratis' : money(o.c)}</b></li>`).join('');
    });

    $('[data-ask]').addEventListener('click', () => {
      openChat();
      setTimeout(() => ask(p.confort !== undefined ? `¿La ${p.nombre} me sirve para 0 °C?` : `¿${p.nombre} me sirve para la montaña?`), 200);
    });

    const otros = T.productos.filter((x) => x.id !== p.id);
    const rel = [...otros.filter((x) => x.categoria === p.categoria), ...otros.filter((x) => x.categoria !== p.categoria)].slice(0, 4);
    renderGrid($('[data-relacionados]'), rel);
  }

  /* ---------- Asistente 24 hs (respuestas armadas con el catálogo; en la tienda real es IA) ---------- */
  const log = $('[data-chat-log]');
  const quick = $('[data-chat-quick]');
  let started = false;
  let lastProduct = null;

  // Se revisan en orden: primero los nombres de cada producto, al final las palabras genéricas
  const ALIAS = [
    ['carpa-aconcagua', ['aconcagua']], ['carpa-uspallata', ['uspallata']], ['carpa-lihue', ['lihue', 'ultraliviana']],
    ['bolsa-penitentes', ['penitentes', 'pluma']], ['bolsa-tupungato', ['tupungato']], ['bolsa-potrerillos', ['potrerillos']],
    ['aislante-inflable', ['inflable', 'vallecitos inflable']], ['aislante-espuma', ['espuma']],
    ['mochila-plata', ['cerro plata', '65']], ['mochila-vallecitos', ['vallecitos', '40 l', '40 litros']],
    ['calentador-kit', ['calentador', 'olla', 'cocinar', 'anafe']], ['linterna-frontal', ['frontal', 'linterna']],
    ['carpa-uspallata', ['carpa']], ['bolsa-tupungato', ['bolsa']], ['aislante-inflable', ['aislante', 'colchon']], ['mochila-plata', ['mochila']],
  ];
  const findProduct = (q) => {
    const hit = ALIAS.find(([, words]) => words.some((w) => q.includes(w)));
    return hit ? byId(hit[0]) : null;
  };
  const plink = (p) => `<a href="producto.html?id=${p.id}">${esc(p.nombre)}</a>`;
  const bolsaPara = (t) => {
    const bolsas = T.productos.filter((x) => x.confort !== undefined).sort((a, b) => b.confort - a.confort);
    return bolsas.find((b) => b.confort <= t) || bolsas[bolsas.length - 1];
  };

  const reply = (raw) => {
    const q = norm(raw).replace(/−/g, '-');
    const p = findProduct(q) || lastProduct || current;
    if (findProduct(q)) lastProduct = findProduct(q);
    const has = (...w) => w.some((x) => q.includes(x));

    if (has('humano', 'hablar con', 'asesor', 'vendedor')) {
      return 'Te paso con alguien del local, con toda esta conversación para que no tengas que repetir nada. <i>(En la demo no se envía.)</i>';
    }
    // Temperatura: "0 grados", "-5 °C", "bajo cero"
    const t = q.match(/(-|menos\s*)?(\d{1,2})\s*(°|grados|c\b)/);
    if (t || has('bajo cero', 'frio', 'abriga', 'temperatura')) {
      const temp = t ? (t[1] ? -t[2] : +t[2]) : has('bajo cero') ? -5 : 0;
      const b = p && p.confort !== undefined ? p : bolsaPara(temp);
      const best = bolsaPara(temp);
      const txt = b.confort <= temp
        ? `Sí: ${plink(b)} tiene confort ${grados(b.confort)}, así que con ${grados(temp)} dormís bien.`
        : best.confort <= temp
          ? `${plink(b)} tiene confort ${grados(b.confort)}: con ${grados(temp)} vas a pasar frío. Te conviene ${plink(best)}.`
          : `Con ${grados(temp)} ni la más abrigada alcanza sola: ${plink(best)} tiene confort ${grados(best.confort)}. Dormí con ropa térmica y gorro adentro de la bolsa.`;
      return `${txt} Sumale un aislante: sin él, el frío del suelo pasa igual. Para armar todo el equipo usá <a href="index.html#salida">Armá tu salida</a>.`;
    }
    if (has('lluvia', 'llueve', 'viento', 'zonda', 'nieve', 'impermeable', 'agua')) {
      const c = p && p.categoria === 'carpas' ? p : byId('carpa-aconcagua');
      const mm = c.specs.find(([k]) => k === 'Lluvia')[1];
      return c.estaciones === 4
        ? `${plink(c)} aguanta ${mm} de columna de agua y tiene varillas de aluminio y faldones: está hecha para el zonda y la nieve.`
        : `${plink(c)} aguanta ${mm} de columna de agua y viento moderado: sobra para una tormenta de verano. Para viento fuerte o nieve, mirá la ${plink(byId('carpa-aconcagua'))}.`;
    }
    if (has('pesa', 'peso', 'liviana', 'liviano', 'cuanto carga')) {
      if (p) return `${plink(p)} pesa ${kg(p.peso)}. Si vas caminando, en <a href="index.html#salida">Armá tu salida</a> te calculo cuánto carga cada uno.`;
      return 'Lo más liviano que tenemos es la ' + plink(byId('carpa-lihue')) + ' (1,1 kg). En <a href="index.html#salida">Armá tu salida</a> elegís "Caminando" y te digo cuánto carga cada uno.';
    }
    const per = q.match(/(\d)\s*personas?/);
    if (per || has('somos', 'para dos', 'para tres', 'familia')) {
      const n = per ? +per[1] : has('tres') ? 3 : 2;
      const c = n === 1 ? byId('carpa-lihue') : n === 2 ? byId('carpa-aconcagua') : byId('carpa-uspallata');
      return `Para ${n} ${n === 1 ? 'persona' : 'personas'} te recomiendo ${plink(c)}${n > 3 ? ' (dos carpas)' : ''}. ¿Van con auto o caminando? En <a href="index.html#salida">Armá tu salida</a> te armo todo el equipo.`;
    }
    if (has('stock', 'hay ', 'tenes', 'tienen', 'queda', 'disponible', 'largo', 'espalda')) {
      if (!p) return '¿De qué producto? Por ejemplo: "¿tenés la bolsa Tupungato larga?" o "¿hay carpa Aconcagua?".';
      const con = Object.entries(p.opciones).filter(([, n]) => n);
      if (!con.length) return `${plink(p)} está sin stock por ahora.`;
      return unica(p)
        ? `¡Sí! De ${plink(p)} quedan ${con[0][1]}. <a href="producto.html?id=${p.id}">Entrá acá</a> y pagás en la tienda.`
        : `De ${plink(p)}: ${Object.entries(p.opciones).map(([o, n]) => (n ? `${o}, quedan ${n}` : `${o}, no nos queda`)).join('. ')}.`;
    }
    if (has('envio', 'envian', 'llega', 'demora', 'tarda', 'correo', 'moto', 'retiro', 'retirar', 'local')) {
      return `Enviamos a todo el país por correo (3 a 6 días hábiles); en Mendoza llega en el día o retirás gratis en el local. El envío es gratis desde ${money(T.envioGratisDesde)}. En cada producto podés calcularlo con tu código postal.`;
    }
    if (has('pago', 'pagar', 'cuota', 'tarjeta', 'transferencia', 'mercado', 'efectivo', 'debito', 'credito')) {
      return `Podés pagar con Mercado Pago, tarjeta de crédito en ${T.cuotasSinInteres} cuotas sin interés, débito o transferencia con 10% off. Todo se paga en la tienda al finalizar la compra.`;
    }
    if (has('alquil', 'probar', 'armar', 'como se arma')) {
      return 'No alquilamos, pero en el local de Mendoza tenemos las carpas armadas para que te metas adentro y las bolsas para probar. Y cualquier carpa la armamos con vos antes de que te la lleves.';
    }
    if (has('cambio', 'devol', 'no me sirve', 'cambiar', 'garantia')) {
      return 'Tenés 30 días para cambiarlo si no lo usaste. Las carpas tienen 2 años de garantía en varillas y costuras.';
    }
    if (has('precio', 'cuanto sale', 'cuanto cuesta', 'vale') && p) {
      return `${plink(p)} sale ${money(p.precio)}: ${T.cuotasSinInteres} cuotas sin interés de ${money(p.precio / T.cuotasSinInteres)} o ${money(p.precio * (1 - T.descuentoTransferencia))} por transferencia.`;
    }
    if (has('oferta', 'descuento', 'promo', 'sale')) {
      const of = T.productos.filter((x) => x.precioAnterior);
      return `Ahora están en oferta: ${of.map(plink).join(', ')}. <a href="index.html?cat=ofertas#tienda">Ver todas las ofertas</a>.`;
    }
    if (has('montana', 'sirve', 'cerro', 'trekking', 'travesia') && p) {
      return `${plink(p)}: ${esc(p.descripcion)} Si me contás cuántas noches y qué temperatura esperás, te digo si te alcanza.`;
    }
    if (has('comprar', 'quiero', 'lo llevo', 'me lo llevo') && p) {
      return `¡Buenísimo! Entrá a ${plink(p)} y tocá "Agregar al carrito": pagás ahí mismo, sin esperar a nadie.`;
    }
    if (has('hola', 'buenas', 'buen dia', 'buenas tardes')) {
      return '¡Hola! ¿A dónde vas? Contame cuántos son y qué temperatura esperás, y te digo qué equipo llevar.';
    }
    if (has('gracias', 'genial', 'perfecto')) return '¡De nada! Que tengas buena salida.';
    return 'Esa prefiero pasársela al equipo del local para no responderte cualquier cosa: le llega tu consulta con todo el contexto. <i>(En la demo no se envía.)</i>';
  };

  const push = (who, html) => {
    const li = document.createElement('li');
    li.className = `msg msg--${who}`;
    li.innerHTML = html;
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };
  const ask = (text) => {
    if (!text.trim()) return;
    push('me', esc(text));
    const typing = push('bot', '<span class="typing"><i></i><i></i><i></i></span>');
    setTimeout(() => { typing.innerHTML = reply(text); log.scrollTop = log.scrollHeight; }, 650);
  };
  const quickReplies = () => {
    const base = current
      ? [current.confort !== undefined ? '¿Me sirve para 0 °C?' : '¿Cuánto pesa?', '¿La carpa aguanta viento?', '¿Hay stock?', '¿Cuánto sale el envío?']
      : ['¿Qué bolsa llevo para 0 °C?', '¿La carpa aguanta viento?', 'Somos 3 personas', '¿Cuánto sale el envío?'];
    quick.innerHTML = base.map((q) => `<button type="button" class="chip chip--sm">${esc(q)}</button>`).join('');
  };
  quick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });

  function openChat() {
    setPanel(chat, true);
    if (!started) {
      started = true;
      push('bot', current
        ? `¡Hola! Soy el asistente de Cumbre. ¿Dudas con ${plink(current)}? Preguntame por temperatura, peso, stock o envíos.`
        : '¡Hola! Soy el asistente de Cumbre. Contame a dónde vas y te ayudo a elegir carpa, bolsa y lo que haga falta.');
      quickReplies();
    }
    setTimeout(() => $('[data-chat-form] input').focus(), 250);
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-open-chat]')) openChat(); });
  $('[data-close-chat]').addEventListener('click', () => setPanel(chat, false));
  $('[data-chat-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.q;
    ask(input.value);
    input.value = '';
  });
})();
