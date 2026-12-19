# Arquitectura

Contexto para todos. **ChatGPT solo construye la caja "Juego".** El resto lo integra Claude en la Fase 4.

## Piezas

```mermaid
flowchart LR
    subgraph Guias["external/moodle (guías)"]
        TEX["F3-guia.tex<br/>macros: respuesta, verifica, señuelo, pista"]
    end
    TEX -->|"scripts/ (extraer + verificar con SymPy)"| JSON["data/F3/*.json"]

    subgraph Moodle["Moodle · curso Matemáticas"]
        SEC["Sección F3: PDF para imprimir · bot tutor · juego"]
        GB["Libro de calificaciones"]
    end

    subgraph Servicio["servicio/ (contenedor en el servidor)"]
        LTI["Entrada LTI 1.3"]
        API["API de revisión (Python + SymPy)"]
        DB[("Progreso e intentos")]
        WEB["Sirve src/juego/"]
    end

    SEC -->|"lanzamiento LTI (quién es el alumno)"| LTI
    LTI --> WEB
    WEB -->|"se muestra dentro de Moodle"| SEC
    JUEGO["Juego (src/juego) + adaptador-servicio.js"] -->|"revisarRespuesta, guardarProgreso"| API
    JSON --> API
    API --> DB
    API -->|"calificación (AGS)"| GB
```

## Separación de responsabilidades

| Capa | Hace | No hace |
|---|---|---|
| Guías (`external/moodle`) | Son la fuente de verdad de enunciados, respuestas, señuelos y pistas | Saber que existe un juego |
| `scripts/` | Convierten guías → JSON y verifican con SymPy | Decidir contenido |
| Juego (`src/juego/`) | Mostrar, animar, reloj, mapa, sonido | Revisar respuestas, leer JSON directo |
| `adaptador.js` | Único punto de entrada y salida de datos | Lógica de juego |
| `servicio/` | Revisión oficial, progreso, calificación, LTI | Dibujar nada |
| Moodle | Curso, alumnos, PDF, bot, calificaciones | Lógica del juego |

## Una respuesta en modo Enfrentamiento (producción)

```mermaid
sequenceDiagram
    participant A as Alumno
    participant J as Juego
    participant AD as adaptador-servicio.js
    participant S as Servicio (SymPy)
    participant M as Moodle
    A->>J: escribe 14/24
    J->>AD: revisarRespuesta("F3-N1-01", "14/24", "enfrentamiento")
    AD->>S: POST /revisar (con token de la sesión LTI)
    S->>S: compara por valor, revisa señuelo
    S-->>AD: correcto_sin_simplificar + mensaje
    AD-->>J: Revision
    J-->>A: "¡Correcto! ¿La puedes simplificar?"
    Note over S,M: al terminar el duelo
    S->>M: envía calificación del sub-jefe
```

## Por qué así

- **Las guías no se duplican.** Si Biaani corrige una respuesta en la guía, se regenera el JSON y el juego no se toca.
- **El juego se puede mover.** Es una carpeta estática: sirve igual en Moodle, en otra plataforma, en Android o en Steam (cambiando solo el adaptador).
- **No se puede hacer trampa en lo que cuenta.** En Enfrentamiento las respuestas nunca llegan al navegador.
- **Los cálculos pesados no cargan a Moodle.** El servicio corre en su propio contenedor, en la máquina que se decida (ver `integracion-moodle.md`).
