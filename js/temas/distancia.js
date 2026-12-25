// Tema: Distancia. Arriba, el contenido de las lecciones; abajo, su escena.
//
// Simplificaciones a propósito: el sonido se dibuja mucho más lento de lo real (el tiempo que se
// muestra sí es el real, a 34.3 cm por milésima de segundo). El límite de 2 cm, el ángulo de 15°
// y el frenado de 12 cm son valores elegidos para la lección, no medidos en un sensor.
(function (raiz) {
  const D = raiz.Dibujo || require('../dibujo.js');
  const { COLOR, limitar } = D;
  const SONIDO = 34.3;   // cm por milésima de segundo
  const CIEGO = 2;       // cm
  const ANGULO = 15;     // grados
  const ROBOT_V = 30;    // cm/s
  const FRENADO = 12;    // cm que avanza mientras frena

  const milesimas = (d) => ((2 * d) / SONIDO).toFixed(1);
  const ultima = (s) => s.ecos[s.ecos.length - 1];
  const penultima = (s) => s.ecos[s.ecos.length - 2];
  const cambio = (s) => (s.ecos.length > 1 ? ultima(s) - penultima(s) : 0);

  const LECCIONES = [
    {
      nombre: 'El eco',
      tipo: 'eco', largo: 100, d: 40, libre: [15, 95],
      pasos: {
        inicio: { frase: '¿Qué tan lejos está la pared?', boton: 'Enviar sonido', accion: 'enviar', sigue: 'viaja' },
        viaja: { frase: ({ s }) => (s.pulso?.dir < 0 ? 'Y regresa' : 'El sonido va'), cuando: [[(c) => !c.s.pulso && Math.abs(cambio(c.s)) > 8, 'logrado'], [(c) => !c.s.pulso, 'otra']] },
        otra: { frase: ({ s }) => `Tardó ${milesimas(ultima(s))} milésimas de segundo`, detalle: 'Mueve la pared y envía otro.', boton: 'Enviar sonido', accion: 'enviar', sigue: 'viaja' },
        logrado: { frase: ({ s }) => `Ahora tardó ${milesimas(ultima(s))} milésimas`, detalle: ({ s }) => (cambio(s) > 0 ? 'Más lejos, más tarda el eco.' : 'Más cerca, menos tarda el eco.'), final: true },
      },
    },
    {
      nombre: 'La mitad',
      tipo: 'mitad', largo: 130, d: 60,
      valores: { entre: 1 },
      pasos: {
        inicio: { frase: 'El robot dice 120 cm', detalle: 'La regla dice otra cosa.', boton: 'Ver el viaje', accion: 'enviar', sigue: 'viaja' },
        viaja: { frase: ({ s }) => (s.pulso?.dir < 0 ? '60 de regreso' : '60 de ida'), cuando: [[(c) => !c.s.pulso, 'corrige']] },
        corrige: { frase: 'Contó la ida y la vuelta', detalle: 'Corrige la cuenta del robot.', controles: ['entre'], cuando: [[(c) => c.valor.entre === 2 && c.t > 0.6, 'logrado']] },
        logrado: { frase: '¡Está a 60 centímetros!', detalle: 'El viaje se divide entre dos.', final: true },
      },
    },
    {
      nombre: 'Punto ciego',
      tipo: 'ciego', largo: 20, d: 12, libre: [0.5, 19],
      pasos: {
        inicio: { frase: 'Acerca la pared al robot', cuando: [[(c) => c.s.d < CIEGO && c.t > 0.3, 'loco']] },
        loco: { frase: '¡Ese número está mal!', detalle: 'Aléjala hasta que lea bien.', cuando: [[(c) => c.s.d >= CIEGO + 0.5 && !c.sujeto, 'logrado']] },
        logrado: { frase: 'Ya volvió a medir', detalle: 'Este sensor no ve a menos de 2 cm.', final: true },
      },
    },
    {
      nombre: 'De lado',
      tipo: 'lado', largo: 20, d: 12,
      pasos: {
        inicio: { frase: 'Gira la pared', cuando: [[(c) => Math.abs(c.s.giro) > ANGULO + 5, 'perdido']] },
        perdido: { frase: 'El eco ya no regresa', detalle: 'Rebota hacia otro lado. Enderézala.', cuando: [[(c) => Math.abs(c.s.giro) <= ANGULO && !c.sujeto, 'logrado']] },
        logrado: { frase: '¡Volvió el eco!', detalle: 'El sensor ve mejor de frente.', final: true },
      },
    },
    {
      nombre: 'Compara',
      tipo: 'calibrar', largo: 30, d: 15, extra: 3, libre: [5, 28],
      valores: { ajuste: 0 },
      pasos: {
        inicio: { frase: 'El robot dice 18 cm', detalle: '¿Qué dice la regla? Corrige al robot.', controles: ['ajuste'], cuando: [[(c) => c.valor.ajuste === -c.s.extra && c.t > 0.6, 'prueba']] },
        prueba: { frase: 'Ahora mueve la pared', cuando: [[(c) => c.toco && !c.sujeto && Math.abs(c.s.d - 15) > 3, 'logrado']] },
        logrado: { frase: '¡Coincide en todos lados!', detalle: 'Eso se llama calibrar.', final: true },
      },
    },
    {
      nombre: 'Reto final',
      tipo: 'frenar', largo: 80, d: 72, meta: 10, frenado: FRENADO,
      repaso: { frenado: 19 },
      valores: { frena: 10 },
      pasos: {
        inicio: {
          frase: 'Debe parar a 10 cm',
          detalle: '¿Cuándo le dices que frene?',
          controles: ['frena'], boton: 'Avanzar', accion: 'avanzar', sigue: 'anda',
        },
        anda: { frase: 'Debe parar a 10 cm', cuando: [[(c) => c.s.paro && Math.abs(hueco(c.s) - 10) <= 1.5, 'logrado'], [(c) => c.s.paro, 'otra']] },
        otra: {
          frase: ({ s }) => (s.choco ? '¡Chocó!' : `Paró a ${Math.round(hueco(s))} cm`),
          detalle: ({ s }) => (hueco(s) < 10 ? 'Avanzó mientras frenaba.' : 'Frenó demasiado pronto.'),
          controles: ['frena'], boton: 'Avanzar', accion: 'avanzar', sigue: 'anda',
        },
        logrado: { frase: '¡Justo a 10 centímetros!', detalle: 'Hay que avisar antes: frenar toma espacio.', final: true },
      },
    },
  ];

  // Escena ---------------------------------------------------------------
  // d: dónde está la pared. x: dónde está el sensor del robot. Todo en cm.
  function crear(l) {
    return { extra: 0, ...l, x: 0, v: 0, giro: 0, pulso: null, ecos: [], lee: l.d + (l.extra || 0), reloj: 0, azar: D.azar(7), anda: false, paro: false, choco: false };
  }
  const hueco = (s) => s.d - s.x;

  function tick(s, dt, valor) {
    s.reloj += dt;
    if (s.pulso) {
      const p = s.pulso;
      p.x += p.dir * dt * s.largo * 0.75;
      if (p.x >= s.d) { p.x = s.d; p.dir = -1; }
      if (p.dir < 0 && p.x <= 0) { s.pulso = null; s.ecos.push(s.d); }
    }
    if (s.anda) {
      if (!s.frenando && hueco(s) <= valor.frena) s.frenando = true;
      if (s.frenando) s.v = Math.max(0, s.v - (ROBOT_V ** 2 / (2 * s.frenado)) * dt);
      s.x += s.v * dt;
      if (hueco(s) <= 0) { s.x = s.d; s.choco = true; s.v = 0; }
      if (s.v === 0) { s.anda = false; s.paro = true; }
    }
    // La lectura cambia unas seis veces por segundo, para poder leerla.
    if (s.reloj - (s.leyo ?? -1) > 0.16) {
      s.leyo = s.reloj;
      s.lee = hueco(s) < CIEGO ? 20 + s.azar() * 180 : hueco(s) + s.extra;
      if (Math.abs(s.giro) > ANGULO) s.lee = null;
    }
  }

  function medidas(w, h, s) {
    const alto = limitar(h * 0.24, 52, 96);
    const margen = Math.min(alto, w * 0.17);
    const ancho = Math.min(w - margen - 24, 860);
    return { w, h, cm: ancho / s.largo, x0: (w - ancho - margen) / 2 + margen, piso: h * 0.7, robot: margen, alto: limitar(h * 0.15, 40, 64), pared: limitar(h * 0.36, 80, 170) };
  }

  function asas(s, m, partida) {
    const x = m.x0 + s.d * m.cm;
    if (s.tipo === 'lado') {
      const cy = m.piso - m.robot * 0.65;
      const L = m.pared * 0.5;
      const poner = (g) => { s.giro = limitar(g, -45, 45); };
      const px = x + Math.sin(s.giro * D.RAD) * L;
      const py = cy - Math.cos(s.giro * D.RAD) * L;
      return [{ x: px, y: py, r: 60, eje: 'x', separacion: 24, mover: (p) => poner(Math.atan2(p.x - x, Math.max(cy - p.y, 10)) / D.RAD), tecla: (dx) => poner(s.giro + dx * 5) }];
    }
    if (!s.libre || s.pulso || (s.tipo === 'calibrar' && partida.nombre === 'inicio') || (s.tipo === 'eco' && partida.nombre === 'inicio')) return [];
    const x0 = s.d;
    const poner = (d) => { s.d = limitar(d, ...s.libre); };
    return [{ x, y: m.piso - m.pared / 2, r: 60, caja: [x - 34, m.piso - m.pared, x + 40, m.piso], eje: 'x', separacion: 24, mover: (p, d) => poner(x0 + d.x / m.cm), tecla: (dx) => poner(s.d + dx * (s.largo > 40 ? 2 : 0.5)) }];
  }

  function dibujar(c, s, m, partida) {
    const { valor } = partida;
    const X = (cm) => m.x0 + cm * m.cm;
    const listo = partida.paso.final;
    const ojo = m.piso - m.robot * 0.65;

    D.regla(c, { x0: m.x0, y: m.piso, cm: m.cm, hasta: s.largo, alto: m.alto, borde: 6 / m.cm });
    if (s.meta) {
      c.fillStyle = listo ? COLOR.verde : COLOR.blanco;
      c.fillRect(X(s.d - s.meta) - 4, m.piso - m.pared, 8, m.pared);
      D.texto(c, `${s.meta} cm`, X(s.d - s.meta), m.piso - m.pared - 16, { tam: 18 });
    }

    // Donde el robot cree que está la pared.
    if (s.tipo === 'mitad' || s.tipo === 'calibrar') {
      const cree = s.tipo === 'mitad' ? (2 * s.d) / valor.entre : s.d + s.extra + valor.ajuste;
      const bien = Math.abs(cree - s.d) < 0.1;
      c.fillStyle = COLOR.sombra;
      if (!bien) c.fillRect(X(cree), m.piso - m.pared, 14, m.pared);
      globo(c, m, `${Math.round(cree)} cm`, X(0));
    }
    if (s.tipo === 'ciego' || s.tipo === 'lado') globo(c, m, s.lee === null ? '¿?' : `${Math.round(s.lee)} cm`, X(0));

    // Pared
    c.save();
    c.translate(X(s.d), s.tipo === 'lado' ? ojo : m.piso - m.pared / 2);
    c.rotate(s.giro * D.RAD);
    c.fillStyle = COLOR.tinta;
    c.fillRect(0, -m.pared / 2, 14, s.tipo === 'lado' ? m.pared * 0.9 : m.pared);
    c.restore();

    if (s.tipo === 'lado') {
      // El rebote sale con el doble del giro.
      const g = 2 * s.giro * D.RAD;
      const vuelve = Math.abs(s.giro) <= ANGULO;
      const L = s.d * m.cm;
      D.linea(c, [[X(0), ojo], [X(s.d), ojo], [X(s.d) - Math.cos(g) * L, ojo - Math.sin(g) * L]], { color: vuelve ? COLOR.verde : COLOR.rojo, ancho: 5, corte: [2, 11] });
    }
    if (s.pulso) {
      const { x, dir } = s.pulso;
      c.strokeStyle = COLOR.blanco;
      c.lineWidth = 5;
      c.lineCap = 'round';
      for (const r of [16, 30, 44]) {
        const cx = X(x) - dir * r;
        if (dir > 0 ? cx < X(0) - 20 : cx > X(s.d)) continue;
        c.beginPath();
        c.arc(cx - dir * 20, ojo, 20 + (44 - r) * 0.3, dir > 0 ? -0.7 : Math.PI - 0.7, dir > 0 ? 0.7 : Math.PI + 0.7);
        c.stroke();
      }
    }
    D.robot(c, X(s.x), m.piso, m.robot);
  }

  function globo(c, m, t, x) {
    D.texto(c, t, x - m.robot * 0.6, m.piso - m.robot - 24, { tam: 24, lado: 'left' });
  }

  const juego = {
    aria: 'Un robot con un sensor de distancia frente a una pared, sobre una regla.',
    lecciones: LECCIONES,
    controles: {
      entre: { texto: 'Dividir entre', min: 1, max: 4, step: 1, unidad: '' },
      ajuste: { texto: 'Ajuste', min: -5, max: 5, step: 1, unidad: ' cm' },
      frena: { texto: 'Frenar a', min: 5, max: 40, step: 1, unidad: ' cm' },
    },
    crear, tick, medidas, asas, dibujar,
    acciones: {
      enviar: (s) => { s.pulso = { x: 0, dir: 1 }; },
      avanzar: (s) => { Object.assign(s, { x: 0, v: ROBOT_V, anda: true, frenando: false, paro: false, choco: false }); },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = juego;
  else (raiz.JUEGOS ||= {}).distancia = juego;
})(typeof window !== 'undefined' ? window : globalThis);
