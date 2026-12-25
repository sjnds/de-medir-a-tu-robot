// Datos inventados por el propio modelo, con fricción conocida: la herramienta debe recuperarla.
const test = require('node:test');
const assert = require('node:assert');
const { leer, ensayos, ajustar } = require('../prototipo/comparar.js');
const { crearEstado, avanzar, CONFIG } = require('../js/fisica.js');
const { azar } = require('../js/dibujo.js');

function csv({ friccion, angulo = 2, espera = 0.3, ruido = 0.3, semilla = 1 }) {
  const r = azar(semilla);
  const e = crearEstado();
  let t = 0;
  const filas = ['ms,lectura_cm,posicion_cm,meta_cm,angulo_grados'];
  for (let k = 0; k < 90; k++) {
    const a = k < 20 ? 0 : angulo;
    while (t < k * 0.06) { avanzar(e, a, { friccion, sujeta: t < 1.2 + espera }); t += CONFIG.dt; }
    filas.push(`${k * 60},${k % 17 === 9 ? '-1.0' : (e.x + (r() * 2 - 1) * ruido).toFixed(1)},0.0,20.0,${a.toFixed(1)}`);
  }
  return filas.join('\n');
}
module.exports = { csv };

test('lee lo del Monitor Serie aunque haya líneas cortadas', () => {
  const f = leer('ms,lectura_cm,posicion_cm,meta_cm,angulo_grados\r\n60,5.1,5.1,20.0,0.0\r\n12,\n120,5.0,5.0,20.0,2.0\n,,,,\n');
  assert.deepEqual(f, [{ t: 0.06, x: 5.1, angulo: 0 }, { t: 0.12, x: 5, angulo: 2 }]);
});

test('sin ensayos no inventa resultado', () => {
  assert.deepEqual(ensayos(leer('')), []);
  assert.deepEqual(ensayos(leer(Array.from({ length: 50 }, (_, k) => `${k * 60},5.0,5.0,20.0,${k < 20 ? 0 : 2}`).join('\n'))), [], 'la pelota no rodó');
});

test('recupera la fricción con cinco ensayos, y separa cada uno', () => {
  for (const friccion of [0.2, 0.8]) {
    const texto = [1, 2, 3, 4, 5].map((semilla) => csv({ friccion, semilla, espera: semilla * 0.1 })).join('\n');
    const lista = ensayos(leer(texto));
    assert.equal(lista.length, 5);
    const res = lista.map(ajustar);
    const media = res.reduce((s, r) => s + r.friccion, 0) / 5;
    assert.ok(Math.abs(media - friccion) < 0.15, `esperaba ${friccion}, salió ${media}: ${res.map((r) => r.friccion)}`);
    for (const r of res) assert.ok(r.error < 0.3);
  }
});
