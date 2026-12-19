# Contrato del adaptador

Este contrato es lo que permite que el juego se haga hoy como demo y mañana viva dentro de Moodle **sin reescribirlo**. Cambiar este archivo es una decisión de Biaani (registrar en `decisiones.md`).

## Idea

```mermaid
flowchart LR
    subgraph Juego["src/juego/ (ChatGPT)"]
        P["Pantallas, mapa, duelo, sonido"]
    end
    P -- "solo estas 4 funciones" --> A["adaptador.js"]
    A -. demo .-> L["JSON local + revisión en el navegador + localStorage"]
    A -. producción .-> S["Servicio de Biaani (Python/SymPy) + Moodle"]
```

- **Todo dato entra y sale por `src/juego/adaptador.js`.** Ninguna otra parte del juego lee JSON, revisa respuestas ni toca `localStorage`.
- En el demo existe `adaptador-local.js` (lo escribe ChatGPT). En producción, Claude escribe `adaptador-servicio.js` con las mismas funciones. `adaptador.js` solo elige cuál usar.

## Las 4 funciones

Todas devuelven **Promise** (se usan con `await`), aunque en el demo respondan al instante. Así, cuando hablen con el servidor, el juego no cambia.

```js
// Devuelve el tema con sus preguntas SIN respuestas ni señuelos.
cargarTema(idTema)            // → Promise<Tema>

// Revisa una respuesta escrita por el alumno.
revisarRespuesta(idPregunta, texto, modo)   // → Promise<Revision>

// Guarda el progreso del alumno (niveles, intentos, aciertos, tiempos).
guardarProgreso(datos)        // → Promise<void>

// Lee el progreso guardado (o un progreso vacío).
cargarProgreso()              // → Promise<Progreso>
```

`modo` es `"entrenamiento"` o `"enfrentamiento"`. Si se omite, es `"entrenamiento"`.

### Tema

```json
{
  "tema": "F3",
  "titulo": "Fracciones que sí se juntan",
  "preguntas": [
    { "id": "F3-N1-01", "nivel": 1, "enunciado": "1/2 + 1/3" }
  ]
}
```

`nivel` es `0`, `1`, `2` o `"jefe"`. El juego **nunca recibe** `respuesta` ni `senuelo`: en producción el alumno no podría verlas abriendo las herramientas del navegador. (En el demo el adaptador local sí las lee del JSON, pero no se las pasa al resto del juego.)

### Revision

```json
{ "resultado": "correcto_sin_simplificar", "mensaje": "¡Correcto! ¿La puedes simplificar?" }
```

| `resultado` | Cuándo | ¿Cuenta como acierto? |
|---|---|---|
| `correcto` | Valor correcto y simplificado | Sí |
| `correcto_sin_simplificar` | Valor correcto, sin simplificar | Sí |
| `error_tipico` | Coincide con el señuelo; `mensaje` = mensaje de ese error | No |
| `incorrecto` | Cualquier otro valor; `mensaje` = una pista del nivel | No |
| `invalido` | No se pudo leer (texto vacío, letras); no gasta intento | No |

Campo opcional `pista_visual`: `{ "tipo": "tiras", "fracciones": ["1/2", "1/3"] }` para que el juego dibuje las tiras.

### Progreso

```json
{
  "version": 1,
  "temas": {
    "F3": {
      "niveles_superados": [0, 1],
      "subjefe_vencido": false,
      "intentos": [
        { "nivel": 1, "modo": "enfrentamiento", "aciertos": 4, "total": 5, "segundos": [12, 30, 8, 41, 22], "fecha": "2026-12-19T18:00:00Z" }
      ]
    }
  }
}
```

## Reglas para el juego

- El reloj del jefe y el 80 % los calcula el juego con lo que devuelve `revisarRespuesta`.
- El juego no decide si una respuesta es correcta, ni compara textos.
- Si una función falla (sin red, por ejemplo), el juego muestra un aviso amable y deja reintentar; no se rompe.
- El juego no sabe si está en Moodle o abierto con doble clic.
