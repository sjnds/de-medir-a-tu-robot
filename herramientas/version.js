// Pone en index.html una marca que cambia cuando cambia cualquier archivo de js/ o css/.
// Sin ella, el navegador puede mezclar la página nueva con archivos viejos que tenía guardados.
//   node herramientas/version.js      (antes de publicar; una prueba avisa si se olvidó)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const raiz = path.join(__dirname, '..');
const RUTA = /((?:src|href)=")((?:js|css)\/[^"?]+)(?:\?v=\w+)?"/g;

function conVersion(html) {
  const archivos = [...html.matchAll(RUTA)].map((m) => m[2]);
  const suma = crypto.createHash('sha256');
  for (const a of archivos) suma.update(fs.readFileSync(path.join(raiz, a)));
  const v = suma.digest('hex').slice(0, 8);
  return html.replace(RUTA, (_, antes, archivo) => `${antes}${archivo}?v=${v}"`);
}
module.exports = { conVersion };

if (require.main === module) {
  const ruta = path.join(raiz, 'index.html');
  fs.writeFileSync(ruta, conVersion(fs.readFileSync(ruta, 'utf8')));
  console.log('index.html: versión al día');
}
