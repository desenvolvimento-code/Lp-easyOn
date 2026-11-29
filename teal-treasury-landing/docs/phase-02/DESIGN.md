# Fase 02 — Monochrome Liquid Glass

## Direção implementada

Evolução visual da landing existente: base em preto e grafite, títulos brancos, textos secundários neutros, iluminação prateada discreta e aplicação seletiva de vidro. A referência criativa de 75% sólido / 25% translúcido foi usada como hierarquia, sem impor uma proporção matemática.

As seções de leitura, palco de funcionalidades, bloco de públicos, FAQ, CTA, cartão operacional, recursos e rodapé permanecem predominantemente sólidos. O vidro fica na navegação, dropdowns, moldura do dashboard, indicadores flutuantes, pequenos controles sobrepostos e botões secundários.

Referências consultadas:

- [Apple — macOS](https://www.apple.com/os/macos/): fundos escuros, hierarquia tipográfica e valorização de interfaces reais; página aberta no navegador e registrada em `before/reference-apple.png`.
- [ChatGPT — visão geral](https://chatgpt.com/pt-BR/overview/?openaicom_referred=true): conteúdo e navegação consultados por leitura web. A tentativa de renderização automatizada encontrou uma verificação do site; não foi contornada. O mockup fornecido pelo proprietário orientou o tratamento visual do menu.
- Estudo visual enviado pelo proprietário, usado como direção estética, preservando a composição real da landing.

## Paleta

| Função | Token | Valor |
| --- | --- | --- |
| Fundo principal | `--eo-bg` | `#080808` |
| Fundo secundário | `--eo-bg-secondary` | `#111111` |
| Superfície sólida | `--eo-surface` | `#1C1C1E` |
| Superfície elevada | `--eo-surface-elevated` | `#2C2C2E` |
| Superfície interativa | `--eo-surface-interactive` | `#353537` |
| Texto principal / botão primário | `--eo-text`, `--eo-primary` | `#F5F5F7` |
| Texto secundário | `--eo-text-secondary` | `#A1A1AA` |
| Texto terciário | `--eo-text-tertiary` | `#8E8E96` |
| Texto sobre vidro | `--eo-text-on-glass` | `#BCBCC5` |
| Prata | `--eo-silver` | `#DEDEE3` |
| Branco de destaque | `--eo-white` | `#FFFFFF` |

Os pequenos desvios entre canais RGB mantêm os cinzas neutros e confortáveis. Não há acentos teal, verdes, roxos, azuis ou neon na interface comercial. As cores presentes nas capturas do produto não foram alteradas.

## Tokens e materiais

Os valores de cor, bordas, iluminação, sombras, raios, duração, easing e intensidade de blur ficam em `src/theme.css`. `src/theme.ts` contém apenas o mapeamento para a API de paleta existente: os valores de cor não são duplicados em componentes.

| Variante reutilizável | Aplicação atual | Material |
| --- | --- | --- |
| `.glass-surface` | Moldura do produto | Reflexos internos, preenchimento escuro e borda translúcida; sem blur sobre a área grande da imagem. |
| `.glass-elevated` | Dropdown e menu mobile | Fundo escuro com 94% de opacidade, borda suave, sombra difusa e blur de 24px, reduzido para 16px no mobile. |
| `.glass-navigation` | Header | Vidro escuro com 76% de opacidade; passa a 90% durante o scroll. Blur de 22px, reduzido para 14px no mobile. |
| `.glass-button` | Botões secundários | Preenchimento branco a 6%, brilho interno, borda com contraste reforçado e blur de 8px. |
| `.glass-floating-card` | Indicadores e pequenos chips sobrepostos | Fundo grafite a 72%, borda iluminada e blur de 12px, reduzido para 8px no mobile. |

As classes podem ser reutilizadas dentro de `.easyon-landing`. Os seletores existentes do template recebem os mesmos materiais por grupos CSS, sem exigir alteração do seu JSX. `--glass-fill`, `--glass-blur` e `--glass-shadow` permitem variações locais.

O blur do header vive em uma camada `::before`, sem filtrar o container que contém os dropdowns. Isso evita que um ancestral com backdrop-filter restrinja a amostragem do menu: o conteúdo da página fica efetivamente desfocado atrás do painel, em vez de aparecer nítido através dele.

As bordas têm níveis de 9%, 16% e 28%; controles recebem 36% e 48% no hover. As sombras são pretas, com reflexos brancos discretos. Os estados não animam blur continuamente.

## Tratamento por seção

| Seção | Evolução visual |
| --- | --- |
| Header | Barra flutuante escura, borda arredondada, logo branco oficial e links neutros. Mantém sticky, progressão de scroll e os menus existentes. |
| Hero | Preto profundo, grade muito discreta, iluminação radial branca, moldura reflexiva e CTAs contrastantes. Mesmos textos, capturas e efeitos de perspectiva. |
| Benefícios | Fundo sólido e contraste entre texto, marcadores, números e regras. Mesma animação palavra a palavra e contagem. |
| Funcionalidades | Palco grafite sólido; cenas com fotografias de interface intactas. A cena do telefone usa iluminação neutra e pequenos chips de vidro. |
| Contexto / cobertura | Container sólido com bordas discretas e imagem de conciliação sem filtro. |
| Público / rotina | Bloco carvão com checks prateados e iluminação de fundo muito suave. Expansão preservada. |
| FAQ | Perguntas em branco e cinza com separadores neutros e foco visível. |
| CTA | Cartão de grafite sólido e luz prateada localizada; o movimento dos glows continua ligado ao ponteiro. |
| Cartão operacional | Superfície sólida, contorno suave e dial monocromático com ícone oficial intacto. |
| Recursos | Imagens reais nas mesmas capas, bases escuras e elevação original no hover. |
| Footer | Preto, logotipo branco oficial, links cinza e grande nome com acabamento neutro. Animação das letras preservada. |

## Preservação

- `components/teal-treasury-landing/teal-treasury-landing.tsx` permanece byte a byte idêntico à versão anterior à Fase 02, incluindo GSAP, ScrollTrigger e CSS base.
- Textos, links e elementos comerciais são comparados automaticamente com `before/manifest.json`.
- Os arquivos de screenshot e os três SVGs oficiais são verificados por SHA-256. Nenhum filtro monocromático é aplicado às imagens.
- O header e footer selecionam a versão branca oficial já existente. Apenas o fundo do favicon gerado passou de teal para preto; o desenho original do ícone permanece intacto.
- Nenhuma alteração foi feita no protótipo autenticado, no backend, na ordem das seções ou em integrações.

## Acessibilidade e desempenho

O fundo sólido é o padrão. `@supports` habilita transparência e `backdrop-filter` somente quando suportados; o prefixo `-webkit-` também está presente. A mesma folha foi testada em um fixture com o ramo de suporte desativado, verificando as cinco variantes opacas.

`prefers-reduced-transparency` e `prefers-contrast: more` removem o blur e utilizam fundos sólidos. `forced-colors` mantém superfícies e contornos com cores do sistema. O tratamento original de `prefers-reduced-motion` permanece ativo.

Não há backdrop-filter em seções inteiras, no palco, no CTA ou no cartão operacional. A moldura grande usa reflexos CSS sem blur. Não foram adicionadas bibliotecas nem manipuladores de movimento.

Os pares de texto testados variam de **5,07:1 a 18,39:1**, acima do mínimo AA de 4,5:1 para texto normal. O limite de vidro usa um fundo claro conservador para conferir legibilidade. Isso registra os pares testados, não constitui auditoria integral de acessibilidade do site ou das capturas do produto.

## Verificação e evidências

```bash
npm run build
npm run test:visual
npm run test:theme
```

Os testes podem usar a prévia de produção com `BASE_URL=http://127.0.0.1:4173`. Viewports: 1440×900, 820×1180, 390×844 e 320×740. Chrome cobre a validação completa; Edge cobre desktop, mobile, navegação, suporte ao vidro e troca de cenas. Firefox e WebKit não estão instalados neste ambiente; Safari nativo não está disponível no Windows.

- `before/`: capturas da Fase 01 antes da alteração, fontes de referência e manifesto de preservação.
- `after/`: capturas da nova versão, menus, foco, fallback e preferências de acessibilidade.
- `after/report.json`: verificações de layout, comportamento e preservação.
- `after/theme-report.json`: contrastes, materiais e resultados por navegador.
- `after/comparison-desktop.png`: comparação entre a Fase 01 e a Fase 02.
- `after/comparison-mobile.png`, `after/comparison-cta.png` e `after/comparison-features.png`: comparações complementares.

Resultado final no build de produção: **152 verificações de layout, comportamento e preservação + 31 verificações de tema**, todas aprovadas, com zero erros registrados. `npm run build` passou. As capturas de todos os tamanhos e dos menus foram revisadas visualmente após a conclusão das transições.

## Arquivos alterados

- `src/theme.css` e `src/theme.ts`: sistema visual novo, separado do componente base.
- `src/App.tsx`: importação do tema, mapeamento de paleta e seleção do SVG branco oficial.
- `index.html` e `public/brand/favicon.svg`: cor de fundo do navegador/favicon.
- `scripts/validate.mjs`, `scripts/validate-theme.mjs`, `package.json`: validações e comando de teste de tema.
- READMEs da raiz, aplicação e componente; este relatório e evidências visuais.

Os servidores locais de desenvolvimento e produção permitem revisar o resultado sem publicar: http://127.0.0.1:5173 e http://127.0.0.1:4173. Nenhum deploy foi realizado.
