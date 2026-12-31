# 11 · Pedagogía de las lecciones de teoría

Este spec dice **cómo se explica** cada tema de teoría. Sustituye las tres "Reglas para escribir lecciones" de `02-content-model.md` y se aplica a las 40 lecciones de `src/content/lessons/`. El plan que lo ejecuta es `docs/plans/P19-clear-lessons.md`.

## Por qué existe

El dueño leyó la lección de Intervalos (dos versiones) y la encontró "muy abstracta": no entendió qué quería decir "contar letras" (en español las notas se llaman Do, Re, Mi; no son letras) ni "calidad" (que en español cotidiano suena a "mejor o peor"). En diciembre de 2026 se auditaron las 40 lecciones contra las mezclas de práctica y prueba de cada tema, y se revisó cómo enseñan los mismos temas otros sitios (lista al final). El problema no es de una lección: es del molde.

**Lo que se repite en los diez módulos:**

1. **La lección abre con la definición.** El recuadro "En 30 segundos" usa tres a cinco términos que la lección aún no ha enseñado. El sonido llega después, o no llega.
2. **Palabras técnicas sin traducir a lenguaje llano**, varias calcadas del inglés: letras, deletreo, calidad, justa, grado, función, voz, voicing, tensión, avoid note, paralela, cromatismo, cuatriada.
3. **Reglas sin porqué.** Se dice qué hacer, pero no se oye qué pasa si no se hace.
4. **Un solo ejemplo, casi siempre en Do**, mientras la práctica y la prueba preguntan en otras tonalidades y en sentido inverso.
5. **Lo que la prueba pide está escondido** en un desplegable (`<details>`) o reducido a una frase; lo accesorio ocupa el cuerpo.
6. **Tablas donde debería haber sonido o imagen**: un círculo de quintas sin círculo, formas de guitarra que pintan todo el mástil, modos que no suenan.
7. **La lección y el ejercicio hablan distinto**: notas en latino en la lección y en cifrado americano en las preguntas; "notas por ciclo" en la lección y "ataques por compás" en la prueba.
8. **Jerga de programador** (Strudel, `tonal`) y promesas de módulos futuros dentro de la explicación.

## Para quién se escribe

Un adulto que retoma la música después de años y su hijo. Los dos leen en español, ninguno sabe leer partitura con soltura y ninguno conoce el vocabulario. Si una frase no la entendería un niño de 11 años atento, se reescribe.

## Principios (son requisitos)

1. **Primero se oye, después se nombra.** La lección abre con un gancho: una situación cotidiana o dos sonidos para comparar. Ningún término técnico aparece antes de su primer `<Listen>`.
2. **Orden fijo dentro de cada idea:** algo concreto que se oye o se ve → la palabra que lo nombra → la regla → el porqué.
3. **Lenguaje llano primero.** Cada término técnico se presenta con una glosa de una línea en español cotidiano, y la glosa se repite, corta, cuando el término reaparece en un módulo posterior. El glosario de abajo es obligatorio.
4. **Cada regla trae su porqué audible**, en un par mínimo: la misma frase con un solo cambio (con la regla y sin ella).
5. **Un procedimiento numerado y tres ejemplos resueltos** por cada cosa que la prueba pide hacer. Uno de los tres va fuera de Do y uno es un caso difícil de los que la práctica genera. Si la prueba pregunta en sentido inverso, hay un ejemplo inverso.
6. **Lo que la prueba pide va en el cuerpo.** `<details>` es solo para curiosidades que ningún ejercicio pregunta. El recuadro "Para la prueba necesitas…" describe exactamente la mezcla `test` del tema.
7. **La imagen muestra lo que el texto dice.** Si el texto habla de una forma de guitarra, el diapasón muestra esa forma y no todas las posiciones. Si habla de un círculo, hay un círculo.
8. **Una sola notación.** La lección y los ejercicios muestran las notas según la preferencia del perfil (`DESIGN.md`, regla 9). El cifrado americano de acordes (C, Dm, G7) se glosa la primera vez en cada lección ("C = acorde de Do mayor") y los símbolos se leen en voz alta ("V/ii se lee 'el quinto del segundo'").
9. **Sin jerga de programador.** Las lecciones de teoría no nombran Strudel ni `tonal`, y no justifican nada con "lo verás en M07".
10. **Canciones que el lector conoce.** Las canciones ancla son conocidas en el mundo hispanohablante, y el intervalo o la progresión se verifica nota a nota antes de publicarla.
11. **El resumen va al final.** "En 30 segundos" pasa a llamarse "En resumen" y cierra la lección, antes de "Para la prueba necesitas…".
12. **Núcleo y extras.** Lo indispensable para la prueba va primero y se puede leer en 8 a 10 minutos. Lo avanzado va después, bajo un encabezado "Para ir más lejos".

## Plantilla de lección

1. **Gancho**: situación o pregunta, más un `<Listen>` (o dos para comparar).
2. **La idea en una frase**, sin tecnicismos.
3. **Bloques de idea** (dos a cuatro), cada uno: oír o ver → nombre con glosa → regla → porqué en par mínimo.
4. **Cómo se hace**: procedimiento numerado.
5. **Ejemplos resueltos**: tres, cada uno con su `<Keyboard>`, `<Staff>` o `<Fretboard>` y su `<Listen>`.
6. **En la guitarra**, cuando el tema lo tenga, con la forma exacta.
7. **Para ir más lejos** (opcional).
8. **En resumen**: tres a cinco líneas.
9. **Para la prueba necesitas…**

## Glosario obligatorio

| No escribir | Escribir | Glosa la primera vez |
|-------------|----------|----------------------|
| letras, "cuenta letras" | nombres de nota, "cuenta las notas" | "Do, Re, Mi… cada uno cuenta una vez, lleve ♯, ♭ o nada" |
| deletreo, deletrear | cómo se escribe, escribir las notas | — |
| calidad | tipo (mayor, menor, justa…) | "los libros lo llaman *calidad*; no significa mejor ni peor, sino qué tamaño exacto tiene" |
| mayor / menor (intervalos) | se mantienen | "mayor = la grande; menor = la pequeña, un semitono menos" |
| justa | se mantiene | "justa = exacta: la 4.ª, la 5.ª y la 8.ª tienen un solo tamaño normal" |
| aumentada / disminuida | se mantienen | "estirada un semitono / encogida un semitono" |
| semitono | se mantiene | "la tecla de al lado, blanca o negra" |
| grado | se mantiene | "el número de la nota dentro de la escala: 1, 2, 3…" |
| tónica | se mantiene, con apellido | "casa". Decir siempre si es la nota, el acorde o la función |
| función | papel | "el papel del acorde en la frase: casa, salir, querer volver" |
| sensible | se mantiene | "la nota pegada a la tónica, medio tono abajo, que pide llegar" |
| cifrado | nombre corto del acorde | "C = Do mayor, Cm = Do menor" |
| voicing | disposición | "cómo repartes las notas del acorde" |
| voz | se mantiene | "cada nota del acorde, como si la cantara una persona" |
| tensión (9, 11, 13) | nota de color | "notas que se añaden encima del acorde para darle color" |
| avoid note, evitada | nota que choca | — |
| relativa / paralela | se mantienen, juntas | "relativa = mismas notas, otra casa; paralela = misma casa, otras notas" |
| mayor relativa (de un modo) | escala madre | — |
| cuatriada | acorde de séptima | — |
| cromático | se mantiene | "tecla por tecla, sin saltarse ninguna" |
| transposición, transporte | se mantiene una sola: transporte | "la misma música empezando en otra nota" |
| concierto (tono de) | lo que suena de verdad | "como en el piano" |
| pedal | nota fija en el bajo | — |
| drop | no usar para "corte" | el corte es el silencio; el *drop* es la entrada de todo después |
| enharmónico, reharmonizar | enarmónico, rearmonizar | "una tecla con dos nombres" |

## Lista de comprobación de una lección

Una lección está terminada cuando cumple todo esto:

- [ ] Abre con un gancho y un `<Listen>`; ningún término técnico antes del primer sonido.
- [ ] Cada término técnico tiene su glosa y sigue el glosario.
- [ ] Cada regla tiene un par mínimo que suena.
- [ ] Hay procedimiento numerado y tres ejemplos resueltos (uno fuera de Do, uno difícil, uno inverso si la prueba lo pide).
- [ ] Cada generador de la mezcla `test` del tema está cubierto en el cuerpo, no en `<details>`.
- [ ] Cada figura muestra exactamente lo que dice su pie.
- [ ] No nombra Strudel, `tonal` ni módulos futuros.
- [ ] Termina con "En resumen" y "Para la prueba necesitas…", y este último coincide con la mezcla.
- [ ] El `goal` del tema en `modules/mNN.json` describe lo que la lección enseña y la prueba pide.
- [ ] El dueño la leyó y la entendió sin ayuda.

## Cambios fuera de las lecciones

Las lecciones no se pueden arreglar solas. P19 incluye:

- **Vocabulario de los ejercicios.** Las explicaciones y preguntas de los generadores siguen el glosario (hoy dicen "letra" en `m05.ts` y en `intervalSteps`).
- **Notación de los ejercicios.** Los generadores llaman a `formatNote(x, 'american')` en 24 sitios; deben respetar la preferencia del perfil.
- **Componentes de lección nuevos o ampliados:**
  - `CircleOfFifths`: círculo estático con las mayores fuera y las relativas menores dentro, con resaltado opcional (M02-T02, M05-T03, M05-T04, M06-T03, M08-T03).
  - `Fretboard` con posiciones exactas (cuerda y traste) para dibujar una forma, una caja o un capo (M01-T03, M03-T02, M05-T02, M07-T01, M09-T02).
  - `Keyboard` con dos grupos de resaltado y números de paso, para comparar dos acordes o contar semitonos (M01-T02, M01-T03, M04-T01, M07-T03, M09-T03).
  - `Envelope`: dibujo de la envolvente ADSR (M10-T03).
  - `BeatGrid`: la cuadrícula `●/·` de ocho pasos que usa la prueba de ritmo (M01-T04, M10-T02).
- **Test de contenido.** `curriculum.test.ts` rechaza en lecciones de teoría las palabras prohibidas del glosario, exige al menos un `<Listen>` antes del primer encabezado `##` y un mínimo de `<Listen>` por lección.
- **Datos por corregir**, anotados en cada módulo abajo: `goal` que no coincide, mezclas de prueba y erratas.

## Diseño de la primera lección: M01-T03 Intervalos

La versión actual es correcta pero es un algoritmo de clasificación: nunca dice qué es un intervalo como experiencia ni por qué hacen falta dos datos para nombrarlo.

**Idea en una frase:** un intervalo es qué tan lejos está una nota de otra, y su nombre tiene dos palabras: cuántas notas abarca y si es de las grandes o de las pequeñas.

1. **Gancho: cerca y lejos.** Dos `<Listen>`: Do–Re ("pegaditas") y Do–Sol ("lejos"). Sin nombres todavía.
2. **Primera palabra: cuenta las notas.** Las notas son escalones. Subes de Do a Mi pisando Do, Re, Mi: tres escalones, así que es una **tercera**. Se cuenta la de salida, igual que al contar los pisos de un edificio. Tabla corta: 2 notas = segunda … 8 = octava. `<Keyboard>` con los escalones numerados y `<Staff>` para verlos como líneas y espacios. Aquí los ♯ y ♭ no cambian nada, **porque el nombre de la nota es el mismo**: Sol y Sol♭ son las dos "Sol".
3. **El problema: dos terceras que no suenan igual.** `<Listen>` de Do–Mi y de Re–Fa. Las dos abarcan tres notas, pero en el teclado Do–Mi son 4 teclas de distancia y Re–Fa son 3, porque entre Mi y Fa no hay tecla negra. De ahí sale la segunda palabra.
4. **Segunda palabra: grande o pequeña.** La tercera de 4 semitonos es la **mayor** (la grande); la de 3 es la **menor** (la pequeña). No es mejor ni peor: es un tamaño. Una sola vez, entre paréntesis: "los libros llaman a esta segunda palabra *calidad*". La mayor suena más abierta y la menor más recogida: par mínimo con `<Listen>`.
5. **Las que tienen un solo tamaño: justas.** La 4.ª, la 5.ª y la 8.ª no tienen versión grande y pequeña; su tamaño normal se llama **justa** (exacta).
6. **La regla de medir: desde Do, solo teclas blancas.** Todas salen mayores o justas. Tabla de siete columnas con sus semitonos, y `<Listen>`. Con un semitono menos, la mayor pasa a menor.
7. **Tres ejemplos resueltos sobre el teclado**, cada uno con `<Keyboard>` numerado y `<Listen>`: Do → Mi (3 notas, 4 semitonos: tercera mayor), Re → Fa (3 y 3: tercera menor) y Mi♭ → Si♭ (5 notas; las dos bajan juntas, 7 semitonos: quinta justa).
8. **Estiradas y encogidas.** Un semitono más que la justa o la mayor: aumentada. Un semitono menos que la justa o la menor: disminuida. Ejemplo: Do → Sol♭ (5 notas, 6 semitonos: quinta disminuida).
9. **¿Por qué no basta con contar semitonos?** Do–Fa♯ y Do–Sol♭ suenan igual y se llaman distinto, como "vaca" y "baca": el nombre depende de cómo se escribe. El número de notas dice cómo se escribe; los semitonos dicen cómo suena.
10. **Hacia abajo**, con dos ejemplos y audio. La prueba pregunta en los dos sentidos.
11. **Construir un intervalo** en tres pasos: cuenta las notas para saber el nombre de la de llegada, cuenta los semitonos, ajusta con ♯ o ♭ sin cambiar el nombre. Ejemplos: 3M sobre Re = Fa♯ (y por qué no Sol♭: "te saltaste un escalón") y 5J sobre Si = Fa♯.
12. **Invertir**, en el cuerpo y con un ejemplo que suena: la prueba lo pregunta.
13. **De oído**: empezar por 8.ª, 5.ª y 3.ª mayor, cantando antes de responder. Canciones conocidas en español para subir y bajar; candidatas por verificar nota a nota: Cumpleaños feliz y Los pollitos dicen (2M), Estrellita (5J), Marcha nupcial (4J).
14. **En la guitarra**: la forma de quinta justa en dos cuerdas con `Fretboard` de posiciones exactas.
15. **En resumen** y **Para la prueba necesitas…**

**También en este tema:** las explicaciones de `interval-name` e `interval-build` cambian "Letras:" por "Notas:" y usan la notación del perfil. La práctica empieza por 2.ª, 3.ª, 5.ª y 8.ª.

## Hallazgos y enfoque por lección

"Hoy" resume el problema principal; "Enfoque" es el gancho y lo que no puede faltar.

### M01 · Reactivar fundamentos

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Notas y alteraciones | Usa "semitono" y "enarmonía" antes de explicarlos; no enseña a orientarse en el teclado; las dobles alteraciones, que la práctica pide, están en un desplegable. | "Todo el piano es el mismo dibujo de 12 teclas repetido." Do es la blanca a la izquierda del grupo de dos negras. ♯ = la tecla de la derecha, ♭ = la de la izquierda. Enarmonía = una tecla con dos nombres, como nombre y apodo. |
| T02 Tonos y semitonos | El único método para contar semitonos (lo único que se evalúa) está en un desplegable con un ejemplo; no suena la escala cromática. | Semitono = un paso, tono = dos. "Cuenta los saltos, no las teclas; la de salida es el cero." Tres conteos sobre el teclado numerado. Mi–Fa y Si–Do son "los escalones sin negra". |
| T03 Intervalos | Ver arriba. | Ver arriba. |
| T04 Ritmo y métrica | 203 palabras de definiciones y casi sin sonido; la prueba es oír ocho pasos y elegir el dibujo `●/·`, que la lección no enseña. | "El pulso es lo que marcas con el pie." Cuatro golpes, luego ocho. Cuadrícula de ocho casillas contada "1 y 2 y 3 y 4 y", cada patrón con su audio. Las figuras llegan después, como nombres de duraciones. |

### M02 · Escala mayor y tonalidades

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Escala mayor | Fórmula sin motivo ni procedimiento; un ejemplo (Re) y ninguno con bemoles; el pie del diapasón se contradice. | Tocar solo blancas desde Re ("suena raro") y luego Re mayor ("ahora suena a do-re-mi"). La fórmula es la receta para que suene así desde cualquier nota. Tres pasos; ejemplos Sol, Fa y Mi♭. |
| T02 Armaduras y círculo | Hoja de consulta: dos tablas, trucos sin porqué, y solo enseña un sentido de los dos que la prueba pide. | Armadura = "aviso al principio para no repetir el ♯ en cada nota". Círculo dibujado como reloj: Do a las 12, cada hora a la derecha suma un ♯ y a la izquierda un ♭. Orden Fa-Do-Sol-Re-La-Mi-Si. |
| T03 Grados | Siete nombres para memorizar; la tensión de la dominante se afirma y no se oye. | Melodía que se detiene en el 7.º grado ("¿a que falta algo?") y luego llega a casa. Grado = número de casa en la calle. Explicar los nombres (super = encima, sub = debajo). |
| T04 Relativa menor | Dos métodos sin decir cuál usar; "más oscura" sin comparar; fórmula sin ejemplo. | La misma melodía terminando en Do y en La: "mismas piezas, otra casa". Un método: baja tres semitonos saltando un nombre. Comparar La mayor con La menor. |

### M03 · Acordes y campo armónico

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Tríadas | Tabla de fórmulas con "calidad", "letras" y 3M/5J sin glosa; solo Do; errata "Si♭𝄫" (debe ser Si𝄫). | "Una tecla sí, una no, una sí." Muñeco de nieve de tres bolas. Bajar la bola del medio un semitono y oír el cambio. Receta en semitonos (4+3, 3+4, 3+3, 4+4). |
| T02 Inversiones | Buena idea, pero la prueba pide hallar la fundamental y solo hay una frase; "voicing" y "CAGED" sin explicar. | Tres personas en una foto: las mismas, cambia quién está abajo. Abrir con C – G/B – Am y su bajo que baja. Algoritmo de tres pasos y ejemplos con menores y disminuida. |
| T03 Campo armónico mayor | Da el resultado sin dejar construirlo; no define "campo armónico"; sin ejemplo inverso. | "La familia de acordes de una tonalidad: con siete notas salen siete acordes." Construirlos con teclas blancas. Patrón M m m M M m dis. Cómo se leen los romanos. |
| T04 Campo armónico menor | 247 palabras; depende de "relativa" sin repasarla; solo La menor. | "Misma familia, otra casa": los mismos acordes reposando en C y en Am. Dos filas alineadas. Ejemplos Mi menor y Re menor. |

### M04 · Función armónica y progresiones

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Tónica, subdominante, dominante | Buen arranque sonoro, pero salta a tabla y tritono; "se pueden sustituir" sin oírlo. | Un viaje: casa, salir, la puerta de casa, casa. Tres finales (parar en C, F y G): ¿cuál pide seguir? "Cada jefe tiene un suplente que comparte dos notas." |
| T02 Cadencias | Cinco etiquetas en una pantalla; los audios no son comparables; la prueba de oído exige distinguir perfecta de imperfecta sin método. | Cantar "Cumpleaños feliz" y parar antes de la última nota. Primero: ¿cierra o queda abierto? Luego cuatro signos de puntuación. La misma frase con cuatro finales. |
| T03 Progresiones | Frase incorrecta sobre funciones (I–V–vi–IV no pasa por IV y V en ese orden); la prueba pide acordes → romanos y no hay ejemplo. | "Cuatro acordes, mil canciones": recetas en números. Método escala → números → traducir. Blues como tres renglones de cuatro compases. |
| T04 Armonizar | Bien estructurada; la tabla dice "I o IV" pero la pregunta espera un solo acorde (verificar el generador); términos de ritmo sin glosa. | "Los acordes son la ropa de la melodía." Tres pasos; nemotecnia 1-3-5 → I, 4-6-1 → IV, 5-7-2 → V. Oír el choque aislado. |

### M05 · Transporte y círculo aplicado

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Transportar por intervalo | "Letras" siete veces; el ejemplo lleva al caso más duro (Fa♯ mayor con Mi♯). | "La canción te queda grave: súbela entera, como un ascensor." Dos pasos: mueve la tónica; usa las notas de la escala nueva. Tabla de los seis intervalos de la prueba. |
| T02 Transportar entre tonalidades | Tres lecciones en una (grados, capo, instrumentos); el diapasón no muestra ni el capo ni la forma. | "Números en vez de nombres." Capo = "un dedo postizo; cada traste es un semitono". Instrumentos: "suena más grave de lo que lee". Valorar partirla en dos. |
| T03 Modulación | Tres términos nuevos en el resumen; tabla de diez columnas; solo desde Do. | "La canción se muda de casa; el pivote es la puerta que comparten." Cambia una sola nota, caen tres acordes y quedan cuatro en común. Regla portable hacia la quinta de arriba y de abajo. |
| T04 El círculo como mapa | Explica un círculo sin mostrarlo; la mitad es ii–V encadenados que la prueba no pide. | El reloj otra vez, con las menores en el anillo interior. "El V está una hora a la derecha de la meta y el ii dos." |

### M06 · Modos

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Rotaciones | Los dos audios suenan idénticos: no demuestran que el modo cambie nada; solo suena el dórico. | "Las mismas siete fichas, pero cambias cuál es la casa": la misma melodía sobre un bajo fijo en Do y luego en Re. Tabla "cómo encontrar la escala madre". Siete audios. |
| T02 Nota característica | Cinco ecuaciones seguidas; el eólico se define en círculo; solo ejemplos en Re. | "Dos gemelos que se distinguen por un lunar." Dos familias: suenan a mayor y suenan a menor. Un audio por pareja. |
| T03 Modos paralelos | No tiene ningún `<Listen>` aunque su meta es reconocerlos de oído. | "Un regulador de luz con siete posiciones." La misma frase sobre Do, del lidio al locrio. Árbol para el oído: ¿3.ª?, ¿7.ª?, nota de color. |
| T04 Progresiones modales | ♭VII, ♭II y ♭VI salen de la nada; dos de las cinco no suenan; no prepara el dictado que la práctica incluye. | "Dos acordes en vaivén bastan para pintar un color." ♭VII = "el acorde un tono debajo de casa". Árbol de decisión. Mini-sección de dictado. |

### M07 · Séptimas, extensiones y conducción de voces

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Acordes de séptima | Seis símbolos sin decir cómo se leen; todo sobre Do; "letras" otra vez. | "A la tríada le pones un cuarto piso." Primero tres tipos (maj7, 7, m7) y luego los raros. Ejemplos G7, Dmaj7 y Bø7. |
| T02 Campo con séptimas | Una fila para memorizar; el porqué del V7 está en un desplegable; sin pregunta inversa. | "Cada acorde de la familia se pone sombrero." Nemotecnia por grupos. La misma progresión con y sin séptimas. |
| T03 Tensiones | La más abstracta; "avoid note"; el choque no se ve ni se oye; el IV lleva ♯11 y no se avisa. | "Notas de adorno: unas dan color, otras ensucian." Oír Cmaj7 + Re y Cmaj7 + Fa antes de nombrar nada. Regla: "si es vecina pegada por arriba de una nota del acorde, choca". |
| T04 Conducción de voces | La mejor del módulo; "voz" sin definir; las notas guía no suenan solas. | "Cuatro cantantes; nadie quiere dar saltos." Oír bajo más dos notas. "La 7.ª baja un escalón y se vuelve 3.ª." |

### M08 · Armonía avanzada

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Dominantes secundarias | "Prestado" choca con T02; V/x sin lectura; sin método inverso. | "Cada acorde puede tener su propio telonero que lo anuncia." Receta de tres pasos y su inversa (bajar una quinta). |
| T02 Intercambio modal | "Paralela" aparece por primera vez sin contrastar con "relativa"; el ♭ engaña en tonalidades con sostenidos. | "Do mayor y Do menor son vecinos de la misma casa; a veces uno le presta un acorde al otro." Dos filas alineadas. Ejemplos en Sol y Re. |
| T03 Sustitución tritonal | Densa; ortografía ("enharmónico", "Reharmonizar"); la cadena original nunca suena. | "Dos acordes con el mismo corazón y distinto bajo." Reloj de 12 notas: el sustituto es el número de enfrente. |
| T04 Disminuidos de paso | 263 palabras; "cromatismo" está en el título y no se define; el caso descendente no tiene audio. | "Entre Do y Re hay una tecla negra; ponle un acorde encima para no saltarla." Tabla en Do y un ejemplo en Sol. |

### M09 · Escalas avanzadas

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Menor armónica y melódica | El porqué (Em → Am frente a E → Am) no suena; la mitad es jerga de jazz; cita `tonal`. | "A la menor natural le falta un imán hacia casa." Cadena problema → solución → nuevo problema → solución. Receta en La, Re y Do. Los modos, a "Para ir más lejos". |
| T02 Pentatónicas y blues | Empieza por la fórmula; el diapasón pinta todo el mástil y ninguna caja se ve. | "Toca solo las teclas negras: no hay forma de que suene mal." Se quitan las dos notas que rozan. Blues = pentatónica menor más una nota de paso. Una sola caja. |
| T03 Simétricas | Define por propiedad matemática; "transposición" sin glosa; "letras". | "Una escalera con todos los peldaños iguales: no sabes en qué piso estás." Dos teclados que entre los dos usan las 12 teclas. |
| T04 Escala-acorde | Tres tablas de consulta; "cuatriada"; contradicción aparente sin resolver (Cm7 → dórico o eólico). | "Un acorde son cuatro notas; la escala es el acorde con los huecos rellenos." Dos reglas con par mínimo (Sol natural choca, Sol♯ encaja). |

### M10 · Composición

| Lección | Hoy | Enfoque |
|---------|-----|---------|
| T01 Forma y motivo | Las formas (AABA, verso–coro, rondó) no suenan; la prueba muestra un formato que la lección no enseña a leer. | "Cumpleaños feliz": la misma idea cuatro veces. Inversión = espejo, retrogradación = rebobinar, aumentación = cámara lenta. |
| T02 Arreglo en capas | Las capas solo suenan juntas; el vocabulario no coincide con la prueba; usa términos que ninguna lección enseña. | Una banda de cuatro personas. Sumar capas de una en una; luego "falta una, ¿cuál?". "Cuenta los golpes en un compás." |
| T03 Timbre y envolvente | La demostración de ondas cambia de nota en cada onda; varios conceptos evaluados no suenan; sin dibujo. | "Reconoces la voz de tu mamá aunque diga la misma palabra que otra persona." Cuatro ondas sobre el mismo Do. ADSR como la vida de una nota. |
| T04 Tensión y liberación | Glosario de seis definiciones con dos audios; "corte (*drop*)" está mal glosado. | "Una liga que se estira y se suelta." Una mini-pieza de ocho compases que recorre todo, y luego cada tramo solo. |

## Fuentes consultadas

Páginas que se abrieron durante la auditoría, y el recurso didáctico que se toma de cada una:

- Open Music Theory (`viva.pressbooks.pub/openmusictheory`): intervalos (número genérico y tipo específico, método de teclas blancas), tonos y semitonos, compás simple (palmear antes de leer), escalas mayores y menores ("sabores de helado"), tríadas y séptimas ("muñeco de nieve"), numerales romanos, introducción a la armonía, tonicización ("cinco de dos"), mezcla modal, sustituciones (reloj de 12 notas), modos diatónicos (árbol 3.ª → 7.ª → color), esquemas modales, colecciones y teoría escala-acorde.
- LANDR en español (`blog.landr.com/es`): círculo de quintas como reloj, escalas menores como cadena problema → solución, envolventes ADSR con sonidos cotidianos.
- Entendiendo la teoría básica de la música, Schmidt-Jones (LibreTexts en español): transporte en cuatro pasos, capo e instrumentos transpositores.
- Hooktheory: números 1–7 en lugar de nombres, progresiones con apodo y canciones.
- Musical U: modos con adjetivo y canción, improvisar sobre una nota fija, oír dominantes secundarias.
- Ableton Learning Music: forma como bloques, melodía como "lo que alguien canta".
- Otras: cursa.app (intervalos en español), Rocksmith+ y Musicnotes (cadencias con canciones), Pianote y Secrets of Songwriting (armonizar en pasos), The Jazz Piano Site (regla de la nota que choca), Jazz Guitar Licks (notas guía), Piano With Jonny (dominantes secundarias, intercambio modal, acordes de paso), MusicRadar (pentatónica en teclas negras), Music Theory for the 21st-Century Classroom (período), School of Composition y EDMProd (curva de tensión), Wikipedia (blues de doce compases, círculo de quintas).

No se pudieron leer y no se citan: musictheory.net (solo carga con JavaScript), las subpáginas de teoria.com (404 o 403), los PDF en español de Toby Rush y Ableton Learning Synths.
