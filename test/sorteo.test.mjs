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
const L = new Function(`${bloque}\n${logica}\nreturn { SORTEO, MIN, MAX, LARGO, DESEO, VISOR, boleto, visor, deFormulario, aFormulario, normalizar, puede, sortear, cifrar, descifrar, enlace, mensaje, resumen };`)();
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
  assert.deepEqual(L.descifrar(t), { de: 'Begoña', a: 'Íñigo', t: 'Navidad en casa', p: '15 €', f: 'Nochebuena', n: 'Algo hecho a mano', d: '' });
  assert.equal(L.descifrar('basura'), null);
});

test('el mensaje dice para quién es, pero no a quién le toca', () => {
  const d = L.normalizar({ titulo: 'Oficina', personas: ['Ana', 'Bruno', 'Carla'] });
  const m = L.mensaje(d, 'Ana', 'Carla');
  assert.ok(m.includes('Ana') && m.includes('«Oficina»') && m.includes(VISOR + '#t='));
  assert.ok(!m.replace(/#t=.*/, '').includes('Carla'));
  assert.equal(L.resumen({ presupuesto: '20 €', fecha: 'Viernes', nota: '' }), 'Presupuesto: 20 € · Entrega: Viernes');
});

test('deseos: solo de quien participa, recortados, y cada uno solo en el enlace de quien le regala', () => {
  const d = L.normalizar({ titulo: 'Casa', personas: ['Ana', 'Bruno', 'Carla'], deseos: { ana: ' Libros de cocina ', Bruno: '', Zoe: 'No participa', Carla: 'x'.repeat(500) } });
  assert.deepEqual(Object.keys(d.deseos).sort(), ['Ana', 'Carla']);
  assert.equal(d.deseos.Ana, 'Libros de cocina');
  assert.equal(d.deseos.Carla.length, L.DESEO);
  const par = L.sortear(d.personas, d.noPuede, semilla(7));
  for (const de of d.personas) {
    const b = L.boleto(d, de, par[de]);
    assert.equal(b.d, d.deseos[par[de]] || '', `${de} ve los deseos de ${par[de]}`);
    const otros = d.personas.filter((p) => p !== par[de] && d.deseos[p]);
    for (const o of otros) assert.ok(!JSON.stringify(b).includes(d.deseos[o]), `${de} no ve los de ${o}`);
    assert.deepEqual(L.descifrar(L.enlace(d, de, par[de]).split('#t=')[1]), b);
  }
  assert.deepEqual(L.normalizar({ personas: ['A', 'B', 'C'] }).deseos, {});
});

test('el ejemplo trae deseos y la página los enseña como texto', () => {
  assert.ok(Object.keys(L.normalizar(L.SORTEO).deseos).length > 0);
  assert.ok(script.includes("$('deseos').textContent ="));
});

test('formulario: nombres por línea o con comas, parejas con «y» o coma, deseos de varias líneas', () => {
  const f = { titulo: 'Casa', presupuesto: '15 €', fecha: 'Nochebuena', nota: '', personas: 'Ana-María\nBruno, Carla\n\n Dani ',
    noPuede: 'Ana-María y Bruno\nCarla, Dani\nsolo una', deseos: 'Ana-María: Libros\nde cocina\nDani: Talla M' };
  const d = L.normalizar(L.deFormulario(f));
  assert.deepEqual(d.personas, ['Ana-María', 'Bruno', 'Carla', 'Dani']);
  assert.deepEqual(d.noPuede, [['Ana-María', 'Bruno'], ['Carla', 'Dani']]);
  assert.deepEqual(d.deseos, { 'Ana-María': 'Libros de cocina', Dani: 'Talla M' });
});

test('formulario: el ejemplo va y vuelve sin perder nada', () => {
  const d = L.normalizar(L.SORTEO);
  const vuelta = L.normalizar(L.deFormulario(L.aFormulario(d)));
  for (const k of ['titulo', 'presupuesto', 'fecha', 'nota', 'personas', 'noPuede', 'deseos']) assert.deepEqual(vuelta[k], d[k], k);
});

test('los enlaces abren la página desde la que se hizo el sorteo, o la de Cardan School si es un archivo', () => {
  assert.equal(L.visor({ protocol: 'https:', origin: 'https://maribelfg.github.io', pathname: '/tu-amigo-invisible/sorteo.html' }), 'https://maribelfg.github.io/tu-amigo-invisible/sorteo.html');
  assert.equal(L.visor({ protocol: 'file:', origin: 'null', pathname: '/Users/x/sorteo.html' }), VISOR);
  assert.equal(L.visor(undefined), VISOR);
  const d = L.normalizar({ titulo: 'T', personas: ['A', 'B', 'C'] });
  assert.ok(L.enlace(d, 'A', 'B', 'https://otra.dir/s.html').startsWith('https://otra.dir/s.html#t='));
});

test('«Listo, devuelvo el móvil» quita el enlace de la dirección y vuelve a la lista', () => {
  const i = script.indexOf("$('devolver').addEventListener");
  const h = script.slice(i, script.indexOf('\n', i));
  assert.ok(h.includes('history.replaceState(null, \'\', location.pathname + location.search)') && h.includes('location.reload()'));
});
