const test = require('node:test');
const assert = require('node:assert');
const { CONFIG, crearEstado, controlar, avanzar } = require('../js/fisica.js');
const { JUEGOS } = require('./jugador.js');

const LECCIONES = JUEGOS.pid.lecciones;
const TODAS = Object.values(JUEGOS).flatMap((j) => j.lecciones);

const leccion = (nombre) => LECCIONES.find((l) => l.nombre === nombre);

function correr(nombre, cambios = {}, segundos = 30) {
  const l = leccion(nombre);
  const e = crearEstado(l.mundo);
  while (!e.logrado && e.t < segundos) avanzar(e, controlar(e, { ...l.valores, ...cambios }));
  return e;
}

test('cada paso lleva a otro que existe y toda lección tiene final', () => {
  for (const [id, juego] of Object.entries(JUEGOS)) for (const { nombre, pasos } of juego.lecciones) {
    const donde = `${id}: ${nombre}`;
    assert.ok(pasos.inicio, donde);
    assert.ok(Object.values(pasos).some((p) => p.final), donde);
    for (const p of Object.values(pasos)) {
      if (p.sigue) assert.ok(pasos[p.sigue], donde);
      if (p.accion) assert.ok(juego.acciones[p.accion], donde);
      for (const k of p.controles || []) assert.ok(juego.controles[k], donde);
      for (const [, destino] of p.cuando || []) assert.ok(pasos[destino], donde);
      assert.ok(p.final || p.sigue || p.cuando, `${donde}: paso sin salida`);
    }
  }
});

test('las frases son cortas', () => {
  for (const l of TODAS) for (const p of Object.values(l.pasos)) {
    if (typeof p.frase === 'string') assert.ok(p.frase.split(' ').length <= 6, p.frase);
    for (const t of [p.detalle, p.ayuda?.texto]) if (typeof t === 'string') assert.ok(t.split(' ').length <= 9, t);
  }
});

test('Freno: sin freno no se detiene, con freno sí', () => {
  assert.equal(correr('Freno').logrado, false);
  assert.ok(correr('Freno', { d: 0.4 }).logrado);
});

test('Memoria: sin memoria se detiene a unos 5 cm; con memoria llega', () => {
  const sin = correr('Memoria');
  assert.equal(sin.logrado, false);
  assert.ok(Math.abs(sin.v) < 0.1 && Math.abs(sin.x - CONFIG.meta - 5) < 0.2);
  for (const i of [0.1, 0.5, 1, 2]) assert.ok(correr('Memoria', { i }).logrado, `I=${i}`);
});

test('Sensor lento: con la fuerza inicial falla; con menos fuerza lo logra', () => {
  assert.equal(correr('Sensor lento').logrado, false);
  for (const p of [0.5, 0.7, 1]) assert.ok(correr('Sensor lento', { p }).logrado, `P=${p}`);
});

test('Reto final: falla como empieza y se puede ganar', () => {
  const l = leccion('Reto final');
  const jugar = (g) => {
    const e = crearEstado(l.mundo);
    return l.marcas.every((meta) => {
      Object.assign(e, { meta, logrado: false, dentro: 0 });
      const limite = e.t + 20;
      while (!e.logrado && e.t < limite) avanzar(e, controlar(e, g));
      return e.logrado;
    });
  };
  assert.equal(jugar(l.valores), false);
  assert.equal(jugar({ p: 1, i: 0, d: 0.4 }), false, 'sin memoria no basta');
  assert.ok(jugar({ p: 1, i: 0.4, d: 0.4 }));
});
