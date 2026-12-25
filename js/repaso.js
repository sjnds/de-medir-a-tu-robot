// Progreso y repaso. Sin pantalla ni reloj propio: la fecha siempre llega de fuera, como 'AAAA-MM-DD'.
// progreso: { 'regla/5': [repasos hechos, última fecha] }
(function (raiz) {
  // Días de espera antes de cada repaso. Se alargan; son valores elegidos, no salen de un estudio.
  const ESPERAS = [1, 3, 7, 21];
  const dias = (desde, hasta) => Math.round((Date.parse(hasta) - Date.parse(desde)) / 86400000);

  // Entiende también los formatos viejos: [0, 1] (solo pid) y ['regla/0'].
  function leer(guardado, hoy) {
    if (Array.isArray(guardado)) return Object.fromEntries(guardado.map((x) => [typeof x === 'number' ? `pid/${x}` : x, [0, hoy]]));
    return guardado && typeof guardado === 'object' ? guardado : {};
  }

  function registrar(progreso, id, hoy, esRepaso) {
    const antes = progreso[id];
    if (antes && !esRepaso) return progreso;
    return { ...progreso, [id]: [antes ? antes[0] + 1 : 0, hoy] };
  }

  // De los que ya toca repasar, el que lleva más tiempo esperando.
  function pendiente(progreso, ids, hoy) {
    return ids
      .filter((id) => progreso[id])
      .map((id) => ({ id, atraso: dias(progreso[id][1], hoy) - ESPERAS[Math.min(progreso[id][0], ESPERAS.length - 1)] }))
      .filter((x) => x.atraso >= 0)
      .sort((a, b) => b.atraso - a.atraso)[0]?.id || null;
  }

  const api = { leer, registrar, pendiente, ESPERAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Repaso = api;
})(typeof window !== 'undefined' ? window : globalThis);
