# F3 · El Guardián de las Tiras

Borrador de fase 1. Un hongo controla a la cigarra del Campamento base. El alumno la libera resolviendo fracciones. Al volver a la misma casilla, encuentra a su antigua rival dispuesta a enseñarle.

## Ciclo del demo

1. **Entrar.** Con la guía impresa a mano, el alumno pulsa Jugar y abre F3 entre las casillas cubiertas de neblina.
2. **Elegir modalidad.** Aprendiz permite ensayar sin afectar el progreso. Domador registra el avance. Maestro muestra cómo desbloquearlo.
3. **Recorrer F3.** En Domador, superar cada tramo interno (0, 1 y 2) con al menos 80 % abre el siguiente. Estos tramos son distintos del Entrenamiento general de primaria.
4. **Retar a la cigarra.** La música de exploración incorpora percusión, hace una breve pausa y entra al duelo. Se sortean cinco preguntas de jefe y nivel 1. El reloj visible baja de 60 a 45 segundos por pregunta a lo largo del duelo.
5. **Resolver.** El adaptador devuelve la revisión. Una respuesta equivalente sin simplificar cuenta. Una entrada inválida no consume intento. Al agotarse el tiempo, la cigarra gana esa pregunta.
6. **Revisar.** Con menos de cuatro aciertos, el alumno puede repetir de inmediato o practicar los ejercicios que falló con las ayudas disponibles. No hay límite de reintentos.
7. **Liberar.** Con cuatro o cinco aciertos, la cigarra queda libre, se entrega la insignia, se despeja la ruta y se habilita Maestro para F3.
8. **Volver al mapa.** La cigarra permanece en su casilla. Permite volver a entrenar y guía los retos avanzados del mismo tema.

```mermaid
flowchart TD
    I[Inicio] --> M[Mapa] --> F[F3]
    F --> A[Aprendiz] --> F
    F --> D[Domador · tramos 0 a 2] --> R[Duelo]
    R --> V{¿Al menos 4 de 5?}
    V -->|No| E[Revisar errores]
    E -->|Reintentar| R
    E -->|Practicar| A
    V -->|Sí| L[Liberar a la cigarra y abrir Maestro]
    L --> M
    F -->|Cigarra libre| G[Cigarra aliada]
    G --> A
    G --> T[Maestro · retos guiados]
```

## Pantallas y alcance

- **Inicio y mapa.** La casilla refleja si la cigarra está bajo control del hongo o libre.
- **Ficha F3.** Modalidades, ruta y estado de la guía en Maestro.
- **Ejercicio y duelo.** Comparten entrada y revisión. El duelo añade reloj y marcador.
- **Resultado.** Ofrece práctica y reintento o muestra la liberación y el regreso al mapa.

⚠️ Propuesta de alcance. El demo muestra el desbloqueo y la bienvenida de la guía en Maestro. Los retos avanzados esperan contenido de las guías. Los tiempos intermedios quedan configurables. Solo el adaptador accede a datos y progreso.

## Para entregas posteriores

- Diagnóstico híbrido y práctica voluntaria de lo ya acreditado. Tres clases de bot con árbol común, una línea especial por clase y cuatro espacios anatómicos más dos módulos.
- Cada subjefe aporta piezas y mejoras base. Cada uno de los cuatro Puppet Masters libera al ser derrotado un área de Matemáticas, su tema visual y una mejora especial de clase. Los logros e insignias desbloquean estilos musicales.
- Minijuegos generalmente opcionales. Cada reto narrativo obligatorio tendrá una alternativa accesible que permita continuar.
- Panel para configurar audio, tiempos, dificultad, selección de ejercicios y estilos disponibles sin editar las guías.
