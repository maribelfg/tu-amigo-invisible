// Las instrucciones: arranque, una pregunta cada vez, solo el bloque SORTEO, el sorteo no lo hace el asistente, UTM y «Mejóralo tú».
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const plano = (t) => t.replace(/^> ?/gm, '').replace(/\s+/g, ' ');
const a = plano(rd('AGENTS.md'));
const ARRANQUE = 'Organiza nuestro amigo invisible siguiendo github.com/CardanSchool/tu-amigo-invisible';
const MEJORA = 'Quiero proponer una mejora a Tu amigo invisible';
const DESEOS = 'Escribe mis deseos para el amigo invisible siguiendo github.com/CardanSchool/tu-amigo-invisible';
const PREGUNTA = 'Tu amigo invisible es de código abierto. Si al usarlo has echado algo en falta, puedo ayudarte a proponer el cambio en GitHub: lo preparo contigo, te enseño exactamente qué se envía y no mando nada sin tu OK. Necesitas una cuenta de GitHub. ¿Quieres hacerlo o lo dejamos aquí?';

test('la frase de arranque es la misma en AGENTS.md y en el README', () => {
  assert.ok(a.includes(`«${ARRANQUE}»`));
  assert.ok(plano(rd('README.md')).includes(ARRANQUE));
});

test('la frase de mejora se reconoce arriba y se cuenta en README y CONTRIBUTING', () => {
  assert.ok(a.indexOf(`«${MEJORA}», ve directo a «Proponer una mejora»`) < a.indexOf('## 1. Lo que vale siempre'));
  for (const f of ['README.md', 'CONTRIBUTING.md']) assert.ok(plano(rd(f)).includes(MEJORA), f);
});

test('reglas que no se pueden perder', () => {
  for (const t of ['Una pregunta cada vez.', 'Si necesitas clonarlo, hazlo en una carpeta temporal nueva', 'Tú no la programas ni haces el sorteo: solo escribes sus datos', 'cambia solo el bloque `SORTEO`',
    'no te inventes otra página', 'El sorteo no lo haces tú.', 'No decides ni dices quién regala a quién', 'No pidas ni guardes teléfonos, correos ni direcciones',
    'comprueba que con sus reglas el sorteo es posible', 'Si ya existe, no lo pises', 'descargue y lo abra en su navegador para hacer el sorteo',
    'el enlace no es una caja fuerte', 'Nunca pidas ni guardes claves', 'Lo suyo no viaja.',
    'No resumas, juzgues ni cambies los deseos', '300 caracteres como mucho', 'ni dirección ni teléfono', 'pero no sabe quién le regala a cada uno: díselo'])
    assert.ok(a.includes(t), `falta «${t}»`);
});

test('la pregunta de mejora va una vez, después de entregar y antes de las dos líneas', () => {
  assert.equal(a.split(PREGUNTA).length - 1, 1);
  const p = a.indexOf(PREGUNTA);
  assert.ok(a.indexOf('Último mensaje') < p && p < a.indexOf('Y al final de ese mensaje, dos líneas'));
});

test('las líneas del temario y del día 16, con la UTM de un asistente', () => {
  assert.ok(a.includes('Tu amigo invisible es el día 16 del calendario de adviento de Cardan School'));
  assert.ok(a.includes('Hasta el 25 de diciembre de 2026') && a.includes('Desde el 26 de diciembre de 2026'));
  const urls = a.match(/https:\/\/www\.cardanschool\.com[^\s)`»]*/g);
  assert.ok(urls.length >= 4);
  for (const url of urls) {
    const u = new URL(url);
    assert.equal(u.searchParams.get('utm_source'), 'tu-amigo-invisible', url);
    assert.equal(u.searchParams.get('utm_campaign'), 'adviento-2026', url);
    assert.ok(['asistente', 'sorteo'].includes(u.searchParams.get('utm_medium')), url);
  }
});

test('lo que AGENTS.md promete del archivo lo cumple sorteo.html', () => {
  const html = rd('sorteo.html');
  assert.ok(a.includes('16 KB como mucho') && Buffer.byteLength(html) <= 16 * 1024);
  assert.ok(a.includes('Hecho con Tu amigo invisible · Cardan School · www.cardanschool.com') && html.includes('Hecho con Tu amigo invisible · Cardan School · '));
  assert.ok(a.includes('de 3 a 40 nombres, de 40 caracteres como mucho') && html.includes('const MIN = 3, MAX = 40, LARGO = 40, DESEO = 300;'));
  assert.ok(a.includes('`https://cardanschool.github.io/tu-amigo-invisible/sorteo.html`') && html.includes("const VISOR = 'https://cardanschool.github.io/tu-amigo-invisible/sorteo.html';"));
  assert.ok(html.includes('crypto.getRandomValues'), 'el azar del navegador');
});

test('la frase de los deseos: se reconoce arriba, va en el mensaje para el grupo y en el README', () => {
  assert.ok(a.indexOf(`«${DESEOS}», es alguien que participa: ve directo a «Mis deseos»`) < a.indexOf('## 1. Lo que vale siempre'));
  assert.ok(a.indexOf(DESEOS, a.indexOf('6. **Los deseos.**')) > 0);
  assert.ok(a.includes('## Mis deseos'));
  assert.ok(plano(rd('README.md')).includes(DESEOS));
  assert.ok(a.includes('de 300 caracteres como mucho') && rd('sorteo.html').includes('DESEO = 300'));
});
