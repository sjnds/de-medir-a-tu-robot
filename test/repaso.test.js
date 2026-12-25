const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { leer, registrar, pendiente } = require('../js/repaso.js');
const HOJAS = require('../js/hojas.js');
const { jugar, JUEGOS } = require('./jugador.js');

test('el progreso guardado antes no se pierde', () => {
  assert.deepEqual(leer([0, 'regla/2'], '2026-12-25'), { 'pid/0': [0, '2026-12-25'], 'regla/2': [0, '2026-12-25'] });
  assert.deepEqual(leer(null, '2026-12-25'), {});
  assert.deepEqual(leer({ 'pid/5': [2, '2026-12-01'] }, '2026-12-25'), { 'pid/5': [2, '2026-12-01'] });
});

test('el repaso aparece al día siguiente y luego espera más', () => {
  const ids = ['regla/5', 'pid/5'];
  let p = registrar({}, 'regla/5', '2026-12-31');
  assert.equal(pendiente(p, ids, '2026-12-31'), null);
  assert.equal(pendiente(p, ids, '2027-01-01'), 'regla/5');
  p = registrar(p, 'regla/5', '2027-01-01', true);
  assert.equal(pendiente(p, ids, '2027-01-03'), null);
  assert.equal(pendiente(p, ids, '2027-01-04'), 'regla/5');
  assert.deepEqual(registrar(p, 'regla/5', '2027-01-09'), p, 'volver a jugar no cambia el repaso');
  p = registrar(p, 'pid/5', '2026-12-20');
  assert.equal(pendiente(p, ids, '2027-01-04'), 'pid/5', 'primero el más atrasado');
  assert.equal(pendiente(p, ['regla/4'], '2027-02-01'), null);
});

test('cada tema tiene repaso con otros datos y hoja completa', () => {
  assert.deepEqual(Object.keys(HOJAS).sort(), Object.keys(JUEGOS).sort());
  for (const [id, j] of Object.entries(JUEGOS)) {
    assert.ok(j.lecciones.at(-1).repaso, id);
    const h = HOJAS[id];
    assert.ok(h.titulo && h.piensa && h.necesitas.length && h.pasos.length >= 4 && h.columnas.length === 4 && h.filas, id);
  }
});

test('repasos: la respuesta de antes ya no sirve y la nueva sí', () => {
  const abrir = (id) => jugar(id, 'Reto final', { repaso: true });
  const intentar = (id, viejo, nuevo) => {
    const j = abrir(id);
    viejo(j); assert.notEqual(j.paso, 'logrado', `${id}: sirvió la respuesta vieja`);
    nuevo(j); assert.equal(j.paso, 'logrado', id);
  };
  const pon = (k, v, s) => (j) => j.pon(k, v).boton().espera(s);
  intentar('regla', pon('fina', 4.7, 1), pon('fina', 3.8, 1));
  intentar('angulos', (j) => [40, 125, 73].forEach((a) => pon('angulo', a, 1)(j)), (j) => [152, 62, 108].forEach((a) => pon('angulo', a, 1)(j)));
  intentar('distancia', pon('frena', 22, 8), pon('frena', 29, 8));
  intentar('filtros', pon('impar', 7, 8), pon('impar', 11, 8));
  intentar('servo', (j) => { j.pon('velocidad', 3); pon('angulo', 82, 4)(j); }, pon('angulo', 101, 4));
  const pid = abrir('pid').boton().espera(20);
  assert.notEqual(pid.paso, 'logrado');
  pid.pon('p', 1).pon('i', 0.4).pon('d', 0.4).espera(80);
  assert.equal(pid.paso, 'logrado');
});

test('sin internet se guarda todo lo que index.html necesita', () => {
  const raiz = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const usa = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)/g)].map((m) => m[1]).sort();
  const lista = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8').match(/ARCHIVOS = \[([^\]]+)\]/)[1];
  const guarda = [...lista.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((x) => x !== './').sort();
  assert.deepEqual(guarda, usa);
});

test('index.html pide la versión actual de sus archivos', () => {
  const { conVersion } = require('../herramientas/version.js');
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.equal(html, conVersion(html), 'falta correr: node herramientas/version.js');
});
