#pragma once
#include "Arduino.h"
struct Servo { unsigned char attach(int); void writeMicroseconds(int); };
