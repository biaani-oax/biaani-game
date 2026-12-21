# src/juego/

El juego. **Carpeta encapsulada**: se copia tal cual a cualquier servidor o plataforma.

## Reglas

- Abre con doble clic en `index.html`, sin internet y sin servidor.
- Sin librerías desde CDN ni frameworks que necesiten compilar. HTML, CSS, JavaScript y SVG.
- Debe verse bien de celular a pantalla completa y **dentro de un recuadro** (iframe) de otra página.
- Todo dato entra y sale por `adaptador.js` (ver `docs/contrato-adaptador.md`).
- Sonido 8 bits con Web Audio, con botón de silencio.

## Estructura sugerida (ChatGPT puede proponer otra en la Fase 1)

```
src/juego/
  index.html
  estilos/            CSS
  js/                 pantallas, mapa, duelo, reloj, sonido
  graficos/           SVG
  adaptador.js        elige el adaptador
  adaptador-local.js  demo: lee data/ y revisa en el navegador
  config.js           tiempos del jefe, porcentaje para pasar, etc.
```

## Probar

Consulta [la guía del demo](../../docs/demo/uso.md) para abrir la copia portátil o usar el catálogo de GitHub.

```bash
# desde la raíz del repo
python3 -m http.server 8000
# abre http://localhost:8000/src/juego/
```

> Para abrir sin conexión y sin seleccionar archivos, utiliza el HTML portátil generado desde data/. El índice de desarrollo abierto por doble clic también admite seleccionar los JSON si GitHub no responde.

La conexión con el servicio oficial queda para la fase 4.
