# De medir a tu robot

Lecciones cortas para aprender desde usar una regla hasta entender cómo se controla un robot. Primero se juega y algo falla; después se descubre por qué, y al final aparece el nombre técnico.

**[Jugar ahora](https://sjnds.github.io/de-medir-a-tu-robot/)**

## Qué hay

De 37 temas planeados, 6 ya se juegan (36 lecciones): Regla, Transportador, Distancia, Señal con ruido, Servo y Control PID. Los demás aparecen en la página como plan. El [temario completo](docs/temario.md) dice qué falla y qué se descubre en cada lección.

Cada tema que se juega trae una hoja para hacerlo con cosas reales, sin electricidad.

## Usarlo sin internet

En la web, después de la primera visita también abre sin conexión.

También puedes descargar el repositorio y abrir `index.html` con doble clic. No hay que instalar nada. El progreso se guarda solo en tu navegador; la página no reúne ni envía datos.

## Estado: versión 0.1

- Todavía no se ha probado con alumnos ni la ha revisado un docente.
- Los valores de los simuladores (fricción, ruido, fuerza del servo) son elegidos, no medidos. Están anotados en [AGENTS.md](AGENTS.md).
- El código y los textos los escribió Claude, una IA, a partir de las ideas y decisiones del autor.

## Ayudar

Lo más útil ahora es probarlo con alguien y contar dónde se atoró. Hay una [guía para hacerlo](docs/prueba-con-personas.md); no publiques nombres ni fotos de menores.

Para cambiar o agregar un tema: cada uno vive en un archivo de `js/temas/`, y `js/motor.js` explica su forma. Las pruebas se corren con Node, sin instalar paquetes. Las del prototipo usan además un compilador de C++ y se saltan si no hay:

```
node --test
```

## De la pantalla a la mesa

En [prototipo/](prototipo/README.md) está la guía y el programa para construir la pelota sobre la regla con un Arduino Uno. Todavía no se ha construido.

## Licencia

Código: [MIT](LICENSE). Guías y textos de `docs/`: [CC BY 4.0](docs/LICENSE).
