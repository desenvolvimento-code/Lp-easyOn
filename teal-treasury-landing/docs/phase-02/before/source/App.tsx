import TealTreasuryLanding from "../components/teal-treasury-landing/teal-treasury-landing"
import "./easyon.css"

export const PLATFORM_URL = "https://easyon-painel.vercel.app/auth"
const images = "/images/easyon/"

function Shot({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <img className={className} src={images + src + ".webp"} alt={alt} loading="lazy" decoding="async" />
}

function SalesScene() {
  return <div className="ttl-scene ttl-scene-setup">
    <div className="easyon-sales-scene">
      <Shot className="easyon-scene-back" src="details/ticket-medio" alt="Ticket médio no painel de vendas do EasyOn" />
      <Shot className="easyon-scene-front" src="details/pedidos-faturados" alt="Indicador de pedidos faturados e seu gráfico no EasyOn" />
    </div>
    <span className="easyon-scene-note">Capturas do produto · dados ilustrativos</span>
  </div>
}

function AnalyticsScene() {
  return <div className="ttl-scene ttl-scene-phone">
    <span className="ttl-bokeh" aria-hidden="true" />
    <span className="ttl-chipfloat ttl-chipfloat-a">VTEX + Google Analytics 4</span>
    <span className="ttl-chipfloat ttl-chipfloat-b">Conciliação por identificador</span>
    <div className="ttl-phone easyon-photo-phone"><div className="ttl-phone-screen">
      <Shot src="analytics-mobile" alt="Tela mobile real de conciliação de pedidos entre VTEX e GA4, com dados ilustrativos" />
    </div></div>
  </div>
}

function JourneyScene() {
  return <div className="ttl-scene ttl-scene-report">
    <div className="ttl-rep-card ttl-rep-back" aria-hidden="true" />
    <div className="ttl-rep-card easyon-journey-card">
      <div className="ttl-rep-head"><b>Da visita à compra</b><span className="ttl-k">CRO</span></div>
      <Shot src="details/funil-tablet" alt="Funil real do EasyOn: início de sessão, produto, carrinho, checkout e compra" />
      <p className="ttl-fine">Jornada de compra · dados ilustrativos</p>
    </div>
  </div>
}

function ProductCoverage() {
  return <>
    <div className="ttl-cov-ctl easyon-context-copy">
      <span className="ttl-k">Informação com contexto</span>
      <h3 className="ttl-h2">O número certo.<br />A leitura completa.</h3>
      <p>Veja pedidos, sessões e compras com os critérios de cada fonte. Compare períodos e dispositivos para identificar o que merece atenção.</p>
      <p className="ttl-fine">Pedidos da VTEX e compras do GA4 têm critérios diferentes. O EasyOn explicita essa distinção para apoiar sua análise.</p>
      <a className="ttl-link" href="#features">Conheça as funcionalidades</a>
    </div>
    <div className="ttl-dots-wrap">
      <Shot className="easyon-context-shot" src="details/conciliacao" alt="Cobertura do cruzamento de pedidos VTEX e GA4 na interface real do EasyOn" />
      <p className="ttl-fine">Captura real do protótipo em modo demonstrativo. Os números são ilustrativos.</p>
    </div>
  </>
}

export default function EasyOnLanding() {
  return <TealTreasuryLanding
    className="easyon-landing"
    brand="EasyOn"
    logo={<img className="easyon-logo" src="/brand/easyOnblk.svg" alt="" width="113" height="32" />}
    nav={{
      productsLabel: "Plataforma",
      products: [
        { label: "Vendas e pedidos", text: "Acompanhe os indicadores da sua loja.", href: "#features" },
        { label: "VTEX + Analytics", text: "Entenda pedidos, origens e campanhas.", href: "#features" },
        { label: "Jornada de compra", text: "Encontre etapas que pedem atenção.", href: "#coverage" },
      ],
      links: [{ label: "Benefícios", href: "#benefits" }, { label: "Por dentro", href: "#resources" }],
      login: { label: "Acesse sua conta", href: PLATFORM_URL },
      cta: { label: "Conheça o EasyOn", href: "#features" },
    }}
    hero={{
      title: "*Seu e-commerce,*\numa visão completa",
      text: "Vendas, pedidos e jornada de compra em um só painel. Entenda os indicadores do seu e-commerce e tome decisões com mais clareza.",
      primary: { label: "Explore a plataforma", href: PLATFORM_URL },
      secondary: { label: "Conheça as funcionalidades", href: "#features" },
    }}
    product={{
      dashboard: <picture className="easyon-dashboard">
        <source media="(max-width: 720px)" srcSet={images + "dashboard-mobile.webp"} />
        <img src={images + "dashboard.webp"} alt="Dashboard real do EasyOn com vendas, pedidos por situação, ticket médio e gráficos de evolução" width="1440" height="900" fetchPriority="high" />
      </picture>,
      floatingCards: [
        <div className="ttl-flow easyon-float-card"><Shot src="details/pedidos-faturados" alt="Recorte real do indicador de pedidos faturados" /></div>,
        <div className="ttl-flow easyon-float-card"><Shot src="details/ticket-medio" alt="Recorte real do indicador de ticket médio" /></div>,
      ],
      caption: "Interface real do EasyOn · capturas com dados demonstrativos",
    }}
    benefits={{
      label: "Benefícios",
      text: "Seu e-commerce gera dados todos os dias. Com o *EasyOn,* vendas, aquisição e conversão ganham contexto em um mesmo lugar, para você acompanhar a loja e saber onde investigar.",
      stats: [
        { value: 1, label: "Painel para acompanhar a loja" },
        { value: 2, label: "Fontes em análise: VTEX e GA4" },
        { value: 3, label: "Frentes: vendas, aquisição e conversão" },
      ],
    }}
    features={{
      label: "Funcionalidades",
      items: [
        { title: "Sua operação, em uma visão", text: "Acompanhe valor dos pedidos, ticket médio, faturados e evolução das vendas. Consulte situações e pedidos recentes, escolha o período e organize os quadros do painel conforme sua rotina.", visual: <SalesScene /> },
        { title: "Pedidos e origens, lado a lado", text: "Compare os pedidos da VTEX com as transações do Google Analytics 4. Consulte correspondências por identificador e analise origens, mídias e campanhas para compreender a aquisição da sua loja.", visual: <AnalyticsScene /> },
        { title: "Entenda onde a compra para", text: "Explore a jornada do acesso à compra, compare períodos e veja o checkout por dispositivo. Identifique as etapas em que as pessoas deixam de avançar e reúna contexto para investigar oportunidades de melhoria.", visual: <JourneyScene /> },
      ],
    }}
    coverage={{
      title: "Da venda à conversão,\n*cada etapa à vista*",
      items: [
        { title: "Vendas", text: "Indicadores e evolução no período" },
        { title: "Pedidos", text: "Situações e detalhes para consulta" },
        { title: "Aquisição", text: "Origens, mídias e campanhas" },
        { title: "Conversão", text: "Jornada e análise por dispositivo" },
      ],
      visual: <ProductCoverage />,
    }}
    pricing={{
      label: "Para sua rotina",
      price: "Dados conectados.",
      unit: "Decisões melhores.",
      intro: "Para quem acompanha o e-commerce todos os dias:",
      items: [
        "Gestores que precisam de uma visão clara das vendas",
        "Equipes de operação que acompanham pedidos e situações",
        "Profissionais de marketing que analisam origens e campanhas",
        "Times de e-commerce que investigam a jornada de compra",
      ],
      addon: { title: "Indicadores que respeitam o contexto", text: "O painel diferencia pedidos VTEX, sessões e compras GA4. Períodos, moedas e critérios de leitura aparecem junto dos indicadores para apoiar a interpretação dos dados." },
      annual: null,
      note: "Conheça a plataforma e avalie as funcionalidades para a rotina da sua loja.",
    }}
    faq={{
      label: "Perguntas frequentes",
      title: "Conheça melhor\no EasyOn",
      contact: "",
      items: [
        { q: "O que é o EasyOn?", a: "É uma plataforma para acompanhar o e-commerce em um painel: indicadores de vendas, consulta de pedidos, análise de origens e jornada de compra." },
        { q: "Para quem a plataforma foi desenvolvida?", a: "As funcionalidades atendem à rotina de gestores de lojas virtuais e equipes de e-commerce, operação e marketing que precisam analisar vendas, pedidos, aquisição e conversão." },
        { q: "Quais indicadores posso acompanhar?", a: "O painel apresenta valor dos pedidos, pedidos faturados, ticket médio, situações e evolução dos pedidos. As áreas de análise também apresentam sessões, compras e receita GA4, origens e etapas da jornada." },
        { q: "Como funciona a comparação entre VTEX e GA4?", a: "A área VTEX + Analytics apresenta a correspondência entre o identificador do pedido e o transaction_id do GA4, além de registros sem correspondência. As fontes têm critérios diferentes: os valores não são automaticamente equivalentes e uma diferença, sozinha, não comprova uma falha." },
        { q: "Posso analisar a jornada por dispositivo?", a: "Sim. A área de CRO apresenta a jornada de compra, o checkout e a compra rápida, com recortes por celular, computador e tablet, além de comparação com o período anterior." },
        { q: "As imagens mostram resultados de clientes?", a: "Não. São capturas reais da interface do EasyOn em modo de demonstração. Todos os números e registros exibidos nas imagens são ilustrativos e não representam resultados de clientes." },
        { q: "CRM e ERP já estão disponíveis para uso operacional?", a: "No protótipo explorado, essas áreas apresentam telas demonstrativas. O mesmo vale para envios de e-mail e WhatsApp, documentos fiscais e movimentações de estoque. A disponibilidade operacional precisa ser confirmada com a equipe do EasyOn." },
        { q: "Como acessar o EasyOn?", a: "Use o botão Acesse sua conta ou Explore a plataforma para abrir o ambiente de acesso do EasyOn. Esta página apresenta o produto; o acesso à plataforma acontece no painel." },
      ],
    }}
    cta={{
      title: "Sua próxima decisão\ncomeça com *clareza*",
      text: "Conheça o painel que aproxima os dados da rotina do seu e-commerce.",
      button: "Explore a plataforma",
      href: PLATFORM_URL,
      secondary: { label: "Veja as funcionalidades", href: "#features" },
    }}
    operating={{
      title: "Sua loja em movimento.\nSua visão, *conectada.*",
      text: "Do pedido à jornada de compra, acompanhe o que acontece no seu e-commerce e reúna informações para orientar as próximas decisões.",
      link: { label: "Conheça o painel EasyOn", href: PLATFORM_URL },
      mark: "/brand/icon.svg",
    }}
    resources={{
      title: "*Por dentro do EasyOn*\nConheça as telas da plataforma",
      items: [
        { title: "Vendas e indicadores da sua loja", tag: "Visão geral", href: "#dashboard", visual: <Shot className="easyon-resource-shot" src="dashboard" alt="Painel de vendas do EasyOn com dados ilustrativos" /> },
        { title: "Pedidos e suas situações", tag: "Operação", href: "#features", visual: <Shot className="easyon-resource-shot" src="pedidos" alt="Tela real de pedidos do EasyOn em demonstração" /> },
        { title: "Pedidos, origens e campanhas", tag: "Aquisição", href: "#features", visual: <Shot className="easyon-resource-shot" src="analytics-origem" alt="Tabela real de origens e mídias no EasyOn" /> },
        { title: "O caminho até a compra", tag: "Conversão", href: "#coverage", visual: <Shot className="easyon-resource-shot" src="cro-jornada" alt="Tela real de análise da jornada de compra no EasyOn" /> },
      ],
    }}
    footer={{
      columns: [
        { title: "Comece por aqui", links: [{ label: "Conheça o EasyOn", href: "#dashboard" }, { label: "Acesse sua conta", href: PLATFORM_URL }] },
        { title: "Plataforma", links: [{ label: "Vendas e pedidos", href: "#features" }, { label: "VTEX + Analytics", href: "#features" }, { label: "Jornada de compra", href: "#coverage" }] },
        { title: "Benefícios", links: [{ label: "Visão da operação", href: "#benefits" }, { label: "Dados com contexto", href: "#coverage" }] },
        { title: "Para sua equipe", links: [{ label: "Gestão", href: "#pricing" }, { label: "Operação", href: "#pricing" }, { label: "Marketing", href: "#pricing" }] },
        { title: "Saiba mais", links: [{ label: "Telas do produto", href: "#resources" }, { label: "Perguntas frequentes", href: "#faq" }] },
      ],
      legalLinks: [{ label: "Sobre a plataforma", href: "#faq" }],
      social: false,
      legal: "EasyOn. As imagens desta página são capturas reais do protótipo com dados demonstrativos. Valores, pessoas e registros das capturas são ilustrativos e não representam resultados de clientes. A disponibilidade de módulos e conexões deve ser confirmada para cada operação.",
    }}
  />
}
