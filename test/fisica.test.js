const test = require('node:test');
const assert = require('node:assert');
const { CONFIG, crearEstado, controlar, avanzar } = require('../js/fisica.js');

function correr(p, d, segundos) {
  const e = crearEstado();
  while (!e.logrado && e.t < segundos) avanzar(e, controlar(e, { p, d }));
  return e;
}

test('con la regla nivelada la pelota no se mueve', () => {
  const e = crearEstado();
  for (let i = 0; i < 480; i++) avanzar(e, 0);
  assert.equal(e.x, CONFIG.inicio);
});

test('la aceleración coincide con (5/7) g sen(ángulo)', () => {
  const e = crearEstado();
  e.angulo = 5;
  avanzar(e, 5);
  const esperada = (5 / 7) * 981 * Math.sin((5 * Math.PI) / 180);
  assert.ok(Math.abs(e.v / CONFIG.dt - esperada) < 0.01);
});

test('la pelota nunca sale de la regla ni excede el ángulo', () => {
  const e = crearEstado();
  while (e.t < 30) {
    avanzar(e, Math.sin(e.t) * 90);
    assert.ok(e.x >= 0 && e.x <= CONFIG.largo);
    assert.ok(Math.abs(e.angulo) <= CONFIG.anguloMax);
  }
});

test('sujeta, la pelota no rueda aunque la regla se incline', () => {
  const e = crearEstado();
  for (let i = 0; i < 240; i++) avanzar(e, 10, { sujeta: true });
  assert.equal(e.x, CONFIG.inicio);
  assert.ok(e.angulo > 9);
});

// El control de fuerza va de 0.5 a 3.
test('solo con fuerza no se detiene, ni en 3 minutos', () => {
  for (let i = 5; i <= 30; i++) assert.equal(correr(i / 10, 0, 180).logrado, false, `P=${i / 10}`);
});

// Límite conocido: por debajo de ese rango la fricción alcanza a frenarla.
test('con fuerza casi nula sí se detiene, pero muy lento', () => {
  const e = correr(0.05, 0, 60);
  assert.ok(e.logrado && e.t > 20);
});

test('con freno suficiente se detiene en todo el rango de fuerza', () => {
  for (let i = 5; i <= 30; i++) assert.ok(correr(i / 10, 0.5, 10).logrado, `P=${i / 10}`);
});

test('a mano se puede lograr con reacciones de medio segundo', () => {
  const e = crearEstado();
  const visto = [];
  let angulo = 0;
  for (let n = 0; !e.logrado && e.t < 30; n++) {
    visto.push([e.x, e.v]);
    const [x, v] = visto[Math.max(0, n - 120)];
    if (n % 48 === 0) angulo = Math.max(-CONFIG.anguloMano, Math.min(CONFIG.anguloMano, 0.1 * (CONFIG.meta - x) - 0.15 * v));
    avanzar(e, angulo, { friccion: CONFIG.friccionMano });
  }
  assert.ok(e.logrado);
});
