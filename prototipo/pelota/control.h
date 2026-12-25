// El mismo control de las lecciones (fuerza, memoria y freno), para la placa.
// No usa nada de Arduino: por eso test/prototipo.test.js puede compilarlo y probarlo en la computadora.
#pragma once
#include <math.h>

struct Control {
  // Punto de partida, encontrado en simulación. En la mesa habrá que ajustarlo.
  float fuerza = 0.6;    // P: grados por cada cm de error
  float memoria = 0.1;   // I: suma el error que no se va
  float freno = 0.35;    // D: grados por cada cm/s
  float meta = 20;       // cm desde el sensor
  float anguloMax = 8;   // grados

  float posicion = 0;    // lo que cree, ya sin saltos
  float velocidad = 0;
  float suma = 0;
  float angulo = 0;

  // lectura: cm desde el sensor, o negativa si no hubo eco. dt: segundos desde la anterior.
  // Devuelve cuánto inclinar la regla; positivo aleja la pelota del sensor.
  float calcular(float lectura, float dt) {
    if (lectura < 0) {
      // Una falla suelta se ignora; con varias seguidas la pelota no está, así que se nivela.
      if (++fallas >= 5) { cuantas = 0; suma = 0; velocidad = 0; angulo = 0; }
      return angulo;
    }
    fallas = 0;
    ultimas[cuantas % 3] = lectura;
    cuantas++;
    if (cuantas < 3) { posicion = lectura; return angulo = 0; }
    if (cuantas > 30000) cuantas = 3 + cuantas % 3; // que el contador no se desborde

    // La del medio de tres: ignora una lectura loca (tema "Señal con ruido").
    float antes = posicion;
    posicion = medio(ultimas[0], ultimas[1], ultimas[2]);
    // La velocidad se mezcla poco a poco, porque restar dos lecturas aumenta el ruido.
    velocidad += 0.5f * ((posicion - antes) / dt - velocidad);

    float error = meta - posicion;
    float pedido = fuerza * error + suma - freno * velocidad;
    // Con la regla al tope no se acumula más.
    if (fabsf(pedido) < anguloMax) suma = limitar(suma + memoria * error * dt, anguloMax);
    return angulo = limitar(pedido, anguloMax);
  }

 private:
  float ultimas[3] = {0, 0, 0};
  int cuantas = 0;
  int fallas = 0;

  static float limitar(float x, float tope) { return x > tope ? tope : x < -tope ? -tope : x; }
  static float medio(float a, float b, float c) {
    if ((a <= b && b <= c) || (c <= b && b <= a)) return b;
    if ((b <= a && a <= c) || (c <= a && a <= b)) return a;
    return c;
  }
};
