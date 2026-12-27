export interface Escolha {
  nome: string;
  preco: number;
  quantidade: number;
}

const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** O Intl usa espaço rígido. Troco por espaço comum para a mensagem ficar igual em todo celular. */
export const emReais = (valor: number) => real.format(valor).replace(/\u00a0/g, ' ');

export const somar = (escolhas: Escolha[]) => escolhas.reduce((t, e) => t + e.preco * e.quantidade, 0);

export const limparNome = (bruto: string) =>
  Array.from(bruto.replace(/[\p{C}\s]+/gu, ' ').trim()).slice(0, 40).join('').trim();

export const nomeServe = (nome: string) => (nome.match(/\p{L}/gu) ?? []).length >= 2;

/** Os preços valem até o fim do dia informado, no horário de Brasília. */
export const promocaoVale = (ultimoDia: string, agora = new Date()) =>
  agora.getTime() < new Date(`${ultimoDia}T23:59:59.999-03:00`).getTime();

export function montarMensagem(nome: string, escolhas: Escolha[]): string {
  const oi = nomeServe(nome) ? `Oi, Maria Luiza! Meu nome é ${nome}.` : 'Oi, Maria Luiza!';
  const itens = escolhas.filter((e) => e.quantidade > 0);
  if (itens.length === 0) {
    return `${oi}\nVi seu site e quero saber mais sobre as leituras. Pode me explicar como funciona?`;
  }
  const linhas = itens.map((e) => `${e.quantidade}x ${e.nome} (${emReais(e.preco * e.quantidade)})`);
  return [oi, 'Quero fazer:', ...linhas, `Total: ${emReais(somar(itens))}`, 'Pode me passar a chave Pix?'].join('\n');
}

export const linkWhatsApp = (base: string, mensagem: string) => `${base}?text=${encodeURIComponent(mensagem)}`;
