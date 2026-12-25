// Tema: Regla. Arriba, el contenido de las lecciones; abajo, su escena.
(function (raiz) {
  const D = raiz.Dibujo || require('../dibujo.js');
  const { COLOR, limitar } = D;

  // Lo que pasó al comprobar una medida, dicho como distancia y no como "mal".
  const diferencia = ({ s }) => {
    if (s.intento === null) return '';
    const d = Math.round((s.intento - s.largo) * 10) / 10;
    return d > 0 ? `Te pasaste ${d} cm.` : `Te faltaron ${-d} cm.`;
  };

  const LECCIONES = [
    {
      nombre: 'Compara',
      tipo: 'tren', largo: 24, hasta: 24, unidades: [6, 4, 1],
      pasos: {
        inicio: { frase: 'Cubre la tabla con zapatos', ayuda: { tras: 6, texto: 'Arrastra hacia la derecha.', si: (c) => !c.toco }, cuando: [[(c) => c.s.lleno, 'grandes']] },
        grandes: { frase: 'Mide 4 zapatos', boton: 'Usar zapatos chicos', accion: 'otraUnidad', sigue: 'predice' },
        predice: { frase: '¿Hasta dónde llegan 4 chicos?', detalle: 'Pon tu marca en la tabla.', predice: true, boton: 'Probar', sigue: 'otra' },
        otra: { frase: 'Cúbrela otra vez', cuando: [[(c) => c.s.lleno, 'chicos']] },
        chicos: {
          frase: 'La misma tabla: 6 zapatos',
          detalle: ({ s }) => {
            if (s.predice === null) return 'Cambió el zapato, no la tabla.';
            const d = s.predice - 4 * s.l.unidades[1];
            return Math.abs(d) <= 1 ? '¡Cuatro llegan justo a tu marca!' : d > 0 ? 'Cuatro no llegan a tu marca.' : 'Cuatro pasan de tu marca.';
          },
          boton: 'Usar la regla', accion: 'otraUnidad', sigue: 'regla' },
        regla: { frase: 'Mídela con la regla', cuando: [[(c) => c.s.lleno, 'logrado']] },
        logrado: { frase: 'Mide 24 centímetros', detalle: 'Un centímetro es igual para todos.', final: true },
      },
    },
    {
      nombre: 'El cero',
      tipo: 'cero', largo: 9, hasta: 14, x: -1,
      pasos: {
        inicio: { frase: 'La punta marca 8', detalle: '¿Cuánto mide de verdad? Pon tu marca.', predice: true, boton: 'Medirlo', sigue: 'mide' },
        mide: {
          frase: (c) => `La punta marca ${Math.round((c.s.x + c.s.largo) * 10) / 10}`,
          detalle: '¿Dónde debe empezar el lápiz?',
          ayuda: { tras: 8, texto: 'Arrastra el lápiz hasta el 0.' },
          cuando: [[(c) => c.s.x === 0 && !c.sujeto, 'logrado']],
        },
        logrado: { frase: 'El lápiz mide 9 centímetros', detalle: ({ s }) => (s.predice === null ? 'Se mide desde el cero, no desde la orilla.' : s.predice === s.largo ? '¡Como dijiste! Se mide desde el cero.' : `Dijiste ${s.predice}. Se mide desde el cero.`), final: true },
      },
    },
    {
      nombre: 'Regla rota',
      tipo: 'leer', largo: 7, desde: 3, hasta: 14, x: 3, rota: true,
      valores: { medida: 1 },
      pasos: {
        inicio: {
          frase: '¿Cuánto mide el lápiz?',
          detalle: diferencia,
          controles: ['medida'], boton: 'Comprobar', accion: 'comprobar',
          ayuda: { tras: 25, texto: 'Cuenta los espacios desde el 3.' },
          cuando: [[(c) => c.s.bien, 'logrado']],
        },
        logrado: { frase: '10 menos 3 son 7', detalle: 'La medida es el final menos el inicio.', final: true },
      },
    },
    {
      nombre: 'Milímetros',
      tipo: 'leer', largo: 6.4, hasta: 8, x: 0,
      valores: { fina: 6 },
      pasos: {
        inicio: { frase: '¿Mide 6 o mide 7?', detalle: 'Termina entre los dos.', boton: 'Ver milímetros', accion: 'milimetros', sigue: 'leer' },
        leer: {
          frase: '¿Cuánto mide el lápiz?',
          detalle: diferencia,
          controles: ['fina'], boton: 'Comprobar', accion: 'comprobar',
          ayuda: { tras: 25, texto: 'Cuenta las marcas pequeñas después del 6.' },
          cuando: [[(c) => c.s.bien, 'logrado']],
        },
        logrado: { frase: 'Mide 6.4 centímetros', detalle: 'Son 6 centímetros y 4 milímetros.', final: true },
      },
    },
    {
      nombre: 'Mira de frente',
      tipo: 'ojo', largo: 8, hasta: 14, ojo: 2,
      pasos: {
        inicio: {
          frase: (c) => `Desde aquí se lee ${lectura(c.s).toFixed(1)}`,
          detalle: 'Mueve el ojo.',
          ayuda: { tras: 12, texto: 'Ponlo justo encima de la orilla roja.' },
          cuando: [[(c) => c.toco && !c.sujeto && c.s.ojo === c.s.largo, 'logrado']],
        },
        logrado: { frase: 'De frente se lee 8', detalle: 'Mirar de lado cambia la medida.', final: true },
      },
    },
    {
      nombre: 'Reto final',
      tipo: 'hueco', largo: 4.7, desde: 2, hasta: 8, mundo: 9, hueco: 2, x: -0.6, rota: true,
      repaso: { largo: 3.8, x: -0.3 },
      valores: { fina: 1 },
      pasos: {
        inicio: {
          frase: 'Corta la pieza que falta',
          detalle: ({ s }) => (s.intento === null ? 'La regla se puede mover.' : s.intento > s.largo ? 'No entra: es muy larga.' : 'Entra, pero queda floja.'),
          controles: ['fina'], boton: 'Cortar', accion: 'comprobar',
          ayuda: { tras: 40, texto: 'Resta: donde termina menos donde empieza.' },
          cuando: [[(c) => c.s.bien && c.s.caida >= 1, 'logrado']],
        },
        logrado: { frase: '¡Entra justa!', detalle: 'Medir bien evita cortar otra vez.', final: true },
      },
    },
  ];

  // Escena ---------------------------------------------------------------
  // Todo en centímetros. x: dónde empieza el lápiz sobre la regla (o el 0 de la regla, en el hueco).
  function crear(l) {
    return {
      l, tipo: l.tipo, largo: l.largo, x: l.x ?? 0,
      vuelta: 0, estirado: 0, lleno: false,
      mm: l.tipo === 'hueco', intento: null, bien: false, caida: 0,
      ojo: l.ojo,
      pin: 4, predice: null,
    };
  }

  // El objeto tiene altura: la mirada pasa por su orilla y cae en otro lugar de la regla.
  function lectura(s) {
    return s.largo + (s.largo - s.ojo) * 0.5;
  }

  function medidas(w, h, s) {
    const { l } = s;
    const izq = l.tipo === 'hueco' ? 0 : (l.desde ?? 0) - (l.tipo === 'cero' ? 1.2 : 0.6);
    const der = l.tipo === 'hueco' ? l.mundo : l.hasta + 0.6;
    const cm = Math.min(w * 0.94, 920) / (der - izq);
    const alto = limitar(h * 0.2, 48, 84);
    return { w, h, cm, x0: (w - cm * (der - izq)) / 2 - izq * cm, alto, y: h * 0.56, grueso: limitar(h * 0.09, 22, 40) };
  }

  function asas(s, m, partida) {
    if (partida.paso.final && s.tipo !== 'ojo') return [];
    if (partida.paso.predice) {
      const { y, lado } = alfiler(s, m);
      const poner = (x) => { s.pin = s.predice = limitar(Math.round(x), 0, s.tipo === 'tren' ? s.largo : s.l.hasta); };
      const en = (p) => poner((p.x - m.x0) / m.cm);
      return [{ x: m.x0 + s.pin * m.cm, y: y + lado * D.ALFILER, caja: [0, m.y - m.grueso - 70, m.w, m.y + m.alto + 60], eje: 'x', separacion: 22, tomar: (p) => { if (p) en(p); }, mover: en, tecla: (dx) => poner(s.pin + dx) }];
    }
    const medio = m.x0 + (s.x + s.largo / 2) * m.cm;
    if (s.tipo === 'tren') {
      if (s.lleno) return [];
      const x0 = s.estirado;
      const poner = (x) => {
        s.estirado = limitar(x, 0, s.largo);
        if (s.largo - s.estirado < 0.4) { s.estirado = s.largo; s.lleno = true; }
      };
      return [{ x: m.x0 + x0 * m.cm, y: m.y + m.alto / 2, r: 48, eje: 'x', separacion: 24, mover: (p, d) => poner(x0 + d.x / m.cm), tecla: (dx) => poner(s.estirado + dx) }];
    }
    if (s.tipo === 'cero') {
      const x0 = s.x;
      const poner = (x) => { s.x = limitar(x, -1, 4); if (Math.abs(s.x) < 0.25) s.x = 0; };
      return [{ x: medio, y: m.y - m.grueso / 2, caja: [m.x0 + s.x * m.cm, m.y - m.grueso - 24, m.x0 + (s.x + s.largo) * m.cm, m.y + 10], eje: 'x', separacion: 24, mover: (p, d) => poner(x0 + d.x / m.cm), tecla: (dx) => poner(s.x + dx * 0.5) }];
    }
    if (s.tipo === 'ojo') {
      const poner = (x) => { s.ojo = limitar(x, 0.5, 13.5); if (Math.abs(s.ojo - s.largo) < 0.3) s.ojo = s.largo; };
      return [{ x: m.x0 + s.ojo * m.cm, y: ojoY(m), r: 48, eje: 'x', separacion: 32, mover: (p) => poner((p.x - m.x0) / m.cm), tecla: (dx) => poner(s.ojo + dx * 0.5) }];
    }
    if (s.tipo === 'hueco') {
      const x0 = s.x;
      const poner = (x) => { s.x = limitar(x, -1.8, 0.8); };
      const izq = m.x0 + (s.x + 2) * m.cm;
      const der = izq + 6 * m.cm;
      return [{ x: (izq + der) / 2, y: m.y + m.alto + 22, caja: [izq, m.y, der, m.y + m.alto + 44], eje: 'x', separacion: 12, mover: (p, d) => poner(x0 + d.x / m.cm), tecla: (dx) => poner(s.x + dx * 0.1) }];
    }
    return [];
  }
  // En la tabla el alfiler se clava desde arriba; en la regla, desde abajo para no tapar el lápiz.
  const alfiler = (s, m) => (s.tipo === 'tren' ? { y: m.y - m.grueso - 6, lado: -1 } : { y: m.y + m.alto, lado: 1 });
  const ojoY = (m) => m.y - m.grueso * 3.6;

  function lapiz(c, x, y, largo, alto) {
    const punta = alto * 0.9;
    c.fillStyle = COLOR.rojo;
    c.fillRect(x, y, largo - punta, alto);
    c.beginPath();
    c.moveTo(x + largo - punta, y);
    c.lineTo(x + largo, y + alto / 2);
    c.lineTo(x + largo - punta, y + alto);
    c.fillStyle = COLOR.blanco;
    c.fill();
    c.fillStyle = COLOR.tinta;
    c.beginPath();
    c.moveTo(x + largo - punta * 0.35, y + alto * 0.325);
    c.lineTo(x + largo, y + alto / 2);
    c.lineTo(x + largo - punta * 0.35, y + alto * 0.675);
    c.fill();
  }

  function zapato(c, x, y, w, h) {
    c.fillStyle = COLOR.tinta;
    c.beginPath();
    c.moveTo(x + w * 0.05, y);
    c.lineTo(x + w * 0.4, y);
    c.quadraticCurveTo(x + w * 0.5, y + h * 0.45, x + w * 0.8, y + h * 0.5);
    c.quadraticCurveTo(x + w * 0.97, y + h * 0.55, x + w * 0.97, y + h);
    c.lineTo(x + w * 0.03, y + h);
    c.fill();
  }

  function dibujar(c, s, m, partida) {
    escena(c, s, m, partida);
    const vale = s.tipo === 'cero' || (s.tipo === 'tren' && s.vuelta === 1);
    if (partida.paso.predice || (vale && s.predice !== null)) {
      const { y, lado } = alfiler(s, m);
      D.prediccion(c, m.x0 + s.pin * m.cm, y, lado);
    }
  }

  function escena(c, s, m, partida) {
    const { l } = s;
    const X = (cm) => m.x0 + cm * m.cm;
    const reglaBase = { x0: m.x0, y: m.y, cm: m.cm, desde: l.desde, hasta: l.hasta, alto: m.alto, mm: s.mm, rota: l.rota };

    if (s.tipo === 'tren') {
      c.fillStyle = COLOR.rojo;
      c.fillRect(X(0), m.y - m.grueso - 6, s.largo * m.cm, m.grueso);
      const u = l.unidades[s.vuelta];
      c.save();
      c.beginPath();
      c.rect(X(0) - (u === 1 ? 20 : 0), m.y, s.estirado * m.cm + (u === 1 ? 20 : 0) + (s.lleno ? 20 : 0), m.alto);
      c.clip();
      if (u === 1) D.regla(c, reglaBase);
      else for (let x = 0; x < s.largo; x += u) zapato(c, X(x), m.y + m.alto * 0.1, u * m.cm, m.alto * 0.7);
      c.restore();
      if (partida.paso.predice) return;
      if (!s.lleno) {
        D.circulo(c, X(s.estirado), m.y + m.alto / 2, 16, COLOR.blanco);
      } else if (u > 1) {
        for (let n = 1; n <= s.largo / u; n++) D.texto(c, n, X((n - 0.5) * u), m.y + m.alto + 16, { tam: 20 });
      }
      return;
    }

    if (s.tipo === 'hueco') {
      const piso = m.y - 14;
      const alto = m.grueso * 1.8;
      c.fillStyle = COLOR.tinta;
      c.fillRect(0, piso - alto, X(l.hueco), alto);
      c.fillRect(X(l.hueco + s.largo), piso - alto, m.w, alto);
      c.fillRect(0, piso - 5, m.w, 5);
      if (s.intento) {
        const cabe = s.intento <= s.largo + 0.01;
        const arriba = piso - alto * 2.4;
        const abajo = cabe ? piso - 5 - alto * 0.9 : piso - alto * 1.9;
        c.fillStyle = s.bien ? COLOR.verde : COLOR.rojo;
        c.fillRect(X(l.hueco + (cabe ? (s.largo - s.intento) / 2 : 0)), arriba + (abajo - arriba) * s.caida ** 2, s.intento * m.cm, alto * 0.9);
      }
      D.regla(c, { ...reglaBase, x0: X(s.x) });
      return;
    }

    D.regla(c, reglaBase);

    if (s.tipo === 'ojo') {
      const alto = m.grueso * 1.2;
      c.fillStyle = COLOR.rojo;
      c.fillRect(X(0), m.y - alto, s.largo * m.cm, alto);
      const oy = ojoY(m);
      const cae = X(lectura(s));
      const bien = s.ojo === s.largo;
      D.linea(c, [[X(s.ojo), oy], [cae, m.y]], { corte: [2, 9], ancho: 4 });
      D.circulo(c, cae, m.y, 7, bien ? COLOR.verde : COLOR.tinta);
      // Ojo
      const r = 24;
      c.fillStyle = COLOR.blanco;
      c.beginPath();
      c.moveTo(X(s.ojo) - r * 1.25, oy);
      c.quadraticCurveTo(X(s.ojo), oy - r * 1.5, X(s.ojo) + r * 1.25, oy);
      c.quadraticCurveTo(X(s.ojo), oy + r * 1.5, X(s.ojo) - r * 1.25, oy);
      c.fill();
      const ang = Math.atan2(m.y - oy, cae - X(s.ojo));
      D.circulo(c, X(s.ojo) + Math.cos(ang) * 6, oy + Math.sin(ang) * 5, 9, COLOR.tinta);
      return;
    }

    lapiz(c, X(s.x), m.y - m.grueso, s.largo * m.cm, m.grueso);
    const fin = X(s.x + s.largo);
    if (s.tipo === 'cero') D.linea(c, [[fin, m.y - m.grueso / 2], [fin, m.y + m.alto * 0.42]], { color: COLOR.rojo });
    // La medida propuesta aparece encima del lápiz: se ve cuánto sobra o falta.
    if (s.intento !== null) {
      c.fillStyle = s.bien ? COLOR.verde : COLOR.blanco;
      c.fillRect(X(s.x), m.y - m.grueso * 1.9, s.intento * m.cm, m.grueso * 0.6);
    }
  }

  const juego = {
    aria: 'Un objeto junto a una regla. Se mueve arrastrando o con las flechas.',
    lecciones: LECCIONES,
    controles: {
      medida: { texto: 'Mide', min: 1, max: 11, step: 1, unidad: ' cm' },
      fina: { texto: 'Mide', min: 1, max: 8, step: 0.1, unidad: ' cm' },
    },
    crear, medidas, asas, dibujar,
    tick: (s, dt) => { if (s.intento !== null) s.caida = Math.min(1, s.caida + dt * 2.5); },
    acciones: {
      // El primer zapato chico ya se ve: sin él no habría cómo predecir.
      otraUnidad: (s) => { s.vuelta += 1; s.estirado = s.vuelta === 1 ? s.l.unidades[1] : 0; s.lleno = false; },
      milimetros: (s) => { s.mm = true; },
      comprobar: (s, valor, partida) => {
        s.intento = valor[partida.paso.controles[0]];
        s.caida = 0;
        s.bien = Math.abs(s.intento - s.largo) < 0.01;
      },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = juego;
  else (raiz.JUEGOS ||= {}).regla = juego;
})(typeof window !== 'undefined' ? window : globalThis);
