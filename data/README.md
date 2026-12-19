# data/

Preguntas que el juego recibe **a través del adaptador**. **Solo lectura para agentes**: no se editan a mano.

## De dónde salen

```mermaid
flowchart LR
    G["Guía .tex en external/moodle"] -->|"scripts/ extraer"| C["CSV de respuestas"]
    C -->|"scripts/ verificar con SymPy"| J["data/TEMA/preguntas.json"]
```

- Hoy solo existe `F3/preguntas-muestra.json`: 10 preguntas tomadas de la guía F3 y verificadas con SymPy. Sirve para el demo.
- Cuando la guía F3 esté en `biaani-oax/moodle`, `scripts/` generará `F3/preguntas.json` completo y la muestra se queda para pruebas.

## Formato

```json
{
  "tema": "F3",
  "titulo": "Fracciones que sí se juntan",
  "preguntas": [
    {
      "id": "F3-N1-01",
      "nivel": 1,
      "enunciado": "1/2 + 1/3",
      "respuesta": "5/6",
      "senuelo": "2/5",
      "error": "sumar_todo"
    }
  ],
  "mensajes_error": { "sumar_todo": "¡Ojo! …" }
}
```

| Campo | Qué es |
|---|---|
| `id` | `<tema>-<nivel>-<número>`: `N0`, `N1`, `N2` o `J` (jefe). Igual que en la guía |
| `nivel` | `0`, `1`, `2` o `"jefe"` |
| `enunciado` | Texto que ve el alumno |
| `respuesta` | Respuesta correcta en forma que SymPy entiende (`5/6`, `7/5`) |
| `senuelo` | Opcional. El error típico más probable |
| `error` | Opcional. Llave de `mensajes_error` para el señuelo |
| `mensajes_error` | Textos de los errores típicos del tema |

Solo `adaptador-local.js` y `servicio/` leen estos archivos. El juego recibe las preguntas **sin** `respuesta`, `senuelo` ni `error` (ver `docs/contrato-adaptador.md`).
