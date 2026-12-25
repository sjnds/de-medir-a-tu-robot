// Pelota sobre una regla: sensor HC-SR04 + servo + Arduino Uno.
// Armado y calibración: ../README.md. Todavía no se ha probado en una placa real.
#include <Servo.h>
#include "control.h"

// Conexiones
const int PIN_SERVO = 9;
const int PIN_TRIG = 7;
const int PIN_ECHO = 6;

// Calibración: cámbialos con lo que midas en tu mesa.
int NIVEL_US = 1500;              // pulso con el que la regla queda nivelada (lección "Su cero")
const int SENTIDO = 1;            // pon -1 si la regla se inclina al revés
const float US_POR_GRADO = 10.3;  // (2400 - 544) / 180, los valores de la librería Servo
const float AJUSTE_CM = 0;        // regla menos sensor (lección "Compara")
const float LARGO_CM = 40;        // más lejos que esto no es la pelota

const unsigned long PERIODO_MS = 60;

Servo servo;
Control control;
bool encendido = false;           // empieza nivelada y quieta hasta que mandes "e"
float fijo = 0;                   // grados fijos para medir la fricción (orden "f")
unsigned long anterior = 0;

float medirCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 10000UL);
  if (us == 0) return -1;                         // no hubo eco
  float cm = us * 0.0343 / 2 + AJUSTE_CM;         // ida y vuelta: se divide entre dos
  return cm > LARGO_CM + 3 ? -1 : cm;
}

void inclinar(float grados) {
  servo.writeMicroseconds(NIVEL_US + SENTIDO * (int)(grados * US_POR_GRADO));
}

// Desde el Monitor Serie (9600): e enciende, a apaga y nivela, f2 deja la regla fija a 2 grados.
// p0.6  i0.1  d0.35 cambian el control; m20 mueve la meta; n1500 cambia el nivel.
void leerOrden() {
  if (!Serial.available()) return;
  char orden = Serial.read();
  if (orden == 'e') { control.suma = 0; fijo = 0; encendido = true; return; }
  if (orden == 'a') { encendido = false; fijo = 0; return; }
  if (!strchr("pidmnf", orden)) return;
  float valor = Serial.parseFloat();
  if (valor < 0) return;
  if (orden == 'p') control.fuerza = valor;
  if (orden == 'i') control.memoria = valor;
  if (orden == 'd') control.freno = valor;
  if (orden == 'f') { encendido = false; fijo = constrain(valor, 0, 8); }
  if (orden == 'm') control.meta = constrain(valor, 5, LARGO_CM - 5);
  if (orden == 'n') NIVEL_US = constrain((int)valor, 1200, 1800);
}

void setup() {
  Serial.begin(9600);
  Serial.setTimeout(20);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  servo.writeMicroseconds(NIVEL_US);              // que no salte al conectarse
  servo.attach(PIN_SERVO);
  Serial.println("ms,lectura_cm,posicion_cm,meta_cm,angulo_grados");
}

void loop() {
  leerOrden();
  unsigned long ahora = millis();
  if (ahora - anterior < PERIODO_MS) return;
  float dt = (ahora - anterior) / 1000.0;
  anterior = ahora;

  float lectura = medirCm();
  float angulo = control.calcular(lectura, dt);
  if (!encendido) angulo = fijo;
  inclinar(angulo);

  // Una línea por medida: cópialas para comparar con el simulador (paso 7).
  Serial.print(ahora); Serial.print(',');
  Serial.print(lectura, 1); Serial.print(',');
  Serial.print(control.posicion, 1); Serial.print(',');
  Serial.print(control.meta, 1); Serial.print(',');
  Serial.println(angulo, 1);
}
