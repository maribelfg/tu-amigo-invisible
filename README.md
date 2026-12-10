# Tu amigo invisible

El sorteo del amigo invisible de tu grupo, preparado por tu asistente en un par de minutos. Le dices quién
participa, quién no puede tocar con quién, el presupuesto y la fecha, y te da una página. Pulsas «Hacer el sorteo» y
mandas a cada persona su enlace: cada una ve solo a quién le regala y lo que esa persona quiere. **Nadie ve el sorteo entero, tampoco quien lo
organiza.**

Es el **día 16 del calendario de adviento de [Cardan School](https://www.cardanschool.com/adviento?utm_source=tu-amigo-invisible&utm_medium=readme&utm_campaign=adviento-2026)**.

## Cómo se usa

Pega esto en tu asistente (Claude, ChatGPT, Claude Code, Codex…):

> Organiza nuestro amigo invisible siguiendo github.com/CardanSchool/tu-amigo-invisible

Te hace cinco preguntas y te da tu sorteo. Si quieres que cada uno diga qué le gustaría, antes manda al grupo esta
frase para que la pegue en su asistente y te devuelva sus deseos:

> Escribe mis deseos para el amigo invisible siguiendo github.com/CardanSchool/tu-amigo-invisible

Solo los verá quien le regale. Tú los lees al meterlos en el sorteo, pero no sabes quién regala a quién.

Con el sorteo listo, ábrelo en tu navegador y:

1. Pulsa **Hacer el sorteo**. Lo hace la página, al azar y respetando tus reglas.
2. Junto a cada nombre, **Copiar su mensaje**: lo pegas en el chat de esa persona sin leerlo. Su enlace solo le
   enseña a ella a quién regala y sus deseos.
3. Si estáis juntos, **Pasar el móvil**: cada uno mira su nombre y lo oculta.

También puedes usarlo sin asistente: abre [la página](https://cardanschool.github.io/tu-amigo-invisible/sorteo.html),
cambia el ejemplo por los nombres de tu grupo en el formulario y pulsa «Hacer el sorteo».

## Qué hay

| Archivo | Qué es |
|---|---|
| `AGENTS.md` | Las instrucciones que sigue tu asistente |
| `sorteo.html` | La página del sorteo, con un ejemplo. Tu asistente solo cambia el bloque `SORTEO` |
| `test/` | Los tests: `npm test`, sin dependencias (Node 18 o superior) |

## Tu privacidad

- La página no carga nada de internet ni envía nada. El sorteo se guarda solo en tu navegador.
- Cada enlace lleva el nombre de una persona, el de quien le toca y sus deseos, mezclados para que no se lean a simple vista,
  detrás de `#`: esa parte de la dirección no llega a ningún servidor.
- No es una caja fuerte: evita que se vea sin querer, pero quien se empeñe en destripar un enlace podría sacar el
  nombre. Para un amigo invisible, suficiente.

## Mejóralo tú

Es de código abierto. Pega en tu asistente «Quiero proponer una mejora a Tu amigo invisible» y te ayuda a preparar el
*pull request* paso a paso, sin enviar nada sin tu OK. Ideas: recordatorio de la fecha, más idiomas, un
modo para que los deseos no pasen por quien organiza. Lo que se acepta, en [`CONTRIBUTING.md`](CONTRIBUTING.md).

Licencia MIT.
