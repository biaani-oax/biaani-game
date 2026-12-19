# external/

Submódulos: otros repositorios de Biaani, **fijos en un commit** y **solo lectura** desde aquí.

| Ruta | Repositorio | Para qué |
|---|---|---|
| `moodle` | biaani-oax/moodle (público) | Guías LaTeX de Matemáticas: fuente de verdad de preguntas, respuestas, señuelos y pistas |
| `moodle-server` | biaani-oax/moodle-server (privado) | Instalación de Moodle y tema Biaani, para la integración (Fase 4) |
| `biaani-infra` | biaani-oax/biaani-infra (privado) | Ansible, túneles y encendido de equipos, para el despliegue (Fase 4) |

- Ningún agente modifica nada aquí. Los cambios se hacen en el repositorio original.
- Actualizar uno al último commit es un PR propio (Biaani o Claude): `git submodule update --remote external/<nombre>`.
- Para el juego no hace falta bajar ninguno.
