'use strict';
const raiz = document.querySelector('main');
const arte = document.querySelector('#escena').innerHTML;
const $ = selector => raiz.querySelector(selector);
const texto = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const boton = (accion, nombre, clase='aux', cerrado=false) =>
  `<button type="button" class="${clase}" data-ir="${texto(accion)}" ${cerrado?'disabled':''}>${texto(nombre)}</button>`;
const base = {inicio:60, fin:45, cantidad:5, meta:80, reloj:true, excluidas:[], musica:28, efectos:48, sonido:true, ambiente:27, animacion:true, infeccion:true, pistas:true, ensayo:true};
let tema, datos, progreso, ajustes, ronda, pulso, temporal=false, vista;
const acciones = {};
function pantalla(nombre, titulo, cuerpo) {
  clearInterval(pulso);
  vista=nombre;
  raiz.dataset.vista=nombre;
  raiz.className='clase'+(datos.bot?.clase ?? 0);
  raiz.classList.toggle('con-pieza',Boolean(datos.equipo?.length));
  raiz.classList.toggle('quieto',!ajustes.animacion);
  raiz.style.setProperty('--selva',ajustes.ambiente/100);
  raiz.innerHTML=`<header><b>${texto(titulo)}</b><nav>${barra(nombre)}</nav></header>
    ${temporal?'<p>Sesión temporal. Este navegador no permite guardar.</p>':''}${cuerpo}`;
  window.scrollTo(0,0);
}
async function guardar() {
  try { await adaptador.guardarProgreso(datos); }
  catch { temporal=true; }
}
function elegir(t) {
  tema=t;
  progreso=datos.temas[t.tema] ??= {niveles_superados:[],subjefe_vencido:false,intentos:[]};
  ajustes=datos.ajustes;
}
function disponibles(nivel) {
  return tema.preguntas.filter(p=>!ajustes.excluidas.includes(p.id) &&
    (nivel==='jefe' ? [1,'jefe'].includes(p.nivel) : nivel===p.nivel));
}
function seleccionar(lista,n) {
  const seleccion=[];
  while(lista.length && seleccion.length<n) {
    const bolsa=[...lista];
    while(bolsa.length && seleccion.length<n)
      seleccion.push(...bolsa.splice(Math.floor(Math.random()*bolsa.length),1));
  }
  return seleccion;
}
function empezar(nivel='jefe', practica=false, errores=null, ensayo=false) {
  const preguntas=seleccionar(errores || disponibles(nivel), errores?.length || ajustes.cantidad);
  if (!preguntas.length) return alert('Activa preguntas en el panel antes de empezar.');
  ronda={nivel,practica,ensayo,preguntas,i:0,aciertos:0,segundos:[],fallos:[],reloj:nivel==='jefe' && (!practica || ensayo) && ajustes.reloj};
  audio.cambiar(nivel==='jefe'?'duelo':'mapa');
  preguntar();
}
function escena(encabezado,nombre) {
  return `<article><small>${texto(encabezado)}</small><h1>${texto(nombre)}</h1>${arte}</article>`;
}
function formula(s) {
  const limpio=texto(s);
  return /^[\d\s+−/□-]+$/.test(s) ? limpio.replace(/(\d+)\/(\d+)/g,
    '<span class="fraccion"><span>$1</span><span>$2</span></span>') : limpio;
}
function preguntar() {
  const r=ronda, n=r.preguntas.length, p=r.preguntas[r.i];
  const limite=Math.round(ajustes.inicio+(ajustes.fin-ajustes.inicio)*r.i/Math.max(1,n-1));
  const jefe=r.nivel==='jefe';
  pantalla('juego',tema.tema+' / '+(r.ensayo?'Ensayo':r.practica?'Aprendiz':'Domador'),
    escena(jefe?'Subjefe · '+tema.tema:'Tramo '+r.nivel, jefe?guardian():tema.titulo)+
    `<footer><span>Pregunta ${r.i+1} / ${n}</span><b>✓ ${r.aciertos}</b><strong id="reloj">${r.reloj?'':'Sin reloj'}</strong></footer>
    <aside ${r.reloj?'':'hidden'}></aside><form><section>
    <label class="${p.enunciado.length>26?'largo':''}" for="respuesta" aria-label="${texto(p.enunciado)}">${formula(p.enunciado)}</label>
    <input id="respuesta" required maxlength="60" placeholder="— / —" autocomplete="off" aria-label="Respuesta">
    <button>Comprobar →</button></section></form><div id="aviso" role="status"></div>`);
  if (progreso.subjefe_vencido && r.practica && !r.ensayo) raiz.classList.add('libre');
  const inicio=performance.now();
  let ocupado=false;
  async function enviar() {
    if (ocupado || vista!=='juego') return;
    ocupado=true;
    const t=(performance.now()-inicio)/1000;
    const vencido=r.reloj && t>=limite;
    let revision;
    try {
      revision=vencido?{resultado:'tiempo',mensaje:'Se acabó el tiempo.'}:
        await adaptador.revisarRespuesta(p.id,$('input').value,r.practica?'entrenamiento':'enfrentamiento');
    } catch { revision={resultado:'invalido',mensaje:'No se pudo revisar. Inténtalo otra vez.'}; }
    if (ronda!==r || vista!=='juego') return;
    if (revision.resultado==='invalido') {
      $('#aviso').textContent=revision.mensaje;
      ocupado=false;
      $('input').focus();
      return;
    }
    clearInterval(pulso);
    const bien=['correcto','correcto_sin_simplificar'].includes(revision.resultado);
    r.segundos.push(vencido?limite:Math.round(t));
    if (bien) r.aciertos++; else r.fallos.push(p);
    audio.tono(bien?'bien':'error');
    $('footer b').textContent='✓ '+r.aciertos;
    $('form').replaceWith(document.createElement('div'));
    $('#aviso').innerHTML=`<div class="caja"><small>${bien?'✓ Acierto':'Revisión'}</small>
      <p>${texto(p.enunciado)} · ${texto(revision.mensaje)}</p>${tiras(revision.pista_visual)}
      ${boton('siguiente',r.i+1===n?'Ver resultado':'Siguiente →','')}</div>`;
    $('#aviso button').focus();
  }
  function actualizar() {
    const queda=Math.max(0,limite-(performance.now()-inicio)/1000);
    if (r.reloj) {
      $('#reloj').textContent='◷ '+Math.ceil(queda)+' s';
      $('aside').style.setProperty('--tiempo',100*queda/limite+'%');
      if (!queda) enviar();
    }
    if (ajustes.infeccion && jefe && (!progreso.subjefe_vencido || !r.practica || r.ensayo) && (r.i>=Math.ceil(n*.6) || (r.reloj && queda<limite*.2) || r.fallos.length>n-Math.ceil(n*ajustes.meta/100)))
      raiz.classList.add('final');
  }
  $('form').onsubmit=e=>{e.preventDefault();enviar();};
  actualizar();
  if(r.reloj) pulso=setInterval(actualizar,100);
  if(matchMedia('(pointer:fine)').matches) $('input').focus();
}
function tiras(pista) {
  if (!ajustes.pistas || pista?.tipo!=='tiras') return '';
  return pista.fracciones.map(f=>{
    const [num,den]=f.split('/').map(Number);
    if (!Number.isInteger(den) || den<1 || den>48 || num>den) return '';
    return `<div class="tira">${texto(f)}<i>${Array.from({length:den},(_,j)=>'<em class="'+(j<num?'lleno':'')+'"></em>').join('')}</i></div>`;
  }).join('');
}
function guardian(){return ajustes.nombres?.[tema.tema] || tema.subjefe || (tema.tema==='F3'?'El Guardián de las Tiras':'Guardián de '+tema.titulo);}
async function resultado() {
  const r=ronda, n=r.preguntas.length, gana=r.aciertos*100>=ajustes.meta*n;
  const libre=gana && r.nivel==='jefe' && !r.practica;
  if (!r.practica) {
    progreso.intentos.push({nivel:r.nivel,modo:'enfrentamiento',aciertos:r.aciertos,total:n,segundos:r.segundos,fecha:new Date().toISOString()});
    if (libre) {
      progreso.subjefe_vencido=true;
      progreso.insignia=true;
      progreso.pieza=tema.pieza || {nombre:'Alas de '+tema.tema,tipo:'anatomía'};
    }
    else if (gana && !progreso.niveles_superados.includes(r.nivel)) progreso.niveles_superados.push(r.nivel);
    await guardar();
  }
  audio.cambiar('mapa');
  audio.tono(gana?'victoria':'error');
  pantalla('resultado',tema.tema+' / Resultado',escena(r.practica?'Práctica · sin guardar':'Domador',
    libre?'¡Aliado liberado!':r.practica?'Fin de la práctica':gana?'¡Tramo superado!':'Puedes volver a intentarlo')+
    `<h2>${r.aciertos} de ${n} · ${Math.round(r.aciertos*100/n)} %</h2>
    ${libre?'<p>✦ Insignia del Guardián · Maestro desbloqueado<br>Tu nueva pieza está en Mi compañero.</p>':''}
    ${r.fallos.length?'<p>Para repasar · '+r.fallos.map(p=>texto(p.id)).join(' · ')+'</p>':''}
    <div class="acciones">${boton('repetir','Reintentar')}${r.fallos.length?boton('repasar','Practicar errores'):''}${boton('salir','Continuar','')}</div>`);
  if(libre) raiz.classList.add('libre');
}
Object.assign(acciones,{
  siguiente:()=>++ronda.i===ronda.preguntas.length?resultado():preguntar(),
  repetir:()=>empezar(ronda.nivel,ronda.practica,null,ronda.ensayo),
  repasar:()=>empezar(ronda.nivel,true,ronda.fallos),
  salir:()=>volver()
});
raiz.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-ir]');
  if(!b || b.disabled) return;
  audio.iniciar();
  const [accion,...args]=b.dataset.ir.split(':');
  try { await acciones[accion](...args); }
  catch (error) { fallo(error); }
});
function fallo(error) {
  clearInterval(pulso);
  raiz.innerHTML='<h2>No se pudo continuar</h2><p>'+texto(error.message)+'</p>'+boton('recargar','Reintentar');
}
acciones.recargar=()=>location.reload();
async function iniciar() {
  datos=await adaptador.cargarProgreso();
  temporal=Boolean(datos.temporal);
  datos.version=1;
  datos.temas ??= {};
  datos.ajustes={...base,...datos.ajustes};
  elegir(await adaptador.cargarTema());
  portada();
}
