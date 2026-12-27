import { iniciarEfeitos, rolarPara } from './efeitos.ts';
import { iniciarFundo } from './fundo.ts';
import { iniciarPedido } from './pedido.ts';
import { iniciarTrilho } from './trilho.ts';

const parado = matchMedia('(prefers-reduced-motion: reduce)');

// O pedido vem primeiro: se um efeito falhar, a pessoa ainda consegue chamar no WhatsApp.
iniciarPedido();

for (const iniciar of [() => iniciarFundo(parado), iniciarEfeitos, () => iniciarTrilho(parado, rolarPara)]) {
  try {
    iniciar();
  } catch (erro) {
    console.error(erro);
  }
}

// Ao usar um link interno, o teclado e o leitor de tela continuam a partir da seção.
document.addEventListener('click', (evento) => {
  const link = (evento.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const alvo = link && document.querySelector<HTMLElement>(link.hash);
  if (!alvo) return;
  alvo.tabIndex = -1;
  alvo.focus({ preventScroll: true });
});
