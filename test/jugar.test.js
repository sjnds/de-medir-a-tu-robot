// Cada lección nueva se juega completa: primero debe fallar como promete y luego poder resolverse.
const test = require('node:test');
const assert = require('node:assert');
const { jugar } = require('./jugador.js');

const mueve = (dx, dy = 0) => (m, i) => ({ x: i.x + dx * (m.cm || 1), y: i.y + dy });
const es = (j, paso) => assert.equal(j.paso, paso);

// Regla -------------------------------------------------------------------
test('Regla · Compara: 4 zapatos, 6 zapatos, 24 cm', () => {
  const j = jugar('regla', 'Compara');
  j.arrastra(mueve(12)); es(j, 'inicio');
  j.arrastra(mueve(12)); es(j, 'grandes');
  j.boton(); es(j, 'predice');
  j.boton().arrastra(mueve(20)); es(j, 'chicos'); // se puede saltar la predicción
  assert.equal(j.textos().detalle, 'Cambió el zapato, no la tabla.');
  j.boton().arrastra(mueve(24)); es(j, 'logrado');
});
test('Regla · El cero: empieza marcando 8 y mide 9', () => {
  const j = jugar('regla', 'El cero').boton();
  assert.match(j.textos().frase, /8$/);
  j.arrastra(mueve(2)); es(j, 'mide');
  j.arrastra(mueve(-1)); es(j, 'logrado');
});
test('Regla rota: leer 10 está mal, 7 está bien', () => {
  const j = jugar('regla', 'Regla rota');
  j.pon('medida', 10).boton().espera(1); es(j, 'inicio');
  assert.equal(j.textos().detalle, 'Te pasaste 3 cm.');
  j.pon('medida', 7).boton().espera(1); es(j, 'logrado');
});
test('Milímetros: 6 no alcanza, 6.4 sí', () => {
  const j = jugar('regla', 'Milímetros').boton();
  j.boton().espera(1);
  assert.equal(j.textos().detalle, 'Te faltaron 0.4 cm.');
  j.pon('fina', 6.4).boton().espera(1); es(j, 'logrado');
});
test('Mira de frente: de lado se lee de más o de menos', () => {
  const j = jugar('regla', 'Mira de frente');
  assert.match(j.textos().frase, /11\.0$/);
  j.arrastra(mueve(10)); es(j, 'inicio');
  assert.match(j.textos().frase, /6\.0$/);
  j.arrastra(mueve(-4)); es(j, 'logrado');
});
test('Regla · Reto: larga no entra, corta queda floja, 4.7 entra', () => {
  const j = jugar('regla', 'Reto final');
  j.arrastra(mueve(-0.4)); // el 3 queda al inicio del hueco: 7.7 - 3
  assert.ok(Math.abs(j.s.x + 1) < 0.01);
  j.pon('fina', 7.7).boton().espera(1); assert.match(j.textos().detalle, /muy larga/);
  j.pon('fina', 4).boton().espera(1); assert.match(j.textos().detalle, /floja/);
  j.pon('fina', 4.7).boton().espera(1); es(j, 'logrado');
});

// Transportador -------------------------------------------------------------
const enAngulo = (cx, cy, r, a) => ({ x: cx + r * Math.cos((a * Math.PI) / 180), y: cy - r * Math.sin((a * Math.PI) / 180) });
test('Abre más: igualar las puntas no basta, igualar la abertura sí', () => {
  const j = jugar('angulos', 'Abre más');
  j.arrastra((m) => enAngulo(m.x, m.y2, m.chico, 80)); es(j, 'inicio');
  j.arrastra((m) => enAngulo(m.x, m.y2, m.chico, 41)); es(j, 'logrado');
  j.espera(1);
});
test('El centro: corrido marca mal; en la esquina marca 60', () => {
  const j = jugar('angulos', 'El centro');
  assert.notEqual(j.textos().frase, 'Así marca 60 grados');
  j.arrastra((m, i) => ({ x: i.x + 0.4 * m.r, y: i.y - 0.14 * m.r })); es(j, 'logrado');
});
test('Dos escalas: 120 está mal, 60 bien', () => {
  const j = jugar('angulos', 'Dos escalas');
  j.pon('angulo', 120).boton().espera(0.2); es(j, 'inicio');
  assert.equal(j.textos().detalle, 'Te pasaste.');
  j.pon('angulo', 60).boton().espera(0.2); es(j, 'logrado');
});
for (const sentido of [1, -1]) test(`Vuelta entera, sentido ${sentido}`, () => {
  const j = jugar('angulos', 'Vuelta entera');
  const girar = (grados) => { for (let a = 0; a < grados; a += 30) { const g = j.s.giro + 30 * sentido; j.arrastra((m) => enAngulo(m.cx, m.cy, m.r, g)); } };
  girar(180); es(j, 'inicio');
  girar(180); es(j, 'igual');
  j.boton(); girar(90); es(j, 'logrado');
  assert.equal(Math.abs(j.s.giro), 450);
});
test('Error pequeño: 5 cm a 1 metro, 52 cm a 10', () => {
  const j = jugar('angulos', 'Error pequeño');
  assert.match(j.textos().frase, /falla 5 cm/);
  j.arrastra((m, i) => ({ x: m.x + 10 * m.metro, y: i.y })); es(j, 'logrado');
  assert.match(j.textos().frase, /52 cm/);
});
test('Transportador · Reto: tres blancos', () => {
  const j = jugar('angulos', 'Reto final');
  j.pon('angulo', 90).boton().espera(1); assert.equal(j.s.blancos.length, 3);
  for (const a of [41, 123, 73]) j.pon('angulo', a).boton().espera(1);
  es(j, 'logrado');
});

// Distancia -----------------------------------------------------------------
test('El eco: sin mover la pared no hay nada que comparar; más lejos tarda más', () => {
  const j = jugar('distancia', 'El eco');
  j.boton().hasta('otra').boton().espera(10); es(j, 'otra');
  j.arrastra(mueve(30)).boton().espera(10); es(j, 'logrado');
  assert.match(j.textos().detalle, /Más lejos/);
});
test('La mitad: se divide entre dos', () => {
  const j = jugar('distancia', 'La mitad').boton().hasta('corrige');
  j.pon('entre', 3).espera(2); es(j, 'corrige');
  j.pon('entre', 2).espera(1); es(j, 'logrado');
});
test('Punto ciego: muy cerca lee cualquier cosa', () => {
  const j = jugar('distancia', 'Punto ciego');
  j.arrastra(mueve(-11)).espera(1); es(j, 'loco');
  assert.ok(j.s.lee >= 20);
  j.arrastra(mueve(8)); es(j, 'logrado');
});
test('De lado: girada pierde el eco', () => {
  const j = jugar('distancia', 'De lado');
  j.arrastra((m, i) => ({ x: i.x + 80, y: i.y + 20 })).espera(0.5); es(j, 'perdido');
  assert.equal(j.s.lee, null);
  j.arrastra((m, i) => ({ x: m.x0 + 12 * m.cm, y: i.y })); es(j, 'logrado');
});
test('Compara: el ajuste sirve en todos lados', () => {
  const j = jugar('distancia', 'Compara');
  j.pon('ajuste', 3).espera(1); es(j, 'inicio');
  j.pon('ajuste', -3).espera(1); es(j, 'prueba');
  j.arrastra(mueve(8)); es(j, 'logrado');
});
test('Distancia · Reto: frenar a 10 choca; hay que avisar antes', () => {
  const j = jugar('distancia', 'Reto final');
  const probar = (cm) => j.pon('frena', cm).boton().espera(6);
  probar(10); es(j, 'otra'); assert.ok(j.s.choco);
  probar(35); es(j, 'otra'); assert.match(j.textos().detalle, /pronto/);
  probar(22); es(j, 'logrado');
});

// Señal con ruido -------------------------------------------------------------
test('Tiembla: las lecturas cambian aunque la pelota esté quieta', () => {
  const j = jugar('filtros', 'Tiembla');
  j.espera(2); assert.equal(j.s.historia.length, 0, 'nada se mueve antes de encender');
  j.boton().hasta('mueve');
  assert.ok(new Set(j.s.historia.map((x) => x.l.toFixed(2))).size > 20);
  j.arrastra(mueve(15)).espera(3); es(j, 'logrado');
});
const temblor = (j) => { const v = j.s.historia.slice(0, 40).map((x) => x.cree); return Math.max(...v) - Math.min(...v); };
test('Promedia: más lecturas tiemblan menos', () => {
  const j = jugar('filtros', 'Promedia').boton().espera(4); es(j, 'prueba');
  const antes = temblor(j);
  j.pon('n', 12).espera(4); es(j, 'logrado');
  assert.ok(temblor(j) < antes / 2);
});
test('Llega tarde: con 40 atrasa; con 8 y otro movimiento se logra', () => {
  const j = jugar('filtros', 'Llega tarde').boton().espera(3);
  j.arrastra(mueve(15)).espera(0.5); es(j, 'tarde');
  assert.ok(Math.abs(j.s.cree - j.s.x) > 5);
  j.arrastra(mueve(-10)).espera(3); es(j, 'tarde');
  j.pon('n', 8).arrastra(mueve(10)).espera(2); es(j, 'logrado');
});
test('El salto: el promedio salta, la mediana no', () => {
  const j = jugar('filtros', 'El salto').boton().espera(5);
  const antes = temblor(j);
  j.boton().espera(6); es(j, 'logrado');
  assert.ok(temblor(j) < antes, `${temblor(j)} < ${antes}`);
  assert.ok(Math.max(...j.s.historia.slice(0, 80).map((x) => Math.abs(x.cree - j.s.x))) < 3);
});
test('Poco a poco: mezclar 20% calma y todavía sigue a la pelota', () => {
  const j = jugar('filtros', 'Poco a poco').boton().espera(2);
  j.arrastra(mueve(10)).espera(2); es(j, 'prueba');
  j.pon('nuevo', 20).arrastra(mueve(-10)).espera(2); es(j, 'logrado');
  assert.ok(Math.abs(j.s.cree - j.s.x) < 2);
});
test('Ruido · Reto: pocas lecturas ven fantasmas, demasiadas chocan', () => {
  const con = (n) => { const j = jugar('filtros', 'Reto final'); j.pon('impar', n).boton().espera(8); return j; };
  for (const n of [1, 3]) assert.equal(con(n).s.fin, 'fantasma', `n=${n}`);
  for (const n of [7, 9, 11, 13]) es(con(n), 'logrado');
  for (const n of [23, 25]) assert.equal(con(n).s.fin, 'choco', `n=${n}`);
});

// Servo -----------------------------------------------------------------------
test('Pide un ángulo: el motor sigue girando al apagarlo; el servo llega', () => {
  const j = jugar('servo', 'Pide un ángulo').boton().espera(0.5);
  const a = j.s.a;
  j.boton().hasta('motor'); es(j, 'motor');
  assert.ok(j.s.a > a + 10);
  j.boton().espera(2); es(j, 'servo');
  j.pon('angulo', 120).espera(2); es(j, 'logrado');
});
test('El tope: pide 200 y se queda en 180', () => {
  const j = jugar('servo', 'El tope').pon('lejos', 200).espera(1); es(j, 'zumba');
  assert.equal(j.s.a, 180);
  j.pon('lejos', 170).espera(1); es(j, 'logrado');
});
test('Su cero: -14 lo endereza', () => {
  const j = jugar('servo', 'Su cero').espera(1);
  assert.equal(Math.round(j.s.a), 104);
  j.pon('ajuste', 10).espera(2); es(j, 'inicio');
  j.pon('ajuste', -14).espera(2); es(j, 'logrado');
});
test('Suave: rápido se cae, lento llega', () => {
  const j = jugar('servo', 'Suave').boton().espera(3); es(j, 'cayo');
  j.pon('velocidad', 3).boton().espera(4); es(j, 'logrado');
});
test('Muy pesado: lejos no puede, cerca sí', () => {
  const j = jugar('servo', 'Muy pesado').espera(1);
  assert.ok(j.s.a < -20);
  j.arrastra((m, i) => ({ x: m.cx + (6 / 13) * m.r, y: i.y })).espera(2); es(j, 'logrado');
});
test('Servo · Reto: 90 queda inclinado, 82 nivela', () => {
  const j = jugar('servo', 'Reto final');
  j.pon('angulo', 82).boton().espera(3); es(j, 'inicio'); assert.match(j.textos().detalle, /cayó/);
  j.pon('velocidad', 3).pon('angulo', 90).boton().espera(3); assert.match(j.textos().detalle, /Pediste 90/);
  j.pon('angulo', 82).boton().espera(3); es(j, 'logrado');
});

// PID con el motor común --------------------------------------------------------
test('PID: Freno y Reto final se juegan con el motor común', () => {
  const f = jugar('pid', 'Freno').boton().espera(8); es(f, 'prueba');
  f.pon('d', 0.4).espera(15); es(f, 'logrado');
  f.arrastra(mueve(-20)).espera(10); assert.ok(f.s.estado.logrado);
  const r = jugar('pid', 'Reto final').boton();
  r.pon('p', 1).pon('i', 0.4).pon('d', 0.4).espera(60); es(r, 'logrado');
});
test('PID: soltar la pelota también empieza la lección', () => {
  const j = jugar('pid', 'Fuerza').arrastra(mueve(5), { cual: 1 }); es(j, 'prueba');
  assert.equal(j.s.sujeta, false);
});

// Predicciones ------------------------------------------------------------------
test('Predice en Compara: 4 zapatos chicos llegan a 16', () => {
  for (const [marca, texto] of [[16, /justo/], [24, /no llegan/], [8, /pasan/]]) {
    const j = jugar('regla', 'Compara').arrastra(mueve(24)).boton();
    j.arrastra((m, i) => ({ x: m.x0 + marca * m.cm, y: i.y }));
    assert.equal(j.s.predice, marca);
    j.boton().arrastra(mueve(20)); es(j, 'chicos');
    assert.match(j.textos().detalle, texto);
  }
});
test('Predice en El cero: compara lo dicho con los 9 cm', () => {
  for (const [marca, texto] of [[9, /Como dijiste/], [8, /Dijiste 8/]]) {
    const j = jugar('regla', 'El cero').arrastra((m, i) => ({ x: m.x0 + marca * m.cm, y: i.y }));
    es(j, 'inicio');
    j.boton().arrastra(mueve(1)); es(j, 'logrado');
    assert.match(j.textos().detalle, texto);
  }
});
test('Predice en Fuerza: la marca se pone, no suelta la pelota y la pelota no se detiene', () => {
  const j = jugar('pid', 'Fuerza').espera(1).arrastra((m, i) => ({ x: i.x + 15 * m.cm, y: i.y }));
  es(j, 'inicio');
  assert.ok(j.s.predice > 20 && j.s.sujeta);
  j.boton().espera(20); es(j, 'falla');
  assert.equal(j.s.estado.logrado, false);
});
test('Predice en Memoria: dice a cuántos cm de la marca paró', () => {
  const con = (marca) => {
    const j = jugar('pid', 'Memoria').espera(1);
    if (marca !== undefined) { j.p.tomar({}); j.s.pin = j.s.predice = marca; j.p.soltar({}); }
    j.boton().hasta('falla');
    // Ya casi no se mueve cuando se compara.
    assert.ok(Math.abs(j.s.estado.v) < 1 && Math.abs(j.s.paro - 33) < 1, `paró en ${j.s.paro}, v=${j.s.estado.v}`);
    return j.textos().detalle;
  };
  assert.match(con(28), /^Paró a 5 cm/);
  assert.match(con(33), /Donde dijiste/);
  assert.match(con(), /note el error/);
});
