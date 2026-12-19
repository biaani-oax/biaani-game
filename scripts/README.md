# scripts/

Generadores de datos. **Los mantiene Claude.**

Plan:
1. Extraer respuestas de las guías con `external/moodle/materias/matematicas/scripts/extraer_respuestas.py` (macros `\respuesta`, `\verifica`, `\senuelo`, `\pista`).
2. Verificar cada respuesta con SymPy.
3. Escribir `data/<tema>/preguntas.json` con el formato de `data/README.md`.

Así, si la guía cambia, se vuelve a correr el script y el juego no se toca.

Hoy está vacío: la guía F3 todavía no está en el repositorio de guías.
