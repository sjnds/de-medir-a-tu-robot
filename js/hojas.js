// Una hoja por tema, para hacerlo con cosas reales. Se ve en pantalla o se imprime en una página.
// Ninguna necesita electricidad. Son una propuesta: falta probarlas con personas.
(function (raiz) {
  const HOJAS = {
    regla: {
      titulo: 'Mide tu cuarto',
      necesitas: ['Una regla', 'Cinco objetos', 'Cinta de papel'],
      pasos: [
        'Escribe cuánto crees que mide cada objeto.',
        'Mídelo desde el cero y anótalo.',
        'Tapa con cinta la regla del 0 al 3.',
        'Mide todo otra vez, ahora con la regla tapada.',
      ],
      columnas: ['Objeto', 'Creo que mide', 'Desde el cero', 'Con la regla tapada'], filas: 5,
      piensa: '¿Las dos medidas salieron iguales? ¿Qué tuviste que hacer distinto?',
    },
    angulos: {
      titulo: 'Tiro con ángulo',
      necesitas: ['Un transportador', 'Hilo de 1 metro', 'Cinta de papel', 'Tres objetos'],
      pasos: [
        'Marca un punto en el piso y una línea recta que salga de él.',
        'Pon los tres objetos alrededor, a menos de 1 metro.',
        'Desde el punto, mide el ángulo entre la línea y cada objeto.',
        'Quita los objetos. Con el ángulo y el hilo, marca dónde estaban.',
        'Regrésalos y mide cuánto fallaste.',
      ],
      columnas: ['Objeto', 'Ángulo', 'Distancia', 'Fallé por'], filas: 3,
      piensa: '¿Fallaste más con los objetos cercanos o con los lejanos?',
    },
    distancia: {
      titulo: 'Sé un sensor de distancia',
      necesitas: ['Una pelota', 'Una pared', 'Un cronómetro', 'Cinta métrica o regla'],
      pasos: [
        'Ponte a 1 metro de la pared.',
        'Rueda la pelota para que rebote y vuelva a ti.',
        'Mide el tiempo de ida y vuelta. Hazlo tres veces.',
        'Repite a 2 y a 3 metros, con la misma fuerza.',
        'Gira un cuaderno grande frente a la pared y rueda la pelota contra él.',
      ],
      columnas: ['Distancia', 'Tiempo 1', 'Tiempo 2', 'Tiempo 3'], filas: 3,
      piensa: 'La pelota se va frenando y el sonido casi no. ¿Cuál sirve mejor para medir?',
    },
    filtros: {
      titulo: 'La medida que tiembla',
      necesitas: ['Una regla', 'Una mesa', 'Papel y lápiz'],
      pasos: [
        'Mide el largo de la mesa con tu mano abierta. Cuenta también los pedazos.',
        'Hazlo siete veces sin mirar lo que anotaste.',
        'Inventa una octava medida muy equivocada.',
        'Saca el promedio con ella y sin ella.',
        'Ordena las siete primeras y toma la del medio. Agrega la equivocada y mira si cambia mucho.',
      ],
      columnas: ['Medida', 'Resultado', 'Medida', 'Resultado'], filas: 4,
      piensa: '¿Qué cambió más con la medida equivocada: el promedio o la del medio?',
    },
    servo: {
      titulo: 'Un servo de cartón',
      necesitas: ['Cartón', 'Un broche de dos patas', 'Un transportador', 'Un vaso de papel', 'Otra persona'],
      pasos: [
        'Dibuja medio círculo con marcas cada 30 grados.',
        'Recorta un brazo y sujétalo al centro con el broche.',
        'Una persona pide un ángulo. La otra mueve el brazo sin mirar las marcas.',
        'Repite mirando las marcas y corrigiendo.',
        'Pon el vaso en la punta y muévelo rápido y luego lento.',
      ],
      columnas: ['Ángulo pedido', 'Sin mirar', 'Mirando', '¿Cayó el vaso?'], filas: 4,
      piensa: 'Al mirar y corregir hiciste lo mismo que un servo. ¿Qué usa él en lugar de ojos?',
    },
    pid: {
      titulo: 'El robot sin ojos',
      necesitas: ['Una regla con canal o dos reglas juntas', 'Una pelota pequeña', 'Cinta de papel', 'Otra persona'],
      pasos: [
        'Marca con cinta el lugar donde debe quedarse la pelota.',
        'Una persona inclina la regla con los ojos cerrados: es el robot.',
        'La otra es el sensor y solo dice "izquierda", "derecha" o "ya".',
        'Prueben otra vez diciendo también "mucho" o "poco".',
        'Prueben una vez más, pero el sensor espera un segundo antes de hablar.',
      ],
      columnas: ['Intento', '¿Se quedó?', 'Tiempo', '¿Qué pasó?'], filas: 4,
      piensa: '¿Qué ayudó más? ¿Qué pasó cuando el sensor hablaba tarde?',
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = HOJAS;
  else raiz.HOJAS = HOJAS;
})(typeof window !== 'undefined' ? window : globalThis);
