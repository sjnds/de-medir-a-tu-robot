// Una partida es una lección abierta. Aquí no hay nada de pantalla: por eso las pruebas pueden jugarla.
//
// Un juego (js/temas/*.js) tiene:
//   lecciones   contenido: { nombre, valores, pasos, ...datos de la escena }
//   controles   deslizadores: { clave: { texto, min, max, step, unidad } }; sin unidad no se muestra el número
//   crear(leccion)                     estado inicial (s)
//   tick(s, dt, valor, partida)        avanza el tiempo
//   medidas(w, h, s)                   tamaños de la escena
//   asas(s, m, partida)                lo que se puede tomar: { x, y, r | caja, eje, mover(p, d), tecla(dx, dy), soltar }
//   dibujar(c, s, m, partida)
//   s.pin, s.predice                  dónde está la marca de predicción; predice es null si no la tocó
//   acciones, alPaso, alCambiar, repetir (opcionales)
//
// Un paso muestra una frase y, si hace falta, detalle, controles y un botón (con "accion" y "sigue").
// "cuando" dice a qué paso ir según lo que ocurre:
//   c.s   estado de la escena      c.t      segundos en este paso     c.valor      deslizadores
//   c.toco  ya movió algo          c.sujeto lo tiene agarrado
// "predice" pide poner una marca antes de ver qué pasa. Siempre se puede saltar con el botón.
// "ayuda" aparece solo si la persona se tarda. "final" da la lección por hecha.
(function (raiz) {
  const llamar = (algo, c) => (typeof algo === 'function' ? algo(c) : algo);

  // En un repaso, la lección cambia sus datos (leccion.repaso) para que no baste recordar el número.
  function abrirPartida(juego, n, { repaso = false } = {}) {
    const original = juego.lecciones[n];
    const leccion = repaso ? { ...original, ...original.repaso } : original;
    const p = {
      juego, leccion, n, repaso,
      s: juego.crear(leccion),
      valor: Object.fromEntries(Object.entries(juego.controles).map(([k, x]) => [k, leccion.valores?.[k] ?? x.min])),
      paso: null, nombre: '', t: 0,
      toco: false,      // en este paso
      tocoAlgo: false,  // en toda la lección: apaga la pista
      sujeto: false,
      alEntrar: null,   // aviso para la pantalla

      contexto: () => ({ s: p.s, estado: p.s.estado, faltan: p.s.faltan, t: p.t, toco: p.toco, sujeto: p.sujeto, valor: p.valor }),
      irA(nombre) {
        if (p.paso?.predice) p.tocoAlgo = false; // la pista pasa al objeto que sigue
        p.nombre = nombre;
        p.paso = leccion.pasos[nombre];
        p.t = 0;
        p.toco = false;
        juego.alPaso?.(p.s, nombre, p);
        p.alEntrar?.();
      },
      textos() {
        const c = p.contexto();
        const a = p.paso.ayuda;
        const conAyuda = a && p.t > a.tras && (!a.si || a.si(c));
        return { frase: llamar(p.paso.frase, c), detalle: conAyuda ? a.texto : llamar(p.paso.detalle, c) || '' };
      },
      avanzar(dt) {
        juego.tick?.(p.s, dt, p.valor, p);
        p.t += dt;
      },
      revisar() {
        const c = p.contexto();
        const salto = (p.paso.cuando || []).find(([condicion]) => condicion(c));
        if (salto) p.irA(salto[1]);
      },
      boton() {
        if (p.paso.accion) juego.acciones[p.paso.accion](p.s, p.valor, p);
        if (p.paso.sigue) p.irA(p.paso.sigue);
      },
      cambiar(k, v) {
        p.valor[k] = v;
        p.toco = p.tocoAlgo = true;
        juego.alCambiar?.(p.s, k, p);
      },
      tomar(asa, punto) { p.sujeto = p.toco = p.tocoAlgo = true; asa.tomar?.(punto); },
      soltar(asa) {
        p.sujeto = false;
        if (asa.soltar?.() === 'sigue' && p.paso.sigue) p.irA(p.paso.sigue);
      },
    };
    p.irA('inicio');
    return p;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { abrirPartida };
  else raiz.Motor = { abrirPartida };
})(typeof window !== 'undefined' ? window : globalThis);
