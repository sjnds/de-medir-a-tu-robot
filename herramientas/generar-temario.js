// Escribe docs/temario.md a partir de js/temario.js, para no mantener dos copias.
const fs = require('node:fs');
const path = require('node:path');
const TEMARIO = require('../js/temario.js');

const nombres = Object.fromEntries(TEMARIO.flatMap((e) => e.temas).map((t) => [t.id, t.nombre]));
const total = Object.keys(nombres).length;
const md = [
  '# Temario: de medir a tu robot',
  '',
  `<!-- Generado por herramientas/generar-temario.js. Edita js/temario.js, no este archivo. -->`,
  '',
  `${total} temas en ${TEMARIO.length} etapas, con 6 lecciones cada uno. Cada lección parte de algo que falla y termina en una idea.`,
  '',
  'Las lecciones y su secuencia son una propuesta propia, todavía sin probar con alumnos. Las fuentes que orientaron los temas están en `investigacion-temario.md`.',
  '',
];
let n = 0;
TEMARIO.forEach((e, i) => {
  md.push(`## Etapa ${i + 1}: ${e.etapa}`, '', e.idea, '');
  for (const t of e.temas) {
    n += 1;
    md.push(
      `### ${n}. ${t.nombre}${t.listo ? ' (listo para jugar)' : ''}`, '',
      `**${t.pregunta}**`, '',
      `- **En pantalla se toca:** ${t.toca}`,
      `- **Con cosas reales:** ${t.casa}`,
      `- **Antes conviene:** ${t.necesita.map((id) => nombres[id]).join(', ') || 'nada'}`, '',
      '| | Lección | Qué falla | Qué se descubre |', '|---|---|---|---|',
      ...t.lecciones.map((l, k) => `| ${k + 1} | ${l.join(' | ')} |`), '',
    );
  }
});
fs.writeFileSync(path.join(__dirname, '../docs/temario.md'), md.join('\n'));
console.log(`docs/temario.md: ${total} temas`);
