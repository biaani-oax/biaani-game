const campos={
  inicio:['Segundos iniciales',1,600],fin:['Segundos finales',1,600],
  cantidad:['Preguntas por ronda',1,30],meta:['Aciertos mínimos (%)',1,100],
  musica:['Música (%)',0,100],efectos:['Efectos (%)',0,100],ambiente:['Visibilidad de la selva (%)',0,100]
};
const opciones={reloj:'Reloj de duelo',ensayo:'Acceso directo al ensayo',pistas:'Tiras de fracciones',
  sonido:'Sonido',infeccion:'Infección avanzada',animacion:'Movimiento'};
function panel() {
  const numero=k=>{
    const [nombre,min,max]=campos[k];
    return `<label>${nombre}<input type="number" required min="${min}" max="${max}" name="${k}" value="${ajustes[k]}"></label>`;
  };
  const casilla=k=>`<label><input type="checkbox" name="${k}" ${ajustes[k]?'checked':''}>${opciones[k]}</label>`;
  const tipos=Array.from(new Set(tema.preguntas.map(p=>p.tipo)));
  const detalle=tipos.map((tipo,i)=>{
    const preguntas=tema.preguntas.filter(p=>p.tipo===tipo);
    return `<fieldset><legend>${texto(tipo==='jefe'?'Subjefe':/^\d+$/.test(tipo)?'Tramo '+tipo:tipo)}</legend>
      ${boton('grupo:'+i,'Alternar grupo')}
      ${preguntas.map(p=>`<label><input type="checkbox" name="pregunta" value="${texto(p.id)}"
        ${ajustes.excluidas.includes(p.id)?'':'checked'}><span><b>${texto(p.id)}</b> · ${texto(p.enunciado)}</span></label>`).join('')}</fieldset>`;
  }).join('');
  pantalla('panel','Biaani / Panel local',`
    <h1>Configurar demo</h1><p>${texto(tema.fuente)} · ${tema.disponibles.length} tema(s). Recarga para actualizar. Los ajustes son locales.</p>
    <form class="panel"><details open><summary>Rondas y dificultad</summary>
    <div class="acciones">${boton('perfil:0','Sin prisa')}${boton('perfil:1','Normal')}${boton('perfil:2','Reto')}</div>
    <div class="dos">${['cantidad','meta','inicio','fin'].map(numero).join('')}${['reloj','ensayo','pistas'].map(casilla).join('')}</div></details>
    <details><summary>Audio y apariencia · PHOSPHOR</summary>
    <div class="dos">${['musica','efectos','ambiente'].map(numero).join('')}${['sonido','animacion','infeccion'].map(casilla).join('')}</div></details>
    <details><summary>Contenido · ${texto(tema.tema)} · <span id="cuenta"></span></summary>
    <p>Elige el tema en el mapa antes de abrir el panel. Si faltan preguntas, se repiten las habilitadas.</p>
    <label>Nombre del subjefe<input name="nombre" maxlength="65" value="${texto(guardian())}"></label>
    ${detalle}</details>
    <details><summary>Progreso · ${progreso.intentos.length} intentos en ${texto(tema.tema)}</summary>
    ${progreso.intentos.slice(-10).reverse().map(a=>'<p>'+new Date(a.fecha).toLocaleDateString('es-MX')+' · '+texto(a.nivel)+' · '+a.aciertos+'/'+a.total+' · '+a.segundos.reduce((s,v)=>s+v,0)+' s</p>').join('')}
    ${boton('borrar','Borrar todo el progreso')}</details>
    <div id="aviso" role="status"></div><div class="acciones">${boton('restablecer','Restaurar ajustes')}<button>Guardar cambios</button></div></form>`);
  const f=$('form');
  const contar=()=>$('#cuenta').textContent=f.querySelectorAll('[name=pregunta]:checked').length+' activas';
  f.onchange=contar;
  contar();
  f.addEventListener('invalid',e=>e.target.closest('details').open=true,true);
  f.onsubmit=async e=>{
    e.preventDefault();
    const nuevos={...ajustes};
    for(const k in campos) nuevos[k]=f.elements[k].valueAsNumber;
    for(const k in opciones) nuevos[k]=f.elements[k].checked;
    const aviso=m=>$('#aviso').textContent=m;
    if(nuevos.fin>nuevos.inicio) return aviso('El tiempo final debe ser menor o igual al inicial.');
    const activas=new Set(new FormData(f).getAll('pregunta'));
    const vacio=[0,1,2].find(n=>tema.preguntas.some(p=>p.nivel===n) && !tema.preguntas.some(p=>p.nivel===n && activas.has(p.id)));
    if(vacio!==undefined || !activas.size) return aviso('Deja una pregunta activa por tramo para poder avanzar.');
    nuevos.excluidas=ajustes.excluidas.filter(id=>!tema.preguntas.some(p=>p.id===id))
      .concat(tema.preguntas.filter(p=>!activas.has(p.id)).map(p=>p.id));
    nuevos.nombres={...ajustes.nombres,[tema.tema]:f.elements.nombre.value.trim()};
    ajustes=datos.ajustes=nuevos;
    await guardar();
    audio.iniciar();
    portada();
  };
}
Object.assign(acciones,{
  panel,
  perfil(i) {
    const f=$('form').elements;
    const [inicio,fin,meta]=[[90,90,80],[60,45,80],[40,25,100]][i];
    f.inicio.value=inicio; f.fin.value=fin; f.meta.value=meta; f.reloj.checked=i!=='0';
  },
  grupo(i) {
    const cajas=raiz.querySelectorAll('fieldset')[i].querySelectorAll('input');
    const activar=Array.from(cajas).some(c=>!c.checked);
    cajas.forEach(c=>c.checked=activar);
    $('form').onchange();
  },
  async restablecer(){
    if (!confirm('¿Restaurar los ajustes de todos los temas y conservar tu progreso?')) return;
    ajustes=datos.ajustes={...base};
    await guardar(); audio.iniciar(); panel();
  },
  async borrar(){
    if (!confirm('¿Borrar todos los intentos, insignias, piezas y compañero de este navegador?')) return;
    datos={version:1,temas:{},ajustes};
    elegir(tema);
    await guardar(); portada();
  }
});
