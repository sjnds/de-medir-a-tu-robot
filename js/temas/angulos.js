// Tema: Transportador. Arriba, el contenido de las lecciones; abajo, su escena.
(function (raiz) {
  const D = raiz.Dibujo || require('../dibujo.js');
  const { COLOR, limitar, polar } = D;
  const DESVIO = 3; // grados

  const LECCIONES = [
    {
      nombre: 'Abre más',
      tipo: 'abrir', meta: 40, a: 12,
      pasos: {
        inicio: {
          frase: 'Abre el chico como el grande',
          ayuda: { tras: 14, texto: 'Mira la abertura, no las puntas.' },
          cuando: [[(c) => c.toco && !c.sujeto && Math.abs(c.s.a - c.s.meta) <= 3, 'logrado']],
        },
        logrado: { frase: 'Los dos abren 40 grados', detalle: 'El ángulo es el giro, no el largo.', final: true },
      },
    },
    {
      nombre: 'El centro',
      tipo: 'centro', meta: 60, x: -0.4, y: 0.14,
      pasos: {
        inicio: {
          frase: (c) => `Así marca ${Math.round(lectura(c.s))} grados`,
          detalle: 'El transportador está mal puesto.',
          ayuda: { tras: 9, texto: 'Lleva su centro a la esquina.' },
          cuando: [[(c) => c.s.x === 0 && c.s.y === 0 && !c.sujeto, 'logrado']],
        },
        logrado: { frase: 'Son 60 grados', detalle: 'El centro va justo en la esquina.', final: true },
      },
    },
    {
      nombre: 'Dos escalas',
      tipo: 'escalas', meta: 60,
      valores: { angulo: 0 },
      pasos: {
        inicio: {
          frase: '¿120 o 60 grados?',
          detalle: ({ s }) => (s.intento === null ? 'El ángulo empieza a la izquierda.' : s.intento > s.meta ? 'Te pasaste.' : 'Te faltó abrir más.'),
          controles: ['angulo'], boton: 'Comprobar', accion: 'comprobar',
          ayuda: { tras: 25, texto: 'Usa los números que empiezan en 0 ahí.' },
          cuando: [[(c) => c.s.intento === c.s.meta, 'logrado']],
        },
        logrado: { frase: 'Son 60 grados', detalle: 'Usa la escala que empieza en 0.', final: true },
      },
    },
    {
      nombre: 'Vuelta entera',
      tipo: 'vuelta',
      pasos: {
        inicio: { frase: 'Da una vuelta completa', cuando: [[(c) => Math.abs(c.s.giro) >= 360, 'igual']] },
        igual: { frase: 'Quedó donde empezó', detalle: 'Pero sí giró: 360 grados.', boton: 'Seguir girando', accion: 'seguir', sigue: 'mas' },
        mas: { frase: 'Ahora gira 90 grados más', cuando: [[(c) => Math.abs(c.s.giro) >= 450, 'logrado']] },
        logrado: { frase: 'Giró 450 grados en total', detalle: 'Es una vuelta y un cuarto.', final: true },
      },
    },
    {
      nombre: 'Error pequeño',
      tipo: 'desvio', d: 1,
      pasos: {
        inicio: {
          frase: (c) => `Se desvió 3 grados: falla ${falla(c.s)} cm`,
          detalle: 'Aleja la bandera.',
          cuando: [[(c) => c.s.d >= 9.5 && !c.sujeto, 'logrado']],
        },
        logrado: { frase: (c) => `Ahora falla ${falla(c.s)} cm`, detalle: 'Lejos, un error pequeño se vuelve grande.', final: true },
      },
    },
    {
      nombre: 'Reto final',
      tipo: 'rayo', blancos: [40, 125, 73],
      repaso: { blancos: [152, 62, 108] },
      valores: { angulo: 0 },
      pasos: {
        inicio: {
          frase: ({ s }) => (s.blancos.length === 1 ? 'Falta 1 blanco' : `Faltan ${s.blancos.length} blancos`),
          detalle: ({ s }) => (s.rayo && !s.acerto && s.rayo.t >= 1 ? 'Compara el rayo con el blanco.' : 'Mide el ángulo y dispara.'),
          controles: ['angulo'], boton: 'Disparar', accion: 'disparar',
          cuando: [[(c) => !c.s.blancos.length && c.s.rayo.t >= 1, 'logrado']],
        },
        logrado: { frase: '¡Los tres!', detalle: 'Medir el ángulo permite apuntar.', final: true },
      },
    },
  ];

  // Escena ---------------------------------------------------------------
  const falla = (s) => Math.round(s.d * Math.tan(DESVIO * D.RAD) * 100);

  // x, y: cuánto está corrido el centro del transportador, en radios (y hacia abajo).
  function crear(l) {
    return { ...l, x: l.x ?? 0, y: l.y ?? 0, giro: 0, tope: 360, intento: null, rayo: null, acerto: false, blancos: [...(l.blancos || [])] };
  }

  // Dónde cruza la línea el borde del transportador, visto desde su centro.
  function lectura(s) {
    const ux = Math.cos(s.meta * D.RAD);
    const uy = Math.sin(s.meta * D.RAD);
    const vx = -s.x;
    const vy = s.y;
    const b = vx * ux + vy * uy;
    const t = -b + Math.sqrt(b * b - (vx * vx + vy * vy - 1));
    return Math.atan2(vy + t * uy, vx + t * ux) / D.RAD;
  }

  function medidas(w, h, s) {
    const m = { w, h, cx: w / 2, cy: h * 0.86, r: Math.min(w * 0.42, h * 0.72, 320) };
    if (s.tipo === 'centro') { m.r = Math.min(w * 0.34, h * 0.6, 260); m.cx = w * 0.54; m.cy = h * 0.76; }
    if (s.tipo === 'vuelta') { m.cy = h / 2; m.r = Math.min(w * 0.36, h * 0.4, 230); }
    if (s.tipo === 'rayo') m.r = Math.min(w * 0.3, h * 0.5, 230);
    if (s.tipo === 'abrir') { m.grande = Math.min(w * 0.75, h * 0.6, 460); m.chico = m.grande * 0.38; m.x = (w - m.grande) / 2; m.y1 = h * 0.5; m.y2 = h * 0.92; }
    if (s.tipo === 'desvio') { m.metro = Math.min(w * 0.82, 900) / 10; m.x = (w - m.metro * 10) / 2; m.y = h * 0.6; }
    return m;
  }

  const angulo = (p, x, y) => Math.atan2(y - p.y, p.x - x) / D.RAD;

  function asas(s, m, partida) {
    if (s.tipo === 'abrir' && !partida.paso.final) {
      const [x, y] = polar(m.x, m.y2, m.chico, s.a);
      return [{ x, y, r: 48, eje: 'y', separacion: 22, mover: (p) => { s.a = limitar(angulo(p, m.x, m.y2), 0, 90); }, tecla: (dx, dy) => { s.a = limitar(s.a - (dy || -dx) * 2, 0, 90); } }];
    }
    if (s.tipo === 'centro' && !partida.paso.final) {
      const { x: x0, y: y0 } = s;
      const poner = (x, y) => {
        Object.assign(s, { x: limitar(x, -0.45, 0.45), y: limitar(y, -0.3, 0.3) });
        if (Math.hypot(s.x, s.y) < 0.06) Object.assign(s, { x: 0, y: 0 });
      };
      const cx = m.cx + s.x * m.r;
      const cy = m.cy + s.y * m.r;
      return [{ x: cx, y: cy - m.r * 0.4, caja: [cx - m.r, cy - m.r, cx + m.r, cy + 24], eje: 'x', separacion: 20, mover: (p, d) => poner(x0 + d.x / m.r, y0 + d.y / m.r), tecla: (dx, dy) => poner(s.x + dx * 0.05, s.y + dy * 0.05) }];
    }
    if (s.tipo === 'vuelta' && Math.abs(s.giro) < s.tope) {
      const [x, y] = polar(m.cx, m.cy, m.r, s.giro);
      const girar = (d) => {
        s.giro = limitar(s.giro + d, -s.tope, s.tope);
        if (s.tope - Math.abs(s.giro) < 2) s.giro = Math.sign(s.giro) * s.tope;
      };
      return [{
        x, y, r: 56, eje: 'y', separacion: 24,
        // Se suma cada tramo pequeño: así cuenta las vueltas y no solo la posición.
        mover: (p) => { girar(((((angulo(p, m.cx, m.cy) - s.giro) % 360) + 540) % 360) - 180); },
        tecla: (dx, dy) => girar(-(dx || dy) * 10),
      }];
    }
    if (s.tipo === 'desvio' && !partida.paso.final) {
      const poner = (d) => { s.d = limitar(d, 1, 10); };
      return [{ x: m.x + s.d * m.metro, y: m.y - 63, r: 80, eje: 'x', separacion: 40, mover: (p) => poner((p.x - m.x) / m.metro), tecla: (dx) => poner(s.d + dx * 0.5) }];
    }
    return [];
  }

  function brazos(c, x, y, r, a, { ancho = 6, desde = 0 } = {}) {
    D.linea(c, [polar(x, y, r, desde), [x, y], polar(x, y, r, a)], { ancho });
  }

  function dibujar(c, s, m, partida) {
    if (s.tipo === 'abrir') {
      D.sector(c, m.x, m.y1, m.grande * 0.3, 0, s.meta, COLOR.blanco);
      brazos(c, m.x, m.y1, m.grande, s.meta);
      const listo = partida.paso.final;
      // Al lograrlo, el chico sube y se pone encima del grande.
      const y = listo ? m.y2 + (m.y1 - m.y2) * Math.min(1, partida.t * 1.5) : m.y2;
      const a = listo ? s.meta : s.a;
      D.sector(c, m.x, y, m.grande * 0.3, 0, a, listo ? COLOR.verde : COLOR.blanco);
      D.linea(c, [polar(m.x, y, m.chico, 0), [m.x, y], polar(m.x, y, m.chico, a)], { color: COLOR.rojo, ancho: 6 });
      if (!listo) D.circulo(c, ...polar(m.x, y, m.chico, a), 14, COLOR.rojo);
      return;
    }
    if (s.tipo === 'centro') {
      const listo = partida.paso.final;
      const cx = m.cx + s.x * m.r;
      const cy = m.cy + s.y * m.r;
      D.transportador(c, cx, cy, m.r, { opaco: 0.85 });
      brazos(c, m.cx, m.cy, m.r * 1.3, s.meta, { ancho: 4 });
      const [x, y] = polar(cx, cy, m.r, lectura(s));
      D.circulo(c, x, y, 9, listo ? COLOR.verde : COLOR.rojo);
      D.circulo(c, m.cx, m.cy, 7, COLOR.tinta);
      D.circulo(c, cx, cy, 8, COLOR.blanco);
      D.circulo(c, cx, cy, 4, listo ? COLOR.verde : COLOR.rojo);
      return;
    }
    if (s.tipo === 'escalas') {
      D.transportador(c, m.cx, m.cy, m.r, { doble: true });
      if (s.intento !== null) {
        c.globalAlpha = 0.45;
        D.sector(c, m.cx, m.cy, m.r * 0.5, 180 - s.intento, 180, s.intento === s.meta ? COLOR.verde : COLOR.rojo);
        c.globalAlpha = 1;
      }
      brazos(c, m.cx, m.cy, m.r * 1.1, 180 - s.meta, { ancho: 5, desde: 180 });
      return;
    }
    if (s.tipo === 'vuelta') {
      D.circulo(c, m.cx, m.cy, m.r, COLOR.regla);
      for (let a = 0; a < 360; a += 10) D.linea(c, [polar(m.cx, m.cy, m.r, a), polar(m.cx, m.cy, m.r * (a % 90 ? 0.94 : 0.86), a)], { ancho: 2 });
      // La espiral deja ver más de una vuelta.
      const signo = Math.sign(s.giro);
      const espiral = [];
      for (let a = 0; a <= Math.abs(s.giro); a += 5) espiral.push(polar(m.cx, m.cy, m.r * (0.62 + (a / 360) * 0.12), a * signo));
      if (espiral.length > 1) D.linea(c, espiral, { color: Math.abs(s.giro) >= s.tope ? COLOR.verde : COLOR.blanco, ancho: 8 });
      D.linea(c, [polar(m.cx, m.cy, m.r * 0.34, s.giro), polar(m.cx, m.cy, m.r, s.giro)], { color: COLOR.rojo, ancho: 7 });
      D.circulo(c, ...polar(m.cx, m.cy, m.r, s.giro), 16, COLOR.rojo);
      D.texto(c, `${Math.round(Math.abs(s.giro))}°`, m.cx, m.cy, { tam: limitar(m.r * 0.22, 22, 40) });
      return;
    }
    if (s.tipo === 'desvio') {
      const x = m.x + s.d * m.metro;
      const y = m.y - s.d * m.metro * Math.tan(DESVIO * D.RAD);
      D.linea(c, [[m.x, m.y], [x, m.y]], { corte: [2, 10], ancho: 3 });
      D.linea(c, [[m.x, m.y], [x, y]], { color: COLOR.rojo, ancho: 4 });
      D.linea(c, [[x, m.y], [x, m.y - 70]], { ancho: 4 });
      c.fillStyle = COLOR.blanco;
      c.fillRect(x - 34, m.y - 74, 34, 22);
      D.circulo(c, x, y, 8, COLOR.rojo);
      D.circulo(c, x, m.y, 6, COLOR.tinta);
      D.circulo(c, m.x, m.y, 14, COLOR.rojo);
      D.texto(c, `${s.d.toFixed(s.d % 1 ? 1 : 0)} m`, limitar(x, 40, m.w - 40), m.y + 34, { tam: 20 });
      return;
    }
    // rayo
    const lejos = Math.min(m.r * 1.5, m.cy - 20);
    D.transportador(c, m.cx, m.cy, m.r);
    s.blancos.forEach((a, i) => {
      if (i) return;
      const [x, y] = polar(m.cx, m.cy, lejos, a);
      D.circulo(c, x, y, 17, COLOR.blanco);
      D.circulo(c, x, y, 8, COLOR.tinta);
    });
    if (s.rayo) {
      const fin = lejos * (s.acerto ? 1 : 1.6) * Math.min(1, s.rayo.t);
      D.linea(c, [[m.cx, m.cy], polar(m.cx, m.cy, fin, s.rayo.a)], { color: s.acerto ? COLOR.verde : COLOR.rojo, ancho: 5 });
      if (s.acerto && s.rayo.t >= 1) D.circulo(c, ...polar(m.cx, m.cy, lejos, s.rayo.a), 17, COLOR.verde);
    }
    D.circulo(c, m.cx, m.cy, 12, COLOR.rojo);
  }

  const juego = {
    aria: 'Un ángulo y un transportador. Se mueve arrastrando o con las flechas.',
    lecciones: LECCIONES,
    controles: { angulo: { texto: 'Ángulo', min: 0, max: 180, step: 1, unidad: '°' } },
    crear, medidas, asas, dibujar,
    tick: (s, dt) => { if (s.rayo) s.rayo.t = Math.min(1, s.rayo.t + dt * 3); },
    acciones: {
      comprobar: (s, valor) => { s.intento = Math.abs(valor.angulo - s.meta) <= 2 ? s.meta : valor.angulo; },
      seguir: (s) => { s.tope = 450; },
      disparar: (s, valor) => {
        s.rayo = { a: valor.angulo, t: 0 };
        s.acerto = s.blancos.length > 0 && Math.abs(valor.angulo - s.blancos[0]) <= 3;
        if (s.acerto) s.blancos.shift();
      },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = juego;
  else (raiz.JUEGOS ||= {}).angulos = juego;
})(typeof window !== 'undefined' ? window : globalThis);
