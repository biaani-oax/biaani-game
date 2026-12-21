// Genera un archivo portable sin descargar nada, utilizando el checkout actual.
const fs=require('node:fs'), path=require('node:path');
const integrar=require('./adaptador-local.js');
const leer=nombre=>fs.readFileSync(path.join(__dirname,nombre),'utf8');
const destino=path.resolve(process.argv[2] || 'Biaani.html');
if(!destino.endsWith('.html') || destino===path.join(__dirname,'index.html'))
  throw Error('Elige otro archivo HTML de salida.');
const html=leer('index.html')
  .replace('<link rel="stylesheet" href="juego.css">',()=>'<style>'+leer('juego.css')+'</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g,(_,archivo)=>{
    const js=archivo==='adaptador-local.js'
      ? integrar(leer(archivo),path.resolve(__dirname,'../../data')) : leer(archivo);
    return '<script>\n'+js+'\n</script>';
  });
fs.writeFileSync(destino,html);
console.log(destino);
