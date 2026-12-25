// Tema: Control PID. Arriba, el contenido de las lecciones; abajo, su escena.
(function (raiz) {
  const D = raiz.Dibujo || require('../dibujo.js');
  const F = raiz.Fisica || require('../fisica.js');
  const { COLOR, limitar } = D;
  const { CONFIG } = F;
  const SOLTAR = 'Soltar la pelota';

  const LECCIONES = [
    {
      nombre: 'A mano',
      aMano: true,
      pasos: {
        inicio: {
          frase: 'Lleva la pelota a la marca',
          ayuda: { tras: 6, texto: 'Arrastra la regla', si: (c) => !c.toco },
          cuando: [[(c) => c.estado.logrado, 'logrado'], [(c) => c.toco && c.t > 25, 'dificil']],
        },
        dificil: {
          frase: 'Cuesta frenarla, ¿verdad?',
          final: true,
          cuando: [[(c) => c.estado.logrado, 'logrado']],
        },
        logrado: { frase: '¡Ahí se queda!', final: true },
      },
    },
    {
      nombre: 'Fuerza',
      valores: { p: 1 },
      pasos: {
        inicio: { frase: '¿Dónde se detendrá la pelota?', detalle: 'La regla se mueve sola. Pon tu marca.', predice: true, boton: SOLTAR, sigue: 'prueba' },
        prueba: {
          frase: 'Cambia la fuerza',
          controles: ['p'],
          cuando: [[(c) => c.t > (c.toco ? 8 : 14), 'falla']],
        },
        falla: { frase: 'Siempre se pasa', detalle: 'No se detiene en ningún lado. Necesita un freno.', controles: ['p'], final: true },
      },
    },
    {
      nombre: 'Freno',
      valores: { p: 1.5, d: 0 },
      pasos: {
        inicio: { frase: 'Ahora tienes un freno', boton: SOLTAR, sigue: 'prueba' },
        prueba: {
          frase: 'Sube el freno',
          controles: ['d'],
          cuando: [[(c) => c.estado.logrado && c.valor.d > 0, 'logrado']],
        },
        logrado: { frase: '¡Se detuvo sola!', detalle: 'Arrástrala lejos y mira cómo vuelve.', controles: ['p', 'd'], final: true },
      },
    },
    {
      nombre: 'Memoria',
      mundo: { mesa: 5 },
      valores: { p: 1, i: 0, d: 0.4 },
      pasos: {
        inicio: { frase: '¿Dónde se detendrá ahora?', detalle: 'La mesa está chueca. Pon tu marca.', predice: true, boton: SOLTAR, sigue: 'prueba' },
        prueba: { frase: '¿Llegará a la zona blanca?', cuando: [[(c) => c.t > 4, 'falla']] },
        falla: {
          frase: 'Se detiene fuera',
          detalle: ({ s }) => {
            if (s.predice === null) return 'Dale memoria para que note el error.';
            const d = Math.round(Math.abs(s.paro - s.predice));
            return d <= 1 ? '¡Donde dijiste! Ahora dale memoria.' : `Paró a ${d} cm de tu marca. Dale memoria.`;
          },
          controles: ['i'],
          cuando: [[(c) => c.estado.logrado && c.valor.i > 0, 'logrado']],
        },
        logrado: { frase: '¡Lo corrigió!', detalle: 'La memoria suma el error hasta que desaparece.', controles: ['i'], final: true },
      },
    },
    {
      nombre: 'Sensor lento',
      mundo: { retraso: 0.15 },
      valores: { p: 2, d: 0.4 },
      pasos: {
        inicio: { frase: 'El robot ve tarde', detalle: 'La sombra es donde cree que está la pelota.', boton: SOLTAR, sigue: 'prueba' },
        prueba: {
          frase: '¿Puedes calmarla?',
          controles: ['p'],
          ayuda: { tras: 12, texto: 'Prueba con menos fuerza.' },
          cuando: [[(c) => c.estado.logrado, 'logrado']],
        },
        logrado: { frase: '¡La calmaste!', detalle: 'Si ves tarde, conviene moverse con suavidad.', controles: ['p'], final: true },
      },
    },
    {
      nombre: 'Reto final',
      mundo: { mesa: 4, retraso: 0.1 },
      valores: { p: 3, i: 0, d: 0 },
      marcas: [28, 10, 33],
      repaso: { mundo: { mesa: -5, retraso: 0.1 }, marcas: [30, 14, 24] },
      pasos: {
        inicio: { frase: 'Mesa chueca y sensor lento', detalle: 'Alcanza tres marcas.', boton: SOLTAR, sigue: 'prueba' },
        prueba: {
          frase: (c) => (c.faltan === 1 ? 'Falta 1 marca' : `Faltan ${c.faltan} marcas`),
          controles: ['p', 'i', 'd'],
          ayuda: { tras: 20, texto: 'Baja la fuerza, sube el freno y agrega memoria.' },
          cuando: [[(c) => c.faltan === 0, 'logrado']],
        },
        logrado: { frase: 'Ya sabes usar un PID', detalle: 'Fuerza (P), memoria (I) y freno (D).', controles: ['p', 'i', 'd'], final: true },
      },
    },
  ];

  // Escena ---------------------------------------------------------------
  const SEGUNDOS_RASTRO = 6;

  function colocar(s) {
    const { marcas, mundo } = s.leccion;
    const meta = marcas ? marcas[Math.min(marcas.length - s.faltan, marcas.length - 1)] : CONFIG.meta;
    s.estado = F.crearEstado({ ...mundo, meta });
  }

  function crear(leccion) {
    // sujeta: la pelota no rueda, espera o la tiene la persona.
    const s = { leccion, faltan: leccion.marcas?.length || 0, sujeta: !leccion.aMano, angulo: 0, flecha: 0, rastro: [], reloj: 0, pin: CONFIG.inicio + 5, predice: null, paro: 0 };
    colocar(s);
    return s;
  }

  function tick(s, dt, valor, partida) {
    const { aMano, marcas } = s.leccion;
    const e = s.estado;
    const pedido = aMano ? s.angulo + s.flecha * CONFIG.anguloMano * 0.6 : F.controlar(e, valor);
    F.avanzar(e, pedido, { sujeta: s.sujeta, friccion: aMano ? CONFIG.friccionMano : CONFIG.friccion });
    s.reloj += dt;
    if (!aMano) {
      s.rastro.unshift([s.reloj, e.x]);
      while (s.reloj - s.rastro[s.rastro.length - 1][0] > SEGUNDOS_RASTRO) s.rastro.pop();
    }
    if (s.faltan > 0 && e.dentro > CONFIG.tiempoQuieta + 0.5) {
      s.faltan -= 1;
      if (s.faltan > 0) {
        Object.assign(e, { meta: marcas[marcas.length - s.faltan], dentro: 0, logrado: false });
        partida.t = 0;
      }
    }
  }

  function medidas(w, h) {
    const largo = Math.min(w * 0.86, 920);
    const cm = largo / CONFIG.largo;
    return { w, h, largo, cm, cx: w / 2, cy: Math.max(h * 0.36, 70), alto: limitar(cm * 1.9, 20, 40), radio: limitar(cm * 1.25, 14, 28) };
  }

  function centro(s, m, posicion = s.estado.x) {
    const a = (s.estado.angulo + s.estado.mesa) * D.RAD;
    const x = (posicion - CONFIG.largo / 2) * m.cm;
    return { x: m.cx + x * Math.cos(a) + m.radio * Math.sin(a), y: m.cy + x * Math.sin(a) - m.radio * Math.cos(a) };
  }

  // Pasa un punto de la pantalla a la regla inclinada: x en cm, y en píxeles bajo su borde.
  function enRegla(s, m, p) {
    const a = (s.estado.angulo + s.estado.mesa) * D.RAD;
    const dx = p.x - m.cx;
    const dy = p.y - m.cy;
    return { x: (dx * Math.cos(a) + dy * Math.sin(a)) / m.cm + CONFIG.largo / 2, y: dy * Math.cos(a) - dx * Math.sin(a) };
  }

  function asaPrediccion(s, m) {
    const a = (s.estado.angulo + s.estado.mesa) * D.RAD;
    const x = (s.pin - CONFIG.largo / 2) * m.cm;
    const y = m.alto + D.ALFILER;
    const poner = (cm) => { s.pin = s.predice = limitar(cm, 0, CONFIG.largo); };
    const en = (p) => poner(enRegla(s, m, p).x);
    return {
      x: m.cx + x * Math.cos(a) - y * Math.sin(a), y: m.cy + x * Math.sin(a) + y * Math.cos(a), eje: 'x', separacion: 22,
      toca: (p) => { const { y: bajo } = enRegla(s, m, p); return bajo >= 0 && bajo <= y + 40; },
      tomar: (p) => { if (p) en(p); }, mover: en, tecla: (dx) => poner(s.pin + dx),
    };
  }

  function asas(s, m, partida) {
    if (s.leccion.aMano) {
      return [{
        x: m.cx + m.largo / 2, y: m.cy + m.alto / 2, caja: [0, 0, m.w, m.h], eje: 'y', separacion: m.alto / 2 + 10,
        // 70 px de arrastre dan la inclinación completa, igual en celular y computadora.
        mover: (p, d) => { s.angulo = limitar((d.y / 70) * (p.x - d.x >= m.cx ? 1 : -1), -1, 1) * CONFIG.anguloMano; },
        tecla: (dx) => { s.flecha = dx; },
        soltar: () => { s.angulo = 0; s.flecha = 0; },
      }];
    }
    const e = s.estado;
    const poner = (x) => { e.x = limitar(x, 0, CONFIG.largo); };
    return [...(partida.paso.predice ? [asaPrediccion(s, m)] : []), {
      ...centro(s, m), r: Math.max(m.radio * 1.6, 30),
      tomar: () => { s.sujeta = true; e.logrado = false; },
      mover: (p) => poner((p.x - m.cx) / m.cm + CONFIG.largo / 2),
      tecla: (dx) => poner(e.x + dx),
      soltar: () => { s.sujeta = false; return 'sigue'; },
    }];
  }

  function dibujar(c, s, m, partida) {
    const e = s.estado;
    const px = (x) => (x - CONFIG.largo / 2) * m.cm;
    const quieta = e.dentro >= CONFIG.tiempoQuieta;

    // La mesa solo se dibuja cuando está chueca.
    if (e.mesa) {
      c.save();
      c.translate(m.cx, m.cy + m.alto * 0.68);
      c.rotate(e.mesa * D.RAD);
      c.fillStyle = COLOR.tinta;
      const pata = m.alto * 2.6;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(m.alto * 0.7, pata);
      c.lineTo(-m.alto * 0.7, pata);
      c.fill();
      c.fillRect(-m.largo * 0.3, pata, m.largo * 0.6, m.alto * 0.3);
      c.restore();
    }

    // El rastro cae desde la pelota: la misma posición de la regla, hacia el pasado.
    if (!s.leccion.aMano) {
      const y0 = m.cy + m.alto;
      c.fillStyle = COLOR.claro;
      c.fillRect(m.cx + px(e.meta - CONFIG.tolerancia), y0, CONFIG.tolerancia * 2 * m.cm, m.h - y0);
      D.linea(c, s.rastro.filter((_, i) => i % 4 === 0).map(([t, x]) => [m.cx + px(x), y0 + ((s.reloj - t) / SEGUNDOS_RASTRO) * (m.h - y0)]), { color: COLOR.rojo, ancho: 4 });
    }

    c.save();
    c.translate(m.cx, m.cy);
    c.rotate((e.angulo + e.mesa) * D.RAD);
    c.fillStyle = COLOR.regla;
    c.fillRect(-m.largo / 2 - m.radio, 0, m.largo + m.radio * 2, m.alto);
    c.fillStyle = quieta ? COLOR.verde : COLOR.blanco;
    c.fillRect(px(e.meta - CONFIG.tolerancia), 0, CONFIG.tolerancia * 2 * m.cm, m.alto);
    c.strokeStyle = COLOR.tinta;
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i <= CONFIG.largo; i++) {
      c.moveTo(px(i), 0);
      c.lineTo(px(i), m.alto * (i % 5 ? 0.22 : 0.42));
    }
    c.stroke();
    D.circulo(c, 0, m.alto * 0.68, m.alto * 0.16, COLOR.tinta);
    if (partida.paso.predice || s.predice !== null) D.prediccion(c, px(s.pin), m.alto, 1);
    c.restore();

    // Sombra: donde el robot cree que está la pelota.
    if (e.retraso) {
      const b = centro(s, m, F.mirar(e).x);
      D.circulo(c, b.x, b.y, m.radio, COLOR.sombra);
    }
    const b = centro(s, m);
    D.circulo(c, b.x, b.y, m.radio, COLOR.rojo);
    // La raya gira para que se note que rueda.
    const giro = (e.x * m.cm) / m.radio;
    c.strokeStyle = COLOR.blanco;
    c.lineWidth = m.radio * 0.2;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(b.x, b.y, m.radio * 0.55, giro - 0.8, giro + 0.8);
    c.stroke();
    // Anillo: cuánto falta para que cuente como quieta.
    if (e.dentro > 0.15) {
      c.strokeStyle = quieta ? COLOR.verde : COLOR.tinta;
      c.lineWidth = 5;
      c.beginPath();
      c.arc(b.x, b.y, m.radio + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, e.dentro / CONFIG.tiempoQuieta));
      c.stroke();
    }
  }

  const juego = {
    aria: 'Una pelota sobre una regla que se inclina. Hay una marca donde debe quedarse.',
    lecciones: LECCIONES,
    controles: {
      p: { texto: 'Fuerza', min: 0.5, max: 3, step: 0.1 },
      i: { texto: 'Memoria', min: 0, max: 2, step: 0.05 },
      d: { texto: 'Freno', min: 0, max: 1, step: 0.02 },
    },
    crear, tick, medidas, asas, dibujar,
    alPaso: (s, nombre, partida) => {
      if (nombre !== 'inicio' && !partida.sujeto) s.sujeta = false;
      if (nombre === 'falla') s.paro = s.estado.x; // para comparar con la predicción
    },
    alCambiar: (s) => { s.estado.logrado = false; s.estado.dentro = 0; },
    repetir: { texto: 'Volver a soltar', accion: (s) => { colocar(s); s.sujeta = false; } },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = juego;
  else (raiz.JUEGOS ||= {}).pid = juego;
})(typeof window !== 'undefined' ? window : globalThis);
