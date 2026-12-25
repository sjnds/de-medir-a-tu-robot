// Lo mínimo de Arduino para revisar que pelota.ino compila. No simula la placa.
#pragma once
#include <cstring>
#define LOW 0
#define HIGH 1
#define INPUT 0
#define OUTPUT 1
#define constrain(x, a, b) ((x) < (a) ? (a) : ((x) > (b) ? (b) : (x)))
void pinMode(int, int);
void digitalWrite(int, int);
void delayMicroseconds(unsigned);
unsigned long pulseIn(int, int, unsigned long);
unsigned long millis();
struct SerialFalso {
  void begin(long); void setTimeout(long); int available(); int read(); float parseFloat();
  void print(const char *); void print(char); void print(unsigned long); void print(double, int);
  void println(const char *); void println(double, int);
};
extern SerialFalso Serial;
