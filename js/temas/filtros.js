// Tema: Señal con ruido. Arriba, el contenido de las lecciones; abajo, su escena.
//
// El ruido es simulado y siempre igual: hasta 3 cm a cada lado, 20 lecturas por segundo.
// Son valores elegidos para que se note, no medidos en un sensor.
(function (raiz) {
  const D = raiz.Dibujo || require('../dibujo.js');
  const { COLOR, limitar } = D;
  const CADA = 0.05;      // s entre lecturas
  const RUIDO = 3;        // cm
  const SEGUNDOS = 6;     // de rastro en pantalla
  const ROBOT_V = 30;     // cm/s
  const FRENADO = 12;     // cm
  const AVISO = 25;       // cm: el robot frena cuando cree estar así de cerca

  const ENCENDER = { boton: 'Encender el sensor', accion: 'encender' };

  const LECCIONES = [
    {
      nombre: 'Tiembla',
      modo: 'cruda',
      pasos: {
        inicio: { frase: 'La pelota está quieta', ...ENCENDER, sigue: 'mira' },
        mira: { frase: 'Pero las lecturas tiemblan', detalle: 'Cada punto es una lectura.', cuando: [[(c) => c.t > 5, 'mueve']] },
        mueve: { frase: 'Lleva la pelota a otro lugar', cuando: [[(c) => c.s.movidas > 0 && c.s.desdeMover > 2, 'logrado']] },
        logrado: { frase: 'Aquí también tiemblan', detalle: 'Todo sensor trae algo de ruido.', final: true },
      },
    },
    {
      nombre: 'Promedia',
      modo: 'promedio',
      valores: { n: 1 },
      pasos: {
        inicio: { frase: 'El robot necesita un número', detalle: 'La línea roja es lo que cree.', ...ENCENDER, sigue: 'prueba' },
        prueba: { frase: 'Calma la línea roja', controles: ['n'], cuando: [[(c) => c.valor.n >= 8 && !c.s.moviendo && c.t > 2 && c.s.desdeCambio > 1.5, 'logrado']] },
        logrado: { frase: '¡Más tranquila!', detalle: 'Unas suben, otras bajan, y se compensan.', controles: ['n'], final: true },
      },
    },
    {
      nombre: 'Llega tarde',
      modo: 'promedio',
      valores: { n: 40 },
      pasos: {
        inicio: { frase: 'Esta línea es muy tranquila', ...ENCENDER, sigue: 'mueve' },
        mueve: { frase: 'Mueve la pelota', cuando: [[(c) => c.s.movidas > 0 && c.s.desdeMover > 0.4, 'tarde']] },
        tarde: {
          frase: 'La línea llega tarde',
          detalle: ({ valor }) => (valor.n < 4 ? 'Con tan pocas vuelve a temblar.' : valor.n <= 14 ? 'Mueve la pelota otra vez.' : 'Usa menos lecturas.'),
          controles: ['n'],
          cuando: [[(c) => c.s.movidasBien > 0 && c.s.desdeMover > 1, 'logrado']],
        },
        logrado: { frase: 'Tranquila y casi a tiempo', detalle: 'Más lecturas calman, pero atrasan.', controles: ['n'], final: true },
      },
    },
    {
      nombre: 'El salto',
      modo: 'promedio', saltos: true,
      valores: { n: 7 },
      pasos: {
        inicio: { frase: 'Este sensor a veces se equivoca', ...ENCENDER, sigue: 'prueba' },
        prueba: { frase: 'Una lectura loca mueve todo', detalle: 'El promedio le hace caso.', boton: 'Usar la del medio', accion: 'mediana', sigue: 'mediana' },
        mediana: { frase: 'Las ordena y toma la central', cuando: [[(c) => c.t > 5, 'logrado']] },
        logrado: { frase: 'Ya no salta', detalle: 'La mediana ignora los valores raros.', final: true },
      },
    },
    {
      nombre: 'Poco a poco',
      modo: 'mezcla',
      valores: { nuevo: 100 },
      pasos: {
        inicio: { frase: 'Ahora guarda un solo número', detalle: 'Lo mezcla con cada lectura nueva.', ...ENCENDER, sigue: 'prueba' },
        prueba: {
          frase: 'Calma la línea roja',
          detalle: ({ valor }) => (valor.nuevo > 35 ? 'Usa menos de lo nuevo.' : valor.nuevo < 8 ? 'Tan poco la vuelve muy lenta.' : 'Mueve la pelota.'),
          controles: ['nuevo'],
          cuando: [[(c) => c.s.movidasBien > 0 && c.s.desdeMover > 1, 'logrado']],
        },
        logrado: { frase: 'Calma sin guardar muchas lecturas', detalle: 'Cada lectura cambia el número un poco.', controles: ['nuevo'], final: true },
      },
    },
    {
      nombre: 'Reto final',
      modo: 'mediana', robot: true, saltos: true, rafaga: 2,
      repaso: { rafaga: 4 }, // cuatro fantasmas seguidos: 5 y 7 lecturas ya no bastan
      valores: { impar: 1 },
      pasos: {
        inicio: { frase: 'Frena solo ante la pared', boton: 'Avanzar', accion: 'avanzar', sigue: 'anda' },
        anda: { frase: 'Frena solo ante la pared', cuando: [[(c) => c.s.paro && c.s.fin === 'bien', 'logrado'], [(c) => c.s.paro, 'otra']] },
        otra: {
          frase: ({ s }) => (s.fin === 'choco' ? '¡Chocó!' : 'Frenó por un fantasma'),
          detalle: ({ s }) => (s.fin === 'choco' ? 'Decidió muy tarde. Usa menos lecturas.' : 'Creyó una lectura loca. Usa más lecturas.'),
          controles: ['impar'], boton: 'Avanzar', accion: 'avanzar', sigue: 'anda',
        },
        logrado: { frase: '¡Ignoró a los fantasmas!', detalle: 'Filtró lo suficiente sin llegar tarde.', final: true },
      },
    },
  ];

  // Escena ---------------------------------------------------------------
  function crear(l) {
    return {
      ...l, on: false, x: l.robot ? 0 : 15, largo: l.robot ? 100 : 40, pared: 92,
      lecturas: [], historia: [], cree: null, reloj: 0, cuenta: 0, azar: D.azar(11),
      movidas: 0, movidasBien: 0, desdeMover: 0, desdeCambio: 0, moviendo: false,
      v: 0, anda: false, frenando: false, paro: false, fin: '', fantasma: null,
    };
  }

  function filtrar(modo, lecturas, valor, antes) {
    const nueva = lecturas[lecturas.length - 1];
    if (modo === 'cruda') return nueva;
    if (modo === 'mezcla') return antes === null ? nueva : antes + (valor.nuevo / 100) * (nueva - antes);
    const ultimas = lecturas.slice(-(modo === 'mediana' && valor.impar ? valor.impar : valor.n));
    if (modo === 'mediana') return [...ultimas].sort((a, b) => a - b)[Math.floor(ultimas.length / 2)];
    return ultimas.reduce((a, b) => a + b, 0) / ultimas.length;
  }

  function leer(s, valor) {
    s.cuenta += 1;
    const real = s.robot ? s.pared - s.x : s.x;
    // Con robot, los fantasmas llegan en ráfaga; con la pelota, uno cada segundo y fracción.
    const loca = s.saltos && (s.robot ? s.cuenta > 14 && s.cuenta % 22 < s.rafaga : s.cuenta % 27 === 20);
    let l = real + (s.azar() * 2 - 1) * RUIDO;
    if (loca) l = s.robot ? 8 : real + 20;
    s.fantasma = loca && s.robot ? s.x + l : null;
    s.lecturas.push(l);
    if (s.lecturas.length > 60) s.lecturas.shift();
    const v = s.robot ? { impar: valor.impar } : { ...valor, impar: s.modo === 'mediana' ? valor.n : 0 };
    s.cree = filtrar(s.modo, s.lecturas, v, s.cree);
    s.historia.unshift({ t: s.reloj, l, cree: s.cree });
    while (s.reloj - s.historia[s.historia.length - 1].t > SEGUNDOS) s.historia.pop();
  }

  function tick(s, dt, valor) {
    if (!s.on) return;
    s.reloj += dt;
    s.desdeMover += dt;
    s.desdeCambio += dt;
    if (s.reloj >= s.cuenta * CADA && !s.paro) leer(s, valor);
    if (!s.anda) return;
    if (s.cree < AVISO && s.lecturas.length >= valor.impar) s.frenando = true;
    if (s.frenando) s.v = Math.max(0, s.v - (ROBOT_V ** 2 / (2 * FRENADO)) * dt);
    s.x += s.v * dt;
    if (s.x >= s.pared) { s.x = s.pared; s.v = 0; s.fin = 'choco'; }
    if (s.v === 0) {
      s.anda = false;
      s.paro = true;
      s.fin ||= s.pared - s.x > AVISO ? 'fantasma' : 'bien';
    }
  }

  const enRango = (s, valor) => (s.modo === 'mezcla' ? valor.nuevo >= 8 && valor.nuevo <= 35 : valor.n >= 4 && valor.n <= 14);

  function medidas(w, h, s) {
    if (s.robot) {
      const robot = Math.min(limitar(h * 0.24, 52, 96), w * 0.17);
      const ancho = Math.min(w - robot - 24, 860);
      return { w, h, cm: ancho / s.largo, x0: (w - ancho - robot) / 2 + robot, piso: h * 0.7, robot, alto: limitar(h * 0.15, 40, 64), pared: limitar(h * 0.36, 80, 170) };
    }
    const cm = Math.min(w * 0.86, 920) / s.largo;
    return { w, h, cm, x0: (w - cm * s.largo) / 2, y: 70, alto: 40, radio: limitar(cm * 1.25, 14, 26) };
  }

  function asas(s, m, partida) {
    if (s.robot || !s.on) return [];
    const x0 = s.x;
    const poner = (x) => { s.x = limitar(x, 2, 38); s.moviendo = true; };
    return [{
      x: m.x0 + s.x * m.cm, y: m.y - m.radio, r: 44, eje: 'x', separacion: m.radio + 8,
      mover: (p) => poner((p.x - m.x0) / m.cm),
      tecla: (dx) => poner(s.x + dx * 2),
      soltar: () => {
        s.moviendo = false;
        s.recorrido = (s.recorrido || 0) + Math.abs(s.x - x0);
        if (s.recorrido < 5) return;
        s.recorrido = 0;
        s.movidas += 1;
        s.desdeMover = 0;
        if (enRango(s, partida.valor)) s.movidasBien += 1;
      },
    }];
  }

  function dibujar(c, s, m, partida) {
    const X = (cm) => m.x0 + cm * m.cm;
    if (s.robot) {
      D.regla(c, { x0: m.x0, y: m.piso, cm: m.cm, hasta: s.largo, alto: m.alto, borde: 6 / m.cm });
      c.fillStyle = COLOR.tinta;
      c.fillRect(X(s.pared), m.piso - m.pared, 14, m.pared);
      // El fantasma: una pared que solo existe en la lectura.
      if (s.fantasma !== null) {
        c.fillStyle = COLOR.claro;
        c.fillRect(X(s.fantasma), m.piso - m.pared, 14, m.pared);
      }
      if (s.cree !== null) {
        const y = m.piso - m.robot * 0.65;
        D.linea(c, [[X(s.x), y], [X(Math.min(s.x + s.cree, s.pared + 4)), y]], { color: s.frenando ? COLOR.rojo : COLOR.blanco, ancho: 4, corte: [2, 9] });
      }
      D.robot(c, X(s.x), m.piso, m.robot);
      return;
    }
    const y0 = m.y + m.alto;
    const Y = (t) => y0 + ((s.reloj - t) / SEGUNDOS) * (m.h - y0);
    for (const p of s.historia) D.circulo(c, X(p.l), Y(p.t), 4, s.modo === 'cruda' ? COLOR.rojo : COLOR.blanco);
    if (s.modo !== 'cruda' && s.historia.length > 1) D.linea(c, s.historia.map((p) => [X(p.cree), Y(p.t)]), { color: COLOR.rojo, ancho: 4 });
    D.regla(c, { x0: m.x0, y: m.y, cm: m.cm, hasta: s.largo, alto: m.alto, borde: 14 / m.cm });
    D.circulo(c, X(s.x), m.y - m.radio, m.radio, partida.paso.final ? COLOR.verde : COLOR.rojo);
  }

  const juego = {
    aria: 'Una pelota sobre una regla y las lecturas de su sensor, que tiemblan.',
    lecciones: LECCIONES,
    controles: {
      n: { texto: 'Lecturas', min: 1, max: 40, step: 1, unidad: '' },
      impar: { texto: 'Lecturas', min: 1, max: 25, step: 2, unidad: '' },
      nuevo: { texto: 'De lo nuevo', min: 1, max: 100, step: 1, unidad: '%' },
    },
    crear, tick, medidas, asas, dibujar,
    alCambiar: (s) => { s.desdeCambio = 0; },
    acciones: {
      encender: (s) => { s.on = true; },
      mediana: (s) => { s.modo = 'mediana'; },
      avanzar: (s) => {
        Object.assign(s, { on: true, x: 0, v: ROBOT_V, anda: true, frenando: false, paro: false, fin: '', lecturas: [], historia: [], cree: null, cuenta: 0, reloj: 0, fantasma: null, azar: D.azar(11) });
      },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = juego;
  else (raiz.JUEGOS ||= {}).filtros = juego;
})(typeof window !== 'undefined' ? window : globalThis);
