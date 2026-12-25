// Juega lecciones sin navegador: mismos pasos, mismos gestos, un lienzo de mentira.
const { abrirPartida } = require('../js/motor.js');
const JUEGOS = Object.fromEntries(['regla', 'angulos', 'distancia', 'filtros', 'servo', 'pid'].map((t) => [t, require(`../js/temas/${t}.js`)]));
const DT = 1 / 240;

const nada = () => {};
const lienzo = () => new Proxy({}, { get: (o, k) => o[k] ?? nada, set: (o, k, v) => { o[k] = v; return true; } });

function jugar(id, nombre, { repaso = false, w = 375, h = 430 } = {}) {
  const juego = JUEGOS[id];
  const n = juego.lecciones.findIndex((l) => l.nombre === nombre);
  const p = abrirPartida(juego, n, { repaso });
  const j = {
    p,
    get paso() { return p.nombre; },
    get s() { return p.s; },
    get m() { return juego.medidas(w, h, p.s); },
    textos: () => p.textos(),
    espera(segundos, mientras = () => true) {
      for (let i = 0; i < segundos / DT && mientras(); i++) {
        p.avanzar(DT);
        if (i % 4 === 0) p.revisar();
        if (i % 24 === 0) { p.textos(); juego.dibujar(lienzo(), p.s, j.m, p); }
      }
      p.revisar();
      return j;
    },
    hasta: (paso, limite = 30) => j.espera(limite, () => p.nombre !== paso),
    boton: () => { p.boton(); return j; },
    pon: (k, v) => { p.cambiar(k, v); return j; },
    // Toma lo primero que se puede mover y lo lleva a un punto, pasando por en medio.
    // Con cual: 1 toma lo segundo (en PID, la pelota cuando también está la marca).
    arrastra(destino, { soltar = true, cual = 0 } = {}) {
      const asa = juego.asas(p.s, j.m, p)[cual];
      const ini = { x: asa.x, y: asa.y };
      const fin = typeof destino === 'function' ? destino(j.m, ini) : destino;
      p.tomar(asa, ini);
      for (let k = 1; k <= 10; k++) {
        const q = { x: ini.x + ((fin.x - ini.x) * k) / 10, y: ini.y + ((fin.y - ini.y) * k) / 10 };
        asa.mover(q, { x: q.x - ini.x, y: q.y - ini.y });
        j.espera(DT * 4);
      }
      if (soltar) { p.soltar(asa); j.espera(DT * 4); } else j.asa = asa;
      return j;
    },
    suelta() { p.soltar(j.asa); return j.espera(DT * 4); },
  };
  return j;
}
module.exports = { jugar, JUEGOS };
