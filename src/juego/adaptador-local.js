function adaptadorLocal() {
  const clave = 'biaani.demo.v1';
  const banco = new Map();
  let catalogo;
  // El empaquetador reemplaza este marcador con una instantánea de data/.
  const integrado = /* DATOS */ null;

  let fuente='data/ · copia de trabajo';
  // Un solo commit para todo el catálogo. No se envían respuestas ni progreso.
  async function desdeGit() {
    const control=new AbortController();
    const corte=setTimeout(()=>control.abort(),4000);
    const opciones={signal:control.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'};
    try {
      const repo='biaani-oax/biaani-game';
      const api='https://api.github.com/repos/'+repo;
      const referencia=await fetch(api+'/commits/main',opciones);
      if (!referencia.ok) throw Error('No se encontró main');
      const {sha}=await referencia.json();
      if (!/^[a-f0-9]{40}$/.test(sha)) throw Error('Referencia inválida');
      const r=await fetch(api+'/git/trees/'+sha+'?recursive=1',opciones);
      if(!r.ok) throw Error('GitHub no disponible');
      const {tree,truncated}=await r.json();
      if(truncated) throw Error('Índice incompleto');
      const rutas=new Map();
      for (const {path,type} of tree) {
        const m=/^data\/([a-zA-Z0-9_-]+)\/preguntas(-muestra)?\.json$/.exec(path);
        if (type==='blob' && m && (!m[2] || !rutas.has(m[1]))) rutas.set(m[1],path);
      }
      if(!rutas.size) throw Error('Sin catálogo');
      const datos=await Promise.all(Array.from(rutas, async ([id,ruta])=>{
        const r=await fetch('https://raw.githubusercontent.com/'+repo+'/'+sha+'/'+ruta,opciones);
        if(!r.ok) throw Error('Descarga incompleta');
        const t=await r.json();
        if(t.tema!==id || !t.preguntas?.length) throw Error('Tema incompatible');
        return t;
      }));
      fuente='GitHub · main · '+sha.slice(0,7);
      return datos;
    } finally { clearTimeout(corte); }
  }
  async function archivos() {
    if (integrado || location.protocol==='file:') {
      try { return await desdeGit(); }
      catch {
        if(integrado) { fuente='Copia integrada · sin sincronizar'; return integrado; }
        fuente='Archivos locales';
      }
    }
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
      function validar(datos) {
        banco.clear();
        if (!datos.length) throw Error('Faltan preguntas en data/.');
        const ids = new Set();
        return datos.map(t => {
          if (!/^[\w-]+$/.test(t.tema || '') || t.tema in Object.prototype || ids.has(t.tema) || !t.preguntas?.length)
            throw Error('Revisa los identificadores de tema y el catálogo.');
          ids.add(t.tema);
          const preguntas = t.preguntas.map(p => {
            if (!p.id || banco.has(p.id) || !valor(p.respuesta) || typeof p.enunciado !== 'string')
              throw Error('El catálogo requiere identificadores únicos y respuestas numéricas compatibles.');
            banco.set(p.id, {p,t});
            return {id:p.id, nivel:p.nivel, enunciado:p.enunciado, tipo:p.tipo || String(p.nivel)};
          });
          return {tema:t.tema, titulo:t.titulo, preguntas, subjefe:t.subjefe, area:t.area, pieza:t.pieza};
        });
      }
      try { catalogo=validar(datos); }
      catch (e) {
        if (!integrado || datos===integrado) throw e;
        fuente='Copia integrada · catálogo remoto incompatible';
        catalogo=validar(integrado);
      }
    }
    const tema = idTema ? catalogo.find(t => t.tema === idTema) : catalogo[0];
    return {...tema, fuente, disponibles:catalogo.map(t => t.tema)};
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

// Solo en Node, al preparar una copia estática. No escribe dentro de data/.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = function integrarDatos(codigo, ruta) {
    const fs=require('node:fs'), path=require('node:path');
    const temas=[];
    for (const dir of fs.readdirSync(ruta,{withFileTypes:true})) {
      if (!dir.isDirectory() || !/^[\w-]+$/.test(dir.name)) continue;
      for (const nombre of ['preguntas.json','preguntas-muestra.json']) {
        const archivo=path.join(ruta,dir.name,nombre);
        if (!fs.existsSync(archivo) || !fs.lstatSync(archivo).isFile()) continue;
        const t=JSON.parse(fs.readFileSync(archivo,'utf8'));
        if (t.tema!==dir.name || !t.preguntas?.length) throw Error('Revisa '+archivo);
        temas.push(t);
        break;
      }
    }
    if (!temas.length) throw Error('No hay temas en data/.');
    return codigo.split('// Solo en Node,')[0].replace('/* DATOS */ null',
      ()=>JSON.stringify(temas).replaceAll('<','\\u003c'));
  };
}
