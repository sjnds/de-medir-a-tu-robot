// Tema: Servo. Arriba, el contenido de las lecciones; abajo, su escena.
//
// Simplificaciones a propósito, sin medir en un servo real:
//   llega a 180° exactos; el vaso cae si la velocidad pasa de VEL_VASO;
//   sostiene hasta 1600 g·cm y, si se pasa, el brazo baja en proporción.
(function (raiz) {
  const D = raiz.Dibujo || require('../dibujo.js');
  const { COLOR, limitar, polar } = D;
  const TOPE = 180;
  const VEL_VASO = 120;   // grados por segundo
  const ESFUERZO = 1600;  // g·cm
  const CARGA = 200;      // g

  const LECCIONES = [
    {
      nombre: 'Pide un ángulo',
      tipo: 'marca', a: 30, meta: 120, motor: true,
      valores: { angulo: 30 },
      pasos: {
        inicio: { frase: 'Detén el motor en la marca', boton: 'Encender', accion: 'encender', sigue: 'gira' },
        gira: { frase: 'Detén el motor en la marca', boton: 'Parar', accion: 'parar', sigue: 'para' },
        para: { frase: 'Espera…', cuando: [[(c) => c.s.v === 0, 'motor']] },
        motor: {
          frase: ({ s }) => (Math.abs(vuelta(s.a) - s.meta) <= 4 ? 'Casi exacto, pero fue suerte' : 'No quedó en la marca'),
          detalle: 'Un motor no sabe dónde está.',
          boton: 'Cambiar a servo', accion: 'servo', sigue: 'servo',
        },
        servo: {
          frase: 'Pídele el ángulo de la marca',
          controles: ['angulo'],
          cuando: [[(c) => c.toco && c.t > 1 && Math.abs(c.s.a - c.s.meta) <= 2 && Math.abs(c.valor.angulo - c.s.meta) <= 2, 'logrado']],
        },
        logrado: { frase: '¡Llegó y se quedó!', detalle: 'El servo mide y se corrige solo.', controles: ['angulo'], final: true },
      },
    },
    {
      nombre: 'El tope',
      tipo: 'tope', a: 90,
      valores: { lejos: 90 },
      pasos: {
        inicio: { frase: 'Pídele 200 grados', controles: ['lejos'], cuando: [[(c) => c.valor.lejos >= 200 && c.s.a >= TOPE, 'zumba']] },
        zumba: {
          frase: 'Se quedó en 180 y zumba',
          detalle: 'Forzarlo lo calienta. Déjalo descansar.',
          controles: ['lejos'],
          cuando: [[(c) => c.valor.lejos <= TOPE, 'logrado']],
        },
        logrado: { frase: 'Ya no se fuerza', detalle: 'Este servo solo llega a 180 grados.', controles: ['lejos'], final: true },
      },
    },
    {
      nombre: 'Su cero',
      tipo: 'cero', a: 104, desfase: 14, meta: 90,
      valores: { ajuste: 0 },
      pasos: {
        inicio: {
          frase: 'Pides 90 y queda chueco',
          controles: ['ajuste'],
          cuando: [[(c) => c.toco && c.t > 1 && Math.abs(c.s.a - 90) <= 1 && Math.abs(c.s.desfase + c.valor.ajuste) <= 1, 'logrado']],
        },
        logrado: { frase: 'Ahora 90 sí es 90', detalle: 'Ese ajuste se llama desfase.', controles: ['ajuste'], final: true },
      },
    },
    {
      nombre: 'Suave',
      tipo: 'vaso', a: 150, meta: 30,
      valores: { velocidad: 10 },
      pasos: {
        inicio: { frase: 'Lleva el vaso al otro lado', boton: 'Mover', accion: 'mover', sigue: 'mueve' },
        mueve: { frase: 'Lleva el vaso al otro lado', cuando: [[(c) => c.s.quieto && c.s.cayo, 'cayo'], [(c) => c.s.quieto, 'logrado']] },
        cayo: { frase: 'Se cayó', detalle: 'Prueba con menos velocidad.', controles: ['velocidad'], boton: 'Mover', accion: 'mover', sigue: 'mueve' },
        logrado: { frase: '¡Llegó sin caerse!', detalle: 'Avanzar poco a poco evita los golpes.', final: true },
      },
    },
    {
      nombre: 'Muy pesado',
      tipo: 'peso', a: 0, d: 12,
      pasos: {
        inicio: {
          frase: 'El servo no lo sostiene',
          detalle: 'Mueve la pesa.',
          cuando: [[(c) => c.toco && !c.sujeto && sobra(c.s) <= 0 && Math.abs(c.s.a) < 1, 'logrado']],
        },
        logrado: { frase: '¡Ahora sí puede!', detalle: 'La misma pesa, más cerca, cuesta menos.', final: true },
      },
    },
    {
      nombre: 'Reto final',
      tipo: 'barra', a: 70, meta: 90, desfase: 8,
      repaso: { a: 112, desfase: -11 },
      valores: { angulo: 62, velocidad: 10 },
      pasos: {
        inicio: {
          frase: 'Nivela sin tirar el vaso',
          detalle: ({ s, valor }) => (!s.pedido || !s.quieto ? '' : s.cayo ? 'Se cayó. Muévela más lento.' : `Pediste ${valor.angulo} y todavía está inclinada.`),
          controles: ['angulo', 'velocidad'], boton: 'Mover', accion: 'mover',
          ayuda: { tras: 45, texto: 'Este servo tiene un desfase. Compénsalo.' },
          cuando: [[(c) => c.s.pedido && c.s.quieto && !c.s.cayo && Math.abs(c.s.a - 90) <= 1.5, 'logrado']],
        },
        logrado: { frase: '¡Nivelada!', detalle: 'Así se moverá la regla de la pelota.', final: true },
      },
    },
  ];

  // Escena ---------------------------------------------------------------
  const vuelta = (a) => ((a % 360) + 360) % 360;
  // Cuántos cm hay que acercar la pesa para que el servo pueda.
  const sobra = (s) => s.d - ESFUERZO / CARGA;

  function crear(l) {
    return { desfase: 0, ...l, objetivo: l.a, v: 0, vel: 400, quieto: true, cayo: false, caida: 0, pedido: false, reloj: 0 };
  }

  function tick(s, dt, valor) {
    s.reloj += dt;
    if (s.motor) {
      // El motor sigue girando un poco después de apagarlo.
      if (!s.encendido) { s.v *= Math.exp(-dt / 0.15); if (s.v < 5) s.v = 0; }
      s.a += s.v * dt;
      return;
    }
    if (s.tipo === 'marca') s.objetivo = valor.angulo;
    if (s.tipo === 'tope') s.objetivo = Math.min(valor.lejos, TOPE);
    if (s.tipo === 'cero') s.objetivo = 90 + s.desfase + valor.ajuste;
    if (s.tipo === 'peso') { s.objetivo = -limitar(sobra(s) * 9, 0, 40); s.vel = 160; }
    const falta = s.objetivo - s.a;
    const paso = s.vel * dt;
    s.quieto = Math.abs(falta) <= paso;
    if (!s.quieto && (s.tipo === 'vaso' || s.tipo === 'barra')) {
      if (s.vel > VEL_VASO || (s.tipo === 'barra' && Math.abs(s.a - 90) > 26)) s.cayo = true;
    }
    s.a = s.quieto ? s.objetivo : s.a + Math.sign(falta) * paso;
    if (s.cayo) s.caida = Math.min(1, s.caida + dt * 1.6);
  }

  function medidas(w, h, s) {
    const m = { w, h, cx: w / 2, cy: h * 0.8, r: Math.min(w * 0.4, h * 0.66, 300) };
    if (s.tipo === 'peso') { m.r = Math.min(w * 0.68, 460); m.cx = (w - m.r) / 2; m.cy = h * 0.42; }
    if (s.tipo === 'barra') { m.cy = h * 0.55; m.r = Math.min(w * 0.42, h * 0.8, 360); }
    m.cuerpo = limitar(m.r * 0.2, 28, 48);
    return m;
  }

  function asas(s, m, partida) {
    if (s.tipo !== 'peso' || partida.paso.final) return [];
    const [x, y] = polar(m.cx, m.cy, (s.d / 13) * m.r, s.a);
    const poner = (d) => { s.d = limitar(d, 3, 12); };
    return [{ x, y: y + 34, r: 56, eje: 'x', separacion: 36, mover: (p) => poner(((p.x - m.cx) / m.r) * 13), tecla: (dx) => poner(s.d + dx * 0.5) }];
  }

  function vaso(c, x, y, tam, giro, color) {
    c.save();
    c.translate(x, y);
    c.rotate(giro);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-tam * 0.5, -tam * 1.2);
    c.lineTo(tam * 0.5, -tam * 1.2);
    c.lineTo(tam * 0.36, 0);
    c.lineTo(-tam * 0.36, 0);
    c.fill();
    c.restore();
  }

  function cuadrante(c, m) {
    c.fillStyle = COLOR.regla;
    c.beginPath();
    c.arc(m.cx, m.cy, m.r * 0.78, Math.PI, 0);
    c.fill();
    for (let a = 0; a <= 180; a += 10) {
      D.linea(c, [polar(m.cx, m.cy, m.r * 0.78, a), polar(m.cx, m.cy, m.r * (a % 30 ? 0.74 : 0.7), a)], { ancho: 1.5 });
      if (a % 30 === 0) {
        const [x, y] = polar(m.cx, m.cy, m.r * 0.6, a);
        D.texto(c, a, x, y - (a % 180 ? 0 : 7), { tam: limitar(m.r * 0.075, 12, 18) });
      }
    }
  }

  function dibujar(c, s, m, partida) {
    const listo = partida.paso.final;
    const lado = m.cuerpo;
    const cuerpo = () => {
      c.fillStyle = COLOR.tinta;
      c.fillRect(m.cx - lado, m.cy - lado * 0.5, lado * 2, lado * 1.6);
      D.circulo(c, m.cx, m.cy, lado * 0.32, COLOR.blanco);
    };

    if (s.tipo === 'barra') {
      const inclina = -(s.a - 90) * D.RAD;
      cuerpo();
      // Línea de nivel, para comparar.
      D.linea(c, [[m.cx - m.r, m.cy], [m.cx + m.r, m.cy]], { color: COLOR.blanco, ancho: 3, corte: [2, 10] });
      c.save();
      c.translate(m.cx, m.cy);
      c.rotate(inclina);
      c.fillStyle = listo ? COLOR.verde : COLOR.regla;
      c.fillRect(-m.r, -10, m.r * 2, 20);
      vaso(c, m.r * 0.55 + s.caida * 50, -10 - (s.caida ? 0 : 0), 34, s.caida * 1.9, COLOR.rojo);
      c.restore();
      D.circulo(c, m.cx, m.cy, 7, COLOR.tinta);
      return;
    }

    if (s.tipo === 'peso') {
      cuerpo();
      const a = s.a + (sobra(s) > 0 ? Math.sin(s.reloj * 50) * 0.5 : 0);
      D.linea(c, [[m.cx, m.cy], polar(m.cx, m.cy, m.r, a)], { color: listo ? COLOR.verde : COLOR.regla, ancho: 16 });
      const [x, y] = polar(m.cx, m.cy, (s.d / 13) * m.r, a);
      D.linea(c, [[x, y], [x, y + 20]], { ancho: 3 });
      c.fillStyle = COLOR.rojo;
      c.fillRect(x - 27, y + 18, 54, 40);
      D.texto(c, `${CARGA} g`, x, y + 38, { tam: 16, color: COLOR.blanco });
      const cota = m.cy - 40;
      D.linea(c, [[m.cx, cota - 8], [m.cx, cota + 8], [m.cx, cota], [x, cota], [x, cota - 8], [x, cota + 8]], { ancho: 2 });
      D.texto(c, `${Math.round(s.d)} cm`, (m.cx + x) / 2, cota - 18, { tam: 18 });
      return;
    }

    if (s.tipo !== 'vaso') cuadrante(c, m);
    if (s.meta !== undefined) {
      D.linea(c, [polar(m.cx, m.cy, m.r * 0.7, s.meta), polar(m.cx, m.cy, m.r * 1.08, s.meta)], { color: listo ? COLOR.verde : COLOR.blanco, ancho: 14 });
    }
    const fuerza = s.tipo === 'tope' && partida.valor.lejos > TOPE;
    const a = s.a + (fuerza ? Math.sin(s.reloj * 60) * 1.2 : 0);
    const punta = polar(m.cx, m.cy, m.r * 0.92, a);
    D.linea(c, [[m.cx, m.cy], punta], { color: COLOR.rojo, ancho: 14 });
    if (fuerza) {
      for (const r of [14, 24]) D.linea(c, [-0.6, 0, 0.6].map((k) => [punta[0] - r * Math.cos(k), punta[1] - 14 - r * Math.sin(k)]), { ancho: 3 });
    }
    cuerpo();
    if (s.tipo === 'vaso') {
      const x = punta[0] + (s.cayo ? s.caida * 40 : 0);
      const y = punta[1] - 4 + (s.cayo ? s.caida ** 2 * (m.cy + lado - punta[1]) : 0);
      vaso(c, x, y, 30, s.caida * 2.6, listo ? COLOR.verde : COLOR.regla);
    }
  }

  const juego = {
    aria: 'Un brazo que gira sobre un servo.',
    lecciones: LECCIONES,
    controles: {
      angulo: { texto: 'Ángulo', min: 0, max: 180, step: 1, unidad: '°' },
      lejos: { texto: 'Ángulo', min: 0, max: 220, step: 5, unidad: '°' },
      ajuste: { texto: 'Ajuste', min: -20, max: 20, step: 1, unidad: '°' },
      velocidad: { texto: 'Velocidad', min: 1, max: 10, step: 1 },
    },
    crear, tick, medidas, asas, dibujar,
    acciones: {
      encender: (s) => { s.encendido = true; s.v = 200; },
      parar: (s) => { s.encendido = false; },
      servo: (s) => { s.motor = false; s.a = vuelta(s.a); },
      mover: (s, valor) => {
        if (s.tipo === 'vaso') { s.a = s.l0 ??= s.a; s.objetivo = s.meta; }
        else s.objetivo = limitar(valor.angulo + s.desfase, 0, TOPE);
        s.vel = valor.velocidad * 30;
        Object.assign(s, { cayo: false, caida: 0, quieto: false, pedido: true });
      },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = juego;
  else (raiz.JUEGOS ||= {}).servo = juego;
})(typeof window !== 'undefined' ? window : globalThis);
