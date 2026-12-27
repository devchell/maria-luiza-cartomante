# Brief: Maria Luiza, Cartomante

Atualizado em 2026-12-27. Tipo: projeto de cliente.

## Objetivo

Landing page com foco total no CTA do WhatsApp. A prioridade é o celular. O desktop também recebe layout próprio.

## Contato

- WhatsApp: (31) 8020-0549, sem o 9. O usuário confirmou em 27/12/2026. O folheto traz o 9 (diferença não explicada). Link: `https://wa.me/553180200549`.
- PENDENTE: teste do link em um celular.
- Instagram: @vamennmari.
- Pagamento: somente Pix.

## Valores

O usuário enviou a tabela normal em 27/12/2026. A promoção de ano novo vale até 20/01/2027.

| Item da promoção | Promoção | Preço normal de 5 | Desconto no site |
| --- | --- | --- | --- |
| 5 perguntas de sim ou não | R$ 5,00 | R$ 10,00 | 50% |
| 5 perguntas objetivas | R$ 10,00 | R$ 10,00 | Nenhum |
| 5 perguntas explicativas | R$ 14,00 | R$ 15,00 | 6% |
| Roda do ano 2027 | R$ 17,00 | Não informado | Nenhum |

| Tabela normal | Preço |
| --- | --- |
| 1 pergunta de sim ou não | R$ 2,00 |
| 3 perguntas objetivas | R$ 6,00 |
| 3 perguntas explicativas | R$ 9,00 |
| Foco no amor | R$ 10,00 |

- O cálculo usa o preço por pergunta da tabela normal, vezes 5. Ele trata "tiragem" como "pergunta".
- As objetivas custam o mesmo na promoção e na tabela normal. Por isso, o site não mostra desconto nelas (decisão de 27/12/2026).
- PENDENTE: o preço do Foco no amor. O usuário escreveu R$ 10,00. O folheto "Mesa aberta" mostra R$ 4,00. O site usa R$ 10,00.
- PENDENTE: o que a Roda do ano inclui.
- O site não mostra desconto falso. O Código de Defesa do Consumidor proíbe propaganda enganosa (artigo 37).

## Seções

1. **Hero:** ocupa 100% da tela. Tem apresentação curta, imagem, hover em partes e parallax no fundo.
2. **Quem eu sou:** história e trabalho de Maria Luiza.
3. **Valores:** a pessoa escolhe serviços e quantidade. A página mostra o total.
4. **Formulário:** "Como posso te chamar?". O botão do WhatsApp aparece depois do nome.
   - Com itens: a mensagem leva itens, quantidades e total.
   - Sem itens: a mensagem é um texto pronto e bem escrito.

## Design escolhido

Em 2026-12-27 o cliente escolheu o design C, "Tiragem". Arquivos: `docs/design/C-tiragem-celular.png` e `docs/design/C-tiragem-computador.png`. Créditos das fotos: `docs/design/creditos.md`.

## Efeitos

- Scrollytelling na página toda (efeito principal).
- Fundo animado e interativo, contínuo, sem blocos de cor por seção.
- Scroll Reveal, Smooth Scroll, parallax no hero.
- Subtítulo de cada seção fixo durante a rolagem (sticky).
- Indicador de rolagem: estrela sobre linha em onda senoidal vertical. A barra original fica oculta. A rolagem nativa continua.
- Com `prefers-reduced-motion`, os efeitos desligam.

## Fora por agora

- Provas reais e o carrossel delas. Entram depois, com autorização escrita e recorte só do elogio.
- Giro de cartas (removido a pedido do usuário).
- Scroll horizontal: dependia do carrossel. Volta com ele.
- Login, pagamento, agenda, banco de dados e painel.

## Regras

- Paletas: pasta `Paleta_cores`. Referências: pasta `Referências`.
- `Referemcia_assets` tem prévias de banco de imagem. Use só como inspiração. Desenhe os SVGs.
- Fotos: Unsplash e Pexels. Nunca use uma modelo como se fosse Maria Luiza.
- Ícones: Font Awesome, versão grátis.
- Buscas com {Cartomante} e {Fortune Teller}.
- Não publique `prova_real` no site nem em repositório.

## Publicação

- Código: repositório privado no GitHub.
- Site: Cloudflare Pages, plano grátis, em <https://mlcartomante.pages.dev>.
- Passos: veja o [README](../../README.md).

## Dados pendentes

- Foto e história da Maria Luiza. O usuário envia depois.
- Tempo de prática e baralhos.
- Formato do atendimento e prazo de resposta.
- Política de privacidade e termos.
