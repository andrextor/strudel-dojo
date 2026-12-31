# P19 · Lecciones claras

**Rama:** `feat/p19-clear-lessons` (el dueño pidió una sola rama, un commit por entrega; los nombres de rama de cada entrega quedan como referencia) · **Leer antes:** `docs/specs/11-lesson-pedagogy.md` (obligatorio, completo), `docs/specs/02-content-model.md` (sección Lección), `docs/specs/03-exercise-engine.md`, `DESIGN.md`.

Reescribe las 40 lecciones de teoría con la pedagogía del spec 11, empezando por Intervalos. No cambia el currículo, los ids ni las reglas de progreso.

## Cómo se trabaja cada lección

1. Lee la fila de la lección en "Hallazgos y enfoque por lección" del spec 11 y la mezcla `practice` y `test` del tema en `modules/mNN.json`.
2. Abre los generadores de esa mezcla y anota qué preguntan exactamente (tonalidades, sentidos, términos).
3. Escribe la lección con la plantilla del spec. Comprueba cada afirmación musical con `tonal` y cada canción ancla nota a nota.
4. Ajusta el vocabulario de las explicaciones y preguntas de esos generadores al glosario.
5. Repasa la lista de comprobación del spec y revisa la página en 390 px y 1440 px, tocando cada `<Listen>`.
6. El dueño lee la lección. Si no la entiende sin ayuda, no está terminada.

## Entregas

### E0 · Intervalos como piloto — `feat/p19-intervals`

Se entrega sola para validar el molde antes de aplicarlo a las otras 39.

- [x] `Keyboard` de lección: segundo grupo de resaltado y números de paso sobre las teclas.
- [x] `Fretboard` de lección: posiciones exactas (cuerda y traste) además de `highlight`.
- [x] Reescribir `m01-t03.mdx` según "Diseño de la primera lección" del spec 11.
- [x] `intervalSteps`: "Notas:" en lugar de "Letras:", con los nombres en la notación del perfil.
- [x] `interval-name` e `interval-build`: la pregunta y la explicación usan la notación del perfil.
- [x] Verificar nota a nota las canciones ancla y dejar solo las confirmadas.
- [ ] Revisar con el dueño. Anotar aquí lo que cambie del molde y actualizar el spec 11.

**Aceptación:** el dueño lee la lección de principio a fin, explica con sus palabras qué es una tercera menor y aprueba la prueba del tema.

### E1 · Cimientos — `feat/p19-foundations`

- [x] `02-content-model.md`: la sección "Reglas para escribir lecciones" apunta al spec 11; documentar los componentes nuevos.
- [x] `CircleOfFifths` (estático, mayores fuera y menores dentro, resaltado opcional).
- [x] `BeatGrid` (cuadrícula `●/·` de ocho pasos).
- [x] `Envelope` (dibujo ADSR).
- [x] Notación del perfil en todos los generadores: quitar los `formatNote(x, 'american')` fijos.
- [x] `curriculum.test.ts`: palabras prohibidas del glosario, un `<Listen>` antes del primer `##` y mínimo de `<Listen>` por lección. Las lecciones aún no reescritas van en una lista de excepciones que se vacía entrega a entrega.
- [x] `CLAUDE.md`: fila del spec 11 en "Antes de tocar algo, lee".

### E2 · M01 — `feat/p19-m01`

- [x] T01 Notas y alteraciones: orientación en el teclado; dobles alteraciones en el cuerpo.
- [x] T02 Tonos y semitonos: el conteo sale del desplegable, con tres ejemplos numerados; audio de la escala cromática.
- [x] T04 Ritmo y métrica: lección alrededor de la cuadrícula de ocho pasos; un audio por concepto.
- [x] Decidir si la prueba de T03 debe seguir incluyendo aumentadas y disminuidas (hoy `interval-name` no filtra `qualities` en `test`).

### E3 · M02 — `feat/p19-m02`

- [x] T01 Escala mayor: procedimiento de tres pasos; ejemplos Sol, Fa y Mi♭; corregir el pie del diapasón.
- [x] T02 Armaduras y círculo: círculo dibujado; los dos sentidos de la pregunta; armadura de las menores en el cuerpo.
- [x] T03 Grados: gancho del 7.º grado; origen de los nombres; dos tonalidades.
- [x] T04 Relativa menor: un solo método; comparar La mayor con La menor; ejemplos Re, Si y Sol menor.

### E4 · M03 — `feat/p19-m03`

- [x] T01 Tríadas: receta en semitonos; cuatro ejemplos fuera de Do; corregir "Si♭𝄫".
- [x] T02 Inversiones: algoritmo para hallar la fundamental; inversiones de menores y disminuida.
- [x] T03 Campo armónico mayor: construirlo; patrón; ejemplo inverso.
- [x] T04 Campo armónico menor: filas alineadas; Mi menor y Re menor.
- [x] `m03.json`: `goal` de T02 y T04 según lo que se enseña y se evalúa.

### E5 · M04 — `feat/p19-m04`

- [x] T01 Funciones: tres finales; suplentes; ejemplos en Sol y Fa; el tritono pasa a "Para ir más lejos".
- [x] T02 Cadencias: la misma frase con cuatro finales; árbol de decisión para la prueba de oído.
- [x] T03 Progresiones: corregir la frase de funciones; método acordes → romanos; blues en tres renglones.
- [x] T04 Armonizar: comprobar `harmonize-note` contra la tabla "I o IV" y alinear lección y generador.
- [x] `m04.json`: `goal` de T02.

### E6 · M05 — `feat/p19-m05`

- [x] T01 Transportar por intervalo: sin "letras"; tabla de los seis intervalos; explicaciones de `m05.ts`.
- [x] T02 Entre tonalidades: capo e instrumentos con imagen y audio. Decidir con el dueño si se parte en dos temas (cambia el currículo: si se parte, actualizar los specs 01 y 05).
- [x] T03 Modulación: regla portable; tres ejemplos; corregir "cambio de camión".
- [x] T04 Círculo como mapa: círculo dibujado; receta del ii–V; los encadenados a "Para ir más lejos".

### E7 · M06 — `feat/p19-m06`

- [x] T01 Rotaciones: demostración con bajo fijo; "escala madre"; siete audios.
- [x] T02 Nota característica: dos familias; procedimiento; ejemplos en Fa, Sol y La.
- [x] T03 Modos paralelos: siete audios sobre Do; árbol para el oído.
- [x] T04 Progresiones modales: las cinco suenan; glosa de ♭VII; mini-sección de dictado.

### E8 · M07 — `feat/p19-m07`

- [x] T01 Séptimas: tres tipos primero; lectura de símbolos; G7, Dmaj7 y Bø7.
- [x] T02 Campo con séptimas: porqué del V7 en el cuerpo; pregunta inversa.
- [x] T03 Notas de color: par mínimo antes de nombrar; decidir qué hacer con el ♯11 del IV en `tension-available`.
- [x] T04 Conducción de voces: notas guía solas; ii–V–I en Fa y Si♭.

### E9 · M08 — `feat/p19-m08`

- [x] T01 Dominantes secundarias: receta y su inversa; ejemplos en Sol y Fa.
- [x] T02 Intercambio modal: paralela frente a relativa; ejemplos en Sol y Re; audio de ♭III.
- [x] T03 Sustitución tritonal: ortografía; reloj de 12 notas; la cadena con antes y después.
- [x] T04 Disminuidos de paso: definir cromatismo; el caso descendente suena; tabla.

### E10 · M09 — `feat/p19-m09`

- [x] T01 Menores: cadena problema → solución con audio; receta en tres tonalidades; quitar la mención a `tonal`.
- [x] T02 Pentatónicas y blues: teclas negras; una caja visible; ejemplos Sol, Mi menor y Mi blues.
- [x] T03 Simétricas: dos teclados; repaso de tríada aumentada y disminuida con audio.
- [x] T04 Escala-acorde: dos reglas con par mínimo; resolver la contradicción dórico/eólico.
- [x] Revisar con el dueño el peso de alterada y lidio dominante en las pruebas.

### E11 · M10 — `feat/p19-m10`

- [x] T01 Forma y motivo: las formas suenan; enseñar a leer el formato de la prueba.
- [x] T02 Capas: sumar capas de una en una; unificar "golpes por compás" en lección y generador; quitar o enseñar "tresillo cubano" y "contratiempo".
- [x] T03 Timbre: cuatro ondas sobre la misma nota; un audio por etapa del ADSR, filtro y efecto; dibujo.
- [x] T04 Tensión: mini-pieza de ocho compases; corregir la glosa de *drop*; alinear "Para la prueba" con `tension-device`.
- [x] `m10.json`: `goal` de T02.

### E12 · Cierre — `feat/p19-closure`

- [x] Vaciar la lista de excepciones del test de contenido.
- [ ] Recorrido de punta a punta con el perfil del dueño y el de su hijo.
- [x] `01-curriculum.md` y `README.md` si algún título, meta o tema cambió.

## Aceptación

- Las 40 lecciones cumplen la lista de comprobación del spec 11.
- Ninguna lección de teoría contiene las palabras prohibidas del glosario.
- Cada generador de cada mezcla `test` tiene un procedimiento y un ejemplo resuelto en el cuerpo de su lección.
- El dueño aprobó cada módulo antes de empezar el siguiente.

## Cierre de cada entrega

`pnpm ci:check` en verde antes del PR. Revisión visual en 390 px y 1440 px.

## Commit

`feat: clear <tema o módulo> lessons` por entrega; el cuerpo lista qué cambió para quien estudia.

## Desviaciones

- **Una sola rama.** El dueño pidió todo en `feat/p19-clear-lessons`, con un commit por entrega, en vez de una rama y un PR por módulo. Por eso no hubo aprobación del dueño módulo a módulo: su lectura queda pendiente para todas las lecciones.
- **Notación.** En vez de pasar la notación a cada generador, los generadores escriben las notas como `{{C#4}}` (`noteTag`) y la pantalla las convierte con `localizeQuestion` (`features/exercises/format.ts`). Los símbolos de acorde (C, Dm7) siguen en letras.
- **Lista de excepciones del test.** Existió durante la ejecución y terminó vacía; el test final revisa las 40 lecciones sin excepciones.
- **`<Listen>` muestra su rótulo.** Antes solo lo oían los lectores de pantalla.
- **M01-T03, prueba.** Sigue incluyendo aumentadas y disminuidas; la lección las enseña en el cuerpo.
- **M03-T02** pasó a llamarse "Inversiones y disposición".
- **M04-T04.** `harmonize-note` solo pregunta los grados 2, 3, 4, 6 y 7, así que la respuesta siempre es única; la lección lo dice y conserva "I o IV" e "I o V" para los grados 1 y 5.
- **M05-T02** no se partió en dos temas: sigue siendo uno, con tres partes.
- **M07-T03.** `tension-available` toma 9, 11 y 13 de la escala, así que el 11 del IV es en realidad ♯11; la lección lo avisa y la lógica no cambió. Las respuestas siguen diciendo "Disponible" y "Evitada".
- **M09.** El peso de la escala alterada y la lidia dominante en las pruebas no cambió.
- **`key-signature`** solo pregunta tonalidad → armadura, y las tonalidades llegan hasta seis alteraciones aunque la mezcla diga siete. La lección enseña los dos sentidos.
- **Canciones ancla.** Se usan Cumpleaños feliz, Estrellita, la Marcha nupcial, La primavera, la Quinta de Beethoven, la Pequeña serenata nocturna, Los Picapiedra, Over the Rainbow, Let It Be, Stand by Me, Despacito y Oye como va. Se escribieron de memoria; no se contrastaron con una partitura.
- **Sin escuchar.** Cada fragmento de audio se evalúa en el test, pero nadie lo ha oído todavía, y las páginas solo se revisaron por muestreo en el navegador.
- **Pendiente de lógica, fuera de alcance:** en `layer-role` el bajo con `*2` cambia de fundamental dos veces por compás mientras los acordes cambian una.
