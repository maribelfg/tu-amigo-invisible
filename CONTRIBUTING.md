# Proponer una mejora

Tu amigo invisible es de código abierto y se puede mejorar con un *pull request*. Si no lo has hecho nunca, pega en tu
asistente «Quiero proponer una mejora a Tu amigo invisible»: `AGENTS.md` le dice cómo prepararlo contigo, paso a paso, sin
enviar nada sin tu OK.

## Qué se acepta

- **Arreglos:** algo que no funciona o que sale mal (un sorteo que no respeta una regla, un navegador donde falla). Cuenta cómo pasó.
- **Mejoras del sorteo** que quepan en el archivo: recordatorio de la fecha, deseos que no pasen por quien organiza, más
  accesibilidad.
- **Textos más claros** en `AGENTS.md` o en el README, y casos que las instrucciones no prevén.

## Qué no

- Cambios que rompan el contrato del archivo (el bloque `SORTEO`, los 16 KB, el pie) o que hagan que cargue algo de
  internet.
- Dependencias: ni en la página ni en los tests.
- Datos de nadie en el ejemplo: los nombres, inventados.
- Que alguien pueda elegir o ver el sorteo entero.

## Cómo

1. Una copia del repo en tu cuenta (*fork*) y una rama con un nombre que diga el cambio.
2. El cambio y, antes de enviarlo, `npm test` (sin dependencias, Node 18 o superior).
3. El *pull request*, con qué cambia y por qué.

Los revisa Cardan School. Un fallo de seguridad no va en un *pull request* ni en un issue: mira `SECURITY.md`.
