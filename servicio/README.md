# servicio/

Servicio de revisión y progreso. **Lo construye Claude en la Fase 4.** Ningún otro agente escribe aquí.

Plan (ver `docs/integracion-moodle.md`):
- Python + FastAPI + SymPy, en un contenedor mínimo.
- Revisión oficial (modo Enfrentamiento), progreso e intentos, entrada LTI 1.3 y envío de calificación a Moodle.
- Implementa del lado del servidor el mismo contrato que `src/juego/adaptador.js`.

Hoy está vacío.
