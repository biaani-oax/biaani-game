# Diseño del juego

Lo marcado como **decidido** no se cambia sin Biaani. Lo marcado como **propuesta** se refina en la Fase 1 y 2 (ver `decisiones.md`).

## 1. Qué es

- Juego de **dominio** (mastery) del curso de Matemáticas de Biaani Academia. El alumno resuelve su **guía impresa**, comprueba en el juego, vence jefes y desbloquea un mapa.
- Público: secundaria y bachillerato (12 a 18 años). Sábados en grupos de hasta 6, cada quien a su ritmo; también se juega en casa.
- Vive dentro del curso de Moodle, al lado del PDF de la guía y del bot tutor (ver `integracion-moodle.md`).
- Regla de oro: **la IA propone, el software verifica.** Toda respuesta del juego viene de las guías y está comprobada con Python (SymPy).

## 2. Mundo y mecánicas (decidido)

- Matemáticas es el **reino de los insectos**. Los rivales son insectos que **piensan**: compiten resolviendo problemas, no pelean.
- Mapa por etapas: **Campamento base** (básico) → **Explorador** (intermedio) → **Conquistador** (avanzado).
- Mapa **no lineal** con **neblina**: las casillas se desbloquean en varias direcciones (inspiración: Polytopia).
- Niveles por tema: **recuperación**, **puente** y **avanzado** (las pistas `base` y `avanzado` de las guías).
- **Jefes contra reloj:** el jefe "resuelve" cada pregunta en cierto tiempo; si tú no la resuelves antes, la gana él. Gana quien resuelve más.
- **Sub-jefe:** se vence con **80 %** de aciertos y abre el camino al siguiente tema.
- Modos de duelo:
  - **Entrenamiento:** libre, no cuenta.
  - **Enfrentamiento:** cuenta y guarda intentos, aciertos y tiempos.
  - **Domador:** después (bestias que se unen al equipo como ayuda).
- Logros e insignias existen en el diseño; en el demo basta **una insignia** al vencer al sub-jefe.

```mermaid
flowchart LR
    M["Mapa con neblina"] --> T["Casilla de tema (F3)"]
    T --> N0["Nivel 0"] -->|80 %| N1["Nivel 1"] -->|80 %| N2["Nivel 2"] -->|80 %| SJ["Sub-jefe"]
    SJ -->|80 %| I["Insignia + casillas vecinas se despejan"]
    I --> M
```

## 3. Estilo

- Nada realista. HTML, CSS y SVG; Canvas solo si hiciera falta mucha animación.
- Le encanta la **pantalla LCD con líneas fosforescentes** (verde brillante sobre fondo oscuro), moderna con toque retro. También le gustan Cuphead y Fez.
- Música y efectos de **8 bits** generados en el navegador (Web Audio), con botón para silenciar.
- Ligero: debe correr en celulares sencillos y dentro de un recuadro de otra página.

## 4. El demo (tema F3, se construye por fases)

1. **Pantalla de inicio** con el nombre del juego y botón Jugar.
2. **Mapa del Campamento base:** la casilla F3 "Fracciones que sí se juntan" desbloqueada; 5 o 6 vecinas con neblina y candado (F1, F2, F4, S1, P1).
3. **Dentro de F3**, ruta de 4 paradas: Nivel 0 → Nivel 1 → Nivel 2 → **Sub-jefe**. Cada nivel se pasa con 80 %.
4. **Duelo contra el sub-jefe**, con reloj: 5 preguntas al azar de las del jefe y de Nivel 1 (en la muestra, se repiten si faltan). Barra de tiempo del jefe visible.
5. **Revisión de respuestas** como en la sección 6.
6. **Pista visual** con tiras de fracciones (rectángulos partidos en tercios, medios, sextos…) cuando el alumno falla.
7. **Guardar en el navegador** (por medio del adaptador): niveles desbloqueados, intentos, aciertos y tiempos. Botón para borrar progreso.

### Propuestas pendientes

| Pendiente | Propuesta inicial |
|---|---|
| Estilo visual final | LCD con líneas fosforescentes verdes |
| Insecto del sub-reino Número y fracciones | Cigarra |
| Tiempo del jefe por pregunta | 45 s en Campamento base, en una variable de configuración |
| Nombre del sub-jefe | El Guardián de las Tiras |
| Tutor de IA | No entra en el demo; se usan las pistas escritas de la sección 8 |

## 5. Ciclo de una respuesta

```mermaid
flowchart TD
    A["Alumno escribe su respuesta"] --> B{"adaptador.revisarRespuesta"}
    B -->|correcto| C["¡Correcto! Suma punto"]
    B -->|correcto_sin_simplificar| D["¡Correcto! ¿La puedes simplificar? (cuenta bien)"]
    B -->|error_tipico| E["Mensaje del error típico"]
    B -->|incorrecto| F["Pista escrita + tira de fracciones"]
```

## 6. Cómo se revisan las respuestas (lo hace el adaptador, no el juego)

- Acepta fracción (`5/6`), número mixto (`1 11/12`), entero (`2`) y decimal exacto (`0.5`). Compara por valor.
- Valor correcto pero **sin simplificar** (`14/24`): "¡Correcto! ¿La puedes simplificar?" y cuenta bien.
- Si coincide con el **señuelo** (error típico) del ejercicio: mensaje del error (sección 7).
- Otro valor incorrecto: una pista de la sección 8 y la tira de fracciones.

## 7. Errores típicos y mensajes (contenido: no se cambia)

| Error | Ejemplo | Mensaje |
|---|---|---|
| Sumar arriba con arriba y abajo con abajo | 1/2 + 1/3 = 2/5 | "¡Ojo! Tu resultado es más chico que uno de los que sumaste. Primero parte en pedazos del mismo tamaño." |
| Restar arriba y abajo | 3/4 − 2/3 = 1/1 | "Los denominadores no se restan: busca un tamaño común." |
| Convertir sin multiplicar el numerador | 2/3 → 2/6 | "Lo que multiplicas abajo, también lo multiplicas arriba." |
| Restar al revés o quedar negativo | 2 − 3/5 = −1/5 | "Al quitar un pedazo de 2 enteros te debe quedar algo positivo." |
| Olvidar que el entero también se convierte | 1 1/2 tomado como 1/2 | "Convierte primero el número mixto a fracción." |

## 8. Clase maestra y pistas (contenido: no se cambia)

**Idea clave:** una fracción dice **cuántos** pedazos (arriba) y **de qué tamaño** (abajo). Medios y tercios son pedazos de distinto tamaño, así que no se cuentan juntos, igual que no sumas 2 pesos con 3 dólares y dices "5".

**Tres pasos:**
1. Busco un tamaño común: un número donde quepan exacto los dos denominadores.
2. Convierto cada fracción a ese tamaño: lo que multiplico abajo, lo multiplico arriba.
3. Junto o quito los de arriba; el de abajo no se suma. Simplifico si se puede.

**Revisión rápida:** el resultado de una suma debe ser más grande que cada sumando.

**Pistas escritas (3 por nivel):**
- Nivel 0: (1) "¿Los pedazos ya son del mismo tamaño?" (2) "Si uno cabe en el otro, convierte solo uno." (3) "Cuenta solo los de arriba."
- Nivel 1: (1) "Busca en la tabla del denominador más grande un número que también esté en la del otro." (2) "Multiplicar los dos denominadores siempre funciona." (3) "Al final, ¿se puede simplificar?"
- Nivel 2 y sub-jefe: (1) "Escribe primero la operación que pide el problema." (2) "'Lo que queda' es el entero (1) menos lo que se usó." (3) "Revisa si tu resultado tiene sentido con la historia."

**Ejemplo resuelto:** 2/3 + 1/4. Tamaño común 12. 2/3 = 8/12 y 1/4 = 3/12. Total 11/12.

> Estos textos se copiaron aquí para el demo. Su fuente es la guía F3; cuando la guía esté en `external/moodle`, los scripts los generarán y esta sección quedará como referencia.

## 9. Hacia dónde va (no construir ahora)

- Calificación oficial en Moodle (cuestionarios o calificación enviada por la herramienta LTI).
- Tutor de IA local que da pistas sin dar la respuesta.
- Modo Domador, equipo tipo RPG, jefe final "maestro de títeres", rango tipo Elo.
- Empaquetado para Android y Steam.
