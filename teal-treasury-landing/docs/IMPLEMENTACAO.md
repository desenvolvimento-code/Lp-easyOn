# Implementação do EasyOn

## Base preservada

Referência: Teal Treasury Landing, documentação fornecida, código original e demonstração https://kedhar-components.pages.dev/#teal-treasury-landing. O template foi executado e capturado antes de qualquer alteração em seu componente. A cópia intacta está em `reference/original-template.tsx`.

A paleta original, CSS do template, tipografia, breakpoints, containers, botões e o bloco de animações GSAP/ScrollTrigger foram preservados. O Hero conserva moldura, sombras, perspectiva e wrappers flutuantes. As funcionalidades conservam palco sticky, camadas com transições e versões inline abaixo de 900px. Os efeitos de benefícios, números, CTA, dial e letras do rodapé continuam ativos.

## Produto explorado

Acesso autenticado a https://easyon-painel.vercel.app/painel, em modo **Dados ilustrativos**. A exploração ficou nesse modo e usou somente navegação e abertura de controles de leitura. A personalização foi aberta para inspeção e cancelada sem salvar. O Ask easyOn foi aberto, sem envio de perguntas. Nenhuma função de envio, emissão, movimentação, exclusão ou alteração de dados foi acionada.

| Área | Telas examinadas | Evidência e uso comercial |
| --- | --- | --- |
| CMS | Vendas, Pedidos, Devoluções | Valor e evolução dos pedidos, ticket médio, faturados, situações, pedidos recentes, devoluções. Indicadores e filtros sustentam a apresentação do painel; devoluções aparecem em simulação. |
| VTEX + Analytics | Performance, Origem, Mídia | Correspondência de pedidos por identificador, pendências, sessões, compras/receita GA4, origens, mídias e campanhas. Interfaces verificadas em demonstração; nenhuma integração real foi ativada ou testada. |
| CRO | Informações, Melhorias, Layout | Jornada, checkout, compra rápida, dispositivos e comparação de períodos. Melhorias apresenta hipóteses simuladas; Layout apresenta uma prévia fictícia. Não se promete execução de testes ou alteração de loja. |
| CRM | Clientes, Vendas, Segmentação, E-mail Marketing, WhatsApp | Telas explicitamente demonstrativas, com contatos fictícios e sem envios. Não se promete CRM operacional nem integração de mensageria. |
| ERP | Produto, NF, Estoque, Completo | Catálogo, documentos e saldos explicitamente simulados. Sem integração fiscal, emissão ou movimentação verificada. Não se anuncia ERP operacional. |
| Ask easyOn | Abertura do assistente | Modo de demonstração com cinco tipos de pergunta. Não utilizado como promessa de IA operacional. |
| Personalização | Organizar visão geral | Interface para mover, fixar e escolher quadros, com salvamento local por conta/navegador. Inspecionada sem salvar. |

O público inferido pelas funcionalidades é formado por gestores e equipes de e-commerce, operação e marketing, especialmente em cenários que analisam pedidos VTEX e dados GA4. Essa é uma inferência de posicionamento, não uma afirmação sobre clientes existentes.

## Capturas

Capturas desktop em viewport 1440×900 e densidade 2×, salvo a primeira captura de devoluções em 1×. Foram obtidas também interfaces mobile em 390×844 e recortes responsivos em tablet. Imagens convertidas em WebP, qualidade 88–90, sem barras do navegador, credenciais ou dados de compradores reais. Todos os dados capturados pertencem à demonstração identificada pelo próprio produto.

Em `public/images/easyon/`:

- `dashboard.webp`, `dashboard-mobile.webp`: painel principal.
- `pedidos.webp`, `devolucoes.webp`: operação e situações.
- `analytics-performance.webp`, `analytics-origem.webp`, `analytics-mobile.webp`: conciliação, origens e tela responsiva.
- `cro-jornada.webp`, `cro-melhorias.webp`: análise e hipóteses demonstrativas.
- `crm-clientes.webp`, `erp-estoque.webp`: registro das áreas demonstrativas, sem promoção como funcionalidades operacionais.
- `details/pedidos-faturados.webp`, `ticket-medio.webp`, `pedidos-situacao.webp`: recortes reais de indicadores.
- `details/conciliacao.webp`, `funil-compra.webp`, `funil-tablet.webp`, `funil-mobile.webp`, `checkout-dispositivo.webp`: recortes de análise. A cena da landing usa `funil-tablet.webp`, cuja composição mostra todas as etapas sem sobreposição do assistente.

Nenhuma interface foi gerada artificialmente. As capturas não permitem interagir com o produto na landing e não dependem de sessão autenticada.

## Seções adaptadas

| Seção original | Versão EasyOn | Alteração necessária |
| --- | --- | --- |
| Header | Marca oficial, Plataforma, Benefícios, Por dentro e acesso | Props, tradução de rótulos fixos e ajuste pequeno abaixo de 380px. |
| Hero | E-commerce, painel real e indicadores flutuantes | Slot `product` dentro dos wrappers animados existentes. |
| Benefits | Benefício contextual e contagens estruturais 1 painel / 2 fontes / 3 frentes | Props; sem quantidade de clientes, resultados ou métricas inventadas. |
| Features | Vendas; conciliação; jornada | `visual` opcional nos itens; cenas reais nos mesmos wrappers e transições. |
| Coverage | Vendas, pedidos, aquisição e conversão | Container e quatro itens mantidos; a calculadora bancária foi substituída por contexto e recorte real de conciliação via `visual`. |
| Pricing | Público e rotina de uso | Bloco escuro, checks e expansão mantidos; comparação removida pelo mecanismo existente `annual: null`. Nenhum preço. |
| FAQ | Produto, indicadores, acesso e limites demonstrativos | Props; contato fictício ocultado por `contact: ""`. |
| CTA | Acesso direto ao painel | `href` opcional mantém cartão, glows e animação; substitui o formulário sem integração por link real. |
| Operating | Visão conectada do e-commerce | Props; dial conserva animação e recebe o ícone oficial em seu centro. |
| Resources | Quatro visões reais do produto | Props e slot `visual`, com links para seções existentes. Sem artigos inventados. |
| Footer | Logo, navegação válida e nota sobre demonstração | Props para links finais e ocultação de redes sociais sem destino. Letras do nome continuam animadas. |

## Arquivos principais criados ou alterados

- Raiz: `.gitignore`, `README.md`.
- Execução: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/base.css`, `src/vite-env.d.ts`.
- Comercial: `src/App.tsx`, `src/easyon.css`.
- Template: `components/teal-treasury-landing/teal-treasury-landing.tsx`, `demo.tsx`, `demo-custom.tsx`, `README.md`.
- Materiais: `public/brand/`, `public/images/easyon/`, `docs/reference/`, `docs/validation/`.
- Verificação: `scripts/validate.mjs` e este relatório.

Os SVGs de marca em `../extra-material/` permanecem intactos. Não foi necessário Tailwind: o componente fornecido já contém todo o CSS em `TTL_CSS`. O alias `@/components/ui/teal-treasury-landing` está configurado para compatibilidade com o uso documentado.

## Validação

O build executa TypeScript e Vite. O teste visual executa a landing em contexto sem autenticação, bloqueando conexões externas, e registra verificações e capturas em `validation/report.json`. A comparação lado a lado está em `validation/comparison-desktop.png`. As capturas originais cobrem desktop, tablet e mobile.

O ambiente autenticado foi encerrado após as capturas; nenhum cookie ou arquivo de sessão foi salvo. A landing funciona de forma estática e independente do protótipo.

Resultado: **117 verificações passaram**, em quatro viewports, com **zero erros de console ou JavaScript**. `npm run build` concluiu com sucesso. A prévia de produção em `127.0.0.1:4173` respondeu HTTP 200, carregou o dashboard sem autenticação e não apresentou formulários. O clique em “Explore a plataforma” abriu a tela de autenticação real do EasyOn.

Uma comparação de conteúdo confirmou que o `TTL_CSS`, o bloco original de animações de scroll e os três SVGs fornecidos permanecem idênticos às respectivas referências. A varredura dos arquivos da aplicação, documentação, imagens e build não encontrou as credenciais usadas na exploração.

## Informações pendentes para publicação

- Canal comercial oficial para solicitar demonstração ou falar com a equipe.
- Preços e condições, caso devam ser divulgados.
- Escopo operacional e disponibilidade de CRM, ERP e demais módulos demonstrativos.
- Políticas, termos, identificação jurídica e links oficiais de redes sociais.
- Domínio do site, para URL canônica e imagens absolutas de compartilhamento.
- Resultados, depoimentos ou clientes, somente se forem fornecidos e autorizados para divulgação.

Essas ausências não impedem a prévia local: os CTAs disponíveis levam ao painel ou a seções reais desta página. Não foi realizado deploy público.
