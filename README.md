# biaani-game

Juego de dominio para el curso de **Matemáticas** de Biaani Academia (Oaxaca). El alumno resuelve su guía impresa, comprueba en el juego, vence jefes y desbloquea un mapa. Matemáticas es el **reino de los insectos**: los rivales piensan y compiten resolviendo problemas.

Este repositorio es el **espacio de trabajo compartido** entre Biaani (dueño), Claude y ChatGPT. Nadie copia y pega: todo lo que se decide y se construye queda aquí.

> **Agentes (ChatGPT, Claude u otros): antes de hacer nada, lean [`AGENTS.md`](AGENTS.md).**

---

## Estado actual

[Guía para jugar, empaquetar y revisar el demo](docs/demo/uso.md)

| Campo | Valor |
|---|---|
| Fase | **3. Construcción** (demo local en revisión) |
| Siguiente fase | **4. Integración**, pendiente de aprobación |
| Siguiente paso | Probar el demo local y revisar las entregas en orden |
| Tema del demo | F3 · Fracciones que sí se juntan (suma y resta de fracciones) |
| Quién tiene el turno | Biaani |
| Bloqueos | El demo dispone de la muestra. El contenido completo depende de la exportación a data/ |

### Fases del demo

```mermaid
flowchart LR
    F0["0. Repo listo"]:::hecho --> F1["1. Concepto<br/>(solo texto)"]
    F1 -->|"aprobado"| F2["2. Estilo<br/>(1 pantalla estática)"]
    F2 -->|"aprobado"| F3["3. Construcción<br/>(una mecánica por entrega)"]
    F3 -->|"aprobado"| F4["4. Integración<br/>(Moodle + servicio)"]
    classDef hecho fill:#9be29b,stroke:#2e7d32,color:#000
```

| Fase | Quién | Entregable | Estado |
|---|---|---|---|
| 0. Repositorio | Claude | Estructura, reglas, diseño, contrato | ✅ Terminada |
| 1. Concepto | ChatGPT + Biaani | `docs/demo/concepto.md`: ciclo de juego en 5 a 8 pasos y lista de pantallas | ✅ Aprobada |
| 2. Estilo | ChatGPT + Biaani | 3 direcciones visuales en texto; luego 1 pantalla estática en `src/juego/` (máx. 150 líneas) | ✅ Aprobada |
| 3. Construcción | ChatGPT | Una pantalla o mecánica por PR, empezando por el duelo contra el sub-jefe | ⏳ En revisión |
| 4. Integración | Claude + Biaani | Servicio de revisión, herramienta LTI, despliegue | ⬜ |

## Estructura

```
AGENTS.md                 reglas para agentes (leer primero)
CLAUDE.md                 apunta a AGENTS.md
docs/
  diseno-juego.md         qué es el juego, mecánicas, estilo, textos de pistas y errores
  arquitectura.md         piezas y cómo se hablan (diagramas Mermaid)
  contrato-adaptador.md   las 4 funciones de adaptador.js y el formato de respuesta
  integracion-moodle.md   cómo entra el juego a Moodle y dónde corre el servicio
  decisiones.md           registro de decisiones (abiertas y cerradas)
  demo/                   entregables de cada fase del demo (los crea ChatGPT)
data/
  README.md               formato del JSON de preguntas y de dónde sale
  F3/preguntas-muestra.json   10 preguntas verificadas (solo lectura)
src/juego/                el juego: carpeta encapsulada (index.html, css, js, adaptador.js)
servicio/                 servicio de revisión en Python (lo construye Claude, Fase 4)
scripts/                  generadores: guía .tex → JSON (Fase 4)
prompts/                  primer mensaje para ChatGPT
external/                 submódulos de otros repositorios (solo lectura)
.github/                  plantilla de pull request
```

## Repositorios vinculados (submódulos)

Los submódulos quedan **fijos en un commit**. Si cambian las guías, Moodle o la infraestructura, el juego no se rompe: se actualiza el submódulo a propósito, en un PR propio, cuando se decida.

| Ruta | Repositorio | Para qué | Acceso |
|---|---|---|---|
| `external/moodle` | [biaani-oax/moodle](https://github.com/biaani-oax/moodle) | Guías LaTeX de la materia (fuente de verdad de preguntas y respuestas), extractor de respuestas | Público |
| `external/moodle-server` | biaani-oax/moodle-server | Instalación de Moodle 5.2 y tema Biaani (para la integración) | Privado |
| `external/biaani-infra` | biaani-oax/biaani-infra | Ansible, túneles, encendido remoto de equipos (para el despliegue) | Privado |

Clonar sin bajar los submódulos (lo normal para trabajar en el juego):

```bash
git clone https://github.com/biaani-oax/biaani-game.git
```

Bajar solo el de guías, si hace falta consultarlo:

```bash
git submodule update --init external/moodle
```

Actualizar un submódulo al último commit de su repositorio (solo Biaani o Claude, en un PR aparte):

```bash
git submodule update --remote external/moodle
git add external/moodle && git commit -m "Actualiza guías a <commit>"
```

## Trabajar en local (ThinkPad con Ubuntu + Codex)

Solo necesitas `git` y `python3` (ya vienen en Ubuntu). Nada más por ahora.

**1. Clonar**

```bash
git clone https://github.com/biaani-oax/biaani-game.git ~/biaani-game
cd ~/biaani-game
git submodule update --init external/moodle    # opcional: guías, para consultarlas
```

No uses `--recurse-submodules`: bajaría también los privados (`moodle-server`, `biaani-infra`) y el kit de marca anidado en `moodle`, que no hacen falta para el juego.

**2. Ver el demo**

Opción rápida: doble clic en `src/juego/index.html`.

Opción recomendada (igual que en el servidor): un servidor estático desde la raíz del repo.

```bash
cd ~/biaani-game
python3 -m http.server 8000
# abre http://localhost:8000/src/juego/
```

Para verlo en el celular dentro de la misma red: `python3 -m http.server 8000 --bind 0.0.0.0` y abre `http://<IP-de-la-ThinkPad>:8000/src/juego/`.

**3. Codex en la terminal**

Codex lee `AGENTS.md` solo. Ábrelo en la raíz del repo y trabaja en una rama:

```bash
cd ~/biaani-game
git switch -c chatgpt/fase1-concepto
codex
```

Al terminar: `git push -u origin chatgpt/fase1-concepto` y abre el pull request en GitHub.

**4. Después (Fase 4): revisor en Python**

Cuando exista `servicio/`, se correrá en local en un entorno aislado, sin tocar el Python del sistema. Las instrucciones exactas llegarán con el servicio; la idea:

```bash
cd ~/biaani-game/servicio
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
```

## Pendientes

- [ ] **Subir la guía F3** (`F3-guia.tex`, `F3-jefe.tex`) a `biaani-oax/moodle` en `materias/matematicas/guias/matematicas-1/base/`. Hoy vive en el proyecto de Claude Code "Biaani guias de estudio" y no está en ningún repositorio. Cuando esté, se actualiza `external/moodle`.
- [ ] Revisión detallada de la guía F3 por Biaani (se hace en el canal de Claude, no aquí).
- [ ] Decidir dónde corre el servicio (ver `docs/decisiones.md`, D-07).
- [ ] Dar a ChatGPT acceso de escritura a este repositorio (y de lectura a los privados solo si lo necesita).

## Bitácora

Formato: `AAAA-MM-DD · quién · qué`. Lo más nuevo arriba. Cada PR agrega una línea.

- 2026-12-21 · ChatGPT · Centra el tema activo en el mapa y separa el ensayo de la ruta.
- 2026-12-21 · ChatGPT · Distingue las tres clases y equipa las alas de la cigarra.
- 2026-12-21 · ChatGPT · Empaqueta el HTML portátil con lectura de main y reserva local.
- 2026-12-21 · ChatGPT · Interpreta el motivo de la cigarra con Web Audio y transición al duelo.
- 2026-12-21 · ChatGPT · Añade ajustes locales, filtros por grupo y registro de intentos.
- 2026-12-21 · ChatGPT · Abre el mapa y conecta Aprendiz, Domador y Maestro con el progreso.
- 2026-12-21 · ChatGPT · Construye el duelo con reloj, revisión, tiras y reintentos.
- 2026-12-21 · ChatGPT · Conecta el adaptador local al catálogo y revisa fracciones exactas.
- 2026-12-21 · ChatGPT · Iguala la transparencia del fondo en ambos estados de PHOSPHOR.
- 2026-12-21 · ChatGPT · Atenúa la vegetación y simplifica el micelio solo en la recta final.
- 2026-12-21 · ChatGPT · Amplía la selva y las expresiones del bot en ambos estados del duelo. En la recta final el micelio invade el entorno.
- 2026-12-21 · ChatGPT · Refuerza el brillo de PHOSPHOR y añade nervaduras, micelio, helechos y esporas al duelo.
- 2026-12-21 · ChatGPT · Tras aprobarse el concepto, presenta el duelo estático PHOSPHOR y su recta final.
- 2026-12-21 · ChatGPT · Propone el ciclo F3, la liberación de la cigarra y su papel como guía de Maestro.
- 2026-12-19 · Claude · Primer commit: estructura, `AGENTS.md`, diseño, arquitectura, contrato del adaptador, plan de integración con Moodle, muestra F3 de 10 preguntas y submódulos `moodle`, `moodle-server` y `biaani-infra`.
