# Integración con Moodle

Plan de la Fase 4. Lo construye Claude con Biaani. **ChatGPT no escribe nada de esto**; solo debe respetar el contrato del adaptador para que esto sea posible.

## Lo que quiere Biaani

- Un curso **Matemáticas** en Moodle, organizado por temas (secciones).
- Al entrar a un tema, el alumno **sigue en Moodle**: baja el PDF para imprimir, platica con el bot tutor y juega, todo en la misma página.
- La comprobación la hace un **backend en Python** que corre en su propia máquina, encapsulado, sin usar los recursos del servidor de Moodle.
- El juego no debe ser un sitio aparte difícil de migrar.

## Opciones para meter el juego en Moodle

| Opción | Cómo funciona | Pros | Contras |
|---|---|---|---|
| **A. Herramienta LTI 1.3** (recomendada) | Moodle abre el juego dentro de la página y le dice quién es el alumno; el servicio devuelve la calificación | Estándar de la industria; identidad y calificación sin contraseñas extra; el juego vive fuera de Moodle y se migra a otra plataforma LTI | Hay que montar el servicio y registrarlo en Moodle (una vez) |
| B. Paquete SCORM | El juego se sube como .zip a Moodle | Muy fácil; Moodle guarda la nota | La revisión ocurre en el navegador (se puede ver la respuesta); cada cambio = subir otro .zip; sin Python |
| C. Página o URL con iframe | Un recurso URL o etiqueta con un recuadro | Lo más rápido para probar | Moodle no le dice quién es el alumno ni recibe la nota |
| D. Plugin de Moodle propio | Código PHP dentro de Moodle | Integración total | Atado a Moodle y a su versión; difícil de migrar |

**Recomendación:** demo con la opción C (para verlo dentro de Moodle cuanto antes) y después pasar a **A**. Como el juego solo habla por el adaptador, el cambio de C a A no toca el juego.

## Cómo se verá un tema en Moodle

```mermaid
flowchart TB
    subgraph Curso["Curso: Matemáticas"]
        subgraph S1["Sección F3 · Fracciones que sí se juntan"]
            R1["📄 Guía F3 (PDF para imprimir)"]
            R2["🤖 Bot tutor (pregunta sin que te den la respuesta)"]
            R3["🎮 Juego F3 (actividad LTI, se abre dentro de la página)"]
            R4["📝 Cuestionario oficial (opcional)"]
        end
        S2["Sección F4 …"]
    end
```

## Servicio de revisión

- Python + **FastAPI** + **SymPy**, en un **contenedor** (Docker o Podman) con lo mínimo instalado.
- Revisión en **dos niveles**:
  - Entrenamiento: se puede revisar en el navegador (rápido, sin red).
  - Enfrentamiento: siempre en el servidor; las respuestas no salen de ahí.
- Guarda progreso e intentos en su propia base (SQLite al inicio; PostgreSQL si crece).
- Expuesto a internet por un **túnel de Cloudflare** del dominio de Biaani (subdominio por decidir), sin abrir puertos de la casa.
- Lee las preguntas del JSON generado desde las guías; nunca de una copia editada a mano.

## Dónde corre (decisión abierta, D-07)

```mermaid
flowchart LR
    T["Túnel Cloudflare"] --> X{"¿Dónde corre el servicio?"}
    X --> R["rtxa400 (GPU)<br/>candidato actual"]
    X --> N["bln50 / mini PC nuevo<br/>si se cambia el equipo"]
    R -. "niveles pesados (opcional)" .-> G["Despertar RTX 4060 / RTX 3060<br/>por red (Wake-on-LAN)"]
```

- **Candidato actual: rtxa400.** Ya corre servicios y tiene GPU; NumPy/SymPy van sobrados. Biaani lo ve como lugar probable mientras no cambie la bln50, que podría quedarse corta.
- **Niveles avanzados:** se podría despertar la RTX 4060 o la RTX 3060 solo para ciertos niveles (con los playbooks de encendido de `external/biaani-infra`). Para fracciones no hace falta; se decide cuando haya un nivel que lo pida.
- El servicio es un contenedor, así que moverlo de máquina es cambiar dónde se arranca y a dónde apunta el túnel.

## Pasos de la Fase 4 (borrador)

1. `scripts/`: extraer respuestas de la guía F3 a JSON y verificarlas con SymPy.
2. `servicio/`: API de revisión + pruebas con las 10 preguntas de muestra.
3. `adaptador-servicio.js` con el mismo contrato.
4. Contenedor + túnel en la máquina elegida.
5. Registrar la herramienta LTI 1.3 en Moodle y probar con un alumno de prueba.
6. Envío de calificación del sub-jefe al libro de calificaciones.
