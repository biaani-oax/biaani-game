# Biaani · Prueba local de F3

Abre **Biaani.html** en el navegador y pulsa **Probar duelo**. Es un ensayo con reloj. En **Jugar**, elige compañero, abre F3 y usa **Domador** para registrar el avance. **Aprendiz** permite practicar sin reloj. En la muestra corta se repiten preguntas después de agotar la bolsa.

## Contenido

- El HTML portátil consulta la rama `main` de `biaani-oax/biaani-game` al abrir. Lee el índice en GitHub y las preguntas de un mismo commit público. La consulta no incluye credenciales del alumno ni su progreso. GitHub recibe la solicitud de red del navegador.
- Si no hay red, se alcanza el límite de GitHub o el catálogo es incompatible, usa la copia de data/ integrada al empaquetar. En **Ajustes** aparece el origen. Recargar implica comenzar de nuevo cualquier ronda incompleta.
- Con un servidor estático sobre la raíz de un checkout, `src/juego/index.html` consulta el directorio local `data/` en cada carga. Requiere listado de carpetas como el de Python. Al abrir el índice sin servidor, busca en GitHub y, si falla, ofrece seleccionar los JSON locales. El HTML portátil ya los incluye.
- Cada subcarpeta de data/ puede aportar preguntas.json o, en su ausencia, preguntas-muestra.json. Se respeta el contrato de data/README.md. Se necesitan identificadores únicos, respuestas numéricas y niveles 0, 1, 2 y jefe para la ruta completa. El campo opcional tipo permite agrupar preguntas. Un tema nuevo comparte la ilustración provisional hasta tener su arte. El nivel opcional maestro permite practicar después de la liberación.
- Las respuestas oficiales, las pistas textuales y los mensajes específicos proceden del adaptador. El demo no interpreta archivos TeX, no ejecuta Python y no contiene claves de servicios.

## Empaquetar y probar

Desde la raíz del repositorio, con Node.js instalado, sin dependencias adicionales, elige un destino para la copia.

```sh
node src/juego/empaquetar.cjs /tmp/Biaani.html
python3 -m http.server 8000 --bind 127.0.0.1
```

Para probar los datos del checkout abre [la ruta del juego](http://127.0.0.1:8000/src/juego/). El servidor es opcional para el archivo portátil. Si vas a compartir una demostración, sirve únicamente el archivo portátil. Ejemplo de inserción cuando el archivo esté alojado en tu sitio:

```html
<iframe src="./Biaani.html" title="Biaani · Matemáticas" width="100%" height="800" style="border:0"></iframe>
```

## Límites del demo

El panel de pruebas es accesible a cualquier jugador. Los ajustes y el avance pertenecen a este navegador y origen. El almacenamiento de archivos locales o recuadros puede estar limitado y varios alumnos que usen el mismo perfil compartirán los datos. **Borrar todo el progreso** se limita a la partida del demo. El navegador puede inspeccionar respuestas y alterar resultados. No usar para calificación oficial. El control de acceso, la revisión en servidor y Moodle corresponden a la fase 4.

## Comprobación

1. Ensayar un duelo, probar una fracción no simplificada y una entrada inválida. Esta última permite corregir.
2. En Domador, completar tres tramos y lograr cuatro de cinco en el duelo. Confirmar la insignia, el regreso al mapa y el acceso a Maestro tras recargar.
3. Practicar errores y comprobar que no cambia el historial. Excluir una pregunta en Ajustes y verificar que las demás siguen disponibles.
4. Probar sin red y revisar la fuente indicada en Ajustes.
