# Prototipo: la pelota de verdad

**Estado: preparado, sin construir.** El control se probó contra el simulador, no en una placa. Lo que falle al armarlo se anota abajo, porque también es parte del proyecto.

Necesita ayuda de una persona adulta para cortar y para revisar las conexiones antes de encender. Solo pilas o una fuente de 5 V; nunca el enchufe directo.

## Piezas

| Pieza | Para qué | Costo real |
|---|---|---|
| Arduino Uno o compatible, con cable USB | Decide | pendiente |
| Servo pequeño (tipo SG90) | Inclina la regla | pendiente |
| Sensor ultrasónico HC-SR04 | Mide dónde está la pelota | pendiente |
| Fuente de 5 V para el servo | Que el servo no reinicie la placa | pendiente |
| Protoboard y cables | Conectar | pendiente |
| Canal ligero de unos 40 cm (dos reglas juntas o cartón doblado) | La pista | pendiente |
| Pelota sólida y ligera de unos 4 cm | Lo que se controla | pendiente |
| Base, tornillos, dos topes | Que nada se caiga | pendiente |

Este programa es para una placa de 5 V. **Un ESP32 usa 3.3 V:** el pin Echo entrega 5 V y puede dañarlo; además necesita otra librería de servo. Avisa antes de comprar si ya tienes uno.

## Conexiones

Con todo desconectado:

| De | A |
|---|---|
| Sensor VCC, GND | Arduino 5V, GND |
| Sensor Trig, Echo | Arduino pin 7, pin 6 |
| Servo señal | Arduino pin 9 |
| Servo + y − | Fuente de 5 V, + y − |
| **Fuente −** | **Arduino GND** (sin esta unión el servo no entiende la señal) |

No unas el + de la fuente con el 5V del Arduino.

## Armar y probar, de a poco

Cada paso usa algo que ya jugaste. No pases al siguiente si falla.

1. **Solo el sensor.** Carga `pelota/pelota.ino` y abre el Monitor Serie a 9600. Pon la mano a 10, 20 y 30 cm. Si siempre marca de más o de menos, corrige `AJUSTE_CM` (lección "Compara").
2. **Solo el servo, sin la regla.** Al encender debe quedarse quieto en su centro.
3. **Fija el centro de la regla al eje del servo**, lo más nivelada que puedas. Escribe `n1510`, `n1490`… hasta nivelarla y copia ese número en `NIVEL_US` (lección "Su cero").
4. **Sensor en un extremo, topes en los dos.** El sensor no ve a menos de 2 cm: pon su tope a 4 cm.
5. **Revisa el sentido.** Pon la pelota cerca del sensor y escribe `e`. La regla debe inclinarse para alejarla. Si la acerca, escribe `a` y pon `SENTIDO` en -1.
6. **Ajusta como en el reto final.** Empieza con `i0` y `d0`; sube `p`, luego `d` y al final `i`.

Órdenes: `e` enciende, `a` apaga y nivela, `p0.6` `i0.1` `d0.35` cambian el control, `m20` mueve la meta, `f2` deja la regla fija a 2 grados.

## Qué esperar

En simulación, con medidas cada 60 ms, ruido y ecos perdidos, los valores iniciales dejan la pelota a menos de 2 cm de la meta. **Con fuerza 1.2 ya no se calma**, aunque en el juego sí se puede usar más: el sensor real mide menos veces por segundo. Es la lección "Sensor lento".

La mesa puede portarse distinto: la pelota se atora un poco antes de rodar, el servo tiene juego y una pelota curva devuelve peor el eco que una pared. Nada de eso está en el simulador.

## Comparar con el simulador (paso 7)

El simulador supone una fricción de 0.2, elegida sin medir. Así se mide la tuya:

1. Con la regla nivelada (`a`), sostén la pelota a unos 5 cm del sensor.
2. Escribe `f2` y suéltala enseguida, sin empujar. Cuando llegue al otro lado, escribe `a`.
3. Hazlo cinco veces.
4. Copia todo lo del Monitor Serie, guárdalo en `prototipo/datos/` con la fecha y pégalo en `comparar.html`.

Salen una gráfica por ensayo y la fricción que mejor explica cada uno. Si la línea y los puntos no se parecen con ninguna fricción, eso también es un resultado: algo de la mesa no está en el modelo.

La herramienta se probó con datos inventados por el propio modelo, donde recuperó la fricción conocida con menos de 0.15 de diferencia. Con datos reales puede fallar más.

## Bitácora de armado

Fecha, qué probé, qué falló, foto sin caras y qué cambié:

-
