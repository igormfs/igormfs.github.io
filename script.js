// === CONFIGURAÇÃO BASE & FALLBACKS (carregados dinamicamente de data/*.json via HTTP) ===
const DISCORD_USER_ID = "1546318824263909418";
const DISCORD_ID_OK = /^\d{17,20}$/.test(DISCORD_USER_ID);
let SITE_CONFIG = {
  siteUrl: "https://slicesec.me",
  livepixUrl: "https://livepix.gg/d4rkprod",
  discordUserId: DISCORD_USER_ID,
  discordHandle: "slicesec",
  workerApiBase: ""
};

const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// === SISTEMA DE INTERNACIONALIZAÇÃO (DETECÇÃO AUTOMÁTICA DO NAVEGADOR PT / EN + TOGGLE) ===
const I18N = {
  pt: {
    pageTitle: "slicesec — Igor | 葬送 // Cybersec, OSINT & AI",
    splashPrompt: "[ クリックして入る · clique para entrar ]",
    mottoPrefix: "\"antes de tudo, ",
    mottoStrong: "INTELIGÊNCIA.",
    navPerfil: "Perfil",
    navMissao: "Missão",
    navProjetos: "Projetos",
    navInspiracoes: "Inspirações",
    navGaleria: "Galeria",
    navCertificados: "Certificados",
    navApoiar: "Apoiar ♥",
    heroSubHandle: "Igor • 20 anos • Slice | Cybersec | OSINT • @sliceofsec",
    bioLine1: "Lutador, Ex-militar | Ccomp. Student",
    bioLine2: "Red Team Hacker | Investigador Particular (OSINT)",
    bioLine3: "Usuário de IA Agêntica & Entusiasta em Machine Learning / IA",
    bioLine4: "Computação, psicologia, filosofia e xadrez",
    bioLine5: "Foco em concurso de Perito Criminal (PF)",
    bioMottoTop: "Nerd + militar = eu",
    heroCtaProjects: "Explorar Projetos ↓",
    heroCtaSupport: "Apoiar via Pix ♥",
    visitsLabel: "visitas",
    bannerQuote: "\"A disciplina forja a técnica; o conhecimento sustenta a missão.\"",
    secMissionTitle: "Trajetória & Missão",
    secMissionTag: "現在地 → 目標 · STATUS → OBJETIVO",
    missionKicker1: "01 // ESTADO PROFISSIONAL ATUAL",
    missionH1: "Red Team, OSINT & IA Agêntica",
    missionP1: "Ex-militar e lutador, graduando em Bacharelado em Ciência da Computação. Atuação voltada para Segurança Ofensiva (Red Team), Investigação Particular (OSINT), desenvolvimento de ferramentas autônomas com IA Agêntica e estudos contínuos em Machine Learning, computação, psicologia, filosofia e xadrez.",
    pillAgentic: "IA Agêntica",
    pillCS: "Ciência da Computação",
    pillExMil: "Ex-Militar",
    missionKicker2: "02 // OBJETIVO FINAL",
    missionH2: "Perito Criminal Federal (PF)",
    missionP2: "Conquistar a aprovação no concurso de Perito Criminal da Polícia Federal na área de Informática / Forense Digital — unindo disciplina militar, mentalidade investigativa, engenharia reversa, preservação de evidências digitais e inteligência cibernética em operações críticas.",
    pillForensics: "Perícia Forense",
    pillPF: "Polícia Federal",
    pillCompForensics: "Computação Forense",
    pillCustody: "Cadeia de Custódia",
    pillIntel: "Inteligência",
    secProjectsTitle: "Projetos Open-Source",
    secProjectsDesc: "Ferramentas públicas em Python e Rust com foco em privacidade, OSINT e performance local-first",
    projSupportBtn: "Apoiar ♥",
    projSynced: "Sync GitHub",
    secOsintTitle: "Investigação Particular (OSINT)",
    secOsintDesc: "Inteligência em fontes abertas muito além de consultas rasas — documentação estruturada e orçamento direto",
    osintDiscordBtn: "Orçamento no Discord (@slicesec)",
    osintKicker: "OSINT // 調査手法 · METODOLOGIA & CONTRATAÇÃO",
    osintH3: "Investigação Real vs. \"Puxada de Dados\"",
    osintP1: "Diferente de bots genéricos de Telegram que só consultam vazamentos antigos (falhando em dados falsos, contas recentes ou perfis protegidos), conduzo investigação particular via OSINT sobre pessoas, empresas, perfis digitais e conexões por meios lícitos e verificáveis.",
    osintP2: "A entrega final é um relatório técnico estruturado com provas documentadas, pronto para análise estratégica ou inclusive para subsidiar demandas judiciais.",
    osintVideoLabel: "PORTFÓLIO DE RELATÓRIO & FLUXO OSINT",
    osintTerm1Title: "Orçamento Personalizado",
    osintTerm1Desc: "Análise prévia de complexidade antes de definir o valor via Discord @slicesec",
    osintTerm2Title: "Portfólio & Pagamento",
    osintTerm2Desc: "Exemplos censurados exibidos antes da contratação • Pagamento 50/50 ou integral adiantado",
    intakeKicker: "SOLICITAR ORÇAMENTO // DISCORD OU E-MAIL",
    intakeTitle: "Identifique-se e envie o resumo do seu caso",
    intakeModeFallback: "Discord Direto (@slicesec)",
    intakeModeLive: "Envio Automático → Discord / E-mail Privado",
    intakeChannelLabel: "COMO PREFERE SER CHAMADO?",
    channelDiscord: "Discord (@)",
    channelEmail: "E-mail",
    intakeNameLabel: "SEU NOME / IDENTIFICAÇÃO *",
    intakeNamePh: "Como devo te chamar?",
    intakeContactDiscordLabel: "SEU @ DO DISCORD *",
    intakeContactDiscordPh: "@seu_usuario (para eu te chamar no Discord)",
    intakeContactEmailLabel: "SEU E-MAIL DE CONTATO *",
    intakeContactEmailPh: "seu.email@exemplo.com (chegará na minha caixa privada)",
    intakeScopeLabel: "TIPO DE INVESTIGAÇÃO",
    scopeProfile: "Perfil / Pessoa Digital",
    scopeCompany: "Empresa / Domínio / Marca",
    scopeFraud: "Verificação de Fraude / Golpe",
    scopeNetwork: "Mapeamento de Conexões",
    scopeOther: "Outro Escopo Lícito",
    intakeUrgencyLabel: "URGÊNCIA",
    urgNormal: "Normal",
    urgPriority: "Prioritário",
    urgUrgent: "Urgente (24–48h)",
    intakeDetailsLabel: "BRIEFING DO CASO (MÍN. 15 CARACTERES) *",
    intakeDetailsPh: "Descreva o objetivo lícito, contexto e o que precisa validar. Evite senhas ou dados bancários.",
    intakeSubmitBtn: "Enviar Pedido →",
    intakeSending: "Enviando...",
    intakeOpenDiscord: "Abrir Discord (@slicesec) ↗",
    intakeErrFields: "Informe sua identificação, contato válido e um resumo com pelo menos 15 caracteres.",
    intakeErrEmail: "Informe um endereço de e-mail válido para retorno.",
    intakeOkWorkerDiscord: "Pedido recebido no meu Discord privado! Vou te chamar pelo @ informado.",
    intakeOkWorkerEmail: "Pedido enviado! Recebi no meu e-mail/Discord privado e retornarei pelo seu e-mail.",
    intakeOkClipboard: "Briefing estruturado copiado! Clique em Abrir Discord (@slicesec) e cole na DM.",
    secInspTitle: "Inspirações",
    secInspDesc: "Para entender um pouco melhor sobre mim, esses 3 são minhas inspirações de vida (clique em um card para ver os 3 vídeos):",
    secInspTag: "克己 · MENTALIDADE & DISCIPLINA",
    idolGogginsDesc: "Veterano dos Navy SEALs, Army Ranger School e Força Aérea (TACP), ultramaratonista com mais de 60 provas extremas (como a Badwater-135), ex-recordista mundial de barras fixas (4.030 em 17h) e autor de Can't Hurt Me. Representa a disciplina inegociável e a Regra dos 40%.",
    idolCadarTag: "EX-FUZILEIRO NAVAL • BOPE PMERJ",
    idolCadarDesc: "Oficial da PMERJ, ex-Fuzileiro Naval e operador/sniper do BOPE (Caveira). Saiu de uma infância de extrema dificuldade — onde trabalhou como camelô e catador em lixão — até liderar em 2011 a prisão de \"Nem da Rocinha\", recusando tentativa de suborno milionário.",
    idolErnestoTag: "EXÉRCITO BRASILEIRO • FORÇAS ESPECIAIS",
    idolErnestoDesc: "Veterano de Operações Especiais do Exército Brasileiro (18 anos de serviço). 2º lugar na AMAN, 1º lugar nos cursos de Comandos e Forças Especiais, Guerra na Selva, Salto Livre, Caçador e intercâmbio na 82nd Airborne (EUA). Referência em controle emocional sob pressão.",
    idolCta: "Ver 3 vídeos selecionados ▾",
    idolDrawerKicker: "VÍDEOS SELECIONADOS // 厳選映像",
    closeBtn: "Fechar ✕",
    steamOpenLink: "Abrir Perfil Steam ↗",
    countryBr: "Brasil",
    steamBadgeLabel: "INSÍGNIA EM DESTAQUE",
    steamYears7: "Anos de Serviço (7 Anos)",
    steamSyncDefault: "Sincronização diária automática via GitHub Actions",
    steamCollector: "COLECIONADOR DE JOGOS",
    steamGames: "Jogos",
    steamReviews: "Análises",
    steamWishlist: "Desejos",
    steamAwards: "PRÊMIOS DO PERFIL (2)",
    steamMedals: "MEDALHAS (9 NO PERFIL)",
    steamGamesHead: "JOGOS EM DESTAQUE (4) & ATIVIDADE RECENTE (4) · プレイ時間",
    steamHoursNote: "Horas atualizadas automaticamente via sync diário",
    steamSubHighlights: "01 // 4 DESTAQUES DO PERFIL",
    steamSubRecent: "02 // 4 JOGOS RECENTES & REGISTROS DE HORAS",
    steamLevelWord: "NÍVEL",
    steamHrsPlayed: "hrs jogadas",
    steamTagFeatured: "Destaque",
    steamTagRecent: "Recente",
    secSetupTitle: "Meu Setup, Custos & Ecossistema de IA",
    secSetupDesc: "Hardware atual, investimento detalhado, ferramentas de IA agêntica, skills e regras globais",
    setupTotalLabel: "TOTAL REGISTRADO:",
    setupRam: "2× Memória DDR4 Hiksemi Armor",
    setupKicker2: "02 // ARMAZENAMENTO, ENERGIA & BASE",
    setupExtraStorage: "Armazenamento Extra",
    setupAdditional: "Adicional",
    setupPsu: "Fonte SuperFrame 500W",
    setupCase: "Gabinete Gamer Ninja AERO",
    setupWorkstationSub: "Ambiente de Pesquisa, IA & OSINT",
    setupKicker4: "04 // PERIFÉRICOS, MONITORES & ERGONOMIA",
    setupMon2: "Monitor Secundário",
    setupMic: "Microfone Maono DGM20S",
    setupKb: "Teclado Redragon Anivia Pro",
    setupKbSub: "Mecânico Compacto",
    setupChair: "Cadeira Gamer Ninja Danzo",
    setupChairSub: "Ergonomia • Reclinável • Preto e Vermelho",
    setupSubtotal: "Subtotal Completo",
    setupSubtotalSub: "Hardware + Storage + Periféricos",
    setupAiKicker: "05 // 人工知能 · TECNOLOGIAS DE IA UTILIZADAS",
    setupAiLead: "Fluxo de engenharia, OSINT, automação e análise de segurança apoiado por múltiplos ambientes agênticos e modelos locais/cloud:",
    aiTool1: "IDE & Extensões Agênticas",
    aiTool2: "Agente Desktop & Automação Local",
    aiTool3: "Inferência Local (Qwen, DeepSeek-R1)",
    aiTool4: "Coding Agent em Terminal",
    aiTool5: "Orquestração Multi-Agente & MCP",
    aiTool6: "Browser Real Agent-First",
    aiTool7: "Recon & Scraping Headless Stealth",
    aiTool8: "Workflow MCP & Análise",
    setupAccTitle: "06 // 規定 & 技能 · Regras Globais & Skills Instaladas (24)",
    expandDetails: "Expandir detalhes",
    hideDetails: "Ocultar detalhes",
    rulesKicker: "06 // 規定 · REGRAS GLOBAIS DE OPERAÇÃO",
    rule1: "Cibersegurança, Forense & OSINT: atuação estrita em labs/CTFs/alvos autorizados, preferência por FOSS, zero exposição de segredos, cadeia de custódia com SHA-256, separação entre fatos, inferências e hipóteses, e proteção rigorosa de privacidade.",
    rule2: "Execução Segura & Validação: backup prévio obrigatório antes de alterações críticas, inspeção prévia do ambiente, mudanças modulares/reversíveis e comprovação observável de cada comando/teste.",
    rule3: "Eficiência em Lote & Shell: execução paralela de buscas/leituras independentes, encadeamento de comandos e uso prioritário do runtime fastsh para análise rápida.",
    rule4: "Fronteira Web (Obscura vs. BrowserOS Neo): HTTP/TLS primeiro (curl_cffi / Scrapling), Obscura como padrão headless leve e BrowserOS Neo reservado para sessões visuais autenticadas.",
    skillsKicker: "07 // 技能 · SKILLS INSTALADAS (LISTA GERAL UNIFICADA)",
    secGalleryTitle: "Galeria",
    secGalleryDesc: "Feed pessoal em grade monocromática — passe o mouse ou clique para ampliar em cores",
    secDesignTitle: "Background Criativo — D4RKProd",
    secDesignDesc: "8+ anos de design gráfico, manipulações no Photoshop e artes em proporção integral (clique para ampliar)",
    designMetric1: "Views no YouTube",
    designMetric2Val: "8+ Anos",
    designMetric2Sub: "Abr/2018 – Atual",
    designP1: "Antes de mergulhar em Red Team e Ciência da Computação, construí uma carreira sólida como Designer Gráfico Freelancer assinando como D4RKProd / ID4RKProducer. Atuei criando thumbnails de alta retenção para canais do YouTube, capas musicais, logotipos e flyers para a cena rap geek / trap nacional (como trabalhos envolvendo Cesar MC, Akashi Cruz e canais musicais), ilustrações/manipulações anime no Adobe Photoshop e identidades visuais — incluindo projeto para uma marca internacional do segmento fitness.",
    designP2: "Projetos visuais assinados ao longo dessa trajetória estiveram diretamente associados a conteúdos que, somados, ultrapassaram 20 milhões de visualizações no YouTube.",
    designFilterAll: "Todas (12)",
    designFilterPosters: "Posters & Capas",
    designFilterAnime: "Anime / Edit",
    designFilterThumbs: "Thumbnails",
    secSupportTitle: "Apoiar o Trabalho — Pix",
    secSupportDesc: "Contribuição opcional com recado via LivePix para manter projetos open-source e pesquisas em segurança ética",
    secSupportTag: "匿名保護 · IDENTIDADE PROTEGIDA",
    supportQrCaption: "Escaneie no celular para enviar Pix + recado",
    supportPrivacy: "Processado via intermediadora (sem exibir nome civil/CPF)",
    supportKicker: "PIX // 任意の応援 · ESCOLHA O DESTINO & MONTE SEU RECADO",
    supportH3: "Apoie um projeto ou o trabalho como hacker ético",
    supportLead: "Quer fortalecer uma ferramenta open-source, pesquisa em OSINT ou simplesmente mandar uma mensagem? Escolha o destino abaixo, copie o recado pronto (se quiser) e finalize o Pix direto na página segura do LivePix.",
    supportStep1: "01 // QUAL PROJETO / FRENTE APOIAR",
    targetGeneral: "Geral / Red Team",
    supportStep2: "02 // SUGESTÃO DE VALOR (DEFINIDO NO LIVEPIX)",
    amountOther: "Outro valor",
    supportStep3: "03 // RASCUNHO DE RECADO (OPCIONAL)",
    supportNotePh: "Ex.: Valeu pelo trabalho com OSINT e código aberto!",
    supportPreviewPrefix: "Recado pronto:",
    supportDefaultMsg: "Apoio via slicesec.me",
    supportOpenBtn: "Apoiar via LivePix ↗",
    supportCopyNote: "Copiar recado",
    supportCopyLink: "Copiar link",
    supportFootnote: "Ao clicar em Apoiar via LivePix, o recado montado acima é copiado automaticamente (se preenchido) para você só colar junto com o valor na hora do Pix.",
    supportersWallTitle: "MURAL DE APOIADORES // 支援記録",
    secCertsTitle: "Certificados & Badges",
    certsExpand: "Clique para expandir",
    certsCollapse: "Clique para minimizar",
    certFilterAll: "Todos (23)",
    certFilterAi: "IA & Dev",
    certFilterNet: "Redes & Linux",
    certFilterOther: "Design & Base",
    musicPlaying: "Tocando agora · 音楽",
    musicPaused: "Pausada · 待機",
    modalZoomHint: "clique na imagem para ampliar",
    cmdPh: "Buscar seções, projetos, certificados ou ações...",
    cmdHint: "↑↓ navegar · Enter selecionar · Esc fechar",
    cmdEmpty: "Nenhum resultado encontrado.",
    toastDiscordCopied: "Discord copiado: @slicesec",
    toastNoteCopied: "Recado copiado — cole no LivePix!",
    toastLinkCopied: "Link copiado: livepix.gg/d4rkprod",
    toastOpeningLivepix: "Recado copiado — abrindo LivePix...",
    toastLangSwitched: "Idioma alterado: Português (BR)"
  },
  en: {
    pageTitle: "slicesec — Igor | 葬送 // Cybersec, OSINT & AI",
    splashPrompt: "[ クリックして入る · click to enter ]",
    mottoPrefix: "\"above all, ",
    mottoStrong: "INTELLIGENCE.",
    navPerfil: "Profile",
    navMissao: "Mission",
    navProjetos: "Projects",
    navInspiracoes: "Inspirations",
    navGaleria: "Gallery",
    navCertificados: "Certs",
    navApoiar: "Support ♥",
    heroSubHandle: "Igor • 20 y/o • Slice | Cybersec | OSINT • @sliceofsec",
    bioLine1: "Fighter, Former Military | Computer Science Student",
    bioLine2: "Red Team Hacker | Private OSINT Investigator",
    bioLine3: "Agentic AI Builder & Machine Learning / AI Enthusiast",
    bioLine4: "Computing, psychology, philosophy & chess",
    bioLine5: "Target: Federal Police Digital Forensics Expert (Brazil)",
    bioMottoTop: "Nerd + military = me",
    heroCtaProjects: "Explore Projects ↓",
    heroCtaSupport: "Support via Pix ♥",
    visitsLabel: "visits",
    bannerQuote: "\"Discipline forges technique; knowledge sustains the mission.\"",
    secMissionTitle: "Background & Mission",
    secMissionTag: "現在地 → 目標 · STATUS → OBJECTIVE",
    missionKicker1: "01 // CURRENT FOCUS",
    missionH1: "Red Team, OSINT & Agentic AI",
    missionP1: "Former military and fighter, pursuing a B.S. in Computer Science. Focused on Offensive Security (Red Team), Private OSINT Investigations, building autonomous tools with Agentic AI, and continuous study in Machine Learning, computing, psychology, philosophy, and chess.",
    pillAgentic: "Agentic AI",
    pillCS: "Computer Science",
    pillExMil: "Former Military",
    missionKicker2: "02 // END GOAL",
    missionH2: "Federal Forensic Examiner (PF)",
    missionP2: "Become a Federal Police Digital Forensics Examiner in Brazil — combining military discipline, investigative mindset, reverse engineering, digital evidence preservation, and cyber intelligence in high-stakes operations.",
    pillForensics: "Digital Forensics",
    pillPF: "Federal Police",
    pillCompForensics: "Computer Forensics",
    pillCustody: "Chain of Custody",
    pillIntel: "Intelligence",
    secProjectsTitle: "Open-Source Projects",
    secProjectsDesc: "Public tools in Python and Rust focused on privacy, OSINT, and local-first performance",
    projSupportBtn: "Support ♥",
    projSynced: "GitHub Sync",
    secOsintTitle: "Private Investigation (OSINT)",
    secOsintDesc: "Open-source intelligence far beyond shallow lookups — structured documentation and direct quotes",
    osintDiscordBtn: "Quote on Discord (@slicesec)",
    osintKicker: "OSINT // 調査手法 · METHODOLOGY & INQUIRY",
    osintH3: "Real Investigation vs. \"Data Dumps\"",
    osintP1: "Unlike generic Telegram bots that only query outdated leaks (failing on fake info, fresh accounts, or protected profiles), I conduct private OSINT investigations on individuals, companies, digital footprints, and links through lawful, verifiable methods.",
    osintP2: "The deliverable is a structured technical report with documented evidence, ready for strategic decisions or legal proceedings.",
    osintVideoLabel: "REPORT SHOWCASE & OSINT WORKFLOW",
    osintTerm1Title: "Custom Quote",
    osintTerm1Desc: "Complexity assessment prior to pricing directly via Discord @slicesec",
    osintTerm2Title: "Samples & Terms",
    osintTerm2Desc: "Redacted samples shown before engagement • 50/50 or upfront payment",
    intakeKicker: "REQUEST A QUOTE // DISCORD OR EMAIL",
    intakeTitle: "Identify yourself and send a brief overview of your case",
    intakeModeFallback: "Direct Discord (@slicesec)",
    intakeModeLive: "Auto-Relay → Private Discord / Email",
    intakeChannelLabel: "PREFERRED REPLY CHANNEL?",
    channelDiscord: "Discord (@)",
    channelEmail: "Email",
    intakeNameLabel: "YOUR NAME / HANDLE *",
    intakeNamePh: "How should I address you?",
    intakeContactDiscordLabel: "YOUR DISCORD @ *",
    intakeContactDiscordPh: "@your_username (so I can reach out on Discord)",
    intakeContactEmailLabel: "YOUR CONTACT EMAIL *",
    intakeContactEmailPh: "you@example.com (delivered to my private inbox)",
    intakeScopeLabel: "INVESTIGATION TYPE",
    scopeProfile: "Digital Profile / Individual",
    scopeCompany: "Company / Domain / Brand",
    scopeFraud: "Fraud / Scam Verification",
    scopeNetwork: "Relationship & Link Mapping",
    scopeOther: "Other Lawful Scope",
    intakeUrgencyLabel: "URGENCY",
    urgNormal: "Standard",
    urgPriority: "Priority",
    urgUrgent: "Urgent (24–48h)",
    intakeDetailsLabel: "CASE BRIEFING (MIN. 15 CHARS) *",
    intakeDetailsPh: "Describe the lawful objective, context, and what needs to be verified. Never share passwords or banking info.",
    intakeSubmitBtn: "Send Request →",
    intakeSending: "Sending...",
    intakeOpenDiscord: "Open Discord (@slicesec) ↗",
    intakeErrFields: "Please enter your name, valid contact, and a brief of at least 15 characters.",
    intakeErrEmail: "Please enter a valid email address so I can reply.",
    intakeOkWorkerDiscord: "Request delivered to my private Discord! I will add/message your handle soon.",
    intakeOkWorkerEmail: "Request sent! Delivered privately and I will reply to your email soon.",
    intakeOkClipboard: "Structured briefing copied! Click Open Discord (@slicesec) and paste it in DM.",
    secInspTitle: "Inspirations",
    secInspDesc: "To understand my mindset a bit better, these 3 figures inspire my life (click a card to watch 3 curated clips):",
    secInspTag: "克己 · MINDSET & DISCIPLINE",
    idolGogginsDesc: "Navy SEAL, Army Ranger School & Air Force TACP veteran, ultramarathoner with 60+ extreme races (including Badwater-135), former pull-up world record holder (4,030 in 17h), and author of Can't Hurt Me. Embodies non-negotiable discipline and the 40% Rule.",
    idolCadarTag: "FORMER BRAZILIAN MARINE • BOPE PMERJ",
    idolCadarDesc: "PMERJ officer, former Marine, and BOPE special operator/sniper. Rose from extreme poverty to lead the high-profile 2011 arrest of 'Nem da Rocinha', refusing a multi-million bribe attempt.",
    idolErnestoTag: "BRAZILIAN ARMY • SPECIAL FORCES",
    idolErnestoDesc: "Brazilian Army Special Operations veteran (18 years of service). Ranked 2nd at AMAN, 1st in Commandos & Special Forces, Jungle Warfare, Freefall, Sniper, and 82nd Airborne exchange (USA). Benchmark for emotional control under pressure.",
    idolCta: "Watch 3 curated clips ▾",
    idolDrawerKicker: "CURATED CLIPS // 厳選映像",
    closeBtn: "Close ✕",
    steamOpenLink: "Open Steam Profile ↗",
    countryBr: "Brazil",
    steamBadgeLabel: "FEATURED BADGE",
    steamYears7: "Years of Service (7 Years)",
    steamSyncDefault: "Automated daily sync via GitHub Actions",
    steamCollector: "GAME COLLECTOR",
    steamGames: "Games",
    steamReviews: "Reviews",
    steamWishlist: "Wishlist",
    steamAwards: "PROFILE AWARDS (2)",
    steamMedals: "BADGES (9 ON PROFILE)",
    steamGamesHead: "FEATURED GAMES (4) & RECENT ACTIVITY (4) · プレイ時間",
    steamHoursNote: "Playtime updated automatically via daily sync",
    steamSubHighlights: "01 // 4 FEATURED TITLES",
    steamSubRecent: "02 // 4 RECENT GAMES & PLAYTIME",
    steamLevelWord: "LEVEL",
    steamHrsPlayed: "hrs on record",
    steamTagFeatured: "Featured",
    steamTagRecent: "Recent",
    secSetupTitle: "Workstation Setup, Costs & AI Stack",
    secSetupDesc: "Current hardware, itemized build cost (BRL), agentic AI workflow, skills, and global rules",
    setupTotalLabel: "RECORDED TOTAL:",
    setupRam: "2× Hiksemi Armor DDR4 RAM",
    setupKicker2: "02 // STORAGE, POWER & CHASSIS",
    setupExtraStorage: "Extra Storage",
    setupAdditional: "Added",
    setupPsu: "SuperFrame 500W PSU",
    setupCase: "Gamer Ninja AERO Case",
    setupWorkstationSub: "Research, AI & OSINT Workstation",
    setupKicker4: "04 // PERIPHERALS, DISPLAYS & ERGONOMICS",
    setupMon2: "Secondary Display",
    setupMic: "Maono DGM20S Microphone",
    setupKb: "Redragon Anivia Pro Keyboard",
    setupKbSub: "Compact Mechanical",
    setupChair: "Gamer Ninja Danzo Chair",
    setupChairSub: "Ergonomic • Reclining • Black & Red",
    setupSubtotal: "Complete Subtotal",
    setupSubtotalSub: "Hardware + Storage + Peripherals",
    setupAiKicker: "05 // 人工知能 · AI TECHNOLOGIES USED",
    setupAiLead: "Engineering, OSINT, automation, and security analysis powered by agentic environments and local/cloud models:",
    aiTool1: "IDE & Agentic Extensions",
    aiTool2: "Desktop Agent & Local Automation",
    aiTool3: "Local Inference (Qwen, DeepSeek-R1)",
    aiTool4: "Terminal Coding Agent",
    aiTool5: "Multi-Agent Orchestration & MCP",
    aiTool6: "Agent-First Real Browser",
    aiTool7: "Stealth Headless Recon & Scraping",
    aiTool8: "MCP Workflow & Analysis",
    setupAccTitle: "06 // 規定 & 技能 · Global Rules & Installed Skills (24)",
    expandDetails: "Expand details",
    hideDetails: "Hide details",
    rulesKicker: "06 // 規定 · GLOBAL OPERATING RULES",
    rule1: "Cybersecurity, Forensics & OSINT: strict scope in labs/CTFs/authorized targets, FOSS-first, zero secret exposure, SHA-256 chain of custody, strict separation of facts vs. hypotheses, and privacy protection.",
    rule2: "Safe Execution & Verification: mandatory backup before critical changes, prior environment inspection, modular/reversible edits, and observable proof of every command/test.",
    rule3: "Batch Efficiency & Shell: parallel independent lookups, chained validation, and priority usage of fastsh runtime.",
    rule4: "Web Boundary (Obscura vs. BrowserOS Neo): HTTP/TLS first (curl_cffi / Scrapling), Obscura for lightweight stealth headless recon, BrowserOS Neo for authenticated visual sessions.",
    skillsKicker: "07 // 技能 · INSTALLED SKILLS (UNIFIED LIST)",
    secGalleryTitle: "Gallery",
    secGalleryDesc: "Personal monochrome grid — hover or click any photo to expand in full color",
    secDesignTitle: "Creative Background — D4RKProd",
    secDesignDesc: "8+ years of graphic design, Photoshop manipulations, and full-aspect artworks (click to enlarge)",
    designMetric1: "YouTube Views",
    designMetric2Val: "8+ Years",
    designMetric2Sub: "Apr/2018 – Present",
    designP1: "Before diving into Red Team and Computer Science, I built a solid freelance career as a Graphic Designer under D4RKProd / ID4RKProducer. I crafted high-CTR YouTube thumbnails, cover art, logos, and flyers for the Brazilian geek rap / trap scene (including projects involving Cesar MC, Akashi Cruz, and major music channels), Photoshop anime manipulations, and visual identities — including an international fitness brand.",
    designP2: "Visual works produced along this journey were directly featured on videos totaling over 20 million views on YouTube.",
    designFilterAll: "All (12)",
    designFilterPosters: "Posters & Covers",
    designFilterAnime: "Anime / Edit",
    designFilterThumbs: "Thumbnails",
    secSupportTitle: "Support the Work — Pix",
    secSupportDesc: "Optional contribution with a note via LivePix to support open-source projects and ethical security research",
    secSupportTag: "匿名保護 · IDENTITY PROTECTED",
    supportQrCaption: "Scan on mobile to send Pix + message",
    supportPrivacy: "Processed by payment intermediary (never exposes personal name/CPF)",
    supportKicker: "PIX // 任意の応援 · PICK A PROJECT & DRAFT YOUR NOTE",
    supportH3: "Support a project or my ethical hacking work",
    supportLead: "Want to back an open-source tool, OSINT research, or simply drop a note? Pick a target below, copy your pre-formatted note (optional), and complete the Pix directly on LivePix's secure page.",
    supportStep1: "01 // WHICH PROJECT / TRACK TO SUPPORT",
    targetGeneral: "General / Red Team",
    supportStep2: "02 // SUGGESTED AMOUNT (SET ON LIVEPIX)",
    amountOther: "Custom",
    supportStep3: "03 // NOTE DRAFT (OPTIONAL)",
    supportNotePh: "e.g., Great work on your OSINT & open-source tools!",
    supportPreviewPrefix: "Ready note:",
    supportDefaultMsg: "Support via slicesec.me",
    supportOpenBtn: "Support via LivePix ↗",
    supportCopyNote: "Copy note",
    supportCopyLink: "Copy link",
    supportFootnote: "Clicking Support via LivePix automatically copies your drafted note (if filled) so you can paste it right alongside your Pix.",
    supportersWallTitle: "SUPPORTERS WALL // 支援記録",
    secCertsTitle: "Certificates & Badges",
    certsExpand: "Click to expand",
    certsCollapse: "Click to collapse",
    certFilterAll: "All (23)",
    certFilterAi: "AI & Dev",
    certFilterNet: "Networking & Linux",
    certFilterOther: "Design & Base",
    musicPlaying: "Now playing · 音楽",
    musicPaused: "Paused · 待機",
    modalZoomHint: "click image to zoom",
    cmdPh: "Search sections, projects, certificates, or actions...",
    cmdHint: "↑↓ navigate · Enter select · Esc close",
    cmdEmpty: "No matching results.",
    toastDiscordCopied: "Discord copied: @slicesec",
    toastNoteCopied: "Note copied — paste it on LivePix!",
    toastLinkCopied: "Link copied: livepix.gg/d4rkprod",
    toastOpeningLivepix: "Note copied — opening LivePix...",
    toastLangSwitched: "Language switched: English"
  }
};

function detectInitialLang() {
  const saved = localStorage.getItem("slicesec_lang");
  if (saved === "pt" || saved === "en") return saved;
  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "pt"];
  for (const l of langs) {
    const code = String(l || "").toLowerCase();
    if (code.startsWith("pt")) return "pt";
    if (code.startsWith("en")) return "en";
  }
  return "en";
}

let currentLang = detectInitialLang();
function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.pt[key] || key;
}

// === DADOS FALLBACK (usados se aberto localmente sem HTTP; via HTTP carrega data/*.json) ===
const STEAM_FALLBACK = {
  personaName: "ID4RKProducer",
  level: 10,
  onlineState: "Online",
  currentGame: "",
  syncMode: "steam-web-api",
  updatedAt: "2026-12-24T13:30:43Z",
  stats: { games: 90, dlcs: 39, reviews: 4, wishlist: 94 },
  highlights: [
    { appid: 1903340, name: "Clair Obscur: Expedition 33", hoursForever: 25.7, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1903340/be3305b02d4db0dffa3458537118423bf2792d7e/header.jpg?t=1797521634", tag: "Destaque" },
    { appid: 319630, name: "Life is Strange™", hoursForever: 39.9, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/319630/header.jpg?t=1772725755", tag: "Destaque" },
    { appid: 532210, name: "Life is Strange 2", hoursForever: 13.5, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/532210/header.jpg?t=1771868183", tag: "Destaque" },
    { appid: 2344520, name: "Diablo® IV", hoursForever: 61.3, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2344520/80f21a42e378b93e8fbb68ee43103be8ab84891b/header.jpg?t=1796148026", tag: "Destaque" }
  ],
  recent: [
    { appid: 1244090, name: "Sea of Stars: Sunset Edition", hoursForever: 7.4, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1244090/2e96ccd2714fafb5a8df7ddd97ff01fef2096b29/header.jpg?t=1796951944", tag: "Recente" },
    { appid: 3722330, name: "Shift At Midnight", hoursForever: 1.7, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3722330/49ecbe3893d5369ffedb17dc3d14a47d702f883a/header_alt_assets_2.jpg?t=1797350071", tag: "Recente" },
    { appid: 1903340, name: "Clair Obscur: Expedition 33", hoursForever: 25.7, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1903340/be3305b02d4db0dffa3458537118423bf2792d7e/header.jpg?t=1797521634", tag: "Recente" },
    { appid: 3949040, name: "RV There Yet?", hoursForever: 1.1, image: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3949040/cae24b4ed7f4531be51f0d63f785b7d253f92dc3/header.jpg?t=1789134289", tag: "Recente" }
  ]
};

const GITHUB_FALLBACK = {
  owner: "igormfs",
  updatedAt: "2026-12-24T18:44:07Z",
  projects: [
    {
      name: "XAnalytics",
      supportKey: "XAnalytics",
      language: "Python",
      version: "v1.0.0",
      stars: 0,
      forks: 0,
      description: {
        pt: "Dashboard local-first de analytics para contas do X, arquivo de mídia, gerenciador de bookmarks e cofre criptografado.",
        en: "Local-first X account analytics dashboard, media archive, bookmarks manager, and encrypted vault."
      },
      topics: ["analytics", "desktop-app", "fastapi", "local-first", "privacy"],
      repoUrl: "https://github.com/igormfs/XAnalytics",
      releaseUrl: "https://github.com/igormfs/XAnalytics/releases/tag/v1.0.0"
    },
    {
      name: "Osint-Trace",
      supportKey: "Osint-Trace",
      language: "Python",
      version: "Open-Source",
      stars: 0,
      forks: 0,
      description: {
        pt: "Framework de investigação OSINT focado em coleta estruturada de evidências, análise, verificação de integridade e relatórios.",
        en: "Open-source intelligence investigation framework focused on structured evidence collection, analysis, integrity verification and reporting."
      },
      topics: ["cybersecurity", "digital-forensics", "investigation", "osint"],
      repoUrl: "https://github.com/igormfs/Osint-Trace",
      releaseUrl: ""
    },
    {
      name: "x-lite-rust",
      supportKey: "x-lite-rust",
      language: "Rust",
      version: "v0.1.0",
      stars: 0,
      forks: 0,
      description: {
        pt: "Wrapper desktop leve para o X (x.com) em Rust + Tauri v2, com system tray e gerenciamento de memória do WebView2 no Windows.",
        en: "Lightweight unofficial X (x.com) desktop wrapper in Rust + Tauri v2, with system tray and Windows WebView2 memory management."
      },
      topics: ["rust", "tauri-v2", "windows", "lightweight"],
      repoUrl: "https://github.com/igormfs/x-lite-rust",
      releaseUrl: "https://github.com/igormfs/x-lite-rust/releases/tag/v0.1.0"
    }
  ]
};

let PORTFOLIO_DATA = {
  certificates: [],
  idolVideos: {},
  designWorks: [],
  galleryPhotos: []
};
let GITHUB_DATA = GITHUB_FALLBACK;
let STEAM_DATA = STEAM_FALLBACK;
let activeDesignFilter = "all";
let activeCertFilter = "all";

// === 1. PLAYER DE MÚSICA (70% padrão, loop, Mini EQ Web Audio com pausa real de CPU) ===
const bgMusic = document.getElementById("bg-music");
const musicPill = document.getElementById("music-pill");
const volSlider = document.getElementById("music-volume");
const muteBtn = document.getElementById("music-mute-btn");
const volOnIcon = document.getElementById("vol-icon-on");
const volOffIcon = document.getElementById("vol-icon-off");
const playToggleBtn = document.getElementById("music-toggle-btn");
const musicBtnIcon = document.getElementById("music-btn-icon");
const musicStatusLabel = document.getElementById("music-status-label");
const progressCircle = document.getElementById("music-progress-circle");
const eqBars = Array.from(document.querySelectorAll("#music-eq .eq-bar"));

bgMusic.volume = 0.7;
let lastVolume = 0.7;
let audioCtx = null;
let analyser = null;
let freqData = null;
let eqPhase = 0;
let eqRafId = null;

function ensureAudioAnalyser() {
  if (audioCtx || !window.location.protocol.startsWith("http")) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    const src = audioCtx.createMediaElementSource(bgMusic);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.74;
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
  } catch {
    audioCtx = null;
    analyser = null;
  }
}

function resetEqBars() {
  eqBars.forEach((b) => { b.style.height = "4px"; });
}

function stopEqLoop() {
  if (eqRafId !== null) {
    cancelAnimationFrame(eqRafId);
    eqRafId = null;
  }
  resetEqBars();
}

function startEqLoop() {
  if (REDUCED_MOTION || eqRafId !== null || document.hidden || bgMusic.paused) return;
  eqRafId = requestAnimationFrame(animateMiniEq);
}

function animateMiniEq() {
  eqRafId = null;
  const playing = !bgMusic.paused;
  const volFactor = bgMusic.muted ? 0 : bgMusic.volume;
  if (document.hidden || !playing || volFactor === 0) {
    resetEqBars();
    return;
  }

  if (analyser && freqData) {
    analyser.getByteFrequencyData(freqData);
    const bandRanges = [[1, 2], [3, 4], [5, 6], [7, 9], [10, 13], [14, 18], [19, 26]];
    const bandGain = [0.68, 0.80, 0.94, 1.08, 1.25, 1.48, 1.85];
    let energySum = 0;

    const heights = bandRanges.map(([start, end], i) => {
      let sum = 0;
      const count = end - start + 1;
      for (let b = start; b <= end; b++) sum += freqData[b] || 0;
      const avg = sum / count;
      energySum += avg;
      const norm = Math.min(1, (avg * bandGain[i]) / 255);
      const shaped = Math.pow(norm, 1.18);
      return Math.max(4, Math.min(22, Math.round(4 + shaped * 17)));
    });

    if (energySum > 0) {
      eqBars.forEach((bar, i) => { bar.style.height = `${heights[i]}px`; });
      eqRafId = requestAnimationFrame(animateMiniEq);
      return;
    }
  }

  eqPhase += 0.14;
  eqBars.forEach((bar, i) => {
    const wave = 0.45 + 0.45 * Math.sin(eqPhase + i * 0.85) * Math.cos(eqPhase * 0.37 + i);
    const px = Math.max(4, Math.round(4 + wave * 12 * Math.max(0.45, volFactor)));
    bar.style.height = `${px}px`;
  });
  eqRafId = requestAnimationFrame(animateMiniEq);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopEqLoop();
  else if (!bgMusic.paused && !bgMusic.muted && bgMusic.volume > 0) startEqLoop();
});

function syncPlayerUI() {
  const playing = !bgMusic.paused;
  musicPill.classList.toggle("playing", playing);
  musicBtnIcon.textContent = playing ? "❚❚" : "▶";
  musicStatusLabel.textContent = playing ? t("musicPlaying") : t("musicPaused");
  const muted = bgMusic.muted || bgMusic.volume === 0;
  volOnIcon.classList.toggle("hidden", muted);
  volOffIcon.classList.toggle("hidden", !muted);
  if (playing && !muted) startEqLoop();
  else stopEqLoop();
}

function startSiteMusic() {
  ensureAudioAnalyser();
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  bgMusic.play().then(syncPlayerUI).catch(syncPlayerUI);
}

function pauseSiteMusic() {
  if (!bgMusic.paused) {
    bgMusic.pause();
    syncPlayerUI();
  }
}

let resumeMusicAfterVideo = false;
let resumeTimer = null;

function restoreMusicIfWanted() {
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => {
    const anyVideoPlaying = Array.from(document.querySelectorAll("video")).some((v) => !v.paused && !v.ended);
    if (!anyVideoPlaying && resumeMusicAfterVideo) {
      resumeMusicAfterVideo = false;
      startSiteMusic();
    }
  }, 90);
}

playToggleBtn.addEventListener("click", () => {
  resumeMusicAfterVideo = false;
  if (bgMusic.paused) startSiteMusic();
  else pauseSiteMusic();
});

volSlider.addEventListener("input", () => {
  const v = Number(volSlider.value);
  bgMusic.volume = v;
  bgMusic.muted = v === 0;
  if (v > 0) lastVolume = v;
  syncPlayerUI();
});

muteBtn.addEventListener("click", () => {
  if (bgMusic.muted || bgMusic.volume === 0) {
    bgMusic.muted = false;
    bgMusic.volume = lastVolume || 0.7;
    volSlider.value = String(bgMusic.volume);
  } else {
    lastVolume = bgMusic.volume;
    bgMusic.muted = true;
    volSlider.value = "0";
  }
  syncPlayerUI();
});

bgMusic.addEventListener("timeupdate", () => {
  if (!bgMusic.duration) return;
  const pct = bgMusic.currentTime / bgMusic.duration;
  progressCircle.style.strokeDashoffset = String(100.5 * (1 - pct));
});

document.addEventListener("click", (e) => {
  const link = e.target.closest('a[target="_blank"]');
  if (link) pauseSiteMusic();
});

document.addEventListener("play", (e) => {
  if (e.target && e.target.tagName === "VIDEO") {
    clearTimeout(resumeTimer);
    if (!bgMusic.paused) {
      resumeMusicAfterVideo = true;
      pauseSiteMusic();
    }
    document.querySelectorAll("video").forEach((v) => {
      if (v !== e.target && !v.paused) v.pause();
    });
  }
}, true);

["pause", "ended"].forEach((evName) => {
  document.addEventListener(evName, (e) => {
    if (e.target && e.target.tagName === "VIDEO") restoreMusicIfWanted();
  }, true);
});

// === 2. SPLASH SCREEN (todos entram com som) ===
const enterOverlay = document.getElementById("enter-overlay");
let splashActive = true;
function dismissSplash() {
  if (!splashActive) return;
  enterOverlay.classList.add("hidden");
  splashActive = false;
  startSiteMusic();
}
enterOverlay.addEventListener("click", dismissSplash);
enterOverlay.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    dismissSplash();
  }
});

// === 3. TOAST & CLIPBOARD ===
const toast = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function copyText(value, successMsg) {
  try {
    await navigator.clipboard.writeText(value);
    showToast(successMsg);
    return true;
  } catch {
    showToast(successMsg);
    return false;
  }
}

function copyDiscordHandle() {
  copyText("slicesec", t("toastDiscordCopied"));
}
document.getElementById("copy-discord").addEventListener("click", copyDiscordHandle);
document.getElementById("osint-discord-cta").addEventListener("click", copyDiscordHandle);

// === 4. DISCORD PRESENCE (Lanyard REST + WebSocket) ===
const discordDotHero = document.getElementById("discord-status-dot");
const discordMiniDot = document.getElementById("discord-mini-dot");
const discordPill = document.getElementById("discord-presence-pill");
const discordTextEl = document.getElementById("discord-presence-text");
const steamOnlineEl = document.getElementById("steam-online-label");

function setDiscordOfflineUI() {
  discordDotHero.className = "status-dot status-offline";
  discordDotHero.title = "Offline";
  discordMiniDot.className = "discord-dot-mini offline";
  discordPill.classList.add("hidden");
  discordTextEl.textContent = "";
}

function applyDiscordPresence(data) {
  if (!data || !data.discord_status) return;
  const st = data.discord_status;
  if (st === "offline") {
    setDiscordOfflineUI();
    return;
  }
  discordDotHero.className = `status-dot status-${st}`;
  discordDotHero.title = `Discord: ${st}`;
  discordMiniDot.className = `discord-dot-mini ${st}`;

  let activitySummary = "";
  if (data.listening_to_spotify && data.spotify) {
    activitySummary = `${currentLang === "en" ? "Listening on Spotify" : "Ouvindo no Spotify"}: ${data.spotify.song} — ${data.spotify.artist}`;
  } else if (Array.isArray(data.activities) && data.activities.length > 0) {
    const rich = data.activities.find((a) => a.type === 0)
      || data.activities.find((a) => a.type === 2)
      || data.activities.find((a) => a.type === 3)
      || data.activities.find((a) => a.type === 4);

    if (rich) {
      if (rich.type === 4 && (rich.state || rich.emoji)) {
        const em = rich.emoji && !rich.emoji.id ? `${rich.emoji.name} ` : "";
        activitySummary = `${em}${rich.state || ""}`.trim();
      } else if (rich.name) {
        const extra = rich.details || rich.state || "";
        const verb = rich.type === 2
          ? (currentLang === "en" ? "Listening" : "Ouvindo")
          : rich.type === 3
            ? (currentLang === "en" ? "Watching" : "Assistindo")
            : (currentLang === "en" ? "Active:" : "Jogando / Ativo:");
        activitySummary = `${verb} ${rich.name}${extra ? ` · ${extra}` : ""}`;
        if (rich.type === 0 && steamOnlineEl) {
          steamOnlineEl.textContent = `● ${currentLang === "en" ? "In-game" : "Em atividade"}: ${rich.name}`;
          steamOnlineEl.classList.add("in-game");
        }
      }
    }
  }

  if (activitySummary) {
    discordTextEl.textContent = activitySummary;
    discordPill.classList.remove("hidden");
  } else {
    discordPill.classList.add("hidden");
  }
}

function initDiscordPresence() {
  if (!DISCORD_ID_OK) {
    setDiscordOfflineUI();
    return;
  }
  fetch(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`, { cache: "no-store" })
    .then((r) => r.json())
    .then((j) => {
      if (j && j.success && j.data) applyDiscordPresence(j.data);
      else setDiscordOfflineUI();
    })
    .catch(setDiscordOfflineUI);

  let ws;
  let hbTimer;
  function connectWs() {
    try {
      ws = new WebSocket("wss://api.lanyard.rest/socket");
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.op === 1) {
          const interval = (msg.d && msg.d.heartbeat_interval) || 30000;
          clearInterval(hbTimer);
          hbTimer = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ op: 3 }));
          }, interval);
          ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_USER_ID } }));
        } else if (msg.op === 0 && (msg.t === "INIT_STATE" || msg.t === "PRESENCE_UPDATE")) {
          if (msg.d && msg.d.discord_status) applyDiscordPresence(msg.d);
        }
      };
      ws.onclose = () => {
        clearInterval(hbTimer);
        setTimeout(connectWs, 10000);
      };
    } catch {
      setDiscordOfflineUI();
    }
  }
  connectWs();
}
initDiscordPresence();

// === 5. STEAM DASHBOARD ===
function safeSteamImage(url, appid) {
  try {
    const u = new URL(String(url));
    if (u.protocol === "https:" && /(^|\.)steamstatic\.com$/i.test(u.hostname)) return u.href;
  } catch { /* fallback */ }
  return Number.isSafeInteger(appid) && appid > 0
    ? `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`
    : "assets/noise.png";
}

function renderSteamGameCard(game) {
  const hrsText = typeof game.hoursForever === "number" && !Number.isNaN(game.hoursForever)
    ? `${game.hoursForever.toFixed(1)} ${t("steamHrsPlayed")}`
    : "API";

  const appid = Number.parseInt(game.appid, 10);
  const name = String(game.name || "Steam").slice(0, 120);
  const rawTag = String(game.tag || "");
  const tag = rawTag === "Destaque" ? t("steamTagFeatured") : rawTag === "Recente" ? t("steamTagRecent") : rawTag.slice(0, 40);

  const a = document.createElement("a");
  a.className = "game-card";
  a.href = Number.isSafeInteger(appid) && appid > 0
    ? `https://store.steampowered.com/app/${appid}/`
    : "https://store.steampowered.com/";
  a.target = "_blank";
  a.rel = "noopener noreferrer";

  const img = document.createElement("img");
  img.src = safeSteamImage(game.image, appid);
  img.alt = name;
  img.width = 460;
  img.height = 215;
  img.loading = "lazy";
  img.decoding = "async";

  const info = document.createElement("div");
  info.className = "game-info";
  const h4 = document.createElement("h4");
  h4.textContent = name;
  const row = document.createElement("div");
  row.className = "game-hours-row";
  const tagEl = document.createElement("span");
  tagEl.textContent = tag;
  const hrsEl = document.createElement("span");
  hrsEl.className = "game-hours-badge";
  hrsEl.textContent = hrsText;

  row.append(tagEl, hrsEl);
  info.append(h4, row);
  a.append(img, info);
  return a;
}

function applySteamPayload(data) {
  if (!data) return;
  STEAM_DATA = data;
  document.getElementById("steam-level-pill").textContent = `${t("steamLevelWord")} ${data.level || 10}`;
  if (data.stats) {
    document.getElementById("steam-stat-games").textContent = data.stats.games ?? 90;
    document.getElementById("steam-stat-dlcs").textContent = data.stats.dlcs ?? 39;
    document.getElementById("steam-stat-reviews").textContent = data.stats.reviews ?? 4;
    document.getElementById("steam-stat-wishlist").textContent = data.stats.wishlist ?? 94;
  }

  if (data.currentGame) {
    steamOnlineEl.textContent = `● ${currentLang === "en" ? "Playing" : "Em jogo"}: ${data.currentGame}`;
    steamOnlineEl.classList.add("in-game");
  } else {
    steamOnlineEl.textContent = `● ${data.onlineState || "Online"}`;
  }

  const syncMetaEl = document.getElementById("steam-sync-meta");
  if (data.updatedAt) {
    const dt = new Date(data.updatedAt);
    const fmt = Number.isNaN(dt.getTime())
      ? data.updatedAt
      : dt.toLocaleDateString(currentLang === "en" ? "en-US" : "pt-BR");
    const modeTxt = data.syncMode === "steam-web-api"
      ? (currentLang === "en" ? "Official API" : "API Oficial")
      : (currentLang === "en" ? "Public Profile" : "Perfil Público");
    syncMetaEl.textContent = `${currentLang === "en" ? "Last Steam sync" : "Último sync Steam"}: ${fmt} (${modeTxt})`;
  }

  const hGrid = document.getElementById("steam-highlights-grid");
  const rGrid = document.getElementById("steam-recent-grid");
  hGrid.replaceChildren();
  rGrid.replaceChildren();
  (data.highlights || []).slice(0, 4).forEach((g) => hGrid.appendChild(renderSteamGameCard(g)));
  (data.recent || []).slice(0, 4).forEach((g) => rGrid.appendChild(renderSteamGameCard(g)));
}

// === 6. CONTADOR DE VISITAS (Worker próprio quando configurado, senão CountAPI) ===
const visitCountEl = document.getElementById("visit-count");
async function updateVisitCounter() {
  const sessionKey = "slicesec_visited_session";
  const alreadyHit = sessionStorage.getItem(sessionKey) === "1";
  const workerBase = (SITE_CONFIG.workerApiBase || "").replace(/\/+$/, "");

  if (workerBase) {
    try {
      const res = await fetch(`${workerBase}/api/visits`, {
        method: alreadyHit ? "GET" : "POST",
        cache: "no-store"
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.value !== "undefined") {
          visitCountEl.textContent = Number(data.value).toLocaleString(currentLang === "en" ? "en-US" : "pt-BR");
          sessionStorage.setItem(sessionKey, "1");
          localStorage.setItem("slicesec_visits_cache", String(data.value));
          return;
        }
      }
    } catch { /* fall through */ }
  }

  const endpoint = alreadyHit
    ? "https://countapi.mileshilliard.com/api/v1/get/slicesec_me_visits"
    : "https://countapi.mileshilliard.com/api/v1/hit/slicesec_me_visits";
  try {
    const res = await fetch(endpoint, { cache: "no-store" });
    if (!res.ok) throw new Error("Counter HTTP " + res.status);
    const data = await res.json();
    if (typeof data.value !== "undefined") {
      visitCountEl.textContent = Number(data.value).toLocaleString(currentLang === "en" ? "en-US" : "pt-BR");
      sessionStorage.setItem(sessionKey, "1");
      localStorage.setItem("slicesec_visits_cache", String(data.value));
      return;
    }
  } catch {
    let localCount = Number(localStorage.getItem("slicesec_visits_cache") || "0");
    if (!alreadyHit) {
      localCount += 1;
      localStorage.setItem("slicesec_visits_cache", String(localCount));
      sessionStorage.setItem(sessionKey, "1");
    }
    visitCountEl.textContent = Math.max(1, localCount).toLocaleString(currentLang === "en" ? "en-US" : "pt-BR");
  }
}

// === 7. MODAL LIGHTBOX (Setas, Teclado, Touch Swipe & Zoom ao clicar) ===
const modal = document.getElementById("media-modal");
const modalImg = document.getElementById("modal-img");
const modalStage = document.getElementById("modal-img-stage");
const modalTitle = document.getElementById("modal-title");
const modalSub = document.getElementById("modal-sub");
const modalPrev = document.getElementById("modal-prev");
const modalNext = document.getElementById("modal-next");
const modalCounter = document.getElementById("modal-counter");

let modalItems = [];
let modalIndex = 0;

function resetModalZoom() {
  modalStage.classList.remove("zoomed");
  modalStage.scrollTop = 0;
  modalStage.scrollLeft = 0;
}

function renderModalCurrent() {
  const item = modalItems[modalIndex];
  if (!item) return;
  resetModalZoom();
  modalImg.src = item.src;
  modalImg.alt = item.title || "Preview";
  modalTitle.textContent = item.title || "";
  modalSub.textContent = item.sub || "";
  const multi = modalItems.length > 1;
  modalPrev.classList.toggle("hidden", !multi);
  modalNext.classList.toggle("hidden", !multi);
  modalCounter.classList.toggle("hidden", !multi);
  if (multi) modalCounter.textContent = `${modalIndex + 1} / ${modalItems.length}`;
}

function openModal(imgSrc, title, sub, items = null, startIndex = 0) {
  if (Array.isArray(items) && items.length > 0) {
    modalItems = items;
    modalIndex = Math.max(0, Math.min(items.length - 1, startIndex));
  } else {
    modalItems = [{ src: imgSrc, title, sub }];
    modalIndex = 0;
  }
  renderModalCurrent();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function stepModal(delta) {
  if (modalItems.length <= 1) return;
  modalIndex = (modalIndex + delta + modalItems.length) % modalItems.length;
  renderModalCurrent();
}

function closeModal() {
  resetModalZoom();
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

modalImg.addEventListener("click", () => {
  modalStage.classList.toggle("zoomed");
});

let touchStartX = 0;
let touchStartY = 0;
modalStage.addEventListener("touchstart", (e) => {
  if (e.touches.length !== 1 || modalStage.classList.contains("zoomed")) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });
modalStage.addEventListener("touchend", (e) => {
  if (e.changedTouches.length !== 1 || modalStage.classList.contains("zoomed")) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    stepModal(dx < 0 ? 1 : -1);
  }
}, { passive: true });

modalPrev.addEventListener("click", () => stepModal(-1));
modalNext.addEventListener("click", () => stepModal(1));
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-close-bg").addEventListener("click", closeModal);

document.querySelectorAll(".cred-badge[data-cert-idx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.certIdx);
    const list = PORTFOLIO_DATA.certificates || [];
    const c = list[idx];
    if (!c) return;
    const items = list.map((x) => ({
      src: x.image,
      title: currentLang === "en" && x.titleEn ? x.titleEn : x.title,
      sub: `${x.issuer} • ${x.date} • ${x.hours}`
    }));
    openModal(items[idx].src, items[idx].title, items[idx].sub, items, idx);
  });
});

// === 8. PROJETOS OPEN-SOURCE (data/github.json) ===
const projectsGrid = document.getElementById("projects-grid");
const githubSyncMeta = document.getElementById("github-sync-meta");

function renderProjects() {
  if (!projectsGrid) return;
  const projects = (GITHUB_DATA && GITHUB_DATA.projects) || [];
  if (githubSyncMeta && GITHUB_DATA && GITHUB_DATA.updatedAt) {
    const dt = new Date(GITHUB_DATA.updatedAt);
    const fmt = Number.isNaN(dt.getTime())
      ? GITHUB_DATA.updatedAt
      : dt.toLocaleDateString(currentLang === "en" ? "en-US" : "pt-BR");
    githubSyncMeta.textContent = `${t("projSynced")}: ${fmt}`;
  }

  const frag = document.createDocumentFragment();
  projects.forEach((proj) => {
    const card = document.createElement("article");
    card.className = "glass-panel hud-corners project-card";

    const top = document.createElement("div");
    top.className = "project-card-top";
    const langBadge = document.createElement("span");
    langBadge.className = "project-lang-badge";
    const dot = document.createElement("span");
    dot.className = "project-lang-dot";
    langBadge.append(dot, document.createTextNode(proj.language || "Code"));

    const ver = document.createElement("span");
    ver.className = "project-version";
    const starPart = proj.stars > 0 ? `★ ${proj.stars} · ` : "";
    ver.textContent = `${starPart}${proj.version || "Open-Source"}`;
    top.append(langBadge, ver);

    const h3 = document.createElement("h3");
    h3.textContent = proj.name;

    const p = document.createElement("p");
    p.textContent = typeof proj.description === "object"
      ? (proj.description[currentLang] || proj.description.en || proj.description.pt || "")
      : String(proj.description || "");

    const topics = document.createElement("div");
    topics.className = "project-topics";
    (proj.topics || []).forEach((tp) => {
      const span = document.createElement("span");
      span.className = "project-topic";
      span.textContent = `#${tp}`;
      topics.appendChild(span);
    });

    const actions = document.createElement("div");
    actions.className = "project-actions";
    const repoLink = document.createElement("a");
    repoLink.className = "project-btn project-btn-repo";
    repoLink.href = proj.repoUrl;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = "GitHub ↗";
    actions.appendChild(repoLink);

    if (proj.releaseUrl) {
      const relLink = document.createElement("a");
      relLink.className = "project-btn project-btn-alt";
      relLink.href = proj.releaseUrl;
      relLink.target = "_blank";
      relLink.rel = "noopener noreferrer";
      relLink.textContent = "Release";
      actions.appendChild(relLink);
    }

    const supportBtn = document.createElement("button");
    supportBtn.type = "button";
    supportBtn.className = "project-btn project-btn-support";
    supportBtn.textContent = t("projSupportBtn");
    supportBtn.addEventListener("click", () => jumpToSupport(proj.supportKey || proj.name));
    actions.appendChild(supportBtn);

    card.append(top, h3, p, topics, actions);
    frag.appendChild(card);
  });
  projectsGrid.replaceChildren(frag);
}

// === 9. APOIO LIVEPIX + MURAL OPCIONAL ===
let supportTarget = "Geral / Red Team";
let supportAmount = "R$ 15";
const supportPanel = document.getElementById("support-panel");
const supportTargetChips = Array.from(document.querySelectorAll("#support-target-chips .support-chip"));
const supportAmountChips = Array.from(document.querySelectorAll("#support-amount-chips .support-chip"));
const supportNoteInput = document.getElementById("support-note-input");
const supportNoteCount = document.getElementById("support-note-count");
const supportPreview = document.getElementById("support-preview");

function buildSupportMessage() {
  const raw = (supportNoteInput.value || "").trim();
  const displayTarget = supportTarget === "Geral / Red Team" ? t("targetGeneral") : supportTarget;
  const valPart = supportAmount && supportAmount !== "Livre" ? ` · ${supportAmount}` : "";
  if (raw) return `[${displayTarget}${valPart}] ${raw}`;
  return `[${displayTarget}${valPart}] ${t("supportDefaultMsg")}`;
}

function updateSupportUI() {
  supportTargetChips.forEach((btn) => btn.classList.toggle("active", btn.dataset.target === supportTarget));
  supportAmountChips.forEach((btn) => btn.classList.toggle("active", btn.dataset.amount === supportAmount));
  supportNoteCount.textContent = `${supportNoteInput.value.length} / 160`;
  supportPreview.textContent = `${t("supportPreviewPrefix")} ${buildSupportMessage()}`;
}

function jumpToSupport(targetName) {
  if (targetName) {
    supportTarget = targetName;
    updateSupportUI();
  }
  const sec = document.getElementById("apoiar");
  if (sec) {
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
    supportPanel.classList.remove("support-pulse");
    void supportPanel.offsetWidth;
    supportPanel.classList.add("support-pulse");
    setTimeout(() => supportPanel.classList.remove("support-pulse"), 1800);
  }
}

supportTargetChips.forEach((btn) => {
  btn.addEventListener("click", () => {
    supportTarget = btn.dataset.target || "Geral / Red Team";
    updateSupportUI();
  });
});

supportAmountChips.forEach((btn) => {
  btn.addEventListener("click", () => {
    supportAmount = btn.dataset.amount || "R$ 15";
    updateSupportUI();
  });
});

supportNoteInput.addEventListener("input", updateSupportUI);

document.getElementById("support-copy-note-btn").addEventListener("click", () => {
  copyText(buildSupportMessage(), t("toastNoteCopied"));
});
document.getElementById("support-copy-link-btn").addEventListener("click", () => {
  copyText(SITE_CONFIG.livepixUrl || "https://livepix.gg/d4rkprod", t("toastLinkCopied"));
});
document.getElementById("support-open-btn").addEventListener("click", () => {
  if ((supportNoteInput.value || "").trim()) {
    navigator.clipboard?.writeText(buildSupportMessage()).catch(() => {});
    showToast(t("toastOpeningLivepix"));
  }
});
document.querySelectorAll("[data-support-target]").forEach((btn) => {
  btn.addEventListener("click", () => jumpToSupport(btn.dataset.supportTarget));
});

async function loadSupportersWall() {
  const workerBase = (SITE_CONFIG.workerApiBase || "").replace(/\/+$/, "");
  if (!workerBase) return;
  try {
    const res = await fetch(`${workerBase}/api/supporters`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data.supporters) ? data.supporters : [];
    if (!list.length) return;

    const wall = document.getElementById("supporters-wall");
    const grid = document.getElementById("supporters-wall-grid");
    const frag = document.createDocumentFragment();
    list.slice(0, 8).forEach((item) => {
      const card = document.createElement("div");
      card.className = "supporter-note-card";
      const head = document.createElement("div");
      head.className = "supporter-note-head";
      const author = document.createElement("strong");
      author.textContent = String(item.author || "Anônimo").slice(0, 40);
      const amt = document.createElement("span");
      amt.textContent = String(item.amount || "Pix").slice(0, 20);
      head.append(author, amt);
      const msg = document.createElement("p");
      msg.className = "supporter-note-msg";
      msg.textContent = String(item.message || "").slice(0, 180);
      card.append(head, msg);
      frag.appendChild(card);
    });
    grid.replaceChildren(frag);
    wall.classList.remove("hidden");
  } catch { /* silent fallback */ }
}

// === 10. FORMULÁRIO DE ORÇAMENTO OSINT -> DISCORD PRIVADO / E-MAIL PRIVADO ===
const osintForm = document.getElementById("osint-inquiry-form");
const osintName = document.getElementById("osint-name");
const osintContact = document.getElementById("osint-contact");
const osintContactLabel = document.getElementById("osint-contact-label");
const osintChannelChips = Array.from(document.querySelectorAll("#osint-channel-chips .support-chip"));
const osintScope = document.getElementById("osint-scope");
const osintUrgency = document.getElementById("osint-urgency");
const osintDetails = document.getElementById("osint-details");
const osintDetailsCount = document.getElementById("osint-details-count");
const osintSubmitBtn = document.getElementById("osint-submit-btn");
const osintFormStatus = document.getElementById("osint-form-status");
const osintOpenDiscordAfter = document.getElementById("osint-open-discord-after");
const intakeModeBadge = document.getElementById("intake-mode-badge");
let osintChannel = "discord";

function syncIntakeBadge() {
  const hasWorker = Boolean((SITE_CONFIG.workerApiBase || "").trim());
  intakeModeBadge.textContent = hasWorker ? t("intakeModeLive") : t("intakeModeFallback");
  intakeModeBadge.classList.toggle("live", hasWorker);
}

function syncOsintChannelUI() {
  osintChannelChips.forEach((btn) => btn.classList.toggle("active", btn.dataset.channel === osintChannel));
  const isEmail = osintChannel === "email";
  osintContact.type = isEmail ? "email" : "text";
  osintContactLabel.textContent = isEmail ? t("intakeContactEmailLabel") : t("intakeContactDiscordLabel");
  osintContact.placeholder = isEmail ? t("intakeContactEmailPh") : t("intakeContactDiscordPh");
}

osintChannelChips.forEach((btn) => {
  btn.addEventListener("click", () => {
    osintChannel = btn.dataset.channel === "email" ? "email" : "discord";
    syncOsintChannelUI();
    osintContact.focus();
  });
});

osintDetails.addEventListener("input", () => {
  osintDetailsCount.textContent = `${osintDetails.value.length} / 1200`;
});

osintForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = osintName.value.trim();
  const contact = osintContact.value.trim();
  const scope = osintScope.value;
  const urgency = osintUrgency.value;
  const details = osintDetails.value.trim();
  const hp = (document.getElementById("osint-hp").value || "").trim();

  osintFormStatus.className = "form-status";
  if (!name || !contact || details.length < 15) {
    osintFormStatus.textContent = t("intakeErrFields");
    osintFormStatus.classList.add("err");
    return;
  }
  if (osintChannel === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
    osintFormStatus.textContent = t("intakeErrEmail");
    osintFormStatus.classList.add("err");
    return;
  }

  const workerBase = (SITE_CONFIG.workerApiBase || "").replace(/\/+$/, "");
  if (workerBase) {
    osintSubmitBtn.disabled = true;
    osintSubmitBtn.textContent = t("intakeSending");
    try {
      const res = await fetch(`${workerBase}/api/osint-inquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, channel: osintChannel, contact, scope, urgency, details, website: hp, lang: currentLang })
      });
      if (res.ok) {
        osintFormStatus.textContent = osintChannel === "email" ? t("intakeOkWorkerEmail") : t("intakeOkWorkerDiscord");
        osintFormStatus.classList.add("ok");
        osintForm.reset();
        osintDetailsCount.textContent = "0 / 1200";
        osintSubmitBtn.disabled = false;
        osintSubmitBtn.textContent = t("intakeSubmitBtn");
        return;
      }
    } catch { /* fallback below */ }
    osintSubmitBtn.disabled = false;
    osintSubmitBtn.textContent = t("intakeSubmitBtn");
  }

  const channelLabel = osintChannel === "email" ? "E-mail" : "Discord";
  const briefing = [
    "=== OSINT INQUIRY (slicesec.me) ===",
    `Identificação / Name: ${name}`,
    `Canal Preferido / Channel: ${channelLabel}`,
    `Contato / Contact: ${contact}`,
    `Tipo / Scope: ${scope}`,
    `Urgência / Urgency: ${urgency}`,
    `Resumo / Brief:\n${details}`
  ].join("\n");
  await copyText(briefing, t("intakeOkClipboard"));
  osintFormStatus.textContent = t("intakeOkClipboard");
  osintFormStatus.classList.add("ok");
  osintOpenDiscordAfter.classList.remove("hidden");
});

// === 11. SETUP ACORDEÃO ===
const setupDetailsToggle = document.getElementById("setup-details-toggle");
const setupDetailsPanel = document.getElementById("setup-details-panel");
const setupDetailsHint = document.getElementById("setup-details-hint");
if (setupDetailsToggle && setupDetailsPanel && setupDetailsHint) {
  setupDetailsToggle.addEventListener("click", () => {
    const next = setupDetailsToggle.getAttribute("aria-expanded") !== "true";
    setupDetailsToggle.setAttribute("aria-expanded", String(next));
    setupDetailsPanel.classList.toggle("hidden", !next);
    setupDetailsHint.textContent = next ? t("hideDetails") : t("expandDetails");
    requestAnimationFrame(updateScrollFocus);
  });
}

// === 12. INSPIRAÇÕES (com badges de duração nos 9 clipes) ===
const idolCards = Array.from(document.querySelectorAll(".idol-card"));
const idolDrawer = document.getElementById("idol-videos-drawer");
const idolDrawerTitle = document.getElementById("idol-drawer-title");
const idolVideosGrid = document.getElementById("idol-videos-grid");
let activeIdolKey = null;

function closeIdolDrawer() {
  idolVideosGrid.querySelectorAll("video").forEach((v) => v.pause());
  idolDrawer.classList.add("hidden");
  idolCards.forEach((c) => c.classList.remove("active"));
  activeIdolKey = null;
  restoreMusicIfWanted();
}

function renderIdolDrawer(key) {
  const info = (PORTFOLIO_DATA.idolVideos || {})[key];
  if (!info) return;
  idolDrawerTitle.textContent = typeof info.name === "object" ? (info.name[currentLang] || info.name.pt) : info.name;
  idolVideosGrid.replaceChildren();

  info.videos.forEach((vid) => {
    const card = document.createElement("div");
    card.className = "idol-video-card";

    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = vid.poster;
    const source = document.createElement("source");
    source.src = vid.src;
    source.type = "video/mp4";
    video.appendChild(source);

    const meta = document.createElement("div");
    meta.className = "idol-video-meta";
    const lbl = document.createElement("span");
    lbl.textContent = typeof vid.label === "object" ? (vid.label[currentLang] || vid.label.pt) : vid.label;
    meta.appendChild(lbl);
    if (vid.duration) {
      const dur = document.createElement("span");
      dur.className = "video-dur-badge";
      dur.textContent = vid.duration;
      meta.appendChild(dur);
    }

    card.append(video, meta);
    idolVideosGrid.appendChild(card);
  });
}

function openIdolVideos(key) {
  if (activeIdolKey === key) {
    closeIdolDrawer();
    return;
  }
  const info = (PORTFOLIO_DATA.idolVideos || {})[key];
  if (!info) return;
  idolVideosGrid.querySelectorAll("video").forEach((v) => v.pause());
  activeIdolKey = key;
  idolCards.forEach((c) => c.classList.toggle("active", c.dataset.idol === key));
  renderIdolDrawer(key);
  idolDrawer.classList.remove("hidden");
  idolDrawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

idolCards.forEach((card) => {
  card.addEventListener("click", () => openIdolVideos(card.dataset.idol));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openIdolVideos(card.dataset.idol);
    }
  });
});
document.getElementById("close-idol-drawer").addEventListener("click", closeIdolDrawer);

// === 13. GALERIA, DESIGN (COM FILTROS) & CERTIFICADOS ===
const galleryGrid = document.getElementById("gallery-grid");
const designGrid = document.getElementById("design-grid");
const certsToggle = document.getElementById("certs-toggle");
const certsCollapsible = document.getElementById("certs-collapsible");
const certsToggleHint = document.getElementById("certs-toggle-hint");
const certsGrid = document.getElementById("certs-grid");
let certsRendered = false;

function renderGallery() {
  const photos = PORTFOLIO_DATA.galleryPhotos || [];
  const modalList = photos.filter((i) => i.src).map((i) => ({
    src: i.src,
    title: typeof i.title === "object" ? (i.title[currentLang] || i.title.pt) : i.title,
    sub: typeof i.caption === "object" ? (i.caption[currentLang] || i.caption.pt) : (i.caption || "")
  }));

  const frag = document.createDocumentFragment();
  photos.forEach((item, idx) => {
    const slot = document.createElement("article");
    slot.className = "gallery-slot filled";
    const img = document.createElement("img");
    img.src = item.src;
    img.alt = modalList[idx]?.title || "Gallery";
    if (item.w && item.h) { img.width = item.w; img.height = item.h; }
    img.loading = "lazy";
    img.decoding = "async";
    slot.appendChild(img);
    slot.addEventListener("click", () => openModal(modalList[idx].src, modalList[idx].title, modalList[idx].sub, modalList, idx));
    frag.appendChild(slot);
  });
  galleryGrid.replaceChildren(frag);
}

function renderDesign(filter = activeDesignFilter) {
  activeDesignFilter = filter;
  const all = PORTFOLIO_DATA.designWorks || [];
  const list = filter === "all" ? all : all.filter((w) => w.category === filter);
  const modalList = list.map((art) => ({
    src: art.image,
    title: art.title,
    sub: `${art.tag} • D4RKProd Archive`
  }));

  const frag = document.createDocumentFragment();
  list.forEach((art, idx) => {
    const card = document.createElement("article");
    card.className = "design-card";

    const img = document.createElement("img");
    img.src = art.image;
    img.alt = art.title;
    if (art.w && art.h) { img.width = art.w; img.height = art.h; }
    img.loading = "lazy";
    img.decoding = "async";

    const meta = document.createElement("div");
    meta.className = "design-card-meta";
    const h4 = document.createElement("h4");
    h4.textContent = art.title;
    const span = document.createElement("span");
    span.textContent = art.tag;
    meta.append(h4, span);

    card.append(img, meta);
    card.addEventListener("click", () => openModal(art.image, art.title, `${art.tag} • D4RKProd Archive`, modalList, idx));
    frag.appendChild(card);
  });
  designGrid.replaceChildren(frag);
}

document.querySelectorAll(".design-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".design-filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderDesign(btn.dataset.designFilter || "all");
    requestAnimationFrame(updateScrollFocus);
  });
});

function renderCerts(filter = activeCertFilter) {
  activeCertFilter = filter;
  const all = PORTFOLIO_DATA.certificates || [];
  const list = filter === "all" ? all : all.filter((c) => c.category === filter);
  const filteredModalItems = list.map((c) => ({
    src: c.image,
    title: currentLang === "en" && c.titleEn ? c.titleEn : c.title,
    sub: `${c.issuer} • ${c.date} • ${c.hours}`
  }));

  const frag = document.createDocumentFragment();
  list.forEach((cert, idx) => {
    const title = currentLang === "en" && cert.titleEn ? cert.titleEn : cert.title;
    const card = document.createElement("article");
    card.className = "cert-mini-card";

    const img = document.createElement("img");
    img.className = "cert-mini-thumb";
    img.src = cert.image;
    img.alt = title;
    if (cert.w && cert.h) { img.width = cert.w; img.height = cert.h; }
    img.loading = "lazy";
    img.decoding = "async";

    const body = document.createElement("div");
    body.className = "cert-mini-body";
    const meta = document.createElement("div");
    meta.className = "cert-mini-meta";
    const dateEl = document.createElement("span");
    dateEl.className = "cert-mini-date";
    dateEl.textContent = cert.date;
    const hoursEl = document.createElement("span");
    hoursEl.textContent = cert.hours;
    meta.append(dateEl, hoursEl);

    const titleEl = document.createElement("h3");
    titleEl.className = "cert-mini-title";
    titleEl.textContent = title;
    const issuerEl = document.createElement("div");
    issuerEl.className = "cert-mini-issuer";
    issuerEl.textContent = cert.issuer;

    body.append(meta, titleEl, issuerEl);
    card.append(img, body);
    card.addEventListener("click", () => openModal(cert.image, title, `${cert.issuer} • ${cert.date} • ${cert.hours}`, filteredModalItems, idx));
    frag.appendChild(card);
  });
  certsGrid.replaceChildren(frag);
  certsRendered = true;
}

function toggleCertificates() {
  const isOpen = certsToggle.getAttribute("aria-expanded") === "true";
  const next = !isOpen;
  certsToggle.setAttribute("aria-expanded", String(next));
  certsCollapsible.classList.toggle("hidden", !next);
  certsToggleHint.textContent = next ? t("certsCollapse") : t("certsExpand");
  if (next && !certsRendered) renderCerts(activeCertFilter);
  requestAnimationFrame(updateScrollFocus);
}

certsToggle.addEventListener("click", toggleCertificates);
certsToggle.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggleCertificates();
  }
});
document.querySelector('.hud-link[data-nav="certificados"]').addEventListener("click", () => {
  if (certsToggle.getAttribute("aria-expanded") !== "true") toggleCertificates();
});
document.querySelectorAll(".cert-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cert-filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderCerts(btn.dataset.filter || "all");
    requestAnimationFrame(updateScrollFocus);
  });
});

// === 14. PALETA DE COMANDOS (Ctrl + K / ⌘K) ===
const cmdModal = document.getElementById("cmd-modal");
const cmdInput = document.getElementById("cmd-input");
const cmdResults = document.getElementById("cmd-results");
let cmdFiltered = [];
let cmdSelected = 0;

function getCommandCatalog() {
  const en = currentLang === "en";
  const items = [
    { cat: en ? "Action" : "Ação", title: en ? "Support via Pix (LivePix)" : "Apoiar via Pix (LivePix)", sub: "livepix.gg/d4rkprod", run: () => jumpToSupport("Geral / Red Team") },
    { cat: en ? "Action" : "Ação", title: en ? "Request OSINT Quote" : "Solicitar Orçamento OSINT", sub: "#osint", run: () => { document.getElementById("osint-contact")?.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => osintContact.focus(), 350); } },
    { cat: en ? "Action" : "Ação", title: en ? "Copy Discord (@slicesec)" : "Copiar Discord (@slicesec)", sub: "clipboard", run: copyDiscordHandle },
    { cat: en ? "Action" : "Ação", title: en ? "Switch Language (PT / EN)" : "Alternar Idioma (PT / EN)", sub: currentLang === "pt" ? "→ English" : "→ Português", run: () => setLanguage(currentLang === "pt" ? "en" : "pt", true) },
    { cat: en ? "Action" : "Ação", title: bgMusic.paused ? (en ? "Play Moonlight Sonata" : "Tocar Moonlight Sonata") : (en ? "Pause Music" : "Pausar Música"), sub: "audio", run: () => { if (bgMusic.paused) startSiteMusic(); else pauseSiteMusic(); } },
    { cat: en ? "Section" : "Seção", title: t("navPerfil"), sub: "#perfil", run: () => document.getElementById("perfil")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secMissionTitle"), sub: "#missao", run: () => document.getElementById("missao")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secProjectsTitle"), sub: "#projetos", run: () => document.getElementById("projetos")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secOsintTitle"), sub: "#osint", run: () => document.getElementById("osint")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secInspTitle"), sub: "#inspiracoes", run: () => document.getElementById("inspiracoes")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: "Steam — ID4RKProducer", sub: "#steam", run: () => document.getElementById("steam")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secSetupTitle"), sub: "#setup", run: () => document.getElementById("setup")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secGalleryTitle"), sub: "#galeria", run: () => document.getElementById("galeria")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secDesignTitle"), sub: "#design", run: () => document.getElementById("design")?.scrollIntoView({ behavior: "smooth" }) },
    { cat: en ? "Section" : "Seção", title: t("secCertsTitle"), sub: "#certificados", run: () => { if (certsToggle.getAttribute("aria-expanded") !== "true") toggleCertificates(); document.getElementById("certificados")?.scrollIntoView({ behavior: "smooth" }); } }
  ];

  ((GITHUB_DATA && GITHUB_DATA.projects) || []).forEach((p) => {
    items.push({
      cat: "GitHub",
      title: p.name,
      sub: `${p.language} • ${p.version}`,
      run: () => window.open(p.repoUrl, "_blank", "noopener,noreferrer")
    });
  });

  (PORTFOLIO_DATA.certificates || []).forEach((c, idx) => {
    const title = en && c.titleEn ? c.titleEn : c.title;
    items.push({
      cat: en ? "Cert" : "Cert.",
      title,
      sub: `${c.issuer} • ${c.date}`,
      run: () => openModal(c.image, title, `${c.issuer} • ${c.date} • ${c.hours}`)
    });
  });

  return items;
}

function renderCmdResults(query = "") {
  const q = query.trim().toLowerCase();
  const catalog = getCommandCatalog();
  cmdFiltered = q
    ? catalog.filter((it) => `${it.title} ${it.sub} ${it.cat}`.toLowerCase().includes(q)).slice(0, 14)
    : catalog.slice(0, 12);
  cmdSelected = 0;

  if (!cmdFiltered.length) {
    const empty = document.createElement("div");
    empty.className = "cmd-empty";
    empty.textContent = t("cmdEmpty");
    cmdResults.replaceChildren(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  cmdFiltered.forEach((it, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cmd-item${i === 0 ? " selected" : ""}`;
    btn.setAttribute("role", "option");

    const left = document.createElement("div");
    const ttl = document.createElement("span");
    ttl.className = "cmd-item-title";
    ttl.textContent = it.title;
    const sub = document.createElement("span");
    sub.className = "cmd-item-sub";
    sub.textContent = it.sub;
    left.append(ttl, sub);

    const cat = document.createElement("span");
    cat.className = "cmd-item-cat";
    cat.textContent = it.cat;

    btn.append(left, cat);
    btn.addEventListener("click", () => {
      closeCmdPalette();
      it.run();
    });
    frag.appendChild(btn);
  });
  cmdResults.replaceChildren(frag);
}

function updateCmdSelection() {
  const nodes = cmdResults.querySelectorAll(".cmd-item");
  nodes.forEach((el, idx) => {
    el.classList.toggle("selected", idx === cmdSelected);
    if (idx === cmdSelected) el.scrollIntoView({ block: "nearest" });
  });
}

function openCmdPalette() {
  if (splashActive) dismissSplash();
  cmdInput.value = "";
  renderCmdResults("");
  cmdModal.classList.add("open");
  cmdModal.setAttribute("aria-hidden", "false");
  setTimeout(() => cmdInput.focus(), 20);
}

function closeCmdPalette() {
  cmdModal.classList.remove("open");
  cmdModal.setAttribute("aria-hidden", "true");
}

document.getElementById("cmd-trigger-btn").addEventListener("click", openCmdPalette);
document.getElementById("cmd-close-bg").addEventListener("click", closeCmdPalette);
cmdInput.addEventListener("input", () => renderCmdResults(cmdInput.value));

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdModal.classList.contains("open")) closeCmdPalette();
    else openCmdPalette();
    return;
  }
  if (cmdModal.classList.contains("open")) {
    if (e.key === "Escape") { closeCmdPalette(); return; }
    if (e.key === "ArrowDown" && cmdFiltered.length) {
      e.preventDefault();
      cmdSelected = (cmdSelected + 1) % cmdFiltered.length;
      updateCmdSelection();
      return;
    }
    if (e.key === "ArrowUp" && cmdFiltered.length) {
      e.preventDefault();
      cmdSelected = (cmdSelected - 1 + cmdFiltered.length) % cmdFiltered.length;
      updateCmdSelection();
      return;
    }
    if (e.key === "Enter" && cmdFiltered[cmdSelected]) {
      e.preventDefault();
      const action = cmdFiltered[cmdSelected].run;
      closeCmdPalette();
      action();
      return;
    }
  }
  if (modal.classList.contains("open")) {
    if (e.key === "Escape") closeModal();
    else if (e.key === "ArrowLeft") stepModal(-1);
    else if (e.key === "ArrowRight") stepModal(1);
  }
});

// === 15. APLICAR IDIOMA PT / EN EM TODA A INTERFACE ===
const langToggleBtn = document.getElementById("lang-toggle-btn");

function setMottoLine(el) {
  if (!el) return;
  el.replaceChildren(document.createTextNode(t("mottoPrefix")));
  const strong = document.createElement("strong");
  strong.textContent = t("mottoStrong");
  el.append(strong, document.createTextNode("\""));
}

function setLanguage(lang, persist = false) {
  currentLang = lang === "en" ? "en" : "pt";
  if (persist) localStorage.setItem("slicesec_lang", currentLang);

  document.documentElement.lang = currentLang === "en" ? "en" : "pt-BR";
  document.title = t("pageTitle");
  if (langToggleBtn) {
    langToggleBtn.textContent = currentLang === "pt" ? "PT → EN" : "EN → PT";
    langToggleBtn.setAttribute("aria-label", currentLang === "pt" ? "Switch to English" : "Mudar para Português");
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });

  setMottoLine(document.getElementById("enter-sub-text"));
  setMottoLine(document.getElementById("bio-motto-bottom"));

  supportNoteInput.placeholder = t("supportNotePh");
  osintName.placeholder = t("intakeNamePh");
  syncOsintChannelUI();
  osintDetails.placeholder = t("intakeDetailsPh");
  cmdInput.placeholder = t("cmdPh");

  if (setupDetailsToggle && setupDetailsHint) {
    const exp = setupDetailsToggle.getAttribute("aria-expanded") === "true";
    setupDetailsHint.textContent = exp ? t("hideDetails") : t("expandDetails");
  }
  if (certsToggle && certsToggleHint) {
    const exp = certsToggle.getAttribute("aria-expanded") === "true";
    certsToggleHint.textContent = exp ? t("certsCollapse") : t("certsExpand");
  }

  syncPlayerUI();
  syncIntakeBadge();
  updateSupportUI();
  renderProjects();
  applySteamPayload(STEAM_DATA);
  if (PORTFOLIO_DATA.galleryPhotos.length) renderGallery();
  if (PORTFOLIO_DATA.designWorks.length) renderDesign(activeDesignFilter);
  if (certsRendered) renderCerts(activeCertFilter);
  if (activeIdolKey) renderIdolDrawer(activeIdolKey);

  if (persist) showToast(t("toastLangSwitched"));
}

langToggleBtn.addEventListener("click", () => {
  setLanguage(currentLang === "pt" ? "en" : "pt", true);
});

// === 16. CURSOR SPOTLIGHT SUTIL NOS GLASS PANELS ===
if (!REDUCED_MOTION && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
  document.addEventListener("pointermove", (e) => {
    const panel = e.target.closest && e.target.closest(".glass-panel");
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty("--mx", `${Math.round(e.clientX - rect.left)}px`);
    panel.style.setProperty("--my", `${Math.round(e.clientY - rect.top)}px`);
  }, { passive: true });
}

// === 17. SCROLL RACK-FOCUS, PROGRESSO, VOLTAR AO TOPO & PARALLAX GPU ===
const depthSections = Array.from(document.querySelectorAll(".depth-section"));
const navLinks = Array.from(document.querySelectorAll(".hud-link[data-nav]"));
const depthImgs = Array.from(document.querySelectorAll(".depth-blur-img"));
const scrollProgressBar = document.getElementById("scroll-progress-bar");
const backToTopBtn = document.getElementById("back-to-top");

if (backToTopBtn) {
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function updateScrollFocus() {
  const vh = window.innerHeight;
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  if (scrollProgressBar) {
    scrollProgressBar.style.width = `${Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)).toFixed(2)}%`;
  }
  if (backToTopBtn) {
    backToTopBtn.classList.toggle("visible", scrollY > 520);
  }

  if (!REDUCED_MOTION) {
    depthImgs.forEach((el, idx) => {
      const speed = (idx + 1) * 0.06;
      el.style.transform = `translate3d(0, ${-(scrollY * speed)}px, 0)`;
    });
  }

  let activeId = "perfil";
  let bestScore = -1;

  depthSections.forEach((sec) => {
    const rect = sec.getBoundingClientRect();
    const visibleTop = Math.max(rect.top, 0);
    const visibleBottom = Math.min(rect.bottom, vh);
    const visiblePx = Math.max(0, visibleBottom - visibleTop);
    const ratioOfViewport = visiblePx / vh;
    const ratioOfElement = rect.height > 0 ? visiblePx / rect.height : 0;
    const crossesCenter = rect.top <= vh * 0.62 && rect.bottom >= vh * 0.28;

    const inFocus = REDUCED_MOTION || crossesCenter || ratioOfViewport > 0.22 || ratioOfElement > 0.45;
    sec.classList.toggle("in-focus", inFocus);
    sec.classList.toggle("out-of-focus", !inFocus);

    const secId = sec.dataset.section;
    if (secId && visiblePx > bestScore) {
      bestScore = visiblePx;
      activeId = secId;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.nav === activeId);
  });
}

let scrollTick = false;
window.addEventListener("scroll", () => {
  if (!scrollTick) {
    requestAnimationFrame(() => {
      updateScrollFocus();
      scrollTick = false;
    });
    scrollTick = true;
  }
}, { passive: true });
window.addEventListener("resize", updateScrollFocus, { passive: true });
updateScrollFocus();

// === 18. PARTÍCULAS OTIMIZADAS (desativadas em prefers-reduced-motion) ===
if (!REDUCED_MOTION) {
  function createButterflySprite() {
    const off = document.createElement("canvas");
    off.width = 32;
    off.height = 32;
    const oc = off.getContext("2d");
    oc.translate(16, 16);
    oc.shadowColor = "rgba(255, 255, 255, 0.85)";
    oc.shadowBlur = 7;
    oc.fillStyle = "#ffffff";
    oc.beginPath();
    oc.ellipse(-5, -1, 5.5, 3.6, -0.35, 0, Math.PI * 2);
    oc.ellipse(5, -1, 5.5, 3.6, 0.35, 0, Math.PI * 2);
    oc.fill();
    return off;
  }
  const butterflySprite = createButterflySprite();

  function createParticleLayer(canvasId, count, speedScale, butterflyModulo, maxAlpha, minSize, maxSize) {
    const cvs = document.getElementById(canvasId);
    const c = cvs.getContext("2d", { alpha: true });
    let w, h;
    const pts = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      w = window.innerWidth;
      h = window.innerHeight;
      cvs.width = Math.floor(w * dpr);
      cvs.height = Math.floor(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resize, { passive: true });
    resize();

    for (let i = 0; i < count; i++) {
      pts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * (maxSize - minSize) + minSize,
        vy: -(Math.random() * 0.36 + 0.14) * speedScale,
        vx: (Math.random() - 0.5) * 0.25 * speedScale,
        alpha: Math.random() * maxAlpha + 0.08,
        phase: Math.random() * Math.PI * 2,
        isButterfly: i % butterflyModulo === 0
      });
    }

    let lastTs = 0;
    function step(ts) {
      requestAnimationFrame(step);
      if (document.hidden || (splashActive && canvasId === "fg-particles")) return;
      if (ts - lastTs < 20) return;
      lastTs = ts;

      c.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.phase += 0.045;
        p.x += p.vx + Math.sin(p.phase * 0.5) * 0.12;
        p.y += p.vy;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        c.globalAlpha = p.alpha;
        if (p.isButterfly) {
          const s = p.r * 7.5;
          const flap = Math.max(0.42, Math.abs(Math.cos(p.phase)));
          c.drawImage(butterflySprite, p.x - (s * flap) / 2, p.y - s / 2, s * flap, s);
        } else {
          c.fillStyle = "#ffffff";
          c.fillRect(p.x, p.y, p.r * 1.6, p.r * 1.6);
        }
      }
      c.globalAlpha = 1;
    }
    requestAnimationFrame(step);
  }

  createParticleLayer("bg-particles", 32, 0.85, 6, 0.40, 0.8, 1.9);
  createParticleLayer("fg-particles", 9, 1.25, 3, 0.22, 1.1, 2.2);
}

// === 19. BOOTSTRAP: CARREGAR JSONs E APLICAR IDIOMA ===
async function fetchJsonSafe(path) {
  if (!window.location.protocol.startsWith("http")) return null;
  try {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function bootstrap() {
  // Aplica idioma imediatamente (evita flash em idioma errado)
  setLanguage(currentLang, false);

  const [cfg, portfolio, github, steam] = await Promise.all([
    fetchJsonSafe("data/site-config.json"),
    fetchJsonSafe("data/portfolio.json"),
    fetchJsonSafe("data/github.json"),
    fetchJsonSafe("data/steam.json")
  ]);

  if (cfg) SITE_CONFIG = { ...SITE_CONFIG, ...cfg };
  if (portfolio) PORTFOLIO_DATA = portfolio;
  if (github && Array.isArray(github.projects) && github.projects.length) GITHUB_DATA = github;
  if (steam) STEAM_DATA = steam;

  syncIntakeBadge();
  renderProjects();
  applySteamPayload(STEAM_DATA);
  renderGallery();
  renderDesign(activeDesignFilter);
  updateVisitCounter();
  loadSupportersWall();
  requestAnimationFrame(updateScrollFocus);
}

bootstrap();
