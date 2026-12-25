// Prueba el control de la placa contra el simulador, con las limitaciones de un sensor real:
// mide cada 60 ms, tiembla y a veces falla. No sustituye probarlo en la mesa.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const readline = require('node:readline');
const { spawn, spawnSync } = require('node:child_process');
const { crearEstado, avanzar, CONFIG } = require('../js/fisica.js');
const { azar } = require('../js/dibujo.js');

const PERIODO = 0.06;
const hayCompilador = !spawnSync('c++', ['--version']).error;
const binario = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pelota-')), 'control');

async function correr({ ganancias = [], mesa = 0, ruido = 0.3, locas = false, segundos = 25, semilla = 5 } = {}) {
  const placa = spawn(binario, ganancias.map(String));
  const lineas = readline.createInterface({ input: placa.stdout })[Symbol.asyncIterator]();
  const e = crearEstado({ meta: 20, mesa });
  const r = azar(semilla);
  const final = [];
  for (let k = 0; k < segundos / PERIODO; k++) {
    let l = e.x + (r() * 2 - 1) * ruido;
    if (locas && k % 40 === 25) l = 60;
    if (locas && k % 40 === 35) l = -1;
    placa.stdin.write(`${l} ${PERIODO}\n`);
    const angulo = Number((await lineas.next()).value);
    assert.ok(Math.abs(angulo) <= 8.001);
    for (let t = 0; t < PERIODO; t += CONFIG.dt) avanzar(e, angulo);
    if (k * PERIODO > segundos - 5) final.push(Math.abs(e.x - 20));
  }
  placa.stdin.end();
  return Math.max(...final); // lo más lejos que estuvo de la meta en los últimos 5 s
}

test('control de la placa', { skip: !hayCompilador && 'no hay compilador de C++' }, async (t) => {
  const c = spawnSync('c++', ['-std=c++11', '-Wall', '-Wextra', '-Werror', path.join(__dirname, 'prototipo.cpp'), '-o', binario], { encoding: 'utf8' });
  assert.equal(c.status, 0, c.stderr);
  await t.test('pelota.ino compila con un Arduino de mentira', () => {
    const r = spawnSync('c++', ['-std=c++11', '-Wall', '-fsyntax-only', '-I', path.join(__dirname, 'arduino-falso'), '-include', 'Arduino.h', '-x', 'c++', path.join(__dirname, '../prototipo/pelota/pelota.ino')], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  });
  await t.test('se queda cerca de la meta, con ruido', async () => assert.ok(await correr() < 2));
  await t.test('con la mesa chueca 3 grados', async () => assert.ok(await correr({ mesa: 3, segundos: 40 }) < 2));
  await t.test('con lecturas locas y ecos perdidos', async () => assert.ok(await correr({ locas: true }) < 2));
  await t.test('sin freno no se calma', async () => assert.ok(await correr({ ganancias: [0.6, 0, 0] }) > 4));
  await t.test('sin eco, nivela la regla', () => {
    const s = spawnSync(binario, { input: `${'5 0.06\n'.repeat(5)}${'-1 0.06\n'.repeat(5)}`, encoding: 'utf8' });
    const a = s.stdout.trim().split('\n').map(Number);
    assert.ok(a[4] > 5 && a[8] > 5 && a[9] === 0, a.join(' '));
  });
});
module.exports = { correr, binario };
