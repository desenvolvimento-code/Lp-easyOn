# easyOn — landing page comercial

Adaptação do **Teal Treasury Landing** fornecido no projeto. React, TypeScript, Vite, GSAP e ScrollTrigger. A Fase 02 aplica o tema **Monochrome Liquid Glass**, conservando tipografia do sistema, containers, moldura, perspectiva, palco de funcionalidades, navegação, conteúdo e animações do template adaptado.

## Executar localmente

Requer Node.js 20.19+ ou 22.12+ e npm. A partir desta pasta:

```bash
npm install
npm run dev -- --port 5173
```

- Landing: **http://127.0.0.1:5173/**
- Template original, somente em desenvolvimento: **http://127.0.0.1:5173/referencia**

```bash
npm run build
npm run preview -- --port 4173
```

O build estático fica em `dist/`; a prévia de produção fica em http://127.0.0.1:4173. A rota de referência não é incluída como aplicação no build de produção. Não há dependência de autenticação nem de serviços externos para renderizar a landing.

## Conteúdo e personalização

- `src/App.tsx`: configuração comercial em português, links e composições com capturas reais, passados pelas props do template.
- `src/easyon.css`: acomodações das imagens e do logotipo oficial.
- `src/easyon-mobile.css`: ajustes da landing para celulares e tablets até 900 px.
- `src/EasyOnChat.tsx`: prévia do chat com perguntas e histórico em memória.
- `src/theme.css`: tokens monocromáticos, cinco materiais de vidro, tratamento de cada seção e fallbacks de acessibilidade.
- `src/theme.ts`: ligação dos tokens CSS com a prop `palette` do template, sem duplicar valores de cor.
- `components/teal-treasury-landing/teal-treasury-landing.tsx`: componente original com extensões pontuais para receber imagens e links reais.
- `components/teal-treasury-landing/demo.tsx` e `demo-custom.tsx`: exibem a configuração easyOn.
- `public/brand/`: cópias dos três SVGs fornecidos em `../extra-material/`, sem alterar suas cores ou proporções. A landing usa a versão branca oficial; o favicon mantém o ícone branco original com fundo preto.
- `public/images/easyon/`: capturas WebP reais do protótipo, incluindo versões mobile e recortes de indicadores.
- `index.html`: idioma, título, descrição, favicon e metadados de compartilhamento.

Todos os botões de acesso usam https://easyon-painel.vercel.app/auth. O formulário do chat funciona localmente e sinaliza o estado de desenvolvimento.

## Exploração e limites comerciais

Veja [`docs/IMPLEMENTACAO.md`](docs/IMPLEMENTACAO.md) para o inventário de módulos, capturas, mudanças necessárias e informações comerciais pendentes. A exploração foi autenticada e exclusivamente de leitura, em modo de dados ilustrativos. Nenhum registro foi criado, alterado, excluído ou enviado. Nenhuma conexão real foi ativada.

Veja [`docs/phase-02/DESIGN.md`](docs/phase-02/DESIGN.md) para paleta, tokens, materiais, decisões de performance e comparações da evolução visual. Nenhuma nova exploração ou alteração do painel autenticado foi necessária na Fase 02.

As imagens representam a interface do produto, mas seus valores são demonstrativos. CRM, ERP, envios, fiscal e outras áreas simuladas não são anunciados como funcionalidades operacionais verificadas.

## Validação visual

```bash
npm run test:visual
npm run test:theme
```

Execute com o servidor local ativo. O script usa Playwright e Chrome ou Edge instalado no Windows. Em outro ambiente, instale o navegador do Playwright com `npx playwright install chromium` ou indique o executável por `PW_BROWSER_PATH`. `BASE_URL` permite validar uma prévia de produção.

```powershell
$env:BASE_URL = 'http://127.0.0.1:4173'
npm run test:visual
```

As verificações cobrem 1440×900, 820×1180, 390×844 e 320×740; menus, FAQ, links, imagens, perspectiva, troca de cenas, tema, overflow, movimento reduzido e erros de console. O teste de tema confere pares de contraste, hover, foco, materiais, fallback sólido, transparência reduzida, cores forçadas e os navegadores instalados.

As capturas e os relatórios atuais ficam em `docs/phase-02/after/`, e a versão anterior em `docs/phase-02/before/`. As evidências da primeira entrega continuam em `docs/validation/`; o template original permanece em `docs/reference/`.

A [validação da Fase 09](docs/phase-09/VALIDACAO.md) reúne as capturas responsivas, a comparação desktop e os resultados dos testes mobile.

## Publicação futura

Nenhum deploy foi realizado. Antes de publicar, definir domínio e URL pública para imagens Open Graph absolutas, política de privacidade, termos e canal comercial. O endereço da plataforma continua independente do site comercial.

## Segurança

Não são necessárias variáveis de ambiente para a landing. `.env*`, sessões de autenticação, cookies, logs, dependências e build estão ignorados pelo Git. As credenciais de exploração foram usadas apenas na memória da sessão de navegador e não foram gravadas em código, documentação ou arquivos de autenticação.

Referência original: https://kedhar-components.pages.dev/#teal-treasury-landing.
