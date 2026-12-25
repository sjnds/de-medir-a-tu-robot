// Piezas de dibujo que comparten los temas. Un color, un significado:
// amarillo mide, rojo es lo que se mueve o se mide, blanco es la marca, verde es logrado.
(function (raiz) {
  const COLOR = { tinta: '#14284b', regla: '#ffcf33', rojo: '#e8352e', blanco: '#ffffff', verde: '#1e9e5a', sombra: 'rgba(20,40,75,.35)', claro: 'rgba(255,255,255,.5)' };
  const RAD = Math.PI / 180;
  const limitar = (x, a, b) => Math.min(b, Math.max(a, x));

  function texto(c, t, x, y, { tam = 16, color = COLOR.tinta, lado = 'center', peso = 700 } = {}) {
    c.fillStyle = color;
    c.font = `${peso} ${tam}px "DIN Alternate", Bahnschrift, "Roboto Condensed", "Arial Narrow", system-ui, sans-serif`;
    c.textAlign = lado;
    c.textBaseline = 'middle';
    c.fillText(t, x, y);
  }

  function linea(c, puntos, { color = COLOR.tinta, ancho = 3, corte = [] } = {}) {
    c.strokeStyle = color;
    c.lineWidth = ancho;
    c.lineCap = c.lineJoin = 'round';
    c.setLineDash(corte);
    c.beginPath();
    puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    c.setLineDash([]);
  }

  function circulo(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  // Regla horizontal. x0 es donde queda el número 0; "desde" y "hasta" son los números que se ven.
  function regla(c, { x0, y, cm, desde = 0, hasta, alto, borde = 0.6, mm = false, rota = false }) {
    const izq = x0 + (desde - (rota ? 0.35 : borde)) * cm;
    const der = x0 + (hasta + borde) * cm;
    c.fillStyle = COLOR.regla;
    c.beginPath();
    c.moveTo(izq, y);
    c.lineTo(der, y);
    c.lineTo(der, y + alto);
    c.lineTo(izq, y + alto);
    if (rota) for (let i = 3; i > 0; i--) c.lineTo(izq + (i % 2 ? 0.25 : -0.15) * cm, y + (alto * i) / 4);
    c.fill();
    const tam = limitar(cm * 0.62, 12, 20);
    const cada = cm < 17 ? (cm < 2.7 ? 20 : cm < 5 ? 10 : 5) : 1;
    c.strokeStyle = COLOR.tinta;
    c.lineWidth = mm ? 1 : 1.5;
    c.beginPath();
    const partes = mm ? 10 : 1;
    for (let i = Math.round(desde * partes); i <= hasta * partes; i++) {
      const n = i / partes;
      if (cm < 5 && n % 5) continue;
      const largo = Number.isInteger(n) ? (n % 5 ? 0.34 : 0.42) : i % 5 ? 0.18 : 0.27;
      c.moveTo(x0 + n * cm, y);
      c.lineTo(x0 + n * cm, y + alto * largo);
    }
    c.stroke();
    for (let n = Math.ceil(desde); n <= hasta; n++) if (n % cada === 0) texto(c, n, x0 + n * cm, y + alto * 0.7, { tam });
  }

  // Ángulos en grados, 0 a la derecha y creciendo contra el reloj.
  const polar = (cx, cy, r, grados) => [cx + r * Math.cos(grados * RAD), cy - r * Math.sin(grados * RAD)];

  function sector(c, cx, cy, r, a, b, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, r, -a * RAD, -b * RAD, b > a);
    c.fill();
  }

  function transportador(c, cx, cy, r, { doble = false, opaco = 1 } = {}) {
    c.globalAlpha = opaco;
    sector(c, cx, cy, r, 0, 180, COLOR.regla);
    c.globalAlpha = 1;
    const cada = r >= 150 && !doble ? 10 : 30;
    const tam = limitar(r * 0.075, 11, 18);
    for (let a = 0; a <= 180; a += 5) {
      linea(c, [polar(cx, cy, r, a), polar(cx, cy, r * (a % 10 ? 0.96 : 0.92), a)], { ancho: 1.5 });
      if (a % cada === 0) {
        const cerca = a === 0 || a === 180 ? 5 : 0; // que el número no se salga por abajo
        const [x, y] = polar(cx, cy, r * 0.83, a);
        texto(c, a, x, y - cerca, { tam });
        if (doble) {
          const [x2, y2] = polar(cx, cy, r * 0.6, a);
          texto(c, 180 - a, x2, y2 - cerca, { tam, peso: 500 });
        }
      }
    }
    circulo(c, cx, cy, 5, COLOR.tinta);
  }

  // Robot de lado: mira a la derecha. x es donde está su sensor; y, el piso.
  function robot(c, x, y, alto) {
    const ancho = alto * 0.95;
    c.fillStyle = COLOR.rojo;
    c.fillRect(x - ancho, y - alto, ancho * 0.86, alto * 0.78);
    c.fillStyle = COLOR.tinta;
    c.fillRect(x - ancho * 0.14, y - alto * 0.85, ancho * 0.14, alto * 0.4);
    circulo(c, x - ancho * 0.8, y - alto * 0.18, alto * 0.18, COLOR.tinta);
    circulo(c, x - ancho * 0.28, y - alto * 0.18, alto * 0.18, COLOR.tinta);
  }

  // Pista: dos triángulos que apuntan hacia donde se puede mover.
  function pista(c, x, y, eje, separacion) {
    c.fillStyle = COLOR.tinta;
    c.beginPath();
    for (const s of [-1, 1]) {
      const base = s * separacion;
      const P = (a, b) => (eje === 'x' ? [x + a, y + b] : [x + b, y + a]);
      c.moveTo(...P(base, -11));
      c.lineTo(...P(base, 11));
      c.lineTo(...P(base + s * 16, 0));
      c.closePath();
    }
    c.fill();
  }

  // Predicción de la persona: un alfiler con "?". La punta toca (x, y); lado 1 cuelga, -1 va arriba.
  const ALFILER = 34;
  function prediccion(c, x, y, lado) {
    linea(c, [[x, y], [x, y + lado * ALFILER]], { ancho: 3 });
    circulo(c, x, y + lado * ALFILER, 14, COLOR.tinta);
    texto(c, '?', x, y + lado * ALFILER + 1, { tam: 18, color: COLOR.blanco });
  }

  // Azar repetible: la misma lección se comporta igual cada vez, y las pruebas también.
  function azar(semilla) {
    let a = semilla;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const api = { COLOR, RAD, limitar, texto, linea, circulo, regla, polar, sector, transportador, robot, pista, prediccion, ALFILER, azar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Dibujo = api;
})(typeof window !== 'undefined' ? window : globalThis);
