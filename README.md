# Simulacro de examen · Inglés Profesional (GS)
Abre `index.html` con doble clic (sin servidor ni instalación).

## Fuentes (nada inventado)
- **Guía de estudio** (.docx): 70 preguntas, traducciones del vocabulario, 5 textos con sus frases True/False, 18 frases modelo de writing, verbos irregulares.
- **Appendix Health and Healthcare · English 2** (PDF): el examen usa las definiciones resumidas de la guía, igual que la muestra oficial; el texto completo del PDF aparece en Repaso → Glosario.
- **Zip de preparación**: muestra oficial (26 preguntas, 4 palabras, «A Healthy Lifestyle», 3 frases), textos oficiales CF24, reparto de puntos y hoja de respuestas.
Las 70 preguntas de la guía coinciden con el banco oficial del PDF (enunciados, opciones y claves).
Las explicaciones de cada respuesta son de este simulacro, derivadas de las reglas de la guía.

## Cómo se hace el examen
Pregunta a pregunta (Anterior / Siguiente, atajos ← → y A-D). Orden: 30 test, vocabulario, lectura y 3 frases de writing.
- **Pista** (máx. 3 por pregunta, cada una resta 0,05): 1) el tema y su regla; 2) la palabra pista y la trampa del tema (método de 3 pasos de la guía); 3) quita 2 opciones incorrectas.
- **Corregir**: bloquea la respuesta y muestra la correcta, la explicación y la nota de esa pregunta; arriba va la nota de lo corregido. También corrige vocabulario, lectura y writing.
- Las pistas solo existen en las preguntas de test.

## Modelo × nivel
- **Modelo A / B**: dos exámenes fijos (pueden compartir preguntas) con preguntas **solo de la guía** (2 por tema + 2 extras de otros temas = 30). Aleatorio genera uno nuevo.
- **Sencillo / Medio / Alto**: eligen, dentro de la guía, las preguntas más fáciles o más trabajadas de cada tema (dificultad asignada a mano), y cambian el reparto de vocabulario y los temas de writing. Sencillo añade botón Pista.
- **Supremo**: lo que más has fallado. Test = tus 30 preguntas más falladas (A) o las 30 siguientes (B); vocabulario, texto y frases de writing también salen de tus fallos. Si aún no tienes suficientes fallos, se completa con lo más difícil. Sin nombre de tema.

## Puntuación
Test 6 puntos: +0,20 / −0,05 / 0 en blanco. Preguntas cortas 4 puntos sin penalización (reparto no publicado: vocabulario 1 · lectura 1 · writing 2, editable en `pesos`, `data/ingles.js`).
La guía dice que el examen real trae 6 frases de lectura; en ella solo hay 4 por texto (y 3 en la muestra oficial), así que el simulacro usa esas.
El progreso se guarda en el navegador; Progreso → Exportar/Importar para llevarlo a otro equipo.

## Orden de preguntas y opciones
En la configuración puedes elegir el orden de las preguntas (según el modelo / mezclado) y la posición de la opción correcta (fiel al modelo / mezclada).

## Carpeta `doc`
Word de examen y corrección de cada modelo, hojas de respuestas OMR y recursos del docente. Ver `doc/README.md`.

## Nivel «Oficial»
En la configuración, el nivel **Oficial** carga la muestra oficial de los PDF del profesor tal cual (26 preguntas de test, 4 palabras, texto «A Healthy Lifestyle» y 3 frases de writing), sin contenido añadido. Los PDF aportados no incluyen ningún Modelo A/B ya hecho.
