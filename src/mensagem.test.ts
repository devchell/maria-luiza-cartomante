import assert from 'node:assert/strict';
import test from 'node:test';
import { limparNome, linkWhatsApp, montarMensagem, nomeServe, promocaoVale, somar } from './mensagem.ts';

const itens = [
  { nome: '5 perguntas explicativas', preco: 14, quantidade: 1 },
  { nome: 'Roda do ano 2027', preco: 17, quantidade: 2 },
  { nome: '5 perguntas objetivas', preco: 12, quantidade: 0 },
];

test('soma e lista só o que foi escolhido', () => {
  assert.equal(somar(itens), 48);
  assert.equal(
    montarMensagem('Ana', itens),
    'Oi, Maria Luiza! Meu nome é Ana.\nQuero fazer:\n1x 5 perguntas explicativas (R$ 14,00)\n2x Roda do ano 2027 (R$ 34,00)\nTotal: R$ 48,00\nPode me passar a chave Pix?',
  );
});

test('sem item, a mensagem pede explicação', () => {
  assert.match(montarMensagem('Ana', []), /Meu nome é Ana\.\nVi seu site/);
});

test('a promoção vale até o fim de 20/01/2027 em Brasília', () => {
  assert.equal(promocaoVale('2027-01-20', new Date('2027-01-20T23:30:00-03:00')), true);
  assert.equal(promocaoVale('2027-01-20', new Date('2027-01-21T00:00:01-03:00')), false);
});

test('limpa o nome e protege o link', () => {
  assert.equal(limparNome('  Ana \n\u202e Clara  '), 'Ana Clara');
  assert.equal(limparNome('a'.repeat(90)).length, 40);
  assert.equal(nomeServe('A'), false);
  assert.equal(nomeServe('12 !!'), false);
  assert.equal(nomeServe('Zé'), true);
  const url = new URL(linkWhatsApp('https://wa.me/553180200549', montarMensagem('Ana & Zé #1 ?x=1', itens)));
  assert.deepEqual([...url.searchParams.keys()], ['text']);
  assert.equal(url.hash, '');
  assert.match(url.searchParams.get('text')!, /Ana & Zé #1 \?x=1/);
});
