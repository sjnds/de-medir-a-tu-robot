const test = require('node:test');
const assert = require('node:assert');
const TEMARIO = require('../js/temario.js');
const { JUEGOS } = require('./jugador.js');

const temas = TEMARIO.flatMap((e) => e.temas);

test('hay más de 30 temas, cada uno completo y con 6 lecciones', () => {
  assert.ok(temas.length > 30);
  assert.equal(new Set(temas.map((t) => t.id)).size, temas.length);
  for (const t of temas) {
    for (const campo of ['nombre', 'pregunta', 'toca', 'casa']) assert.ok(t[campo], `${t.id}: ${campo}`);
    assert.equal(t.lecciones.length, 6, t.id);
    for (const l of t.lecciones) assert.ok(l.length === 3 && l.every(Boolean), `${t.id}: ${l}`);
  }
});

test('ningún tema pide algo que se enseña después', () => {
  const vistos = new Set();
  for (const t of temas) {
    for (const n of t.necesita) assert.ok(vistos.has(n), `${t.id} pide ${n} antes de tiempo`);
    vistos.add(t.id);
  }
});

test('nombres cortos', () => {
  for (const t of temas) for (const [nombre] of t.lecciones) assert.ok(nombre.split(' ').length <= 3, `${t.id}: ${nombre}`);
});

test('los temas listos son justo los que se juegan, con las mismas lecciones', () => {
  assert.deepEqual(temas.filter((t) => t.listo).map((t) => t.id).sort(), Object.keys(JUEGOS).sort());
  for (const [id, juego] of Object.entries(JUEGOS)) {
    assert.deepEqual(temas.find((t) => t.id === id).lecciones.map(([n]) => n), juego.lecciones.map((l) => l.nombre));
  }
});
