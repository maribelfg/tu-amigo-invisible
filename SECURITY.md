# Seguridad

Si encuentras un fallo de seguridad, **no abras un issue público**. Usa «Report a vulnerability» en la pestaña
Security de este repositorio: el informe nos llega solo a nosotros.

Esta herramienta son instrucciones (`AGENTS.md`) que sigue el asistente de cada persona y una página de sorteo de ejemplo
(`sorteo.html`). Lo que prometen, y que está escrito como tests:

- La página es un solo archivo que no carga nada de internet ni envía nada.
- El sorteo lo hace la página, al azar, y se guarda solo en el navegador de quien organiza.
- Los deseos de cada persona solo van en el enlace de quien le regala. Quien organiza los lee al meterlos, pero no
  ve el sorteo.
- Cada enlace lleva el sorteo de una sola persona detrás de `#`, que no llega a ningún servidor. Va mezclado para que
  no se lea a simple vista; no es cifrado fuerte.
- Lo que escribe la persona se pone como texto, nunca como HTML.

Respondemos en cuanto podamos y te contamos qué vamos a hacer.
