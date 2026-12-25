// La página: inicio, mapa de cada tema y pantalla de lección.
// No sabe nada de ningún tema en particular; eso vive en js/temas/.
(function () {
  const TEMARIO = window.TEMARIO;
  const JUEGOS = window.JUEGOS;
  const D = window.Dibujo;
  const Repaso = window.Repaso;
  const HOJAS = window.HOJAS;
  const TEMAS = TEMARIO.flatMap((e) => e.temas);
  const TITULO = document.title;
  const DT = 1 / 240;
  const $ = (id) => document.getElementById(id);
  const lienzo = $('escena');

  function hoy() {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  }

  // Progreso: se guarda solo en este navegador. Si no se puede, la página funciona igual.
  const CLAVE = 'pelota-lecciones';
  let progreso = {};
  try { progreso = Repaso.leer(JSON.parse(localStorage.getItem(CLAVE)), hoy()); } catch { /* sin progreso guardado */ }
  const estaHecha = (tema, n) => Boolean(progreso[`${tema.id}/${n}`]);
  function marcarHecha(tema, n, esRepaso) {
    progreso = Repaso.registrar(progreso, `${tema.id}/${n}`, hoy(), esRepaso);
    try { localStorage.setItem(CLAVE, JSON.stringify(progreso)); } catch { /* seguir sin guardar */ }
  }

  function crear(etiqueta, texto, clase) {
    const el = document.createElement(etiqueta);
    if (texto !== undefined) el.textContent = texto;
    if (clase) el.className = clase;
    return el;
  }

  // Inicio: una regla larga. Cada marca es un tema. ----------------------
  function dibujarInicio() {
    // Un solo repaso a la vez, y solo si ya pasó al menos un día.
    const retos = Object.keys(JUEGOS).map((id) => `${id}/${JUEGOS[id].lecciones.length - 1}`);
    const toca = Repaso.pendiente(progreso, retos, hoy())?.split('/')[0];
    $('repaso').hidden = !toca;
    if (toca) {
      $('repaso').href = `#${toca}/repaso`;
      $('repaso').textContent = `¿Todavía te sale? ${TEMAS.find((t) => t.id === toca).nombre}`;
    }
    // Quien ya empezó sigue donde se quedó.
    const jugables = TEMAS.filter((t) => t.listo);
    const abierto = jugables.find((t) => t.lecciones.some((_, k) => estaHecha(t, k)) && t.lecciones.some((_, k) => !estaHecha(t, k)));
    const k = abierto ? abierto.lecciones.findIndex((_, i) => !estaHecha(abierto, i)) : 0;
    $('empezar').href = abierto ? `#${abierto.id}/${k + 1}` : '#regla';
    $('empezar').textContent = abierto ? `Seguir con ${abierto.lecciones[k][0]}` : 'Empezar por la regla';
    $('cuantos').textContent = `${TEMAS.length} temas, del primero al último. Los ${jugables.length} marcados se juegan; de los demás puedes ver el plan.`;
    let n = 0;
    $('temas').replaceChildren(...TEMARIO.map((e) => {
      const seccion = crear('section');
      const lista = crear('ol');
      lista.start = n + 1;
      lista.append(...e.temas.map((t) => {
        n += 1;
        const li = crear('li');
        const a = crear('a');
        a.href = `#${t.id}`;
        a.append(crear('i', n), crear('span', t.nombre));
        if (t.listo) {
          const van = t.lecciones.filter((_, k) => estaHecha(t, k)).length;
          a.className = 'listo';
          a.append(crear('b', van === t.lecciones.length ? 'Hecho' : van ? `${van} de ${t.lecciones.length}` : 'Jugar'));
          if (van === t.lecciones.length) a.classList.add('completo');
        }
        li.append(a);
        return li;
      }));
      seccion.append(crear('h3', e.etapa), lista);
      return seccion;
    }));
  }

  // Las escenas de verdad, detenidas en un momento que da curiosidad.
  const MOMENTOS = {
    regla: [2],
    angulos: [5, (p) => { p.cambiar('angulo', 58); p.boton(); return 0.5; }],
    distancia: [3, (p) => { p.s.giro = 24; return 0.3; }],
    filtros: [3, (p) => { p.boton(); return 6; }],
    servo: [3, (p) => { p.boton(); return 0.32; }],
    pid: [5, (p) => { p.boton(); return 2.2; }],
  };
  function dibujarJuegos() {
    const jugables = TEMAS.filter((t) => t.listo);
    if (!$('juegos').children.length) {
      $('juegos').append(...jugables.map((t) => {
        const a = crear('a');
        a.href = `#${t.id}`;
        const lienzo = crear('canvas');
        lienzo.setAttribute('aria-hidden', 'true');
        a.append(lienzo, crear('b', t.nombre), crear('small'), crear('span', t.pregunta));
        return a;
      }));
    }
    jugables.forEach((t, i) => {
      const a = $('juegos').children[i];
      const van = t.lecciones.filter((_, k) => estaHecha(t, k)).length;
      a.querySelector('small').textContent = van ? `${van} de ${t.lecciones.length}` : '';
      const lienzo = a.firstChild;
      const [w, h] = [lienzo.clientWidth, lienzo.clientHeight];
      if (!w || lienzo.dataset.ancho === String(w)) return;
      lienzo.dataset.ancho = w;
      const escala = window.devicePixelRatio || 1;
      lienzo.width = Math.round(w * escala);
      lienzo.height = Math.round(h * escala);
      const juego = JUEGOS[t.id];
      const [n, preparar] = MOMENTOS[t.id];
      const p = window.Motor.abrirPartida(juego, n);
      const segundos = preparar?.(p) || 0;
      for (let q = 0; q < segundos / DT; q++) { p.avanzar(DT); if (q % 4 === 0) p.revisar(); }
      const c = lienzo.getContext('2d');
      c.scale(escala, escala);
      juego.dibujar(c, p.s, juego.medidas(w, h, p.s), p);
    });
  }
  window.addEventListener('resize', () => { if (!$('inicio').hidden) dibujarJuegos(); });

  // Tema: el rastro de la pelota, que se calma lección por lección. ------
  function dibujarTema(tema) {
    const xs = [14, 84, 24, 72, 38, 50];
    const ys = xs.map((_, n) => 100 * (n + 0.5));
    let camino = `M${xs[0]} ${ys[0]}`;
    for (let n = 1; n < xs.length; n++) {
      const medio = (ys[n - 1] + ys[n]) / 2;
      camino += ` C${xs[n - 1]} ${medio} ${xs[n]} ${medio} ${xs[n]} ${ys[n]}`;
    }
    $('rastro').setAttribute('d', camino);
    $('pregunta').textContent = tema.pregunta;
    $('a-hoja').hidden = !HOJAS[tema.id];
    $('a-hoja').href = `#${tema.id}/hoja`;
    $('aviso').textContent = tema.listo ? '' : 'Todavía no se puede jugar. Este es el plan.';
    $('mapa').classList.toggle('en-plan', !tema.listo);
    const siguiente = tema.listo ? tema.lecciones.findIndex((_, n) => !estaHecha(tema, n)) : -1;
    $('lista').replaceChildren(...tema.lecciones.map(([nombre], n) => {
      const li = crear('li');
      const a = crear(tema.listo ? 'a' : 'div', undefined, 'parada');
      const hecha = tema.listo && estaHecha(tema, n);
      if (tema.listo) a.href = `#${tema.id}/${n + 1}`;
      a.style.setProperty('--x', `${xs[n]}%`);
      a.style.setProperty('--y', `${ys[n] / 6}%`);
      if (xs[n] > 50) a.classList.add('izquierda');
      if (hecha) { a.classList.add('hecha'); a.setAttribute('aria-label', `${nombre}, hecha`); }
      if (n === siguiente) { a.classList.add('sigue'); a.setAttribute('aria-current', 'step'); }
      a.append(crear('i', hecha ? '✓' : n + 1), crear('span', nombre));
      li.append(a);
      return li;
    }));
  }

  // Hoja: lo mismo, con cosas reales. -----------------------------------
  function dibujarHoja(tema) {
    const h = HOJAS[tema.id];
    const fila = (celdas, tipo) => { const tr = crear('tr'); tr.append(...celdas.map((x) => crear(tipo, x))); return tr; };
    $('a-tema').href = `#${tema.id}`;
    $('hoja-titulo').textContent = h.titulo;
    $('hoja-cosas').textContent = `${h.necesitas.map((x, k) => (k ? x[0].toLowerCase() + x.slice(1) : x)).join(', ')}.`;
    $('hoja-pasos').replaceChildren(...h.pasos.map((x) => crear('li', x)));
    $('hoja-columnas').replaceChildren(fila(h.columnas, 'th'));
    $('hoja-filas').replaceChildren(...Array.from({ length: h.filas }, () => fila(h.columnas.map(() => ''), 'td')));
    $('hoja-piensa').textContent = h.piensa;
  }
  $('imprimir').addEventListener('click', () => window.print());

  // Lección --------------------------------------------------------------
  let tema = null;
  let juego = null;
  let partida = null; // null: no hay lección abierta
  let mano = null;    // { asa, id, x, y } o { asa, tecla: true }
  let campos = {};    // deslizadores de la lección
  let alturaInicio = 0; // para volver a la regla en el mismo lugar

  function crearCampos() {
    campos = Object.fromEntries(Object.entries(juego.controles).map(([k, x]) => {
      const etiqueta = crear('label', x.texto);
      const entrada = crear('input');
      const numero = x.unidad === undefined ? null : crear('output');
      Object.assign(entrada, { type: 'range', min: x.min, max: x.max, step: x.step });
      entrada.value = partida.valor[k];
      const mostrar = () => {
        if (!numero) return;
        numero.textContent = `${entrada.value}${x.unidad}`;
        entrada.setAttribute('aria-valuetext', numero.textContent);
      };
      entrada.addEventListener('input', () => { partida.cambiar(k, Number(entrada.value)); mostrar(); });
      mostrar();
      etiqueta.append(entrada);
      if (numero) etiqueta.append(numero);
      return [k, { etiqueta, entrada }];
    }));
    $('campos').replaceChildren(...Object.values(campos).map((x) => x.etiqueta));
  }

  function escribir() {
    const { frase, detalle } = partida.textos();
    if ($('frase').textContent !== frase) $('frase').textContent = frase;
    if ($('detalle').textContent !== detalle) $('detalle').textContent = detalle;
  }

  function mostrarPaso() {
    const { paso, leccion, n, repaso } = partida;
    const controles = paso.controles || [];
    const boton = paso.final ? (repaso ? 'Volver a los temas' : n + 1 < juego.lecciones.length ? 'Siguiente' : 'Ver lecciones') : paso.boton;
    for (const [k, { etiqueta }] of Object.entries(campos)) etiqueta.hidden = !controles.includes(k);
    $('seguir').textContent = boton || '';
    $('seguir').hidden = !boton;
    $('repetir').hidden = !juego.repetir || leccion.aMano || !controles.length;
    $('repetir').textContent = juego.repetir?.texto || '';
    $('leccion').classList.toggle('sin-panel', !boton && !controles.length);
    if (paso.final) marcarHecha(tema, n, repaso);
    escribir();
  }

  function abrir() {
    // #  inicio    #regla  mapa de un tema    #pid/3  lección    #pid/hoja    #pid/repaso
    const [id, parte] = location.hash.slice(1).split('/');
    const deInicio = !$('inicio').hidden;
    if (deInicio) alturaInicio = window.scrollY;
    tema = TEMAS.find((t) => t.id === id) || null;
    juego = (tema?.listo && JUEGOS[id]) || null;
    const repaso = parte === 'repaso' && Boolean(juego);
    const n = repaso ? juego.lecciones.length - 1 : Number(parte) - 1;
    const enHoja = parte === 'hoja' && Boolean(tema && HOJAS[id]);
    partida = null;
    mano = null;
    const enLeccion = Boolean(juego?.lecciones[n]);
    $('inicio').hidden = Boolean(tema);
    $('mapa').hidden = !tema || enLeccion || enHoja;
    $('hoja').hidden = !enHoja;
    $('leccion').hidden = !enLeccion;
    if (!tema) { dibujarInicio(); dibujarJuegos(); }
    window.scrollTo(0, tema ? 0 : alturaInicio);
    if (!tema) { document.title = TITULO; return; }
    if (enHoja) {
      dibujarHoja(tema);
      document.title = `${HOJAS[id].titulo} | ${TITULO}`;
      return;
    }
    if (!enLeccion) {
      document.title = `${tema.nombre} | ${TITULO}`;
      dibujarTema(tema);
      return;
    }
    partida = window.Motor.abrirPartida(juego, n, { repaso });
    document.title = `${partida.leccion.nombre} | ${TITULO}`;
    $('a-lecciones').href = `#${tema.id}`;
    lienzo.setAttribute('aria-label', juego.aria);
    crearCampos();
    partida.alEntrar = mostrarPaso;
    mostrarPaso();
  }

  const medidas = () => juego.medidas(lienzo.clientWidth, lienzo.clientHeight, partida.s);
  const asas = () => juego.asas(partida.s, medidas(), partida);

  function dibujar() {
    const m = medidas();
    const escala = window.devicePixelRatio || 1;
    if (lienzo.width !== Math.round(m.w * escala) || lienzo.height !== Math.round(m.h * escala)) {
      lienzo.width = Math.round(m.w * escala);
      lienzo.height = Math.round(m.h * escala);
    }
    const c = lienzo.getContext('2d');
    c.setTransform(escala, 0, 0, escala, 0, 0);
    c.clearRect(0, 0, m.w, m.h);
    juego.dibujar(c, partida.s, m, partida);
    // Pista única: desaparece al primer toque.
    const faltaPredecir = partida.paso.predice && partida.s.predice === null;
    if ((!partida.tocoAlgo || faltaPredecir) && !partida.paso.final) {
      for (const a of juego.asas(partida.s, m, partida)) if (a.eje) D.pista(c, a.x, a.y, a.eje, a.separacion);
    }
  }

  let ultimo = 0;
  let acumulado = 0;
  function cuadro(ahora) {
    // Si la pestaña estuvo oculta, no se simula todo ese tiempo de golpe.
    const pasado = Math.min((ahora - ultimo) / 1000, 0.1);
    ultimo = ahora;
    requestAnimationFrame(cuadro);
    if (!partida) return;
    acumulado += pasado;
    while (acumulado >= DT) { acumulado -= DT; partida.avanzar(DT); }
    partida.revisar();
    escribir();
    dibujar();
  }

  // Manos ----------------------------------------------------------------
  function punto(ev) {
    const r = lienzo.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }
  const dentro = (a, p) => a.toca?.(p) || (a.caja && p.x >= a.caja[0] && p.x <= a.caja[2] && p.y >= a.caja[1] && p.y <= a.caja[3]) || (a.r && Math.hypot(p.x - a.x, p.y - a.y) <= a.r);

  lienzo.addEventListener('pointerdown', (ev) => {
    if (mano) return;
    const p = punto(ev);
    const asa = asas().find((a) => dentro(a, p));
    if (!asa) return;
    mano = { asa, id: ev.pointerId, ...p };
    partida.tomar(asa, p);
    lienzo.setPointerCapture(ev.pointerId);
    lienzo.style.cursor = 'grabbing';
  });
  lienzo.addEventListener('pointermove', (ev) => {
    if (!partida) return;
    const p = punto(ev);
    if (!mano) { lienzo.style.cursor = asas().some((a) => dentro(a, p)) ? 'grab' : 'default'; return; }
    if (ev.pointerId === mano.id) mano.asa.mover(p, { x: p.x - mano.x, y: p.y - mano.y });
  });
  function soltar() {
    if (!mano) return;
    const { asa } = mano;
    mano = null;
    partida.soltar(asa);
    lienzo.style.cursor = 'default';
  }
  const soltarPuntero = (ev) => { if (mano?.id === ev.pointerId) soltar(); };
  lienzo.addEventListener('pointerup', soltarPuntero);
  lienzo.addEventListener('pointercancel', soltarPuntero);

  const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  window.addEventListener('keydown', (ev) => {
    const flecha = FLECHAS[ev.key];
    if (!partida || !flecha || ev.target.matches?.('input')) return;
    if (!mano) {
      const asa = asas()[0];
      if (!asa) return;
      mano = { asa, tecla: true };
      partida.tomar(asa);
    }
    ev.preventDefault();
    if (mano.tecla) mano.asa.tecla(...flecha);
  });
  window.addEventListener('keyup', (ev) => { if (FLECHAS[ev.key] && mano?.tecla) soltar(); });
  window.addEventListener('blur', () => { if (mano?.tecla) soltar(); });

  $('seguir').addEventListener('click', () => {
    if (partida.paso.final) {
      location.hash = partida.repaso ? '#' : partida.n + 1 < juego.lecciones.length ? `#${tema.id}/${partida.n + 2}` : `#${tema.id}`;
      return;
    }
    partida.boton();
    // Si el botón desaparece, el foco pasa a lo que sigue.
    if ($('seguir').hidden) {
      const campo = Object.values(campos).find((x) => !x.etiqueta.hidden);
      (campo?.entrada || lienzo).focus({ preventScroll: true, focusVisible: false });
    }
  });
  $('repetir').addEventListener('click', () => juego.repetir.accion(partida.s));

  // Sin internet: solo funciona en la web; con doble clic no hace falta.
  if (location.protocol.startsWith('http')) navigator.serviceWorker?.register('sw.js').catch(() => {});

  window.Portada.montar($('armar'), $('etapa').querySelector('b'), $('etapa').querySelector('span'));
  // Los números de la regla real, los que quepan en pantallas grandes.
  $('marcas').append(...Array.from({ length: 70 }, (_, i) => { const n = crear('span', i); n.style.left = `${i}cm`; return n; }));

  window.addEventListener('hashchange', abrir);
  abrir();
  requestAnimationFrame((t) => { ultimo = t; cuadro(t); });
})();
