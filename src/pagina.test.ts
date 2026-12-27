import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const numero = (texto: string) => Number(texto.replace('.', '').replace(',', '.'));
const itens = html.split('data-leitura ').slice(1).map((parte) => {
  const li = parte.split('</li>')[0];
  return {
    nome: li.match(/leitura__nome">([^<]+)/)![1],
    valor: Number(li.match(/leitura__preco" value="([^"]+)"/)![1]),
    texto: numero(li.match(/leitura__preco"[^>]*>R\$ ([\d.,]+)/)![1]),
    normal: li.match(/<s>R\$ ([\d.,]+)/)?.[1],
    desconto: li.match(/(\d+)% de desconto/)?.[1],
  };
});

test('o preço escrito é igual ao preço que entra na conta', () => {
  assert.equal(itens.length, 5);
  for (const item of itens) assert.equal(item.texto, item.valor, item.nome);
});

test('o desconto anunciado nunca passa do desconto real', () => {
  for (const item of itens) {
    assert.equal(Boolean(item.normal), Boolean(item.desconto), item.nome);
    if (!item.normal) continue;
    assert.equal(Number(item.desconto), Math.floor((1 - item.valor / numero(item.normal)) * 100), item.nome);
  }
});

test('os dados para o Google repetem os nomes e os preços da página', () => {
  const dados = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)![1]);
  const servico = dados['@graph'].find((d: { '@type': string }) => d['@type'] === 'Service');
  assert.deepEqual(
    servico.offers.map((o: { name: string; price: string }) => [o.name, Number(o.price)]),
    itens.map((i) => [i.nome, i.valor]),
  );
  const validade = html.match(/<time[^>]*datetime="([^"]+)"/)![1];
  for (const oferta of servico.offers) if (oferta.priceValidUntil) assert.equal(oferta.priceValidUntil, validade);
});
