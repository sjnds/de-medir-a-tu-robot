// Compara una pelota real que rueda con la regla fija contra el modelo de js/fisica.js.
// Busca la fricción y cuánto tardó en soltarse la pelota, porque son las dos cosas que no se saben.
(function (raiz) {
  const { CONFIG, crearEstado, avanzar } = raiz.Fisica || require('../js/fisica.js');
  const FIN = [4, 36]; // cm: cerca de los topes ya no se compara

  // Acepta lo copiado del Monitor Serie, aunque traiga líneas cortadas.
  function leer(texto) {
    return texto.split(/\r?\n/)
      .map((l) => l.trim().split(',').map((x) => (x.trim() === '' ? NaN : Number(x))))
      .filter((c) => c.length === 5 && c.every(Number.isFinite))
      .map(([ms, x, , , angulo]) => ({ t: ms / 1000, x, angulo }));
  }

  // Un ensayo empieza cuando la regla pasa de nivelada a un ángulo fijo.
  function ensayos(filas) {
    const todos = [];
    for (let i = 1; i < filas.length; i++) {
      if (filas[i].angulo === 0 || filas[i - 1].angulo !== 0) continue;
      const { angulo } = filas[i];
      const t0 = filas[i].t;
      const antes = filas.slice(Math.max(0, i - 8), i + 1).filter((f) => f.x >= 0).map((f) => f.x).sort((a, b) => a - b);
      if (!antes.length) continue;
      const puntos = [];
      for (let k = i; k < filas.length && filas[k].angulo === angulo && filas[k].t - t0 < 6; k++) {
        const { x, t } = filas[k];
        if (x < 0) continue;
        if (x > FIN[1]) break;
        puntos.push({ t: t - t0, x });
      }
      const x0 = antes[Math.floor(antes.length / 2)];
      const avance = puntos.length ? puntos[puntos.length - 1].x - x0 : 0;
      if (puntos.length >= 8 && avance > 8) todos.push({ angulo, x0, puntos });
    }
    return todos;
  }

  // Posición del modelo en cada momento medido. La pelota se suelta "espera" segundos después.
  function simular({ angulo, x0, puntos }, friccion, espera) {
    const e = crearEstado();
    e.x = x0;
    let t = 0;
    return puntos.map((p) => {
      while (t < p.t) { avanzar(e, angulo, { friccion, sujeta: t < espera }); t += CONFIG.dt; }
      return e.x;
    });
  }
  const error = (ensayo, xs) => Math.sqrt(ensayo.puntos.reduce((s, p, i) => s + (p.x - xs[i]) ** 2, 0) / xs.length);

  function mejorEspera(ensayo, friccion) {
    let mejor = { error: Infinity };
    for (let espera = 0; espera <= 1; espera += 0.02) {
      const e = error(ensayo, simular(ensayo, friccion, espera));
      if (e < mejor.error) mejor = { friccion, espera, error: e };
    }
    return mejor;
  }

  function ajustar(ensayo) {
    const pruebas = [];
    for (let f = 0; f <= 3.001; f += 0.05) pruebas.push(mejorEspera(ensayo, Math.round(f * 100) / 100));
    const mejor = pruebas.reduce((a, b) => (b.error < a.error ? b : a));
    return {
      ...mejor,
      errorSupuesto: mejorEspera(ensayo, CONFIG.friccion).error,
      modelo: simular(ensayo, mejor.friccion, mejor.espera),
    };
  }

  const api = { leer, ensayos, simular, ajustar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Comparar = api;
})(typeof window !== 'undefined' ? window : globalThis);
