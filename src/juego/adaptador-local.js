function adaptadorLocal() {
  const clave = 'biaani.demo.v1';
  const banco = new Map();
  let catalogo;
  // El empaquetador reemplaza este marcador con una instantánea de data/.
  const integrado = /* DATOS */ null;

  async function archivos() {
    if (integrado) return integrado;
    if (location.protocol === 'file:') {
      const selector = document.createElement('input');
      selector.type = 'file';
      selector.multiple = true;
      selector.accept = '.json';
      document.querySelector('main').replaceChildren('Selecciona los archivos preguntas.json o preguntas-muestra.json de data/. ', selector);
      await new Promise(resolve => selector.onchange = resolve);
      return Promise.all(Array.from(selector.files, async f => JSON.parse(await f.text())));
    }
    // Directorio de un checkout servido con python -m http.server.
    const raiz = new URL('../../data/', location.href);
    const respuesta = await fetch(raiz, {cache:'no-store'});
    const doc = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
    const carpetas = Array.from(doc.links, a => a.getAttribute('href'))
      .filter(r => /^[a-zA-Z0-9_-]+\/$/.test(r));
    if (!carpetas.length) throw Error('No hay índice de data/. Usa el HTML empaquetado.');
    const datos = [];
    for (const dir of carpetas) {
      const base = new URL(dir, raiz);
      const r = await fetch(new URL('preguntas.json', base), {cache:'no-store'});
      if (r.ok) datos.push(await r.json());
      else if (r.status === 404) {
        const muestra = await fetch(new URL('preguntas-muestra.json', base), {cache:'no-store'});
        if (muestra.ok) datos.push(await muestra.json());
      } else throw Error('No se pudo abrir un tema.');
    }
    return datos;
  }

  function valor(texto) {
    const s = String(texto).trim().replace('−','-').replace(',','.');
    if (!s || s.length > 60) return null;
    const f = /^([+-]?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (f) {
      const d = BigInt(f[4]), n = BigInt(f[3]);
      if (!d || (f[2] && n >= d)) return null;
      return [(f[1] === '-' ? -1n : 1n) * (BigInt(f[2] || 0)*d + n), d];
    }
    if (!/^[+-]?(?:\d+|\d*\.\d+)$/.test(s)) return null;
    return [BigInt(s.replace('.','')), 10n ** BigInt((s.split('.')[1] || '').length)];
  }
  function igual(a,b) { return b && a[0]*b[1] === a[1]*b[0]; }
  function simplificable([a,b]) {
    while (b) [a,b] = [b, a%b];
    return a > 1n || a < -1n;
  }

  async function cargarTema(idTema) {
    if (!catalogo) {
      const datos = await archivos();
      banco.clear();
      if (!datos.length) throw Error('Faltan preguntas en data/.');
      const ids = new Set();
      catalogo = datos.map(t => {
        if (!/^[\w-]+$/.test(t.tema || '') || ids.has(t.tema) || !t.preguntas?.length)
          throw Error('Revisa los identificadores de tema y el catálogo.');
        ids.add(t.tema);
        const preguntas = t.preguntas.map(p => {
          if (!p.id || banco.has(p.id) || !valor(p.respuesta) || typeof p.enunciado !== 'string')
            throw Error('El catálogo requiere identificadores únicos y respuestas numéricas compatibles.');
          banco.set(p.id, {p,t});
          return {id:p.id, nivel:p.nivel, enunciado:p.enunciado, tipo:p.tipo || String(p.nivel)};
        });
        return {tema:t.tema, titulo:t.titulo, preguntas, subjefe:t.subjefe, area:t.area};
      });
    }
    const tema = idTema ? catalogo.find(t => t.tema === idTema) : catalogo[0];
    return {...tema, disponibles:catalogo.map(t => t.tema)};
  }

  async function revisarRespuesta(id, texto, modo='entrenamiento') {
    const {p,t} = banco.get(id);
    const v = valor(texto);
    if (!v) return {resultado:'invalido', mensaje:'Escribe una fracción, un entero, un decimal o un número mixto.'};
    if (igual(v,valor(p.respuesta))) {
      const simple = !String(texto).includes('/') || !simplificable(v);
      return {resultado:simple?'correcto':'correcto_sin_simplificar',
        mensaje:simple?'¡Correcto!':'¡Correcto! ¿La puedes simplificar?'};
    }
    const tipico = igual(v,valor(p.senuelo));
    const fracciones = p.enunciado.match(/\d+\/\d+/g) || [];
    const pista = p.pista || t.pistas?.[p.nivel]?.[0];
    return {resultado:tipico?'error_tipico':'incorrecto',
      mensaje:(tipico && t.mensajes_error?.[p.error]) || pista || 'Respuesta incorrecta.',
      pista_visual:p.pista_visual || (fracciones.length ? {tipo:'tiras',fracciones} : undefined)};
  }

  return {
    cargarTema, revisarRespuesta,
    async cargarProgreso() {
      try { return JSON.parse(localStorage.getItem(clave)) || {}; }
      catch { return {temporal:true}; }
    },
    async guardarProgreso(datos) { localStorage.setItem(clave,JSON.stringify(datos)); }
  };
}
