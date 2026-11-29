# easyOn — Validação da Fase 09

## Auditoria e ajustes

| Seção | Diagnóstico | Refinamento |
| --- | --- | --- |
| Header | Menu com botão de 40 px, sem devolução de foco ao sair de um link com Escape. | Botão e links com alvos a partir de 44 px. Painel com rolagem própria em telas baixas. Fecha ao escolher um destino, pressionar Escape ou voltar a rolar a página. |
| Hero | Headline ocupava mais linhas nas menores telas. Captura de 600 px de altura acumulava espaço e podia recortar as laterais. | Headline fluida, CTAs próximos à proposta de valor, perspectiva mais leve. Captura vertical no celular e enquadramento horizontal no tablet. Cards em fluxo com uma coluna nas telas estreitas. |
| Benefícios | Estatísticas em blocos altos. O texto podia voltar a 14% de opacidade na rolagem reversa. | Estatísticas compactas no celular. Revelação curta mantém o texto legível e permanece concluída ao voltar. |
| Cena 01 | Palco com altura fixa e recorte animado escondia partes da composição durante a entrada. | Palco acompanha o conteúdo. Gráfico e indicadores usam a largura disponível. Contadores e curva entram uma vez e preservam os valores ao voltar. |
| Cena 02 | Smartphone e etiquetas disputavam a área interna do palco. | Perspectiva mais leve. Etiquetas posicionadas fora da tela do aparelho, sem corte lateral. O movimento ambiente pausa fora da viewport. |
| Cena 03 | Etapas e atalhos com cerca de 26–28 px de altura. A prévia do ponteiro podia competir com a seleção em telas menores. | Áreas de toque de 44 px, espaço próprio para o indicador circular e seleção persistente nas duas formas de selecionar a etapa. |
| Informação com contexto | Quatro itens empilhados e demonstrador estreito por causa de containers aninhados. | Grade de duas colunas, demonstrador em largura útil, controles maiores e disposição ao lado do texto em tablets quando há espaço. |
| Rotina, FAQ e CTAs | Grandes intervalos verticais, áreas clicáveis pequenas em alguns controles e escala excessiva do CTA durante a entrada. | Ritmo vertical comum, FAQ mais confortável, links e controles de 44 px ou mais e animação discreta de entrada do CTA. |
| CRM e ERP | Arte e legendas pequenas, com pouca distância entre algumas legendas e ícones. | Módulos empilhados com áreas e espaçamentos consistentes. Legendas ampliadas, posições ajustadas e controles com 44 px. Órbitas do CRM e camadas do ERP continuam presentes. |
| Chat | A barra detectava botões e links, mas alguns controles eram implementados com labels, summaries e áreas de gráfico. A altura do painel podia apertar com o teclado. | Barra cede espaço aos controles, menu e rodapé. Painel usa a viewport visual e as áreas seguras. Em altura curta, as sugestões rolam em uma linha e o cabeçalho e o envio ficam acessíveis. |
| Footer | Links com cerca de 20 px de altura e blocos desiguais em telas menores. | Grade de duas colunas em celulares e três em tablets, links de 44 px e marca ampliada dentro das margens seguras, com a animação original. |

## Capturas completas

| Viewport | Antes | Depois |
| --- | --- | --- |
| 320 × 740 | [320 px](antes/320-pagina.png) | [320 px](depois/320-pagina.png) |
| 360 × 780 | [360 px](antes/360-pagina.png) | [360 px](depois/360-pagina.png) |
| 375 × 812 | [375 px](antes/375-pagina.png) | [375 px](depois/375-pagina.png) |
| 390 × 844 | [390 px](antes/390-pagina.png) | [390 px](depois/390-pagina.png) |
| 414 × 896 | [414 px](antes/414-pagina.png) | [414 px](depois/414-pagina.png) |
| 430 × 932 | [430 px](antes/430-pagina.png) | [430 px](depois/430-pagina.png) |
| 768 × 1024 | [768 px](antes/768-pagina.png) | [768 px](depois/768-pagina.png) |
| 820 × 1180 | [820 px](antes/820-pagina.png) | [820 px](depois/820-pagina.png) |
| 1280 × 800 | [1280 px](antes/1280-pagina.png) | [1280 px](depois/1280-pagina.png) |
| 1440 × 900 | [1440 px](antes/1440-pagina.png) | [1440 px](depois/1440-pagina.png) |
| 1920 × 1080 | [1920 px](antes/1920-pagina.png) | [1920 px](depois/1920-pagina.png) |

As pastas [antes](antes/) e [depois](depois/) também contêm estados de navegação, cenas, módulos e chat. As capturas completas mostram o estado de animação correspondente à posição da rolagem. As capturas individuais mostram as cenas após a entrada.

Em 320 px, a altura total passou de 11.867 para 9.299 px. Em 390 px, passou de 11.168 para 9.082 px. A rolagem horizontal permaneceu dentro da viewport em todas as larguras verificadas.

## Comparação desktop

As capturas estabilizadas de Hero, menu, chat e módulos foram idênticas nas três larguras. As capturas completas mantiveram as mesmas dimensões, com variação superior a 10 níveis RGB em até 0,002% dos pixels. As imagens do Hero com movimento foram registradas com as sequências em andamento e tiveram até 0,33% de variação acima do mesmo limiar. O funil selecionado manteve a mesma composição e teve variação máxima de quatro pixels. [Comparação por estado](comparacao-desktop.json)

## Resultados e limites

- Playwright percorreu as oito larguras mobile e tablet e testou a orientação horizontal em 844 × 390. As interações cobrem menu e foco, CTAs, cenas, cobertura, FAQ, CRM, ERP, footer, teclado, movimento reduzido e rolagem lenta, rápida e reversa. [Resultado das interações](testes-mobile.json)
- Os testes de interação passaram sem overflow horizontal, erros de console ou requisições externas. As verificações existentes passaram com 134 checks visuais e 31 de tema. A suíte de tema percorreu Chrome e Edge.
- O teclado virtual foi simulado reduzindo a viewport visual e mantendo a viewport de layout. Campo, envio e botão de fechar continuaram acessíveis nessa condição. Safari em aparelho físico ainda é uma condição de teste adicional. [Retrato](depois/390-chat-teclado-simulado.png) · [Paisagem](depois/844-chat-teclado-simulado.png)
- O build de produção concluiu. O Vite reportou um aviso de tamanho no bundle JavaScript principal, de aproximadamente 505 kB minificado e 163 kB após gzip.

## Código

- [easyon-mobile.css](../../src/easyon-mobile.css) contém a camada responsiva da landing.
- [App.tsx](../../src/App.tsx) seleciona a captura do Hero de acordo com o tamanho de tela.
- [teal-treasury-landing.tsx](../../components/teal-treasury-landing/teal-treasury-landing.tsx) contém a navegação compacta e a adaptação das animações da landing.
- [ProductShowcase.tsx](../../src/ProductShowcase.tsx) contém as transições e a interação das cenas inline.
- [EasyOnChat.tsx](../../src/EasyOnChat.tsx) acompanha a viewport visual e evita sobreposição com controles de toque.
- [index.html](../../index.html) habilita o uso das áreas seguras de tela.
- [validate.mjs](../../scripts/validate.mjs) e [validate-theme.mjs](../../scripts/validate-theme.mjs) verificam as medidas responsivas e a redução de blur.
