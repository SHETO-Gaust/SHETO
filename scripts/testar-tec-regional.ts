/**
 * Regra de escopo do Tecnico Regional (src/lib/tec-regional.ts).
 *
 *   npx tsx scripts/testar-tec-regional.ts
 *
 * O repositorio nao tem suite de testes: este script e a prova da regra que
 * decide em quais escolas um Tecnico Regional pode entrar.
 */
import assert from 'node:assert/strict';
import { escolaNoEscopoRegional, normalizarRegionais } from '../src/lib/tec-regional';

assert.equal(escolaNoEscopoRegional(['PALMAS'], 'PALMAS'), true);
assert.equal(escolaNoEscopoRegional(['PALMAS'], ' palmas '), true, 'ignora espaco e caixa');
assert.equal(escolaNoEscopoRegional([' Palmas'], 'PALMAS'), true, 'ignora espaco e caixa na lista');
assert.equal(escolaNoEscopoRegional(['PALMAS', 'GURUPI'], 'GURUPI'), true);
assert.equal(escolaNoEscopoRegional(['PALMAS'], 'GURUPI'), false);
assert.equal(escolaNoEscopoRegional([], 'PALMAS'), false, 'lista vazia nao libera nada');
assert.equal(escolaNoEscopoRegional(null, 'PALMAS'), false);
assert.equal(escolaNoEscopoRegional(undefined, 'PALMAS'), false);
assert.equal(escolaNoEscopoRegional(['PALMAS'], null), false, 'escola sem regional fica de fora');
assert.equal(escolaNoEscopoRegional(['PALMAS'], ''), false);
assert.equal(escolaNoEscopoRegional([''], ''), false, 'vazio nunca casa com vazio');

assert.deepEqual(normalizarRegionais([' PALMAS ', 'palmas', '', 'GURUPI', null as unknown as string]), ['PALMAS', 'GURUPI']);
assert.deepEqual(normalizarRegionais(undefined), []);

console.log('ok');
