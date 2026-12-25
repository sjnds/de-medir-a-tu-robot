---
name: interfaces-para-aprender
description: Guía de diseño de este proyecto. Úsala antes de crear, cambiar o revisar cualquier pantalla, simulador, control o texto de interfaz del módulo, y cuando el autor diga que algo es difícil, está cargado o "parece hecho por IA".
---

# Interfaces para aprender

La interfaz es un juguete que enseña, no un panel que se explica. Las fuentes están en `docs/investigacion-interfaz.md`.

## Antes de programar

Escribe en una línea cada respuesta. Si alguna no sale, falta pensar, no diseñar.

1. ¿Qué idea única debe descubrir la persona en esta pantalla?
2. ¿Qué objeto va a tocar primero, y cómo se nota que se puede tocar?
3. ¿Qué ve cambiar al instante?
4. ¿Qué se puede quitar sin perder la idea?

Si hay una decisión de estilo abierta, muestra al autor dos opciones distintas en vez de aceptar la primera.

## Reglas

- **Tocar el objeto, no un control aparte.** Usa un deslizador solo para lo que no existe como objeto, como la fuerza.
- **Un control nuevo a la vez**, y solo cuando la persona ya sintió que le hacía falta.
- **Una frase y, si hace falta, un detalle corto.** Etiquetas de una a tres palabras.
- **Nada se mueve antes del primer toque.** Una sola pista visual, que desaparece al tocar.
- **El avance responde a lo que pasa**, sin bloquear ni obligar a seguir pasos. Quien se atora siempre tiene salida.
- **Equivocarse es barato:** sin cronómetro, sin puntaje y con reinicio a la vista.
- **Los extremos enseñan.** El rango de cada control debe producir casos que valga la pena comparar.
- **Primero la experiencia, después el nombre técnico.** Las fórmulas y los números van al final o si se piden.
- **Cada elemento visible se interpreta.** Si no significa algo, se quita. Un color, un significado.
- **Las ayudas que alteran la física se declaran** en el código y en `AGENTS.md`.

## Señales de interfaz genérica

Revisa si aparecen y pregúntate si alguien las eligió para este tema o si salieron por costumbre:

- tarjetas iguales en cuadrícula, sombras suaves, degradados o iconos decorativos;
- título, subtítulo, pestañas, panel, estadísticas y explicación en una misma pantalla;
- etiquetas en mayúsculas espaciadas, numeración sin secuencia real o textos de relleno;
- título gigante y centrado, lema, botón redondo más un enlace al lado y mucho espacio vacío;
- una frase bonita en grande que podría estar en cualquier otra página;
- describir los juegos con texto o iconos en vez de enseñar sus escenas;
- una gráfica con ejes donde el propio objeto podría mostrar el dato.

La salida no es agregar adornos raros. Es partir del objeto real del tema: su forma, sus materiales y su comportamiento.

## Antes de darla por terminada

- [ ] Recorrerla completa en el navegador, en 1280 px y en 375 px, sin desbordes.
- [ ] Usarla con dedo o ratón y con teclado; foco visible y objetivos de al menos 44 px.
- [ ] Contar en la primera pantalla: una acción, una frase principal y cero paneles.
- [ ] Quitar un elemento más y comprobar si se extraña.
- [ ] Anotar que falta probarla con personas. Solo ellas confirman que es fácil.
