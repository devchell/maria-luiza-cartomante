import { emReais, limparNome, linkWhatsApp, montarMensagem, nomeServe, promocaoVale, somar, type Escolha } from './mensagem.ts';

const MAXIMO = 20;
const pega = <T extends Element>(seletor: string, raiz: ParentNode = document) => {
  const el = raiz.querySelector<T>(seletor);
  if (!el) throw new Error(`Falta o elemento ${seletor}`);
  return el;
};

/** Depois da promoção, cada leitura passa para o nome e o preço normais. Sem preço normal, a leitura sai da lista. */
function tabelaNormal() {
  pega('#nota').remove();
  for (const linha of document.querySelectorAll<HTMLElement>('[data-leitura]')) {
    const { depoisNome, depoisPreco } = linha.dataset;
    if (!depoisNome || !depoisPreco) {
      linha.remove();
      continue;
    }
    const nome = pega('.leitura__nome', linha);
    const antigo = nome.textContent!.trim();
    const preco = pega<HTMLDataElement>('.leitura__preco', linha);
    nome.textContent = depoisNome;
    preco.value = depoisPreco;
    preco.textContent = emReais(Number(depoisPreco));
    linha.querySelector('.leitura__normal')?.remove();
    for (const el of linha.querySelectorAll('[aria-label]')) {
      el.setAttribute('aria-label', el.getAttribute('aria-label')!.replace(antigo, depoisNome));
    }
  }
}

/** Nome, preço, validade e telefone moram no index.html. Este arquivo só lê. */
export function iniciarPedido() {
  const promo = pega('#promo');
  const campo = pega<HTMLInputElement>('#nome');
  const botao = pega<HTMLAnchorElement>('#whatsapp');
  const ajuda = pega<HTMLElement>('#ajuda');
  const aviso = pega('#aviso');
  const totalTopo = pega<HTMLElement>('#total-topo');
  const base = botao.href;
  let relogio = 0;

  const avisar = (texto: string) => {
    clearTimeout(relogio);
    relogio = window.setTimeout(() => (aviso.textContent = texto), 500);
  };

  if (!promocaoVale(pega<HTMLTimeElement>('time', promo).dateTime)) {
    promo.textContent = 'Pagamento só por Pix.';
    tabelaNormal();
  }

  const linhas = [...document.querySelectorAll<HTMLElement>('[data-leitura]')].map((linha) => {
    const escolha: Escolha = {
      nome: pega('.leitura__nome', linha).textContent!.trim(),
      preco: Number(pega<HTMLDataElement>('.leitura__preco', linha).value),
      quantidade: 0,
    };
    return { linha, escolha };
  });

  const desenhar = () => {
    const escolhas = linhas.map((l) => l.escolha);
    const quantas = escolhas.reduce((t, e) => t + e.quantidade, 0);
    const total = emReais(somar(escolhas));
    const nome = limparNome(campo.value);
    const mensagem = montarMensagem(nome, escolhas);
    const pronto = nomeServe(nome);

    pega('#total').textContent = total;
    pega('#total-rotulo').textContent =
      quantas === 0 ? 'Total' : `Total de ${quantas} ${quantas === 1 ? 'leitura' : 'leituras'}, por Pix`;
    pega<HTMLElement>('#vazio').hidden = quantas > 0;
    totalTopo.textContent = total;
    totalTopo.hidden = quantas === 0;

    botao.href = linkWhatsApp(base, mensagem);
    if (pronto && botao.hidden) avisar('O botão Chamar no WhatsApp apareceu logo abaixo.');
    botao.hidden = !pronto;
    ajuda.hidden = pronto;
    return { total, quantas };
  };

  for (const { linha, escolha } of linhas) {
    const numero = pega('[data-numero]', linha);
    const [menos, mais] = [...linha.querySelectorAll<HTMLButtonElement>('[data-passo]')];
    linha.addEventListener('click', (evento) => {
      const alvo = (evento.target as Element).closest<HTMLElement>('[data-passo]');
      if (!alvo) return;
      const nova = Math.min(MAXIMO, Math.max(0, escolha.quantidade + Number(alvo.dataset.passo)));
      if (nova === escolha.quantidade) return;
      escolha.quantidade = nova;
      numero.textContent = String(nova);
      menos.setAttribute('aria-disabled', String(nova === 0));
      mais.setAttribute('aria-disabled', String(nova === MAXIMO));
      linha.classList.toggle('leitura--escolhida', nova > 0);
      const { total } = desenhar();
      avisar(`${escolha.nome}: ${nova}. Total: ${total}.`);
    });
  }

  campo.addEventListener('input', desenhar);
  pega<HTMLFormElement>('#formulario').addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (botao.hidden) campo.focus();
    else botao.focus();
  });
  desenhar();
}
