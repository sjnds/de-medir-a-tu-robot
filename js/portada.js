// La bienvenida: una regla que se vuelve robot mientras arrastras la pelota.
// Cada etapa del temario agrega una pieza; con la última, la regla equilibra la pelota sola.
(function (raiz) {
  const D = raiz.Dibujo || require('./dibujo.js');
  const F = raiz.Fisica || require('./fisica.js');
  const { COLOR, limitar } = D;
  const { CONFIG } = F;

  // En el mismo orden que las etapas de js/temario.js.
  const FRASES = [
    ['Medir', 'Empiezas con una regla.'],
    ['Mover', 'Le pones un apoyo y se inclina.'],
    ['Conectar', 'Le das energía.'],
    ['Programar', 'Le das instrucciones.'],
    ['Sentir y actuar', 'Le das un sensor para ver la pelota.'],
    ['Pensar como robot', 'Ya se mueve sola. ¡Rétala!'],
  ];
  const ULTIMA = FRASES.length - 1;
  const TRAMO = CONFIG.largo / FRASES.length;
  const CONTROL = { p: 1, i: 0.1, d: 0.4 };

  function crear() {
    const e = F.crearEstado({ meta: 20 });
    e.x = 2;
    return { e, etapa: 0, toco: false, sujeta: true, aparece: FRASES.map(() => 0) };
  }

  function mover(s, x) {
    s.toco = true;
    s.sujeta = true;
    s.e.x = limitar(x, 0, CONFIG.largo);
    // Las piezas ya puestas no se quitan al regresar.
    s.etapa = Math.max(s.etapa, Math.min(ULTIMA, Math.floor(s.e.x / TRAMO)));
  }

  // Antes de ser robot, la pelota se queda donde la dejas.
  function soltar(s) { if (s.etapa === ULTIMA) s.sujeta = false; }

  function tick(s, dt, sinAnimar) {
    for (let k = 1; k <= s.etapa; k++) s.aparece[k] = sinAnimar ? 1 : Math.min(1, s.aparece[k] + dt / 0.35);
    // Con apoyo y sin control, la regla cede hacia donde está la pelota.
    const cede = s.etapa ? (s.e.x - 20) * 0.22 : 0;
    F.avanzar(s.e, s.etapa === ULTIMA ? F.controlar(s.e, CONTROL) : cede, { sujeta: s.sujeta });
  }

  function medidas(w, h) {
    const largo = Math.min(w * 0.82, 980);
    const cm = largo / CONFIG.largo;
    const pata = limitar(h * 0.36, 70, 170);
    return { w, h, largo, cm, cx: w / 2, cy: h * 0.46, alto: limitar(cm * 2, 24, 44), radio: limitar(cm * 1.5, 17, 32), pata };
  }

  function pelota(s, m) {
    const a = s.e.angulo * D.RAD;
    const x = (s.e.x - 20) * m.cm;
    return { x: m.cx + x * Math.cos(a) + m.radio * Math.sin(a), y: m.cy + x * Math.sin(a) - m.radio * Math.cos(a) };
  }

  function dibujar(c, s, m) {
    const piso = m.cy + m.pata;
    const u = m.pata / 10;
    // Dibuja una pieza creciendo desde su centro.
    const pieza = (k, x, y, pintar) => {
      const v = s.aparece[k];
      if (!v) return;
      const crece = 1 - (1 - v) ** 3;
      c.save();
      c.translate(x, y);
      c.scale(crece, crece);
      pintar();
      c.restore();
    };
    const bateria = m.cx - m.largo * 0.31;
    const placa = m.cx + m.largo * 0.31;
    const cable = (k, x, color, dy) => {
      if (!s.aparece[k]) return;
      c.globalAlpha = s.aparece[k];
      c.strokeStyle = color;
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, piso - u * 2 + dy);
      c.bezierCurveTo((x + m.cx) / 2, piso - u * 2 + dy, (x + m.cx) / 2, m.cy + u * 5 + dy, m.cx, m.cy + u * 5 + dy);
      c.stroke();
      c.globalAlpha = 1;
    };

    pieza(1, m.cx, piso, () => D.linea(c, [[-m.largo * 0.42, 0], [m.largo * 0.42, 0]], { ancho: 6 }));
    cable(2, bateria, COLOR.rojo, -4);
    cable(2, bateria, COLOR.tinta, 5);
    cable(3, placa, COLOR.blanco, 0);
    pieza(1, m.cx, piso, () => {
      c.fillStyle = COLOR.tinta;
      c.beginPath();
      c.moveTo(0, -m.pata + m.alto * 0.6);
      c.lineTo(u * 2.4, 0);
      c.lineTo(-u * 2.4, 0);
      c.fill();
    });
    pieza(2, bateria, piso - u * 1.8, () => {
      c.fillStyle = COLOR.rojo;
      c.fillRect(-u * 2.8, -u * 1.5, u * 5, u * 3);
      c.fillStyle = COLOR.tinta;
      c.fillRect(u * 1.1, -u * 1.5, u * 1.3, u * 3);
      c.fillRect(u * 2.4, -u * 0.6, u * 0.6, u * 1.2);
    });
    pieza(3, placa, piso - u * 2.2, () => {
      c.fillStyle = COLOR.blanco;
      c.fillRect(-u * 3, -u * 1.9, u * 6, u * 3.8);
      // Tres renglones con sangría: un programa.
      [[-2.2, -1, 2.6], [-1.4, 0, 3.2], [-1.4, 1, 1.8]].forEach(([x, y, l]) => D.linea(c, [[x * u, y * u], [(x + l) * u, y * u]], { ancho: Math.max(3, u * 0.4) }));
    });

    c.save();
    c.translate(m.cx, m.cy);
    c.rotate(s.e.angulo * D.RAD);
    const px = (x) => (x - 20) * m.cm;
    const borde = m.radio * 1.1;
    c.fillStyle = COLOR.regla;
    c.fillRect(-m.largo / 2 - borde, 0, m.largo + borde * 2, m.alto);
    const quieta = s.e.dentro >= CONFIG.tiempoQuieta;
    if (s.etapa === ULTIMA) {
      c.fillStyle = quieta ? COLOR.verde : COLOR.blanco;
      c.fillRect(px(18), 0, 4 * m.cm, m.alto);
    }
    c.strokeStyle = COLOR.tinta;
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i <= CONFIG.largo; i++) { c.moveTo(px(i), 0); c.lineTo(px(i), m.alto * (i % 5 ? 0.24 : 0.46)); }
    c.stroke();
    if (s.etapa) D.circulo(c, 0, m.alto * 0.72, m.alto * 0.15, COLOR.tinta);
    pieza(4, -m.largo / 2 - borde, -m.radio, () => {
      const r = m.radio;
      c.fillStyle = COLOR.tinta;
      c.fillRect(-r * 0.5, -r * 0.95, r * 0.95, r * 1.95);
      D.circulo(c, r * 0.12, -r * 0.42, r * 0.28, COLOR.blanco);
      D.circulo(c, r * 0.12, r * 0.42, r * 0.28, COLOR.blanco);
    });
    c.restore();

    const b = pelota(s, m);
    D.circulo(c, b.x, b.y, m.radio, COLOR.rojo);
    const giro = (s.e.x * m.cm) / m.radio;
    c.strokeStyle = COLOR.blanco;
    c.lineWidth = m.radio * 0.2;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(b.x, b.y, m.radio * 0.55, giro - 0.8, giro + 0.8);
    c.stroke();
    if (!s.toco) {
      c.fillStyle = COLOR.tinta;
      c.beginPath();
      c.moveTo(b.x + m.radio + 12, b.y - 12);
      c.lineTo(b.x + m.radio + 12, b.y + 12);
      c.lineTo(b.x + m.radio + 30, b.y);
      c.fill();
    }
  }

  const texto = (s) => (s.toco ? FRASES[s.etapa] : ['Arrastra la pelota', 'y arma el robot.']);
  // Si nada se mueve no hace falta volver a dibujar: así no gasta batería.
  const enCalma = (s) => s.etapa < ULTIMA && Math.abs((s.etapa ? (s.e.x - 20) * 0.22 : 0) - s.e.angulo) < 0.01 && s.aparece.every((v, k) => k === 0 || k > s.etapa || v === 1);

  // Pantalla ---------------------------------------------------------------
  function montar(lienzo, titulo, detalle) {
    const s = crear();
    const sinAnimar = raiz.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id = null;
    let ultimo = 0;
    let resto = 0;
    let tam = '';

    function escribir() {
      const [a, b] = texto(s);
      if (titulo.textContent === a) return;
      titulo.textContent = a;
      detalle.textContent = b;
      lienzo.setAttribute('aria-valuenow', s.toco ? s.etapa + 1 : 0);
      lienzo.setAttribute('aria-valuetext', `${a}. ${b}`);
    }
    function cuadro(ahora) {
      raiz.requestAnimationFrame(cuadro);
      const w = lienzo.clientWidth;
      const h = lienzo.clientHeight;
      const pasado = Math.min((ahora - ultimo) / 1000, 0.1);
      ultimo = ahora;
      if (!w || lienzo.getBoundingClientRect().bottom < 0) return; // oculta o ya se pasó
      const escala = raiz.devicePixelRatio || 1;
      const nuevo = `${w} ${h} ${escala}`;
      if (nuevo === tam && enCalma(s)) return;
      if (nuevo !== tam) { lienzo.width = Math.round(w * escala); lienzo.height = Math.round(h * escala); tam = nuevo; }
      resto += pasado;
      while (resto >= CONFIG.dt) { resto -= CONFIG.dt; tick(s, CONFIG.dt, sinAnimar); }
      const c = lienzo.getContext('2d');
      c.setTransform(escala, 0, 0, escala, 0, 0);
      c.clearRect(0, 0, w, h);
      dibujar(c, s, medidas(w, h));
    }
    const llevar = (x) => { mover(s, x); escribir(); tam = ''; };
    const enCm = (ev) => {
      const m = medidas(lienzo.clientWidth, lienzo.clientHeight);
      return (ev.clientX - lienzo.getBoundingClientRect().left - m.cx) / m.cm + 20;
    };
    lienzo.addEventListener('pointerdown', (ev) => {
      if (id !== null) return;
      const r = lienzo.getBoundingClientRect();
      const m = medidas(lienzo.clientWidth, lienzo.clientHeight);
      const b = pelota(s, m);
      if (Math.hypot(ev.clientX - r.left - b.x, ev.clientY - r.top - b.y) > m.radio + 30) return;
      id = ev.pointerId;
      lienzo.setPointerCapture(id);
      llevar(s.e.x);
    });
    lienzo.addEventListener('pointermove', (ev) => { if (ev.pointerId === id) llevar(enCm(ev)); });
    const fin = (ev) => { if (ev.pointerId === id) { id = null; soltar(s); } };
    lienzo.addEventListener('pointerup', fin);
    lienzo.addEventListener('pointercancel', fin);
    lienzo.addEventListener('keydown', (ev) => {
      const d = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2 }[ev.key];
      if (!d) return;
      ev.preventDefault();
      llevar(s.e.x + d);
    });
    lienzo.addEventListener('keyup', () => soltar(s));
    lienzo.addEventListener('blur', () => { if (id === null) soltar(s); });
    raiz.requestAnimationFrame((t) => { ultimo = t; cuadro(t); });
    return s;
  }

  const api = { FRASES, crear, mover, soltar, tick, medidas, dibujar, texto, enCalma, montar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Portada = api;
})(typeof window !== 'undefined' ? window : globalThis);
