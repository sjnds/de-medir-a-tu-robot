# De medir a tu robot: lecciones abiertas de STEM

Este archivo es la fuente de verdad del proyecto. **Léelo antes de trabajar y actualízalo al terminar cada paso.**

## Objetivo

Que alguien sin conocimientos previos avance desde usar una regla hasta programar y entender un robot, primero jugando en la web y después con piezas baratas. Hay 37 temas planeados; ya se juegan 6: Regla, Transportador, Distancia, Señal con ruido, Servo y Control PID. Cada tema se prueba con compañeros más chicos, se mejora con lo observado y se publica como código abierto. También será parte de un portafolio.

El plan es amplio, pero se construye **un tema a la vez**. Para el portafolio valen más pocos temas probados con personas que muchos sin probar.

## Estado actual

- **Paso en curso:** 3, probar con 2 personas (le toca al autor)
- **Última actualización:** 2026-12-25
- **Publicado:** https://sjnds.github.io/de-medir-a-tu-robot/ (código en https://github.com/sjnds/de-medir-a-tu-robot). Cada `push` a `main` actualiza la página.

## Roadmap

Un paso se marca solo cuando se cumple su criterio de "listo".

### Etapa A: módulo web

- [x] **1. Simulador e interfaz simple.** El autor pidió rehacer la primera versión y aprobó el estilo de la segunda, salvo la instrucción inicial, que era pesada y ya se quitó.
- [x] **2. Seis lecciones y mapa.** A mano, Fuerza, Freno, Memoria, Sensor lento y Reto final.
  - Listo: las pruebas pasan y las seis se recorren completas en el navegador.
- [x] **2b. Publicar una versión 0.1** README, licencias, repositorio y enlace web: hechos el 2026-12-25. El autor la probó en su celular; falta anotar modelo, navegador y si algo costó.
  - Listo: el enlace abre y funciona en un celular real.
- [ ] **3. Probar con 2 personas.** Observar sin explicar, con `docs/prueba-con-personas.md`.
  - Listo: hay notas reales en "Pruebas con personas" y una lista de cambios.
- [ ] **4. Corregir lo observado.**
  - Listo: cada problema está corregido o descartado con su razón.
- [ ] **5. Medir si se aprende.** 3 a 5 preguntas antes y después, más una de transferencia. Preparado en `docs/antes-y-despues.md`; falta usarlo.
  - Listo: una persona completa todo sin ayuda.

### Etapa B: de la pantalla a la mesa

- [ ] **6. Prototipo físico.** Pelota sobre barra, servo, sensor de distancia y microcontrolador. Preparado en `prototipo/`; falta tener piezas y armarlo.
  - Listo: funciona, y hay lista de piezas con costos reales y guía de armado.
- [ ] **7. Simulador contra realidad.** Graficar ambos y explicar las diferencias. Preparado en `prototipo/comparar.html`; faltan los datos reales.
  - Listo: datos medidos y gráfica reproducible en el repositorio.

### Etapa C: compartir

- [ ] **8. Taller con 5 a 10 alumnos.** Preparado en `docs/taller.md`; se hace después de los pasos 3 y 4.
  - Listo: resultados anónimos de antes y después, con sus limitaciones.
- [ ] **9. Publicar la versión 1.0.** Guía docente, español e inglés, video corto.
  - Listo: otra persona dio el taller o armó el módulo sin el autor.
- [ ] **10. Más temas del temario**, en el orden de abajo. Se adelantó una parte a pedido del autor: 6 de 37 temas (36 de 222 lecciones) se juegan, sin probar con personas.

## Ideas para agregar

Hechas y publicadas: 1, 2, 3 y 4. La 5 espera a que haya placa.

Regla: sin dependencias, sin cuentas y sin mandar datos. Hoy toda la página transfiere unos 44 KB; una idea que la duplique necesita una buena razón.

1. **Predice antes de probar** (hecha en Compara, El cero, Fuerza y Memoria): tocar dónde crees que va a parar, y luego verlo. Predecir primero ayuda a observar mejor; la evidencia encontrada es de estudios pequeños.
2. **Repaso corto:** al volver otro día, un reto de un tema ya hecho. Yang et al. (2021), citado en los resultados de búsqueda, reporta g = 0.50 para cuestionarios en salones; falta leer el original.
3. **Usar sin internet después de la primera visita** (service worker).
4. **Hoja imprimible por tema** con la actividad de "Con cosas reales".
5. **Conectar una placa por USB** (Web Serial) para el paso 7. Necesita HTTPS y no funciona en todos los navegadores.

No conviene por ahora: cuentas, rankings, rachas, una IA que responda ni librerías 3D.

Fuentes: [TU Delft, predecir y observar](https://interactivetextbooks.tudelft.nl/showthephysics/Pedagogy/PoE.html), [Karpicke 2025, repaso](https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf), [MDN, Web Serial](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API). Se leyeron resúmenes de búsqueda, no los textos completos.

## Temario

37 temas en 6 etapas, con 6 lecciones cada uno: Medir, Mover, Conectar, Programar, Sentir y actuar, Pensar como robot. Detalle en `docs/temario.md`.

- La fuente es `js/temario.js`. Después de editarla: `node herramientas/generar-temario.js` y `node --test`.
- Un tema pasa a `listo: true` solo cuando sus 6 lecciones se juegan y tienen pruebas.
- **Para construir un tema:** crear `js/temas/<id>.js` (la forma está explicada en `js/motor.js`), agregarlo en `index.html`, `sw.js` y `test/jugador.js`, darle una hoja en `js/hojas.js` y datos de repaso en su reto final, y escribir en `test/jugar.test.js` un recorrido por lección que primero falle y luego se resuelva.
- Los demás aparecen en la página como plan y lo dicen con claridad.

**Orden propuesto para construirlos.** Primero los que el prototipo físico necesita:

1. ~~Regla, Transportador, Servo, Distancia y Señal con ruido~~: hechos.
2. Circuito, Multímetro y Ley de Ohm: conectar sin quemar piezas. Antes de publicarlos los revisa un docente.
3. El resto, según lo que muestren las pruebas con personas.

## Camino al portafolio

El portafolio muestra lo que hizo el autor, no solo el resultado. Evidencia que falta:

- [ ] **Cambio propio:** al menos una lección o mejora pensada y programada por el autor, que pueda explicar línea por línea.
- [ ] **Personas:** notas reales y un antes y después causado por ellas (pasos 3 y 4).
- [ ] **Objeto real:** fotos del proceso, fallas incluidas, y datos medidos (pasos 6 y 7).
- [ ] **Impacto:** taller y alguien que lo use sin el autor (pasos 8 y 9).
- [ ] **Relato:** una página y un video corto, escritos con la voz del autor, que declaren el uso de IA.

## Lecciones del tema Control PID

Cada una parte de una falla que se ve. El contenido está en `js/temas/pid.js`. Las lecciones de los demás temas están en `docs/temario.md`.

| # | Lección | Qué falla | Qué se descubre |
|---|---|---|---|
| 1 | A mano | Cuesta frenar la pelota | Hay que mirar, decidir y corregir todo el tiempo |
| 2 | Fuerza | Siempre se pasa | P empuja, pero no frena |
| 3 | Freno | Oscila | D frena según la velocidad |
| 4 | Memoria | Se detiene a unos 5 cm (mesa chueca 5°) | I suma el error que no se va |
| 5 | Sensor lento | Se descontrola (retraso de 0.15 s) | Con información atrasada conviene menos fuerza |
| 6 | Reto final | Mesa chueca 4° y retraso de 0.1 s, con malos valores | Ajustar los tres juntos |

## Cómo trabajamos

1. Leer este archivo y confirmar el paso en curso. Para cualquier pantalla, usar también la guía `interfaces-para-aprender`.
2. Hacer un solo paso a la vez, en su versión más pequeña que se pueda probar.
3. Verificar: `node --test` y revisión en el navegador.
4. Actualizar aquí el estado, las decisiones y la bitácora.
5. Explicar al autor qué cambió y por qué. Debe poder defender cada parte con sus palabras.

## Reglas

- **Nunca inventar** resultados, citas, mediciones ni costos. Lo que falta se deja como pendiente.
- El trabajo con personas y con hardware lo hace el autor; el agente prepara materiales y analiza datos reales.
- Con menores: permiso de padres o escuela antes de fotos o datos, y nada que los identifique en el repositorio.
- Registrar con honestidad la ayuda de IA y qué hizo el autor.
- Publicar, crear cuentas o subir a GitHub solo cuando el autor lo pida.
- Textos en español sencillo. Primero el problema, después el nombre técnico y al final la fórmula.
- Sin dependencias ni conexión: `index.html` debe abrir con doble clic (por eso no se usan módulos ES).

## Estructura

| Ruta | Qué contiene |
|---|---|
| `index.html`, `css/estilo.css` | Página y apariencia |
| `js/fisica.js` | Modelo y controlador, sin nada de pantalla |
| `js/temas/*.js` | Un archivo por tema: arriba el contenido de sus lecciones, abajo su escena |
| `js/portada.js` | Bienvenida: la regla que se vuelve robot |
| `js/motor.js` | Pasos de una lección, sin pantalla; explica la forma de un tema |
| `js/repaso.js` | Progreso guardado y cuándo toca repasar |
| `js/hojas.js` | Actividades con cosas reales, una por tema; se ven en `#<id>/hoja` |
| `sw.js` | Permite abrir la página sin internet después de la primera visita |
| `js/dibujo.js` | Piezas compartidas: regla, transportador, robot, pista, colores |
| `js/temario.js` | Los 37 temas y sus lecciones planeadas |
| `herramientas/version.js` | Marca la versión de js y css en `index.html`; **correrlo antes de publicar** |
| `herramientas/generar-temario.js` | Escribe `docs/temario.md` desde los datos |
| `docs/temario.md` | Temario completo para leer; no se edita a mano |
| `docs/investigacion-temario.md` | Temarios consultados y límites |
| `js/app.js` | Inicio, mapa, pantalla de lección, progreso y manos (arrastre y teclado); no conoce ningún tema |
| `test/` | Modelo del PID, contenido y un recorrido completo por lección con el mismo motor de la página (`jugador.js`) |
| `docs/antes-y-despues.md` | Preguntas, calificación y tabla para el paso 5 |
| `prototipo/` | Guía de armado y programa para Arduino Uno; `control.h` se prueba contra el simulador y `comparar.html` mide la fricción con datos reales |
| `docs/taller.md` | Plan de un taller de 90 minutos |
| `docs/prueba-con-personas.md` | Guion y hoja de notas para el paso 3 |
| `docs/investigacion-interfaz.md` | Estudios consultados, qué se leyó y sus límites |
| `.claude/skills/interfaces-para-aprender/` | Guía de diseño que el agente sigue en cada pantalla |

## Modelo

- Esfera sólida que rueda sin resbalar: `a = (5/7) · g · sen(ángulo) − b · v`.
- Controlador: `ángulo = P · error + I · (suma del error) − D · velocidad`, con `error = meta − posición`, limitado a ±10°. La memoria deja de sumar cuando la regla llega al tope. En la página, P, I y D se llaman fuerza, memoria y freno hasta el final.
- El servo no responde al instante: retraso de primer orden de 0.05 s.
- Se considera quieta tras 2 s seguidos a menos de 2 cm de la marca. No hay límite de tiempo.
- **Ayuda a propósito en el modo a mano:** inclinación máxima de 4° y fricción de 1 1/s, para que dé tiempo de reaccionar. No representa la fricción real.
- La fuerza va de 0.5 a 3: en ese rango, sin freno, no se detiene ni en 3 minutos simulados. Con una fuerza casi nula (0.05) la fricción sí la frena.
- **Supuestos por validar en el paso 7:** fricción `b = 0.2 1/s`, retraso del servo y rebote en los topes. Son valores elegidos, no medidos.

### Simplificaciones de los otros temas

Valores elegidos para que la idea se note, **no medidos**. Se comparan con piezas reales en el paso 7.

- **Servo:** llega a 180° exactos, sostiene hasta 1600 g·cm y el vaso cae si pasa de 120°/s.
- **Distancia:** no ve a menos de 2 cm ni con la pared girada más de 15°; el robot avanza 12 cm al frenar. El sonido se dibuja más lento de lo real, pero el tiempo mostrado usa 34.3 cm por milésima.
- **Señal con ruido:** ruido de hasta 3 cm, 20 lecturas por segundo y siempre la misma secuencia, para que se pueda repetir.
- **Transportador, Error pequeño:** usa 3° y no 1°, porque 1° casi no se ve en un celular.

## Decisiones

| Fecha | Decisión | Razón |
|---|---|---|
| 2026-12-23 | Un solo concepto: PID | Profundidad antes que cantidad |
| 2026-12-23 | Pelota sobre barra | Con P sola oscila, así que D aparece por necesidad; además se puede construir barato |
| 2026-12-23 | HTML, CSS y JS sin dependencias | Funciona sin internet y es fácil de copiar |
| 2026-12-23 | Arrastrar la regla y la pelota; un control nuevo a la vez | La primera versión pedía entender pestañas, panel y gráfica antes de jugar |
| 2026-12-23 | Rastro que cae desde la pelota en vez de gráfica con ejes | Usa la misma posición de la regla, así que no hay que aprender a leerlo |
| 2026-12-23 | Quitar cronómetro, tiempos y botón de empujar | No ayudaban a la idea; arrastrar la pelota ya sirve de empujón |
| 2026-12-23 | La guía de diseño empieza como skill del proyecto | Se convierte en plugin si funciona en más de una pantalla |
| 2026-12-23 | Lecciones cortas en un camino, con referencia en Coddy | Lo pidió el autor. Se tomó el orden y la práctica breve; no las rachas ni los límites |
| 2026-12-23 | El mapa es el rastro de la pelota calmándose | Anticipa la idea del módulo en vez de ser adorno |
| 2026-12-23 | Todas las lecciones están abiertas | Quien enseña o repasa puede ir directo; se sugiere la siguiente en rojo |
| 2026-12-23 | Se adelantaron las lecciones a la prueba con personas | Decisión del autor; las observaciones pueden cambiar varias lecciones |
| 2026-12-24 | Ampliar de un concepto a 37 temas | Lo pidió el autor. Reemplaza la decisión "Un solo concepto" como visión; se sigue construyendo un tema a la vez |
| 2026-12-24 | El inicio es una regla y cada marca es un tema | Es el primer instrumento del camino y ordena muchos temas sin tarjetas |
| 2026-12-24 | Construir 5 temas antes de probar con personas | Lo pidió el autor. Riesgo: un error de diseño se repite en todos; la prueba con 2 personas sigue siendo el paso en curso |
| 2026-12-24 | Un motor común y un archivo por tema | Agregar un tema no toca los demás, y las pruebas juegan con el mismo motor que la página |
| 2026-12-24 | Un error se muestra en la escena (la pieza no entra, el vaso cae), no como "incorrecto" | La persona ve por qué falló y cuánto le faltó |
| 2026-12-24 | El botón del inicio lleva a Regla y no a la pelota | Es el principio del camino. Si ya hay progreso, dice "Seguir" y lleva a la lección pendiente |
| 2026-12-25 | La bienvenida es una regla que se arma al arrastrar la pelota, no un texto que explica | Presenta el proyecto con su propio método: tocar primero. Cada pieza es una etapa del temario |
| 2026-12-25 | Predecir solo en 4 lecciones, con botón para saltar y sin puntos | Sirve donde el resultado sorprende. En las demás, la respuesta ya es una predicción o el resultado se conoce |
| 2026-12-25 | El repaso es el reto final con otros datos, uno a la vez y sin avisos de atraso | Con los mismos datos bastaría recordar el número. Esperas de 1, 3, 7 y 21 días: elegidas, no sacadas de un estudio |
| 2026-12-25 | Las hojas no usan electricidad | Se pueden hacer en cualquier salón y sin supervisión técnica |
| 2026-12-25 | Sin internet: primero la red y luego lo guardado | Así nadie se queda con una versión vieja |
| 2026-12-25 | Programa para Arduino Uno mientras no se sepa qué placa hay | Trabaja a 5 V, igual que el sensor y el servo. Con ESP32 cambian conexiones y librería |
| 2026-12-25 | El control de la placa vive en `control.h`, sin nada de Arduino | Se puede compilar y probar en la computadora antes de tener piezas |
| 2026-12-25 | La duda de la fricción se muestra repitiendo ensayos, no con un rango calculado | El rango que se probó a veces dejaba fuera el valor verdadero |
| 2026-12-25 | Inicio rehecho: regla en centímetros arriba, letra tipo DIN y las escenas reales de cada juego | El autor dijo que el anterior se veía "mucho a IA". La letra es la de los instrumentos y ya viene en los sistemas, sin descargar nada |
| 2026-12-25 | La frase del autor va al final, en tamaño normal | En grande parecía lema de anuncio |
| 2026-12-25 | Cada archivo se pide con una marca de versión | Al publicar el inicio nuevo, el navegador lo mezcló con archivos viejos y se vio roto |
| 2026-12-25 | Repositorio público, MIT para el código y CC BY 4.0 para `docs/` | Aprobado por el autor |

## Pruebas con personas

Sin pruebas con alumnos todavía. Primera opinión del autor (2026-12-23): difícil de manejar y con una interfaz que debía ser más simple. Registrar por sesión: fecha, código anónimo (A1, A2), edad aproximada, dónde se atoró, qué dijo y qué se cambiará.

## Preguntas abiertas para el autor

- ¿En qué país y grado están los alumnos? Para comparar con su programa escolar.
- ¿Qué edad tienen los compañeros que lo probarán?
- ¿Ya hay Arduino, ESP32, servo o sensor?
- ¿Cuándo es la solicitud?

## Bitácora

- **2026-12-23:** se creó el plan y se terminó el paso 1. Pasan 6 pruebas del modelo; las tres etapas se revisaron en el navegador, en tamaño de computadora y de celular emulado. Falta verlo en un celular real. Se corrigió que el control manual parecía activo antes de soltar la pelota. El código y los textos los escribió Claude (IA) a partir de la idea del autor.
- **2026-12-23:** el autor pidió una interfaz más simple y basada en ejemplos y estudios. Se rehízo por completo. Pasan 8 pruebas y se recorrió entera en el navegador, en 1280 px y 375 px. Falta la opinión del autor, un celular real y personas.
- **2026-12-23:** se quitó la instrucción pesada del inicio (ahora la pista "Arrastra la regla" sale solo si la persona tarda 6 s). Se agregaron las lecciones 2 a 6 y el mapa con progreso guardado en el navegador. Pasan 14 pruebas; las seis lecciones se recorrieron con gestos simulados en 1280 px, y el mapa y el reto se revisaron también en 375 px. Falta un celular real y personas.
- **2026-12-23:** el autor dio el visto bueno a las lecciones. Se agregó "Camino al portafolio" y se propuso adelantar una publicación 0.1 para poder probar en celulares.
- **2026-12-24:** se consultaron siete temarios y lecciones, y se escribió el temario de 37 temas (222 lecciones planeadas, 6 jugables). La página tiene ahora inicio con todos los temas y un mapa por tema. Pasan 18 pruebas; los 37 mapas se abrieron en 375 px sin desbordes. El contenido lo redactó la IA y falta que lo revisen el autor y un docente.
- **2026-12-24:** se separó el motor y se construyeron Regla, Transportador, Distancia, Señal con ruido y Servo (30 lecciones nuevas; 36 jugables). Pasan 52 pruebas, con un recorrido automático de cada lección nueva. En el navegador se abrieron las 36 en 375 px y 1280 px sin desbordes; solo algunas se jugaron ahí con gestos o teclado. Todo lo escribió la IA a pedido del autor. Falta celular real, personas y revisión de un docente.
- **2026-12-25:** se publicó la versión 0.1 en GitHub Pages. Se comprobó que cargan todos los archivos y que abren las 36 lecciones en el enlace público, en tamaño de celular emulado. Se buscaron ideas para agregar sin volver pesada la página.
- **2026-12-25:** se agregó "Predice antes de probar": un alfiler con "?" que se pone antes de ver el resultado y se compara al final. La predicción no se guarda ni se envía. Pasan 56 pruebas; se jugó en el navegador con toque, arrastre y teclado. Publicado el mismo día. Falta verlo con personas.
- **2026-12-25:** se agregaron el repaso, una hoja imprimible por tema jugable y el uso sin internet. Pasan 61 pruebas. En el navegador se completó el repaso de Regla, se abrieron las seis hojas en 375 px, se imprimieron a PDF (una página cada una) y la página abrió con el servidor apagado. Las hojas las redactó la IA y nadie las ha hecho todavía.
- **2026-12-25:** el autor probó la página en su celular. Se prepararon el cuestionario de antes y después, y el programa y la guía del prototipo. En simulación (60 ms entre medidas, ruido y ecos perdidos) los valores iniciales dejan la pelota a menos de 2 cm; con fuerza 1.2 no se calma. Pasan 68 pruebas. Nada se ha cargado en una placa ni usado con personas.
- **2026-12-25:** se publicaron el prototipo y el cuestionario. Se prepararon y publicaron la herramienta para comparar con datos reales y el plan del taller. Pasan 71 pruebas; la herramienta solo se ha usado con datos simulados y el taller no se ha dado.
- **2026-12-25:** se creó la bienvenida y la presentación del proyecto (qué es, cuánto se juega hoy, quién lo hizo y con qué ayuda). Pasan 75 pruebas; se revisó en 375 y 1280 px. Aprobada por el autor y publicada. Faltan sus propias palabras sobre por qué lo hace.
- **2026-12-25:** el autor escribió la frase de la presentación y pidió firmar solo como `sjnds`. La IA solo corrigió acentos y agregó "los". Se movió al pie en el rediseño.
- **2026-12-25:** el autor rechazó el inicio por parecer hecho por IA. Se miraron ncase.me, neal.fun, ciechanow.ski, teenage.engineering y Science Snacks del Exploratorium, y se rehízo. Pasan 75 pruebas; las 36 lecciones y las 6 hojas abren sin desbordes en 375 px con la letra nueva. Aprobado por el autor y publicado.
