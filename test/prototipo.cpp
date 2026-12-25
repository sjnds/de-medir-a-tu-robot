// Conecta control.h con la prueba: recibe "lectura dt" por línea y responde el ángulo.
#include <cstdio>
#include <cstdlib>
#include "../prototipo/pelota/control.h"
int main(int n, char **v) {
  Control c;
  if (n > 3) { c.fuerza = atof(v[1]); c.memoria = atof(v[2]); c.freno = atof(v[3]); }
  float lectura, dt;
  while (scanf("%f %f", &lectura, &dt) == 2) { printf("%f\n", c.calcular(lectura, dt)); fflush(stdout); }
}
