// Modelo de una pelota que rueda sobre una regla inclinable.
// Unidades: cm, segundos y grados. La posición va de 0 a 40, como en la regla.
(function (raiz) {
  const CONFIG = {
    largo: 40,          // cm
    inicio: 5,          // cm
    meta: 28,           // cm
    gravedad: 981,      // cm/s²
    friccion: 0.2,      // 1/s (supuesto, falta medirlo)
    friccionMano: 1,    // 1/s, ayuda a propósito: a mano la pelota se frena antes
    retrasoServo: 0.05, // s (supuesto, falta medirlo)
    rebote: 0.3,        // velocidad que conserva al tocar un tope (supuesto)
    anguloMax: 10,      // grados, cuando la regla se mueve sola
    anguloMano: 4,      // grados, a mano: más suave para que dé tiempo de reaccionar
    tolerancia: 2,      // cm
    tiempoQuieta: 2,    // s seguidos dentro de la meta
    dt: 1 / 240,        // s por paso
  };

  const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

  // mesa: grados que la base está chueca. retraso: segundos que tarda en ver el sensor.
  function crearEstado({ meta = CONFIG.meta, mesa = 0, retraso = 0 } = {}) {
    return { t: 0, x: CONFIG.inicio, v: 0, angulo: 0, memoria: 0, dentro: 0, logrado: false, meta, mesa, retraso, visto: [] };
  }

  // Lo que el robot cree: dónde estaba la pelota hace un momento.
  function mirar(e) {
    return e.visto.length ? e.visto[0] : { x: e.x, v: e.v };
  }

  // P empuja según la distancia. I suma el error que no se va. D frena según la velocidad.
  // Se llama una vez por paso porque la memoria se acumula con el tiempo.
  function controlar(e, { p, i = 0, d = 0 }) {
    const { x, v } = mirar(e);
    const error = e.meta - x;
    const max = CONFIG.anguloMax;
    if (i === 0) e.memoria = 0;
    const pedido = p * error + e.memoria - d * v;
    // Con la regla ya al tope no se acumula más: sumar no ayudaría y luego costaría deshacerlo.
    if (i > 0 && Math.abs(pedido) < max) e.memoria = limitar(e.memoria + i * error * CONFIG.dt, -max, max);
    return limitar(pedido, -max, max);
  }

  // Avanza un paso. Ángulo positivo: la pelota rueda a la derecha.
  // Si la pelota está sujeta, solo se mueve la regla.
  function avanzar(e, anguloPedido, { sujeta = false, friccion = CONFIG.friccion } = {}) {
    const c = CONFIG;
    const pedido = limitar(anguloPedido, -c.anguloMax, c.anguloMax);
    e.angulo += (pedido - e.angulo) * (c.dt / c.retrasoServo);
    if (sujeta) {
      e.v = 0;
      e.dentro = 0;
      e.memoria = 0;
    } else {
      // 5/7 aparece porque parte de la energía hace girar a la esfera.
      const a = (5 / 7) * c.gravedad * Math.sin(((e.angulo + e.mesa) * Math.PI) / 180) - friccion * e.v;
      e.v += a * c.dt;
      e.x += e.v * c.dt;
      if (e.x < 0) { e.x = 0; e.v = Math.abs(e.v) * c.rebote; }
      if (e.x > c.largo) { e.x = c.largo; e.v = -Math.abs(e.v) * c.rebote; }
      e.t += c.dt;
      e.dentro = Math.abs(e.x - e.meta) <= c.tolerancia ? e.dentro + c.dt : 0;
      if (e.dentro >= c.tiempoQuieta) e.logrado = true;
    }
    if (e.retraso > 0) {
      e.visto.push({ x: e.x, v: e.v });
      while (e.visto.length > Math.round(e.retraso / c.dt)) e.visto.shift();
    }
    return e;
  }

  const api = { CONFIG, crearEstado, mirar, controlar, avanzar, limitar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Fisica = api;
})(typeof window !== 'undefined' ? window : globalThis);
