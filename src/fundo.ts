/** Fundo único da página: luz de vela e linhas onduladas que reagem ao toque e ao ponteiro. */
export function iniciarFundo(parado: MediaQueryList) {
  const tela = document.querySelector<HTMLCanvasElement>('#fundo');
  const c = tela?.getContext('2d', { alpha: false });
  if (!tela || !c) return;

  const luz = document.createElement('canvas');
  luz.width = luz.height = 256;
  const l = luz.getContext('2d')!;
  const g = l.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#7a0a10a0');
  g.addColorStop(0.5, '#4a050a66');
  g.addColorStop(1, '#0e000000');
  l.fillStyle = g;
  l.fillRect(0, 0, 256, 256);

  const LADOS = [0.1, 0.95, 0, 0.9];
  const PASSO = 46;
  const ponto = { x: 0, y: 0, forca: 0, alvo: 0 };
  let largura = 0;
  let altura = 0;
  let quadro = 0;
  let ultimo = 0;
  let tempo = 0;

  const medir = () => {
    const novaLargura = tela.clientWidth;
    const novaAltura = tela.clientHeight;
    if (novaLargura === largura && novaAltura === altura) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    largura = novaLargura;
    altura = novaAltura;
    tela.width = Math.round(largura * dpr);
    tela.height = Math.round(altura * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const desenhar = () => {
    const rolagem = scrollY;
    c.fillStyle = '#0e0000';
    c.fillRect(0, 0, largura, altura);

    const raio = Math.max(420, largura * 0.62);
    const topoLuz = rolagem * 0.85;
    const primeira = Math.max(0, Math.floor((topoLuz - raio - 260) / 800));
    for (let i = primeira; 260 + i * 800 - raio < topoLuz + altura; i++) {
      const x = LADOS[i % 4] * largura + Math.sin(tempo * 0.35 + i * 2) * 46;
      const y = 260 + i * 800 - topoLuz + Math.cos(tempo * 0.28 + i) * 34;
      c.globalAlpha = 0.88 + Math.sin(tempo * 1.3 + i * 1.7) * 0.12;
      c.drawImage(luz, x - raio, y - raio, raio * 2, raio * 2);
    }
    c.globalAlpha = 1;

    const onda = (Math.PI * 2) / (largura * (largura < 1000 ? 1.4 : 0.9));
    const trecho = largura < 1000 ? 13 : 22;
    c.strokeStyle = '#f8d79417';
    c.lineWidth = 1;
    c.beginPath();
    for (let k = Math.floor(rolagem / PASSO) - 2; k * PASSO < rolagem + altura + 60; k++) {
      const base = k * PASSO - rolagem;
      const amplitude = 26 + 16 * Math.sin(k * 0.35);
      const fase = k * 0.16 + tempo * 0.22;
      for (let x = 0; x <= largura + trecho; x += trecho) {
        let y = base + amplitude * Math.sin(x * onda + fase);
        if (ponto.forca > 0.01) {
          const dx = x - ponto.x;
          const dy = y - ponto.y;
          const peso = Math.exp(-(dx * dx + dy * dy) / 16000);
          y += Math.sign(dy || 1) * peso * 30 * ponto.forca;
        }
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
    }
    c.stroke();
  };

  const girar = (agora: number) => {
    quadro = requestAnimationFrame(girar);
    const passou = agora - ultimo;
    if (passou < 30) return; // cerca de 30 quadros por segundo bastam para um movimento lento
    ultimo = agora;
    tempo += Math.min(passou, 100) / 1000;
    ponto.forca += (ponto.alvo - ponto.forca) * 0.09;
    desenhar();
  };

  const ligar = () => {
    cancelAnimationFrame(quadro);
    medir();
    desenhar();
    if (!parado.matches && !document.hidden) quadro = requestAnimationFrame(girar);
  };

  new ResizeObserver(() => {
    medir();
    desenhar();
  }).observe(tela);
  addEventListener('scroll', () => parado.matches && desenhar(), { passive: true });
  addEventListener(
    'pointermove',
    (e) => {
      if (parado.matches) return;
      ponto.x = e.clientX;
      ponto.y = e.clientY;
      ponto.alvo = 1;
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      if (parado.matches) return;
      ponto.x = e.clientX;
      ponto.y = e.clientY;
      ponto.alvo = 1;
      ponto.forca = Math.max(ponto.forca, 0.5);
    },
    { passive: true },
  );
  const soltar = () => (ponto.alvo = 0);
  for (const tipo of ['pointerup', 'pointercancel']) addEventListener(tipo, (e) => (e as PointerEvent).pointerType !== 'mouse' && soltar(), { passive: true });
  document.documentElement.addEventListener('pointerleave', soltar);
  document.addEventListener('visibilitychange', ligar);
  parado.addEventListener('change', ligar);
  ligar();
}
