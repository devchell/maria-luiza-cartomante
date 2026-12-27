# Maria Luiza, Cartomante

Este projeto é uma landing page. A página leva o visitante ao WhatsApp da Maria Luiza.

- Site: <https://mlcartomante.pages.dev>
- WhatsApp: (31) 8020-0549, sem o 9.
- Instagram: @vamennmari.
- Decisões e pendências: [docs/dev/brief.md](docs/dev/brief.md).
- Créditos das fotos: [docs/design/creditos.md](docs/design/creditos.md).

## Tecnologia

| Parte | Ferramenta |
| --- | --- |
| Build | Vite 8 e TypeScript 7 |
| Animação | GSAP com ScrollTrigger |
| Rolagem suave | Lenis, só no computador |
| Fontes | Grenze Gotisch e Hanken Grotesk, locais |
| Hospedagem | Cloudflare Pages, plano grátis |

A página não tem servidor, banco de dados nem cookies. O nome digitado vai só para a mensagem do WhatsApp.

## Como rodar

Instale o Node 24 ou mais novo. Depois, rode os comandos na pasta do projeto.

1. Instale as dependências: `npm install`
2. Abra o site local: `npm run dev`
3. Rode os testes: `npm test`
4. Gere a versão final: `npm run build`
5. Veja a versão final: `npm run preview`

O build grava os arquivos em `dist/`.

## Como publicar

O envio ao GitHub não publica o site. Publique com estes passos:

1. Rode `npm test`.
2. Rode `npm run build`.
3. Rode `npx wrangler login`, se for o primeiro uso.
4. Rode `npx wrangler pages deploy dist --project-name mlcartomante --branch main`.
5. Abra o site e confira a mudança.

## Como mudar o conteúdo

O arquivo `index.html` guarda nomes, preços, datas e telefone. O código TypeScript só lê esses dados.

### Mudar um preço

1. Abra `index.html`.
2. Procure o nome da leitura.
3. Mude o atributo `value` e o texto do elemento `leitura__preco`.
4. Mude o preço riscado e o desconto em `leitura__normal`, se existirem.
5. Mude o campo `price` da mesma leitura no bloco `application/ld+json`.
6. Rode `npm test`. O teste acusa um preço diferente entre os dois lugares.

### Mudar a data da promoção

1. Mude o atributo `datetime` e o texto do elemento `time`.
2. Mude `priceValidUntil` em cada oferta do bloco `application/ld+json`.
3. Rode `npm test`.

### Mudar o telefone

1. Troque `553180200549` em todos os links `wa.me`.
2. Troque `(31) 8020-0549` nos textos.
3. Troque o campo `telephone` no bloco `application/ld+json`.
4. Abra o link em um celular e confirme a conversa.

### Pôr a foto e a história

A seção "Quem eu sou" espera a foto e a história da Maria Luiza.

1. Salve a foto em `public/fotos/`.
2. Ponha a foto depois do elemento `sobre__frase`:

   ```html
   <div class="sobre__foto" data-moldura>
     <img src="/fotos/maria-luiza.webp" width="960" height="1200" alt="Maria Luiza" loading="lazy" />
   </div>
   ```

3. Ponha a história depois do elemento `sobre__como`:

   ```html
   <p class="sobre__historia" data-revela>Texto da história.</p>
   ```

4. Ajuste `width` e `height` para o tamanho real da foto.
5. Confira a seção no celular e no computador.

## O que muda no fim da promoção

A promoção vale até 20/01/2027. No dia seguinte, a página troca a tabela sem ajuda:

- Cada leitura passa para o nome em `data-depois-nome` e o preço em `data-depois-preco`.
- Uma leitura sem esses atributos sai da lista. Hoje, isso ocorre com a Roda do ano 2027.
- O aviso da promoção, os descontos e a nota somem.

Depois dessa data, ponha os preços normais também no HTML e no bloco `application/ld+json`. O Google lê esse bloco.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Textos, preços e dados para o Google |
| `src/estilo.css` | Aparência |
| `src/principal.ts` | Início do código |
| `src/pedido.ts` | Quantidades, total e botão do WhatsApp |
| `src/mensagem.ts` | Texto da mensagem e regra da data |
| `src/efeitos.ts` | Efeitos de rolagem |
| `src/fundo.ts` | Fundo animado |
| `src/trilho.ts` | Estrela que mostra a rolagem |
| `src/*.test.ts` | Testes |
| `public/` | Fotos, ícones, `robots.txt`, `sitemap.xml` e página 404 |

## SEO

- A página tem título, descrição, endereço canônico e imagem de compartilhamento.
- O bloco `application/ld+json` descreve a pessoa, o serviço e as ofertas.
- Mude `lastmod` em `public/sitemap.xml` quando o conteúdo mudar.
- Para entrar no Google mais cedo, cadastre o site no Google Search Console.

## Privacidade

- Não ponha a pasta `prova_real/` no repositório nem no site. Ela tem conversas privadas.
- Não ponha a pasta `Referemcia_assets/` no repositório. Ela tem imagens com marca d'água.
- O `.gitignore` já bloqueia essas pastas e o arquivo `.env`.
