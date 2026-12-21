// El canto de las fracciones. Un motivo, dos pulsos y llamada antes del duelo.
const audio=(()=>{
  const acordes=[[38,53,57,60,64],[34,53,57,62,65],[31,50,53,57,58],[33,52,55,57,62]];
  const melodia=[[74,81,76,77,72,69],[74,81,76,77,84,81],[79,74,81,77,74,70],[76,74,69,72,69,64]];
  let ctx, musica, efectos, bus, proximo=0, paso=0, duelo=false;
  function nota(salida,midi,t,d,v,onda='sine',bombo=false) {
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type=onda;
    o.frequency.setValueAtTime(440*2**((midi-69)/12),t);
    if(bombo) o.frequency.exponentialRampToValueAtTime(45,t+.09);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(v,t+Math.min(.014,d/4));
    g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(salida);
    o.start(t); o.stop(t+d+.01);
  }
  function pulso() {
    if(!ctx || ctx.state!=='running') return;
    if(proximo<ctx.currentTime-.2) proximo=ctx.currentTime+.02;
    const negra=60/(duelo?144:72);
    while(proximo<ctx.currentTime+.13) {
      const t=proximo, i=paso%48, j=Math.floor(paso/48)%4;
      if(ajustes.sonido && ajustes.musica) {
        const [bajo,...a]=acordes[j];
        if(i===0) a.forEach(m=>nota(bus,m,t,negra*8,.065));
        if(i%12===0) nota(bus,bajo,t,negra*2,.23,'triangle');
        const k=[0,6,9,18,27,33].indexOf(i);
        if(k>=0) {
          nota(bus,melodia[j][k],t,negra*1.9,.16,'triangle');
          nota(bus,melodia[j][k],t+.75*negra,negra,.035);
        }
        if(i%8===0) for(let h=0;h<4;h++) nota(bus,99+h%2,t+h*.024,.024,.013,'triangle');
        if(duelo) {
          if(i%4===0) nota(bus,a[(i/4)%4]+12,t,.17,.029,'square');
          if([0,9,12,21].includes(i%24)) nota(bus,51,t,.2,.28,'sine',true);
          if(i%12===6) nota(bus,71,t,.08,.045,'sawtooth');
        }
      }
      paso=(paso+1)%192;
      proximo+=negra/6;
    }
  }
  function iniciar() {
    if(!window.AudioContext) return;
    if(!ctx) {
      try { ctx=new AudioContext(); } catch { return; }
      musica=ctx.createGain(); efectos=ctx.createGain(); bus=ctx.createGain();
      bus.connect(musica).connect(ctx.destination); efectos.connect(ctx.destination);
      setInterval(pulso,40);
      document.addEventListener('visibilitychange',()=>document.hidden?ctx.suspend():ctx.resume());
    }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    musica.gain.setTargetAtTime(ajustes.sonido?ajustes.musica/100:0,ctx.currentTime,.02);
    efectos.gain.setTargetAtTime(ajustes.sonido?ajustes.efectos/100:0,ctx.currentTime,.02);
  }
  function cambiar(estado) {
    if(!ctx || duelo===(estado==='duelo')) return;
    duelo=estado==='duelo';
    const t=Math.max(ctx.currentTime,proximo);
    const anterior=bus;
    anterior.gain.setTargetAtTime(0,t,.04);
    setTimeout(()=>anterior.disconnect(),600);
    bus=ctx.createGain(); bus.connect(musica);
    if(duelo) [50,57,62,69].forEach((n,i)=>nota(bus,n,t+i*.12,.21,.21,'triangle'));
    paso=0;
    proximo=t+(duelo?60/72:.14);
  }
  function tono(tipo) {
    if(!ctx || !ajustes.sonido) return;
    const notas={bien:[74,81],error:[62,57],victoria:[62,69,74,77,81,86]};
    notas[tipo].forEach((n,i)=>nota(efectos,n,ctx.currentTime+i*.105,.27,.26,'triangle'));
  }
  return {iniciar,cambiar,tono};
})();
