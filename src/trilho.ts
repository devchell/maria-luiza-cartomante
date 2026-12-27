/** Barra de rolagem em forma de estrela. O caminho começa apagado e acende até onde a estrela chegou. */
const FOLGA = 26;
const CENTRO = 12;
const desvio = (y: number) => CENTRO + 5 * Math.sin((y * Math.PI * 2) / 64);

export function iniciarTrilho(parado: MediaQueryList, rolarPara: (y: number) => void) {
  const trilho = document.querySelector<HTMLElement>('#trilho');
  const feita = document.querySelector<SVGElement>('#trilho-feita');
  const estrela = document.querySelector<SVGElement>('#trilho-estrela');
  if (!trilho || !feita || !estrela) return;
  let altura = 0;
  let marcado = false;

  const curso = () => document.documentElement.scrollHeight - innerHeight;
  const mover = () => {
    marcado = false;
    const p = Math.min(1, Math.max(0, scrollY / Math.max(1, curso())));
    const y = FOLGA + p * (altura - FOLGA * 2);
    const giro = parado.matches ? 0 : p * 360;
    feita.style.clipPath = `inset(0 0 ${altura - y}px 0)`;
    estrela.style.transform = `translate(${desvio(y)}px, ${y}px) rotate(${giro}deg)`;
  };
  const pedir = () => {
    if (marcado) return;
    marcado = true;
    requestAnimationFrame(mover);
  };

  new ResizeObserver(() => {
    altura = trilho.clientHeight;
    const fim = altura - FOLGA;
    let d = `M${desvio(FOLGA).toFixed(2)} ${FOLGA}`;
    for (let y = FOLGA + 4; y < fim; y += 4) d += `L${desvio(y).toFixed(2)} ${y}`;
    d += `L${desvio(fim).toFixed(2)} ${fim}`;
    for (const linha of trilho.querySelectorAll('.trilho__onda path')) linha.setAttribute('d', d);
    pedir();
  }).observe(trilho);
  new ResizeObserver(pedir).observe(document.body);
  addEventListener('scroll', pedir, { passive: true });

  const levar = (e: PointerEvent) => rolarPara(((e.clientY - FOLGA) / (altura - FOLGA * 2)) * curso());
  trilho.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    trilho.setPointerCapture(e.pointerId);
    levar(e);
  });
  trilho.addEventListener('pointermove', (e) => trilho.hasPointerCapture(e.pointerId) && levar(e));
}
