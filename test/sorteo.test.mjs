// La página: un solo archivo pequeño, sin nada de internet, que sortea bien y no enseña el sorteo entero.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'sorteo.html'), 'utf8');
const script = html.slice(html.indexOf('<script>') + 8, html.indexOf('</script>'));
const logica = script.slice(script.indexOf('// <logica>'), script.indexOf('// </logica>'));
const bloque = script.slice(script.indexOf('const SORTEO'), script.indexOf('// <logica>'));
const L = new Function(`${bloque}\n${logica}\nreturn { SORTEO, MIN, MAX, LARGO, VISOR, normalizar, puede, sortear, cifrar, descifrar, enlace, mensaje, resumen };`)();
const PIE = 'https://www.cardanschool.com/es?utm_source=tu-amigo-invisible&amp;utm_medium=sorteo&amp;utm_campaign=adviento-2026';
const VISOR = 'https://cardanschool.github.io/tu-amigo-invisible/sorteo.html';

// Azar repetible para los tests.
const semilla = (s) => () => { s = (s * 1664525 + 1013904223) % 2 ** 32; return s / 2 ** 32; };

test('cabe entero en una respuesta de chat: 16 KB como mucho', () => {
  assert.ok(Buffer.byteLength(html) <= 16 * 1024, `${Buffer.byteLength(html)} bytes`);
});

test('no carga nada de internet: solo el enlace del pie y la dirección de la página publicada', () => {
  const urls = html.match(/https?:\/\/[^\s"'<>)]+/g) || [];
  assert.deepEqual(urls, [PIE, VISOR]);
  assert.equal(L.VISOR, VISOR);
  for (const t of ['<link', 'src=', 'fetch(', 'XMLHttpRequest', 'import(', '@import', 'WebSocket', 'sendBeacon'])
    assert.ok(!html.includes(t), `no debe llevar ${t}`);
});

test('lo que escribe la persona va como texto, nunca como HTML', () => {
  for (const t of ['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'document.write', 'eval('])
    assert.ok(!script.includes(t), `no debe usar ${t}`);
});

test('el bloque SORTEO va al principio del script, con un ejemplo válido', () => {
  assert.ok(script.trimStart().startsWith('// Vuestro sorteo.'));
  const d = L.normalizar(L.SORTEO);
  assert.ok(d.personas.length >= L.MIN && d.personas.length <= L.MAX);
  assert.ok(L.sortear(d.personas, d.noPuede, semilla(1)));
});

test('el pie lleva el crédito tal cual', () => {
  assert.ok(html.includes(`Hecho con Tu amigo invisible · Cardan School · <a href="${PIE}">www.cardanschool.com</a>`));
});

test('normalizar: sin vacíos ni repetidos (sin mirar mayúsculas), reglas solo entre quien participa', () => {
  const d = L.normalizar({ titulo: ' ', personas: [' Ana ', 'ana', '', 'Bruno', 'Carla  López', 'x'.repeat(99)], noPuede: [['ANA', 'bruno'], ['Ana', 'Zoe'], ['Ana', 'ana'], 'mal'] });
  assert.equal(d.titulo, 'Nuestro amigo invisible');
  assert.deepEqual(d.personas.slice(0, 3), ['Ana', 'Bruno', 'Carla López']);
  assert.equal(d.personas[3].length, L.LARGO);
  assert.deepEqual(d.repetidos, ['ana']);
  assert.deepEqual(d.noPuede, [['Ana', 'Bruno']]);
  assert.equal(L.normalizar({ personas: Array.from({ length: 60 }, (_, i) => 'P' + i) }).personas.length, L.MAX);
  assert.deepEqual(L.normalizar(null).personas, []);
});

test('sortear: cada persona regala a otra, nadie se repite y se respetan las reglas, en los dos sentidos', () => {
  const personas = ['Ana', 'Bruno', 'Carla', 'Dani', 'Elena', 'Fer'];
  const noPuede = [['Ana', 'Bruno'], ['Carla', 'Dani']];
  for (let s = 1; s <= 300; s++) {
    const par = L.sortear(personas, noPuede, semilla(s));
    assert.ok(par, `semilla ${s}`);
    assert.deepEqual(Object.keys(par).sort(), [...personas].sort());
    assert.deepEqual(Object.values(par).sort(), [...personas].sort());
    for (const [de, a] of Object.entries(par)) assert.ok(L.puede(de, a, noPuede), `${de} → ${a}`);
  }
});

test('sortear: reparte al azar (no siempre sale lo mismo)', () => {
  const vistos = new Set();
  for (let s = 1; s <= 50; s++) vistos.add(JSON.stringify(L.sortear(['A', 'B', 'C', 'D', 'E'], [], semilla(s))));
  assert.ok(vistos.size > 10, `${vistos.size} sorteos distintos`);
});

test('sortear: si las reglas no dejan ningún sorteo, devuelve null', () => {
  assert.equal(L.sortear(['A', 'B', 'C'], [['A', 'B'], ['A', 'C']], semilla(3)), null);
  assert.equal(L.sortear(['A'], [], semilla(3)), null);
  assert.ok(L.sortear(['A', 'B'], [], semilla(3)));
});

test('el enlace: lleva a la página publicada, guarda el sorteo de una persona y no deja leer el nombre', () => {
  const d = L.normalizar({ titulo: 'Navidad en casa', presupuesto: '15 €', fecha: 'Nochebuena', nota: 'Algo hecho a mano', personas: ['Begoña', 'Íñigo', 'Zoe'] });
  const url = L.enlace(d, 'Begoña', 'Íñigo');
  assert.ok(url.startsWith(VISOR + '#t='));
  const t = url.slice(url.indexOf('#t=') + 3);
  assert.match(t, /^[A-Za-z0-9_-]+$/);
  for (const n of ['Begoña', 'Íñigo', 'Navidad']) assert.ok(!decodeURIComponent(t).includes(n), n);
  assert.deepEqual(L.descifrar(t), { de: 'Begoña', a: 'Íñigo', t: 'Navidad en casa', p: '15 €', f: 'Nochebuena', n: 'Algo hecho a mano' });
  assert.equal(L.descifrar('basura'), null);
});

test('el mensaje dice para quién es, pero no a quién le toca', () => {
  const d = L.normalizar({ titulo: 'Oficina', personas: ['Ana', 'Bruno', 'Carla'] });
  const m = L.mensaje(d, 'Ana', 'Carla');
  assert.ok(m.includes('Ana') && m.includes('«Oficina»') && m.includes(VISOR + '#t='));
  assert.ok(!m.replace(/#t=.*/, '').includes('Carla'));
  assert.equal(L.resumen({ presupuesto: '20 €', fecha: 'Viernes', nota: '' }), 'Presupuesto: 20 € · Entrega: Viernes');
});
