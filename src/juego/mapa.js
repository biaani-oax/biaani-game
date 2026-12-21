const clases=['Explorador','Estratega','Guardián'];
const generos=['Neutro','Femenino','Masculino'];
const areas=['Número y proporción','Álgebra y funciones','Geometría y trigonometría','Datos y azar'];
function barra(nombre) {
  return (nombre==='portada'?'':boton('salir',nombre==='juego'?'Salir':'← Volver'))+
    boton('silencio',ajustes.sonido?'Silenciar':'Activar audio')+
    (['juego','panel'].includes(nombre)?'':boton('panel','Ajustes'));
}
function volver() {
  if(vista==='juego' && !confirm('¿Salir? Este intento quedará sin registrar.')) return;
  audio.cambiar('mapa');
  if(vista==='panel') return portada();
  if(['juego','resultado'].includes(vista) && ronda?.ensayo) return portada();
  if(['juego','resultado','maestro'].includes(vista)) return ruta();
  if(['ruta','equipo'].includes(vista)) return datos.bot?mapa():portada();
  portada();
}
function portada() {
  pantalla('portada','Biaani / Matemáticas',
    escena('Reino animal · PHOSPHOR','Biaani')+
    '<p>El micelio invade el campamento. Resuelve los retos de tu guía para liberar a los animales.</p>'+
    '<div class="acciones">'+boton('jugar',datos.bot?'Continuar →':'Jugar →','')+(ajustes.ensayo?boton('probar','Probar duelo'):'')+'</div><p class="nota">Demo local · La práctica no modifica tu avance.</p>');
}
function compañero() {
  const dibujo=document.querySelector('#escena').content.querySelector('#robot').cloneNode(true);
  dibujo.removeAttribute('transform');
  dibujo.removeAttribute('id');
  dibujo.querySelector('.pieza').remove();
  pantalla('compañero','Biaani / Compañero','<h1>Elige a tu aliado</h1><p>Podrás personalizarlo después.</p>'+
    '<div class="opciones">'+clases.map((c,i)=>`<button class="aux clase${i}" data-ir="clase:${i}">
      <svg aria-hidden="true" viewBox="-70 -60 140 120">${dibujo.outerHTML}</svg>${c}
      <span>${['Observación','Planificación','Atención'][i]}</span></button>`).join('')+
    '</div><label class="acciones">Identidad <select id="identidad">'+generos.map((g,i)=>'<option value="'+i+'">'+g+'</option>').join('')+'</select>');
  $('#identidad').value=datos.bot?.identidad ?? 0;
  $('.opciones').before($('#identidad').parentElement);
}
function mapa() {
  const lista=tema.disponibles;
  const libres=lista.filter(id=>datos.temas[id]?.subjefe_vencido).length;
  const vecinos=Math.max(0,7-lista.length);
  const niebla=Array.from({length:vecinos},(_,i)=>boton('',libres && i<2?'◇':'☁','niebla',true));
  const casillas=lista.map(id=>boton('tema:'+id,(datos.temas[id]?.subjefe_vencido?'✦ ':'')+id,'isla'));
  const actual=casillas.splice(lista.indexOf(tema.tema),1)[0];
  const resto=[...casillas,...niebla];
  resto.splice(3,0,actual);
  pantalla('mapa','Biaani / Mapa',
    '<div class="cabecera"><small>Campamento base</small><h1>'+texto(tema.area || areas[0])+'</h1></div>'+
    '<div class="mapa"><div class="panal">'+resto.join('')+'</div></div>'+
    '<h2>'+texto(tema.titulo)+'</h2>'+
    '<p>'+libres+' / '+lista.length+' liberados · '+(vecinos?'Las casillas sin guía están reservadas.':'Elige un tema.')+'</p>'+
    '<div class="acciones">'+boton('equipo','Mi compañero')+boton('abrir','Abrir '+tema.tema+' →','')+'</div>');
}
function ruta() {
  const niveles=[0,1,2,'jefe'];
  const hechos=progreso.niveles_superados;
  const nombre=n=>n==='jefe'?guardian():'Tramo '+n;
  const libre=progreso.subjefe_vencido;
  const filas=niveles.map((n,i)=>{
    const hecho=n==='jefe'?libre:hechos.includes(n);
    const bloqueado=i>0 && !hechos.includes(i-1);
    const faltan=!disponibles(n).length;
    const intentos=progreso.intentos.filter(x=>x.nivel===n);
    return '<div class="fila"><div><small>'+(hecho?'✓ Superado':faltan?'Sin datos':bloqueado?'Pendiente':'Disponible')+'</small><h3>'+
      texto(nombre(n))+'</h3><span>'+intentos.length+' intentos</span></div><nav>'+
      boton('practica:'+i,'Aprendiz','aux',faltan)+
      boton('domador:'+i,bloqueado?'Bloqueado':'Domador','',faltan||bloqueado)+'</nav></div>';
  }).join('');
  pantalla('ruta',tema.tema+' / Campamento base','<h1>'+texto(tema.titulo)+'</h1>'+
    '<p>Aprendiz es práctica libre. En Domador avanza con '+ajustes.meta+' % de aciertos.</p>'+
    filas+'<div class="acciones">'+boton('maestro',libre?'✦ Maestro · Entrar':'Maestro · Libera al subjefe','aux',!libre)+'</div>');
}
function esModulo(k) {return datos.temas[k]?.pieza?.tipo==='modulo';}
function equipo() {
  const piezas=Object.keys(datos.temas).filter(k=>datos.temas[k].subjefe_vencido);
  const activos=datos.equipo||[];
  const modulos=activos.filter(esModulo).length;
  pantalla('equipo','Campamento / Equipo',escena(generos[datos.bot.identidad],clases[datos.bot.clase])+
    '<small>'+(activos.length-modulos)+' / 4 anatómicas · '+modulos+' / 2 módulos</small>'+
    '<p>'+(piezas.length?'Insignias y piezas de los aliados liberados':'Libera a tu primer aliado para obtener una pieza.')+'</p>'+
    '<div class="acciones">'+piezas.map(k=>boton('pieza:'+k,(activos.includes(k)?'✓ Equipada':'Equipar')+' · '+(datos.temas[k].pieza?.nombre || k))).join('')+
    boton('cambiar','Cambiar compañero')+'</div>');
  raiz.classList.add('libre');
}
function maestro() {
  if(!progreso.subjefe_vencido) return;
  const hay=disponibles('maestro').length;
  pantalla('maestro',tema.tema+' / Maestro',escena('Tu guía · '+guardian(),'Volvamos a entrenar')+
    '<p>'+(hay?'Desafíos avanzados disponibles.':'El catálogo aún no incluye retos de Maestro. Puedes repasar el duelo sin reloj.')+'</p>'+
    boton(hay?'avanzado':'practica:3',hay?'Entrar':'Entrenar',''));
  raiz.classList.add('libre');
}
Object.assign(acciones,{
  abrir:ruta, jugar:()=>datos.bot?mapa():compañero(), cambiar:compañero, equipo, maestro,
  async clase(i) {
    datos.bot={clase:Number(i),identidad:Number($('#identidad').value)};
    await guardar(); mapa();
  },
  async pieza(k) {
    const a=datos.equipo??=[];
    if(a.includes(k)) a.splice(a.indexOf(k),1);
    else if(a.filter(id=>esModulo(id)===esModulo(k)).length<(esModulo(k)?2:4)) a.push(k);
    else return alert('Retira una pieza antes de equipar otra.');
    await guardar(); equipo();
  },
  async tema(id){elegir(await adaptador.cargarTema(id));ruta();},
  probar:()=>empezar('jefe',true,null,true),
  practica:i=>empezar([0,1,2,'jefe'][i],true),
  domador:i=>empezar([0,1,2,'jefe'][i]),
  avanzado:()=>empezar('maestro',true),
  async silencio() {
    ajustes.sonido=!ajustes.sonido;
    audio.iniciar();
    await guardar();
    $('[data-ir="silencio"]').textContent=ajustes.sonido?'Silenciar':'Activar audio';
  }
});
