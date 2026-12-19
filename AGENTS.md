# AGENTS.md · Reglas para agentes (ChatGPT, Claude y cualquier otro)

Lee este archivo completo antes de escribir una sola línea. Si algo aquí contradice a Biaani, manda Biaani y se actualiza este archivo.

## 1. Quién hace qué

| Quién | Papel | Toca |
|---|---|---|
| **Biaani** | Dueño. Decide, aprueba, hace merge | Todo |
| **ChatGPT** | Diseñador de juego y desarrollador front-end (HTML, CSS, JS, SVG, sonido con Web Audio) | `src/juego/`, `docs/demo/`, línea de bitácora en `README.md`, `docs/decisiones.md` |
| **Claude** | Contenido, verificación con Python/SymPy, integración con Moodle, servicio, despliegue | `servicio/`, `scripts/`, `data/`, `docs/` (salvo `docs/demo/`), submódulos |

## 2. Regla de oro: cuidar tokens, construir poco a poco

1. **Primero preguntas, después código.** Máximo **3 preguntas** por mensaje, cada una con **2 a 4 opciones** y tu recomendación marcada.
2. **Por fases.** No pasas a la siguiente fase sin que Biaani escriba **"aprobado"** (en el chat o en el PR). Fases en `README.md`.
3. **Una cosa por entrega.** Una pantalla o una mecánica por PR. Nada de "ya hice todo el juego".
4. **Solo lo nuevo.** En el chat, muestra solo lo que cambió. No repitas archivos enteros.
5. **Mensajes cortos, en español.** Biaani tiene TDAH: viñetas, frases cortas. Marca con ⚠️ lo que supongas.

## 3. Lo que NUNCA se hace

- ❌ **No tocar el contenido.** Enunciados, respuestas, señuelos, pistas y mensajes de error vienen de las guías y se deciden en el canal de Claude. No se inventan ni se corrigen. Si necesitas más preguntas para probar, repite las de `data/`.
- ❌ **No editar `data/`** (los JSON los generan los scripts a partir de las guías) **ni nada dentro de `external/`** (submódulos de otros repositorios).
- ❌ **No leer el JSON ni revisar respuestas fuera de `adaptador.js`.** Ver `docs/contrato-adaptador.md`.
- ❌ No escribir código de Moodle, de servidor, de base de datos ni de túneles. Eso es Fase 4 y lo hace Claude.
- ❌ No usar librerías desde internet (CDN), ni frameworks pesados. El juego abre con doble clic en `src/juego/index.html`.
- ❌ No usar personajes, música ni arte con derechos de autor.
- ❌ No subir secretos (contraseñas, tokens, direcciones IP, nombres de usuario de servidores).
- ❌ No hacer push directo a `main`.

## 4. Formatos

- **Documentación: siempre Markdown** (`.md`).
- **Diagramas: Mermaid** dentro del `.md` (GitHub los dibuja). Nada de imágenes PNG de diagramas.
- **Gráficos: SVG.** Maquetas y pantallas: **HTML/CSS**. Solo cuando haga falta.
- Nada de `.docx`, `.pdf` ni capturas como documentación.
- Código: HTML, CSS y JavaScript sin compilar (ES modules está bien). Comentarios y nombres en español.

## 5. Flujo de git

```mermaid
sequenceDiagram
    participant C as ChatGPT
    participant B as Biaani
    participant R as Repo (main)
    C->>B: Preguntas con opciones (chat)
    B->>C: Elige
    C->>R: Rama chatgpt/<tema> + commits
    C->>R: Pull request (plantilla)
    B->>R: Revisa y escribe "aprobado"
    B->>R: Merge a main
```

- Ramas: `chatgpt/<tema-corto>` para ChatGPT, `claude/<tema-corto>` para Claude. Ejemplo: `chatgpt/fase1-concepto`.
- Commits pequeños, mensaje en español en presente: `Agrega pantalla de inicio`.
- Todo PR usa la plantilla de `.github/pull_request_template.md` e incluye:
  - una línea nueva en la **Bitácora** de `README.md`;
  - la tabla **Estado actual** de `README.md` puesta al día (fase, siguiente paso, quién tiene el turno);
  - si Biaani eligió algo, una fila en `docs/decisiones.md`.
- El merge lo hace Biaani. Un PR sin "aprobado" no se mergea.

### Trabajo en local (Codex en la ThinkPad de Biaani)

- Biaani trabaja en una copia local con la CLI de Codex. Codex: este archivo es tu guía; trabaja siempre en una rama `chatgpt/<tema>`, nunca en `main`.
- No inicialices submódulos (`git submodule update`) salvo `external/moodle` si necesitas consultar una guía, y nunca los modifiques.
- Para probar: `python3 -m http.server 8000` en la raíz del repo y abrir `http://localhost:8000/src/juego/`. El juego también debe abrir con doble clic.
- No instales paquetes del sistema ni globales (`sudo apt`, `npm -g`, `pip` fuera de un venv) sin preguntar a Biaani.

## 6. Dónde va cada cosa

| Qué | Dónde |
|---|---|
| Concepto, guion de pantallas, opciones de estilo | `docs/demo/` (`concepto.md`, `estilo.md`, …) |
| El juego | `src/juego/` (ver su `README.md`) |
| Decisiones tomadas o abiertas | `docs/decisiones.md` |
| Preguntas de muestra | `data/` (solo lectura) |
| Revisión oficial de respuestas | `servicio/` (Claude) |

## 7. Antes de cada entrega, revisa

- [ ] ¿Biaani aprobó la fase anterior?
- [ ] ¿Es una sola pantalla o mecánica?
- [ ] ¿Todo dato pasa por `adaptador.js`?
- [ ] ¿Abre con doble clic, sin internet, y se ve bien en celular y dentro de un recuadro (iframe)?
- [ ] ¿No cambiaste ningún texto de contenido?
- [ ] ¿Actualizaste Estado actual, Bitácora y, si aplica, decisiones?

## 8. Lecturas obligatorias, en orden

1. `README.md` (estado)
2. `docs/diseno-juego.md`
3. `docs/contrato-adaptador.md`
4. `docs/decisiones.md`
5. `data/F3/preguntas-muestra.json`

`docs/arquitectura.md` y `docs/integracion-moodle.md` son de contexto: explican por qué el juego debe estar encapsulado, pero no hay que construir nada de eso.
