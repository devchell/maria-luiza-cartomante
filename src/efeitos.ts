import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let suave: Lenis | null = null;

export const rolarPara = (y: number) => {
  if (suave) suave.scrollTo(y, { immediate: true });
  else scrollTo({ top: y, behavior: 'instant' });
};

/** Separa o texto em palavras para cada uma acender com a rolagem. */
function separar(el: Element) {
  const palavras = el.textContent!.trim().split(/\s+/);
  el.replaceChildren(
    ...palavras.flatMap((palavra, i) => {
      const span = document.createElement('span');
      span.textContent = palavra;
      return i ? [' ', span] : [span];
    }),
  );
  return [...el.children];
}

export function iniciarEfeitos() {
  const frases = [...document.querySelectorAll('[data-acende]')].map((el) => ({ el, palavras: separar(el) }));

  gsap.matchMedia().add(
    {
      largo: '(min-width: 1000px)',
      ponteiro: '(hover: hover) and (pointer: fine)',
      anima: '(prefers-reduced-motion: no-preference)',
    },
    (contexto) => {
      const { largo, ponteiro, anima } = contexto.conditions as Record<string, boolean>;
      if (!anima) return;
      const desfazer: (() => void)[] = [];

      if (largo && ponteiro) {
        const lenis = new Lenis({ anchors: true, lerp: 0.12 });
        const passo = (t: number) => lenis.raf(t * 1000);
        suave = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(passo);
        gsap.ticker.lagSmoothing(0);
        desfazer.push(() => {
          gsap.ticker.remove(passo);
          lenis.destroy();
          suave = null;
        });
      }

      // Hero: as três janelas se afastam como cartas abertas na mesa, e as fotos andam em outra velocidade.
      const hero = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } as const;
      const abre = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: hero });
      const leque = largo ? [-70, -16, 90, -5, 60, 7] : [-34, 4, 26, 5, 44, -4];
      abre
        .fromTo('.janela--vela', { y: 0, rotation: 0 }, { y: leque[0], rotation: leque[1] / (largo ? 5 : -1.4) }, 0)
        .fromTo('.janela--maos', { y: 0, rotation: 0 }, { y: leque[2], rotation: leque[3] / -2 }, 0)
        .fromTo('.janela--bola', { y: 0, rotation: 0 }, { y: leque[4], rotation: leque[5] / 2 }, 0)
        .fromTo('.janela img', { yPercent: -5 }, { yPercent: 7 }, 0)
        .fromTo('.chamada__linha:first-child', { x: 0 }, { x: largo ? -60 : -18 }, 0)
        .fromTo('.chamada__linha:last-child', { x: 0 }, { x: largo ? 110 : 9 }, 0);

      if (ponteiro) {
        const palco = document.querySelector<HTMLElement>('.palco')!;
        const seguir = gsap.utils
          .toArray<HTMLElement>('.janela img')
          .map((img, i) => ({ ir: gsap.quickTo(img, 'x', { duration: 0.9, ease: 'power3.out' }), peso: [-10, 14, -18][i] }));
        gsap.set('.janela img', { scale: 1.08 });
        const mexer = (e: PointerEvent) => {
          const meio = e.clientX / innerWidth - 0.5;
          for (const { ir, peso } of seguir) ir(meio * peso);
        };
        palco.addEventListener('pointermove', mexer, { passive: true });
        desfazer.push(() => palco.removeEventListener('pointermove', mexer));
      }

      // Título de cada seção: gruda no topo e diminui para dar espaço à leitura.
      for (const titulo of gsap.utils.toArray<HTMLElement>('.titulo')) {
        const secao = titulo.parentElement!;
        // Só gruda quando o efeito roda. Sem ele, o título grande cobriria a lista.
        gsap.set(titulo, { position: 'sticky' });
        const cola = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: secao,
            start: () => `top+=${parseFloat(getComputedStyle(secao).paddingTop)} top`,
            end: () => `+=${largo ? 180 : 90}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        cola
          .fromTo(titulo.querySelector('.titulo__texto'), { scale: 1 }, { scale: largo ? 0.42 : 0.58 }, 0)
          .fromTo(titulo.querySelector('.titulo__faixa'), { opacity: 0 }, { opacity: 1 }, 0);
        const total = titulo.querySelector('.titulo__total');
        if (total) cola.fromTo(total, { opacity: 0 }, { opacity: 1 }, 0);
      }

      // Quem eu sou: as frases acendem palavra por palavra.
      for (const { el, palavras } of frases) {
        // O set vem antes porque um fromTo com stagger só aplica o valor inicial à primeira palavra.
        gsap.set(palavras, { opacity: 0.3 });
        gsap.to(palavras, {
          opacity: 1,
          ease: 'none',
          stagger: 0.6,
          scrollTrigger: { trigger: el, start: 'top 86%', end: 'bottom 60%', scrub: 0.4 },
        });
      }
      // A foto da Maria Luiza é opcional: sem ela no HTML, não há o que animar.
      const moldura = document.querySelector('[data-moldura]');
      if (moldura) gsap.fromTo(
        moldura,
        { y: largo ? 90 : 30, rotation: 2.5 },
        { y: largo ? -40 : 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.sobre__corpo', start: 'top bottom', end: 'center center', scrub: 0.4 } },
      );

      // Entrada das demais partes.
      const itens = gsap.utils.toArray<HTMLElement>('[data-revela]');
      gsap.set(itens, { opacity: 0, y: 28 });
      ScrollTrigger.batch(itens, {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.07 }),
      });

      return () => desfazer.forEach((f) => f());
    },
  );

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
