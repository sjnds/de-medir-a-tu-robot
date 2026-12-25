const test = require('node:test');
const assert = require('node:assert');
const P = require('../js/portada.js');
const TEMARIO = require('../js/temario.js');

const esperar = (s, segundos) => { for (let i = 0; i < segundos * 240; i++) P.tick(s, 1 / 240); };

test('la portada muestra las mismas etapas que el temario', () => {
  assert.deepEqual(P.FRASES.map(([n]) => n), TEMARIO.map((e) => e.etapa));
});

test('nada se mueve antes del primer toque', () => {
  const s = P.crear();
  assert.ok(P.enCalma(s));
  esperar(s, 5);
  assert.equal(s.e.x, 2);
  assert.equal(s.e.angulo, 0);
});

test('arrastrar arma el robot por etapas y regresar no quita piezas', () => {
  const s = P.crear();
  const vistas = new Set();
  for (let x = 2; x <= 40; x += 1) { P.mover(s, x); vistas.add(P.texto(s)[0]); }
  assert.equal(vistas.size, 6);
  P.mover(s, 0);
  assert.equal(s.etapa, 5);
});

test('a medio armar la pelota se queda; ya armado, el robot la regresa al centro', () => {
  const s = P.crear();
  P.mover(s, 25); P.soltar(s); esperar(s, 5);
  assert.equal(s.e.x, 25);
  assert.ok(P.enCalma(s));
  for (const x of [39, 1]) {
    P.mover(s, x); esperar(s, 0.5); P.soltar(s); esperar(s, 12);
    assert.ok(Math.abs(s.e.x - 20) < 2, `quedó en ${s.e.x}`);
  }
});
