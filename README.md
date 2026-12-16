# Simulacro de examen · Inglés Profesional (GS)
Abre `index.html` con doble clic (no necesita servidor ni instalación). Mismo estilo que el simulacro CIE-10-ES.

## Modos
- **Examen completo (90 min)**: 30 preguntas de test (2 por tema, en el orden de los 14 temas) + 10 palabras + texto True/False (6 frases) + 3 frases de writing. Modelos **A** y **B** fijos y distintos, o **aleatorio**.
- **Solo Parte 1** / **Solo Parte 2**, **Muestra oficial** (la del profesor), **Práctica por temas** (corrección al momento) y **Más falladas**.

## Puntuación (la del examen real)
Test 6 puntos: +0,20 acierto, −0,05 fallo, 0 en blanco. Preguntas cortas 4 puntos, sin penalización.
El reparto de esos 4 puntos no está publicado; aquí: vocabulario 1, lectura 1, writing 2 (editable en `pesos`, `data/ingles.js`).
El writing se autocorrige: la app comprueba longitud (5-10), mayúscula, punto y estructura, y tú decides 1 / ½ / 0 viendo la frase modelo.

## Contenido
`data/ingles.js`: 124 preguntas (70 del banco oficial, 26 de la muestra oficial, 28 extra), 60 palabras, 5 textos oficiales CF24 + «A Healthy Lifestyle», 18 modelos de writing, verbos irregulares.
Las frases True/False de los textos están redactadas para practicar (no son las del examen). Las preguntas «Extra» no son del profesor.
