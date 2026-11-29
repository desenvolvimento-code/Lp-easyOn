# Componente Teal Treasury — configuração easyOn

O site comercial usa este componente por meio de `src/App.tsx`. Os exemplos `demo.tsx` e `demo-custom.tsx` carregam essa mesma configuração, em português. Na Fase 02, `src/theme.ts` liga a prop `palette` aos tokens monocromáticos de `src/theme.css`.

A documentação integral recebida com o template foi preservada em `docs/reference/template-README.md`. O código intacto está em `docs/reference/original-template.tsx`, acessível em `/referencia` apenas no servidor de desenvolvimento.

## Personalização

Use as props originais `brand`, `logo`, `nav`, `hero`, `benefits`, `features`, `coverage`, `pricing`, `faq`, `cta`, `operating`, `resources` e `footer`. As composições específicas do easyOn ficam fora deste arquivo.

Foram acrescentadas somente estas extensões:

| Prop | Finalidade |
| --- | --- |
| `product.dashboard` | Captura real dentro da moldura animada original do Hero. |
| `product.floatingCards` | Recortes reais dentro dos wrappers flutuantes originais. |
| `product.caption` | Identificação das capturas demonstrativas. |
| `features.items[].visual` | Conteúdo real nas camadas do palco e nas cenas inline mobile. |
| `coverage.visual` | Conteúdo contextual no container da antiga calculadora. |
| `resources.items[].visual` | Capturas reais nas capas existentes. |
| `nav.productsLabel` | Nome do menu em português. |
| `cta.href` | Link de acesso real, sem formulário simulado. |
| `operating.mark` | Ícone oficial no centro do dial animado. |
| `footer.legalLinks` / `footer.social` | Links válidos e ocultação de destinos sociais não fornecidos. |

A configuração easyOn usa `pricing.annual: null` para ocultar a comparação de custos e `faq.contact: ""` para não exibir um contato fictício. O bloco escuro passa a apresentar os públicos e a rotina de uso, sem preços.

## Animações e layout

O bloco original de `gsap.matchMedia()` e ScrollTrigger foi mantido. Os seletores de dispositivo, floats, palco, benefícios, números, CTA, dial e rodapé continuam os mesmos. O cleanup e o ResizeObserver originais também foram preservados.

O CSS incorporado em `TTL_CSS` continua responsável pelo layout; não é necessário Tailwind. `src/easyon.css` acomoda imagens e marca. `src/theme.css` cuida do acabamento visual, dos materiais e da navegação escura, preservando os breakpoints e seletores de animação. Não é preciso alterar o componente para evoluir o tema.

Leia o README da aplicação para execução, validação visual e limites dos módulos demonstrativos.
