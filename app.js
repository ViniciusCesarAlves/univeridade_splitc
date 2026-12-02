/**
 * Universidade SplitC — Dados de Cursos, Trilhas por Níveis (I, II, III, IV),
 * Hierarquia de Desbloqueio, Estado, Ícones Ikonik & Gerador de Broches.
 *
 * Regra de Hierarquia:
 * - As AULAS do Nível II só são liberadas após concluir o Nível I (e assim por diante: I -> II -> III -> IV).
 * - EXCEÇÃO DA PROVA: O colaborador pode fazer a PROVA de qualquer nível direto (sem assistir às aulas
 *   ou sem ter feito o nível anterior) para comprovar que já domina o conteúdo e conquistar o broche.
 */

const STORAGE_KEY = 'universidade_splitc_state_v3';

// Biblioteca de Ícones no Padrão Oficial do Site SplitC (Ikonik Stroke 2px, round caps/joins)
const SPLITC_ICONS = {
  integration: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" class="${cls}">
      <path d="M9 12H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
      <path d="M12 15V18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
      <path d="M15 12H18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
      <path d="M12 6V9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
      <circle cx="12" cy="20" r="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></circle>
      <circle cx="4" cy="12" r="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></circle>
      <circle cx="20" cy="12" r="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></circle>
      <circle cx="12" cy="4" r="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></circle>
      <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></circle>
    </svg>
  `,
  calculator: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" class="${cls}">
      <path d="M16 6V10M18 8H14M6 13L8 15M8 15L10 17M8 15L10 13M8 15L6 17M18 16.5H14M18 13.5H14M10 8H6M5 21.5H19C20.1046 21.5 21.5 20.1046 21.5 19V5C21.5 3.89543 20.1046 2.5 19 2.5H5C3.89543 2.5 2.5 3.89543 2.5 5V19C2.5 20.1046 3.89543 21.5 5 21.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
    </svg>
  `,
  dashboardEye: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" class="${cls}">
      <path d="M2 12C3.8 7.5 7.5 5 12 5C16.5 5 20.2 7.5 22 12C20.2 16.5 16.5 19 12 19C7.5 19 3.8 16.5 2 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
      <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></circle>
    </svg>
  `,
  paymentLock: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M19 14v1"></path>
      <path d="M19 21v1"></path>
      <path d="M21 15h-2.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-2.5"></path>
      <path d="M8 11v-4a4 4 0 1 1 8 0v4"></path>
      <path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"></path>
      <path d="M13 21h-6a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2h10"></path>
    </svg>
  `,
  database: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <ellipse cx="12" cy="5" rx="8" ry="3"></ellipse>
      <path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"></path>
      <path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"></path>
    </svg>
  `,
  // --- Novos Ícones: Área de Dados & BI ---
  barChart: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <line x1="18" y1="20" x2="18" y2="10"></line>
      <line x1="12" y1="20" x2="12" y2="4"></line>
      <line x1="6" y1="20" x2="6" y2="14"></line>
      <line x1="3" y1="20" x2="21" y2="20"></line>
    </svg>
  `,
  pieChart: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
      <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
    </svg>
  `,
  spreadsheet: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <rect x="3" y="3" width="18" height="18" rx="2"></rect>
      <line x1="3" y1="9" x2="21" y2="9"></line>
      <line x1="3" y1="15" x2="21" y2="15"></line>
      <line x1="9" y1="9" x2="9" y2="21"></line>
      <line x1="15" y1="9" x2="15" y2="21"></line>
    </svg>
  `,
  layers: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
      <polyline points="2 17 12 22 22 17"></polyline>
      <polyline points="2 12 12 17 22 12"></polyline>
    </svg>
  `,
  // --- Novos Ícones: Desenvolvimento & Engenharia ---
  codeTerminal: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <polyline points="16 18 22 12 16 6"></polyline>
      <polyline points="8 6 2 12 8 18"></polyline>
      <line x1="14" y1="4" x2="10" y2="20"></line>
    </svg>
  `,
  gitBranch: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <line x1="6" y1="3" x2="6" y2="15"></line>
      <circle cx="18" cy="6" r="3"></circle>
      <circle cx="6" cy="18" r="3"></circle>
      <path d="M18 9a9 9 0 0 1-9 9"></path>
    </svg>
  `,
  cpuChip: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <rect x="4" y="4" width="16" height="16" rx="2"></rect>
      <rect x="9" y="9" width="6" height="6"></rect>
      <line x1="9" y1="1" x2="9" y2="4"></line>
      <line x1="15" y1="1" x2="15" y2="4"></line>
      <line x1="9" y1="20" x2="9" y2="23"></line>
      <line x1="15" y1="20" x2="15" y2="23"></line>
      <line x1="20" y1="9" x2="23" y2="9"></line>
      <line x1="20" y1="14" x2="23" y2="14"></line>
      <line x1="1" y1="9" x2="4" y2="9"></line>
      <line x1="1" y1="14" x2="4" y2="14"></line>
    </svg>
  `,
  cloudServer: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
    </svg>
  `,
  shieldCheck: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      <path d="m9 12 2 2 4-4"></path>
    </svg>
  `,
  // --- Novos Ícones: Revenue, Comercial, Financeiro & RH ---
  trendingUp: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
      <polyline points="17 6 23 6 23 12"></polyline>
    </svg>
  `,
  targetGoal: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <circle cx="12" cy="12" r="10"></circle>
      <circle cx="12" cy="12" r="6"></circle>
      <circle cx="12" cy="12" r="2"></circle>
    </svg>
  `,
  coinsCommission: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <circle cx="8" cy="8" r="6"></circle>
      <path d="M18.09 10.37A6 6 0 1 1 10.34 18"></path>
      <path d="M7 6h1v4"></path>
      <path d="m16.71 13.88.7.71-2.82 2.82"></path>
    </svg>
  `,
  invoiceDoc: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <line x1="10" y1="9" x2="8" y2="9"></line>
    </svg>
  `,
  usersTeam: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  `,
  briefcaseDeal: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
    </svg>
  `,
  chat: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
      <path d="M8 11h8"></path>
      <path d="M8 15h5"></path>
    </svg>
  `,
  award: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <circle cx="12" cy="8" r="6"></circle>
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>
    </svg>
  `,
  video: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <rect x="2" y="4" width="20" height="16" rx="3"></rect>
      <polygon points="10 9 15 12 10 15 10 9"></polygon>
    </svg>
  `,
  lock: (cls = 'w-4 h-4') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  `,
  checkCircle: (cls = 'w-4 h-4') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="m9 12 2 2 4-4"></path>
    </svg>
  `,
  download: (cls = 'w-4 h-4') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
  `,
  arrowRight: (cls = 'w-4 h-4') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  `,
  externalLink: (cls = 'w-3.5 h-3.5 inline-block ml-1') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
      <polyline points="15 3 21 3 21 9"></polyline>
      <line x1="10" y1="14" x2="21" y2="3"></line>
    </svg>
  `
};

const DEFAULT_USER = {
  name: 'Vinícius Colaborador',
  email: 'vinicius@splitc.com.br',
  role: 'Analista de Dados & Operações',
  department: 'Tecnologia & Produto',
  joinedAt: 'Março 2025',
  bio: 'Construindo soluções orientadas a dados e automação de processos de remuneração variável na SplitC.',
  avatarSeed: 'VC',
  bannerTheme: 'orange',
  // Níveis já concluídos por padrão na demonstração (SQL I e Comunicação Corporativa I)
  completedCourses: ['sql-nivel-1', 'com-corp-nivel-1'],
  completedDates: {
    'sql-nivel-1': '15/11/2026',
    'com-corp-nivel-1': '10/11/2026'
  },
  examScores: {
    'sql-nivel-1': '3/3 (100%)',
    'com-corp-nivel-1': '3/3 (100%)'
  }
};

// Grupos de Filtros Cadastráveis pelo Admin (Seleção Múltipla em Dropdowns Clean)
const FILTER_GROUPS = {
  areas: {
    id: 'areas',
    label: 'Área de Atuação',
    options: ['CS', 'Engenharia', 'Revenue']
  },
  levels: {
    id: 'levels',
    label: 'Nível',
    options: ['N1', 'N2', 'N3', 'N4', 'N5', 'N6']
  },
  examTypes: {
    id: 'examTypes',
    label: 'Avaliação & Prova',
    options: ['Com prova', 'Sem prova']
  },
  keywords: {
    id: 'keywords',
    label: 'Palavras-chave',
    options: [
      'SQL',
      'BigQuery',
      'Excel',
      'SplitC',
      'Comunicação Corporativa',
      'Comunicação com Cliente',
      'Processos de Handoff',
      'Processos de Dados'
    ]
  },
  progress: {
    id: 'progress',
    label: 'Status do Broche',
    options: ['Broche conquistado', 'Em andamento']
  }
};

const COURSE_KEYWORDS = FILTER_GROUPS.keywords.options;

// ============================================================================
// CURSOS PRINCIPAIS (BLOCOS DA HOME) E SEUS NÍVEIS HIERÁRQUICOS (I, II, III, IV)
// ============================================================================
const COURSES = [
  // 1. CURSO DE SQL (Com Níveis I, II, III e IV detalhados conforme exemplo do usuário)
  {
    id: 'sql',
    code: 'SQL',
    title: 'SQL',
    subtitle: 'Dominando Consultas, Modelagem Relacional, BigQuery e Apurações de Comissão na SplitC',
    categoryId: 'dados',
    area: 'CS',
    areas: ['CS', 'Engenharia'],
    levelCodes: ['N1', 'N2', 'N3', 'N4'],
    hasExam: true,
    keywords: ['SQL', 'BigQuery', 'Processos de Dados', 'SplitC'],
    topicTag: 'SQL I ao IV • BigQuery',
    instructor: 'Engenharia de Dados SplitC',
    thumbGradient: 'from-[#190d01] via-[#3a1d04] to-[#f87f06]',
    thumbLabel: 'TRILHA SQL • I AO IV',
    thumbIcon: 'database',
    summary: 'Aprenda desde os comandos fundamentais (SELECT, FROM, WHERE, GROUP BY) até JOINs complexos, Window Functions e otimização no BigQuery.',
    whatYouWillLearn: [
      'Extrair dados com precisão usando SELECT, FROM, WHERE, ORDER BY e operadores lógicos',
      'Agrupar métricas financeiras e de comissões utilizando GROUP BY, HAVING, SUM, COUNT e COALESCE',
      'Relacionar múltiplas tabelas transacionais com INNER JOIN, LEFT JOIN e CTEs (WITH)',
      'Construir rankings, acumulados e comparativos mensais com Window Functions (OVER, PARTITION BY)',
      'Aplicar boas práticas de partição e performance em tabelas do BigQuery da SplitC'
    ],
    requirements: [
      'Acesso ativo ao e-mail institucional @splitc.com.br',
      'Noções básicas de lógica e organização de tabelas/planilhas',
      'Para assistir às aulas de um nível superior (ex: SQL II), é obrigatório concluir o nível anterior (SQL I). A prova, porém, está sempre liberada caso você já domine o assunto.'
    ],
    purpose: 'Capacitar colaboradores de CS, Implantação e Engenharia a consultar, auditar e validar dados de vendas, metas, aceleradores e comissões diretamente no banco de dados e no BigQuery da SplitC com autonomia e risco zero.',
    levels: [
      {
        id: 'sql-nivel-1',
        roman: 'I',
        code: 'SQL I',
        levelCode: 'N1',
        title: 'SQL I: Fundamentos, SELECT, FROM, WHERE e GROUP BY',
        duration: '2h 30m',
        badgeTitle: 'Certificado SQL I — Fundamentos',
        badgeColor: '#f87f06',
        description: 'Domine a estrutura essencial de consultas SQL para filtrar e agrupar dados de apuração com segurança.',
        topics: ['SELECT & FROM', 'WHERE & Filtros', 'GROUP BY & HAVING', 'Tratamento de NULL (COALESCE)'],
        lessons: [
          {
            title: '1. Estrutura das Tabelas da SplitC e Primeiros SELECT / FROM',
            duration: '14:20',
            videoTitle: 'Conhecendo os datasets de vendas, comissionados e regras de cálculo',
            notes: 'Como selecionar apenas as colunas necessárias e evitar consultas pesadas desnecessárias.'
          },
          {
            title: '2. Filtrando Apurações com WHERE, IN, BETWEEN e IS NULL',
            duration: '22:15',
            videoTitle: 'Isolando ciclos mensais, status de pagamento e tratamento de nulos',
            notes: 'Uso prático de operadores lógicos e COALESCE para evitar que valores nulos zerem somas.'
          },
          {
            title: '3. Agregações Financeiras com GROUP BY e HAVING',
            duration: '19:40',
            videoTitle: 'Somando comissões por vendedor e filtrando grupos agregados',
            notes: 'Diferença fundamental entre filtrar linhas antes da agregação (WHERE) e filtrar grupos depois (HAVING).'
          }
        ],
        recommendations: [
          {
            title: 'SQLBolt — Exercícios Interativos de SELECT, WHERE e GROUP BY',
            type: 'Prática Interativa',
            url: 'https://sqlbolt.com/',
            description: 'Resolva exercícios rápidos no navegador para fixar os comandos do Nível I.'
          },
          {
            title: 'Guia de SQL Padrão no Google Cloud BigQuery',
            type: 'Documentação Oficial',
            url: 'https://cloud.google.com/bigquery/docs/reference/standard-sql/query-syntax',
            description: 'Referência oficial da sintaxe utilizada pela engenharia de dados da SplitC.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Qual cláusula SQL é utilizada para filtrar grupos APÓS aplicar funções como SUM() ou COUNT() com GROUP BY?',
            options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
            correctIndex: 1
          },
          {
            type: 'multiple_choice',
            question: '2. Para substituir um valor NULL por zero em uma coluna de comissão no SQL, qual função é recomendada?',
            options: ['COALESCE(valor_comissao, 0)', 'DROP(valor_comissao)', 'LOWER(valor_comissao)', 'CONCAT(valor_comissao)'],
            correctIndex: 0
          },
          {
            type: 'sql_code',
            question: '3. [Desafio Prático SQL] Escreva uma query SQL que selecione o id_vendedor e a soma de valor_comissao (usando SUM) da tabela "apuracoes" filtrando onde status = \'APROVADO\' e agrupando por id_vendedor:',
            visibleTables: ['apuracoes'],
            referenceSolution: "SELECT id_vendedor, SUM(valor_comissao) AS total_comissao\nFROM apuracoes\nWHERE status = 'APROVADO'\nGROUP BY id_vendedor;",
            requiredKeywords: ['SELECT', 'SUM', 'FROM', 'apuracoes', 'WHERE', 'GROUP BY']
          }
        ]
      },
      {
        id: 'sql-nivel-2',
        roman: 'II',
        code: 'SQL II',
        levelCode: 'N2',
        title: 'SQL II: Relacionamentos, INNER JOIN, LEFT JOIN e Subqueries',
        duration: '3h 15m',
        badgeTitle: 'Certificado SQL II — JOINs & Relacionamentos',
        badgeColor: '#e06d00',
        description: 'Cruze tabelas de vendas, cadastro de vendedores, regras de comissão e notas fiscais sem duplicar registros.',
        topics: ['Chaves PK & FK', 'INNER JOIN', 'LEFT JOIN', 'Subqueries & IN'],
        lessons: [
          {
            title: '1. Chaves Primárias, Estrangeiras e Cardinalidade 1:N',
            duration: '16:10',
            videoTitle: 'Entendendo a relação entre Venda, Regra Aplicada e Comissionado',
            notes: 'Como identificar a chave correta no ON para evitar produto cartesiano (linhas duplicadas).'
          },
          {
            title: '2. INNER JOIN vs LEFT JOIN em Auditoria de Comissões',
            duration: '25:50',
            videoTitle: 'Encontrando vendas que ainda não possuem comissão calculada com LEFT JOIN',
            notes: 'Quando usar INNER JOIN (apenas interseção) e quando usar LEFT JOIN + IS NULL para achar pendências.'
          },
          {
            title: '3. Subconsultas no WHERE e no FROM',
            duration: '20:15',
            videoTitle: 'Comparando a venda de um colaborador com a média da equipe',
            notes: 'Estruturando subqueries limpas e preparando terreno para CTEs.'
          }
        ],
        recommendations: [
          {
            title: 'Visual JOINs — Simulador Visual de Conjuntos SQL',
            type: 'Guia Visual',
            url: 'https://joins.spathon.com/',
            description: 'Veja visualmente como INNER, LEFT, RIGHT e FULL JOIN combinam duas tabelas.'
          },
          {
            title: 'Documentação de Integrações e Tabelas SplitC',
            type: 'Portal Técnico',
            url: 'https://suporte.splitc.com.br/docs/integra%C3%A7%C3%B5es',
            description: 'Entenda como os dados de ERPs e CRMs chegam nas tabelas relacionais.'
          }
        ],
        quiz: [
          {
            question: '1. Você precisa listar TODAS as vendas da tabela "vendas", mesmo aquelas que ainda não possuem registro na tabela "apuracoes". Qual JOIN deve usar?',
            options: ['INNER JOIN apuracoes', 'LEFT JOIN apuracoes', 'CROSS JOIN apuracoes', 'NATURAL JOIN apuracoes'],
            correctIndex: 1
          },
          {
            type: 'multiple_choice',
            question: '2. O que acontece se você fizer um JOIN entre duas tabelas e esquecer a condição de ligação (ou errar a chave)?',
            options: [
              'O banco sempre retorna zero linhas',
              'Pode gerar um produto cartesiano, multiplicando e duplicando indevidamente os valores somados',
              'O SQL corrige sozinho',
              'Apaga a tabela original'
            ],
            correctIndex: 1
          },
          {
            type: 'sql_code',
            question: '3. [Desafio Prático SQL] Escreva uma query SQL com INNER JOIN entre as tabelas "vendas" e "vendedores" (ligando por id_vendedor) que retorne o nome do vendedor e o valor_venda apenas das vendas com status_pagamento = \'PAGO\':',
            visibleTables: ['vendas', 'vendedores'],
            referenceSolution: "SELECT v.nome, vd.valor_venda\nFROM vendas vd\nINNER JOIN vendedores v ON vd.id_vendedor = v.id_vendedor\nWHERE vd.status_pagamento = 'PAGO';",
            requiredKeywords: ['SELECT', 'FROM', 'vendas', 'JOIN', 'vendedores', 'ON', 'WHERE']
          }
        ]
      },
      {
        id: 'sql-nivel-3',
        roman: 'III',
        code: 'SQL III',
        levelCode: 'N3',
        title: 'SQL III: CTEs (WITH) e Window Functions para Metas & Aceleradores',
        duration: '3h 40m',
        badgeTitle: 'Certificado SQL III — Window Functions',
        badgeColor: '#cc6805',
        description: 'Organize queries complexas em blocos legíveis com WITH e calcule rankings e acumulados de metas com OVER (PARTITION BY).',
        topics: ['CTEs (Cláusula WITH)', 'ROW_NUMBER & RANK', 'SUM() OVER (PARTITION BY)', 'LAG & LEAD'],
        lessons: [
          {
            title: '1. Modularizando Consultas de Apuração com CTEs (WITH)',
            duration: '19:30',
            videoTitle: 'Transformando queries gigantes em etapas auditáveis passo a passo',
            notes: 'Padrão oficial do time de Dados SplitC para facilitar leitura e manutenção de regras de comissão.'
          },
          {
            title: '2. Window Functions: ROW_NUMBER, RANK e DENSE_RANK',
            duration: '23:45',
            videoTitle: 'Criando rankings de vendedores por regional e removendo duplicatas',
            notes: 'Uso de QUALIFY row_number() = 1 no BigQuery para deduplicação limpa de eventos.'
          },
          {
            title: '3. Acumulados de Meta e Comparativo Mensal (SUM OVER, LAG)',
            duration: '24:10',
            videoTitle: 'Calculando atingimento progressivo de faixa para disparar aceleradores',
            notes: 'Como somar vendas acumuladas ao longo do mês sem colapsar as linhas individuais.'
          }
        ],
        recommendations: [
          {
            title: 'Modern SQL — Common Table Expressions (WITH)',
            type: 'Leitura Avançada',
            url: 'https://modern-sql.com/feature/with',
            description: 'Boas práticas para escrever SQL limpo e modular.'
          },
          {
            title: 'BigQuery Window Functions & QUALIFY Reference',
            type: 'Documentação BigQuery',
            url: 'https://cloud.google.com/bigquery/docs/reference/standard-sql/window-function-calls',
            description: 'Guia completo de funções analíticas no Google BigQuery.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Para que serve a cláusula WITH (Common Table Expression - CTE) em uma query SQL?',
            options: [
              'Para criar blocos temporários nomeados que tornam consultas complexas organizadas e fáceis de auditar',
              'Para alterar a senha do banco de dados',
              'Para deletar colunas permanentes',
              'Para desativar filtros WHERE'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Qual a principal diferença entre uma Window Function (ex: SUM(valor) OVER (...)) e um GROUP BY tradicional?',
            options: [
              'A Window Function calcula o agregado mantendo as linhas individuais detalhadas, sem colapsá-las em uma única linha',
              'A Window Function apaga os dados originais',
              'Não existe diferença',
              'Window Functions só funcionam com textos'
            ],
            correctIndex: 0
          },
          {
            type: 'sql_code',
            question: '3. [Desafio Prático SQL] Escreva uma query SQL que agrupe a tabela "apuracoes" por regional, retornando a regional e a soma total de valor_venda (SUM), filtrando com HAVING apenas regionais cuja soma de valor_venda seja maior que 100000:',
            visibleTables: ['apuracoes', 'vendedores'],
            referenceSolution: "SELECT regional, SUM(valor_venda) AS total_vendas\nFROM apuracoes\nGROUP BY regional\nHAVING SUM(valor_venda) > 100000;",
            requiredKeywords: ['SELECT', 'regional', 'SUM', 'FROM', 'apuracoes', 'GROUP BY', 'HAVING']
          }
        ]
      },
      {
        id: 'sql-nivel-4',
        roman: 'IV',
        code: 'SQL IV',
        levelCode: 'N4',
        title: 'SQL IV: Performance no BigQuery, Particionamento e Auditoria',
        duration: '4h 00m',
        badgeTitle: 'Certificado SQL IV — Especialista BigQuery SplitC',
        badgeColor: '#9b5108',
        description: 'Domine otimização de custos e performance no BigQuery, tabelas particionadas/clusterizadas e auditoria ponta a ponta.',
        topics: ['Particionamento & Clustering', 'Otimização de Custo BigQuery', 'Structs & Arrays (UNNEST)', 'QA & Batimento de Dados'],
        lessons: [
          {
            title: '1. Como Funciona o Armazenamento Colunar e Partição no BigQuery',
            duration: '21:00',
            videoTitle: 'Por que nunca usar SELECT * e sempre filtrar pela partição de data',
            notes: 'Reduzindo em mais de 90% o volume de bytes processados em tabelas históricas.'
          },
          {
            title: '2. Trabalhando com Campos JSON, ARRAY e UNNEST',
            duration: '26:30',
            videoTitle: 'Extraindo parâmetros dinâmicos de regras e payloads de integração',
            notes: 'Como desaninhar arrays de comissionados e regras no BigQuery.'
          },
          {
            title: '3. Script de Auditoria e Reconciliação Automática de Ciclos',
            duration: '22:15',
            videoTitle: 'Garantindo 100% de consistência antes da liberação para pagamento',
            notes: 'Checklist técnico final do especialista em SQL da SplitC.'
          }
        ],
        recommendations: [
          {
            title: 'BigQuery Best Practices: Controlling Costs & Performance',
            type: 'Guia Oficial Google Cloud',
            url: 'https://cloud.google.com/bigquery/docs/best-practices-performance-Overview',
            description: 'Manual oficial de arquitetura e tuning de consultas no BigQuery.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. No BigQuery (banco colunar), qual prática reduz diretamente a quantidade de bytes lidos e o custo da consulta?',
            options: [
              'Usar SELECT * LIMIT 10 sem filtro de partição',
              'Especificar apenas as colunas necessárias no SELECT e filtrar pela coluna de partição (ex: data_referencia)',
              'Fazer CROSS JOIN entre todas as tabelas',
              'Ordenar todas as colunas com ORDER BY'
            ],
            correctIndex: 1
          },
          {
            type: 'multiple_choice',
            question: '2. Qual operador do BigQuery é utilizado para expandir/achatamento de uma coluna do tipo ARRAY (repetida) em linhas?',
            options: ['UNNEST()', 'DROP()', 'TRUNCATE()', 'GRANT()'],
            correctIndex: 0
          },
          {
            type: 'sql_code',
            question: '3. [Desafio Prático SQL de Auditoria] Escreva uma query SQL de batimento na tabela "apuracoes" que retorne o ciclo, a contagem de registros (COUNT) e a soma de valor_comissao (SUM) onde status = \'APROVADO\', agrupado por ciclo e ordenado por ciclo:',
            visibleTables: ['apuracoes', 'regras_split'],
            referenceSolution: "SELECT ciclo, COUNT(*) AS qtd_apuracoes, SUM(valor_comissao) AS total_comissao\nFROM apuracoes\nWHERE status = 'APROVADO'\nGROUP BY ciclo\nORDER BY ciclo;",
            requiredKeywords: ['SELECT', 'COUNT', 'SUM', 'FROM', 'apuracoes', 'WHERE', 'GROUP BY']
          }
        ]
      }
    ]
  },

  // 2. CURSO: EXCEL & SPLITC (Níveis I, II, III)
  {
    id: 'excel-splitc',
    code: 'EXCEL',
    title: 'Excel & Migração SplitC',
    subtitle: 'Tratamento de Planilhas Legadas, Fórmulas Avançadas e Parametrização no Motor SplitC',
    categoryId: 'dados',
    area: 'CS',
    areas: ['CS', 'Revenue'],
    levelCodes: ['N1', 'N2', 'N3'],
    hasExam: true,
    keywords: ['Excel', 'SplitC', 'Processos de Dados'],
    topicTag: 'Excel I ao III • SplitC',
    instructor: 'Time de Implantação & Dados SplitC',
    thumbGradient: 'from-[#242424] via-[#462302] to-[#cc6805]',
    thumbLabel: 'TRILHA EXCEL • I AO III',
    thumbIcon: 'calculator',
    summary: 'Higienize bases de clientes, domine PROCX, SOMASES, Tabelas Dinâmicas e traduza planilhas complexas de comissão para a plataforma SplitC.',
    whatYouWillLearn: [
      'Higienizar arquivos CSV/XLSX evitando perda de zeros à esquerda em CPF/CNPJ e erros de data/moeda',
      'Dominar funções de busca e conciliação: PROCX (XLOOKUP), ÍNDICE/CORRESP, SOMASES e CONT.SES',
      'Mapear planilhas manuais de comissão (metas, pisos, tetos, aceleradores) para regras automáticas na SplitC'
    ],
    requirements: [
      'Conhecimento básico de navegação em planilhas (Excel ou Google Sheets)',
      'Respeitar a progressão de aulas Nível I → Nível II → Nível III (provas liberadas a qualquer momento)'
    ],
    purpose: 'Substituir planilhas manuais propensas a erros pelo motor automatizado da SplitC, reduzindo em até 80% o tempo de fechamento de remuneração variável dos nossos clientes.',
    levels: [
      {
        id: 'excel-nivel-1',
        roman: 'I',
        code: 'EXCEL I',
        levelCode: 'N1',
        title: 'Excel I: Higienização de Bases, CSVs, CPF/CNPJ e Formatação',
        duration: '1h 45m',
        badgeTitle: 'Certificado Excel I — Tratamento de Bases',
        badgeColor: '#f87f06',
        description: 'Prepare arquivos limpos e padronizados para importação sem erros de encoding ou tipagem.',
        topics: ['Importação CSV UTF-8', 'Preservação de CPF/CNPJ', 'Padronização de Datas e Moedas', 'Remoção de Duplicatas'],
        lessons: [
          {
            title: '1. Importando CSVs sem Corromper Caracteres ou Documentos',
            duration: '16:10',
            videoTitle: 'Definindo colunas de CPF/CNPJ como Texto e encoding UTF-8',
            notes: 'O erro número 1 em planilhas financeiras é perder o zero à esquerda do CNPJ ao abrir um CSV direto.'
          },
          {
            title: '2. Limpeza com ARRUMAR, TEXTO, VALOR e SUBSTITUIR',
            duration: '18:20',
            videoTitle: 'Eliminando espaços invisíveis e convertendo separadores decimais',
            notes: 'Checklist obrigatório antes de subir qualquer base histórica na SplitC.'
          }
        ],
        recommendations: [
          {
            title: 'SplitC vs Planilha/Excel vs ERP — Comparativo Oficial',
            type: 'Material SplitC',
            url: 'https://www.splitc.com.br/splitc-vs-planilha-erp',
            description: 'Veja como a SplitC elimina os riscos operacionais das planilhas manuais.'
          }
        ],
        quiz: [
          {
            question: '1. Ao abrir um arquivo CSV de comissionados no Excel, qual cuidado evita perder os zeros à esquerda de um CNPJ ou CPF?',
            options: [
              'Formatar a coluna como Moeda',
              'Importar os dados definindo a coluna de documento como tipo Texto',
              'Apagar os primeiros dígitos',
              'Multiplicar por 100'
            ],
            correctIndex: 1
          },
          {
            question: '2. Qual função do Excel remove espaços extras indesejados no início e no final de nomes ou códigos?',
            options: ['ARRUMAR (TRIM)', 'SOMA', 'HOJE', 'ALEATÓRIO'],
            correctIndex: 0
          },
          {
            question: '3. Qual o padrão de codificação recomendado para arquivos CSV que contêm acentos em português?',
            options: ['UTF-8', 'Binário puro', 'Imagem BMP', 'Sem extensão'],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'excel-nivel-2',
        roman: 'II',
        code: 'EXCEL II',
        levelCode: 'N2',
        title: 'Excel II: Cruzamento com PROCX, SOMASES e Tabelas Dinâmicas',
        duration: '2h 20m',
        badgeTitle: 'Certificado Excel II — Fórmulas & Conciliação',
        badgeColor: '#cc6805',
        description: 'Cruze relatórios de vendas e pagamentos com rapidez e valide fechamentos usando Tabelas Dinâmicas.',
        topics: ['PROCX (XLOOKUP)', 'SOMASES & CONT.SES', 'Tabelas Dinâmicas', 'Auditoria de Fórmulas'],
        lessons: [
          {
            title: '1. Dominando o PROCX no Lugar do PROCV Antigo',
            duration: '22:00',
            videoTitle: 'Buscando chaves à esquerda e tratando valores não encontrados com segurança',
            notes: 'Como cruzar a base do ERP do cliente com o relatório exportado da SplitC.'
          },
          {
            title: '2. Conciliação Rápida com SOMASES e Tabelas Dinâmicas',
            duration: '24:30',
            videoTitle: 'Validando totais por regra de comissão, filial e período',
            notes: 'Montando um resumo executivo de batimento em menos de 5 minutos.'
          }
        ],
        recommendations: [
          {
            title: 'Documentação Microsoft — Função PROCX',
            type: 'Guia Oficial',
            url: 'https://support.microsoft.com/pt-br/excel',
            description: 'Sintaxe completa e exemplos avançados de PROCX.'
          }
        ],
        quiz: [
          {
            question: '1. Qual função moderna do Excel substitui o PROCV permitindo buscar valores à esquerda e definir retorno padrão caso não encontre?',
            options: ['PROCX (XLOOKUP)', 'SOMARPRODUTO', 'ARRED', 'CONCATENAR'],
            correctIndex: 0
          },
          {
            question: '2. Para somar comissões apenas quando o status for "Aprovado" E a regional for "Sul", qual função utilizamos?',
            options: ['SOMASES (SUMIFS)', 'MÉDIA', 'MÍNIMO', 'CONT.NÚM'],
            correctIndex: 0
          },
          {
            question: '3. Qual recurso do Excel permite agrupar milhares de linhas de vendas por vendedor e mês sem escrever fórmulas?',
            options: ['Tabela Dinâmica (Pivot Table)', 'Cor da Fonte', 'Zoom', 'Quebra de Página'],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'excel-nivel-3',
        roman: 'III',
        code: 'EXCEL III',
        levelCode: 'N3',
        title: 'Excel III: Da Planilha de Comissão para o Motor de Regras SplitC',
        duration: '2h 40m',
        badgeTitle: 'Certificado Excel III — Arquiteto de Migração SplitC',
        badgeColor: '#9b5108',
        description: 'Aprenda a dissecar a lógica de uma planilha complexa do cliente e configurá-la no motor automático da SplitC.',
        topics: ['Desconstrução de Fórmulas SE Aninhadas', 'Tabelas de Faixas, Pisos e Tetos', 'Aceleradores e Deflatores', 'Homologação Paralela'],
        lessons: [
          {
            title: '1. Traduzindo Fórmulas SE() Gigantes para Regras Parametrizadas',
            duration: '25:10',
            videoTitle: 'Identificando elegibilidade, gatilhos, metas e taxas na planilha do cliente',
            notes: 'Método oficial de implantação da SplitC para modelagem de planos de comissão.'
          }
        ],
        recommendations: [
          {
            title: 'Tour do Produto SplitC — Regras e Cálculos',
            type: 'Produto SplitC',
            url: 'https://www.splitc.com.br/produto',
            description: 'Veja como regras complexas ganham transparência e rastreabilidade na plataforma.'
          }
        ],
        quiz: [
          {
            question: '1. Qual é a principal vantagem de migrar o cálculo de remuneração variável do Excel para o software da SplitC?',
            options: [
              'Reduzir em até 80% o tempo de apuração, eliminando erros manuais e dando transparência em dashboards',
              'Deixar o processo manual',
              'Impedir auditoria',
              'Remover metas'
            ],
            correctIndex: 0
          },
          {
            question: '2. Ao migrar a planilha de um cliente para a SplitC, o que fazemos na etapa de "Homologação Paralela"?',
            options: [
              'Comparamos o resultado calculado pelo motor SplitC com o fechamento esperado pelo cliente para garantir 100% de precisão',
              'Apagamos os dados históricos',
              'Ignoramos diferenças de regras',
              'Não testamos aceleradores'
            ],
            correctIndex: 0
          },
          {
            question: '3. O que são "Piso" e "Teto" em uma regra de comissão configurada na SplitC?',
            options: [
              'O limite mínimo para começar a comissionar (ou valor mínimo garantido) e o limite máximo de ganho/pagamento da regra',
              'Partes físicas do escritório',
              'Nomes de pastas no computador',
              'Tipos de cabos de rede'
            ],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 3. CURSO: COMUNICAÇÃO CORPORATIVA & INTERNA (Níveis I, II)
  {
    id: 'com-corporativa',
    code: 'COM CORP',
    title: 'Comunicação Corporativa',
    subtitle: 'Comunicação Assíncrona, Alinhamento entre Times e Cultura de Alta Performance na SplitC',
    categoryId: 'comunicacao',
    area: 'Revenue',
    areas: ['Revenue', 'CS', 'Engenharia'],
    levelCodes: ['N1', 'N2'],
    hasExam: true,
    keywords: ['Comunicação Corporativa', 'SplitC'],
    topicTag: 'Comunicação I e II • Cultura',
    instructor: 'People & Cultura SplitC',
    thumbGradient: 'from-[#190d01] via-[#2b1806] to-[#ea580c]',
    thumbLabel: 'COMUNICAÇÃO • I E II',
    thumbIcon: 'chat',
    summary: 'Escreva mensagens objetivas, estruture alinhamentos sem ruído e domine os ritos e canais internos da SplitC.',
    whatYouWillLearn: [
      'Aplicar o modelo Contexto + Objetivo + Prazo + Ação em todas as comunicações assíncronas',
      'Conduzir reuniões enxutas com pauta prévia e registro claro de responsáveis (owners)',
      'Dar e receber feedbacks construtivos alinhados à cultura de transparência da SplitC'
    ],
    requirements: [
      'Curso obrigatório de onboarding para todas as áreas (CS, Engenharia e Revenue)'
    ],
    purpose: 'Garantir velocidade, clareza e respeito ao tempo de foco de todos os colaboradores através de uma comunicação limpa e documentada.',
    levels: [
      {
        id: 'com-corp-nivel-1',
        roman: 'I',
        code: 'COM I',
        levelCode: 'N1',
        title: 'Comunicação I: Assincronismo sem Ruído e Etiqueta nos Canais',
        duration: '1h 20m',
        badgeTitle: 'Certificado Comunicação Corporativa I',
        badgeColor: '#f87f06',
        description: 'Elimine o "Oi, tudo bem?" vazio e envie mensagens completas que aceleram a tomada de decisão.',
        topics: ['Princípio NoHello', 'Estrutura COPA (Contexto, Objetivo, Prazo, Ação)', 'Uso de Threads e Canais'],
        lessons: [
          {
            title: '1. Contexto Completo na Primeira Mensagem',
            duration: '15:00',
            videoTitle: 'Como formular pedidos claros sem interromper o fluxo do colega',
            notes: 'Incluir links, prints e o que você já tentou reduz pela metade o tempo de resposta.'
          }
        ],
        recommendations: [
          {
            title: 'Guia NoHello — Comunicação Assíncrona Eficiente',
            type: 'Leitura Rápida',
            url: 'https://nohello.net/pt-br/',
            description: 'Por que enviar a pergunta completa de uma vez ajuda todo o time.'
          }
        ],
        quiz: [
          {
            question: '1. Na cultura de comunicação assíncrona da SplitC, qual a melhor forma de acionar um colega no chat interno?',
            options: [
              'Mandar apenas "Oi" e esperar horas até a pessoa responder',
              'Enviar a saudação já acompanhada do contexto completo, link/evidência e ação esperada',
              'Ligar sem avisar para qualquer dúvida simples',
              'Mandar uma palavra por linha'
            ],
            correctIndex: 1
          },
          {
            question: '2. Quais são os 4 elementos que tornam um comunicado interno claro e acionável?',
            options: [
              'Contexto, Objetivo, Prazo e Ação esperada',
              'Textos sem parágrafos',
              'Uso exclusivo de siglas sem explicação',
              'Mensagens sem assunto'
            ],
            correctIndex: 0
          },
          {
            question: '3. Por que devemos responder dentro da Thread (tópico) nos canais coletivos da SplitC?',
            options: [
              'Para manter o histórico organizado no mesmo contexto e não poluir o canal principal',
              'Para esconder a resposta',
              'Porque o chat bloqueia mensagens fora da thread',
              'Apenas por hábito'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'com-corp-nivel-2',
        roman: 'II',
        code: 'COM II',
        levelCode: 'N2',
        title: 'Comunicação II: Condução de Ritos, Atas Acionáveis e Feedback',
        duration: '1h 40m',
        badgeTitle: 'Certificado Comunicação Corporativa II',
        badgeColor: '#cc6805',
        description: 'Lidere reuniões produtivas, documente decisões e fortaleça a colaboração entre áreas.',
        topics: ['Reuniões com Pauta e Owner', 'Registro de Decisões', 'Comunicação entre Áreas'],
        lessons: [
          {
            title: '1. Como Transformar Reuniões em Decisões Documentadas',
            duration: '18:40',
            videoTitle: 'Checklist de 3 minutos ao final de cada call: O quê, Quem e Quando',
            notes: 'Nenhuma reunião termina sem os próximos passos escritos.'
          }
        ],
        recommendations: [
          {
            title: 'SplitTalks & Eventos Oficiais SplitC',
            type: 'Cultura SplitC',
            url: 'https://www.splitc.com.br/splittalks',
            description: 'Acompanhe nossos encontros e conteúdos sobre liderança e performance.'
          }
        ],
        quiz: [
          {
            question: '1. Ao finalizar uma reunião de alinhamento interno entre duas áreas, qual é o passo indispensável?',
            options: [
              'Esquecer o que foi falado',
              'Registrar um resumo curto com decisões tomadas, responsáveis (owners) e prazos',
              'Apagar o convite da agenda',
              'Sair sem definir próximos passos'
            ],
            correctIndex: 1
          },
          {
            question: '2. Quando uma reunião síncrona PODE ser substituída por uma mensagem assíncrona?',
            options: [
              'Quando se trata apenas de um informativo ou atualização de status que pode ser lida em 2 minutos',
              'Nunca, tudo exige reunião de 1 hora',
              'Quando ninguém sabe o objetivo do projeto',
              'Em momentos de crise urgente'
            ],
            correctIndex: 0
          },
          {
            question: '3. O que caracteriza um feedback construtivo no padrão de cultura da SplitC?',
            options: [
              'Ser específico, baseado em fatos/exemplos reais e focado em evolução e solução',
              'Ser vago e genérico',
              'Falar apenas seis meses depois do ocorrido',
              'Não ouvir o outro lado'
            ],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 4. CURSO: COMUNICAÇÃO COM CLIENTE (Níveis I, II)
  {
    id: 'com-cliente',
    code: 'COM CLIENTE',
    title: 'Comunicação com Cliente',
    subtitle: 'Atendimento Consultivo, Gestão de Expectativas e Transparência em Projetos de RV',
    categoryId: 'comunicacao',
    area: 'CS',
    areas: ['CS', 'Revenue'],
    levelCodes: ['N2', 'N3'],
    hasExam: true,
    keywords: ['Comunicação com Cliente', 'SplitC'],
    topicTag: 'Relacionamento I e II • CS',
    instructor: 'Customer Success & Suporte SplitC',
    thumbGradient: 'from-[#1f2c3d] via-[#2c221E] to-[#f87f06]',
    thumbLabel: 'CLIENTE & CS • I E II',
    thumbIcon: 'dashboardEye',
    summary: 'Conduza reuniões e chamados com gestores de RH, Finanças e Comercial dos clientes SplitC com clareza, empatia e foco em solução.',
    whatYouWillLearn: [
      'Traduzir regras técnicas de cálculo e integrações para linguagem executiva de negócios',
      'Gerenciar expectativas e comunicar prazos com proatividade durante fechamentos de comissão',
      'Conduzir apresentações de resultados, QBRs e planos de ação com clientes Enterprise'
    ],
    requirements: [
      'Recomendado ter concluído Comunicação Corporativa I'
    ],
    purpose: 'Encantar clientes da SplitC (como Movida, Cacau Show, Direcional, Volvo e Fini) através de um atendimento consultivo, transparente e seguro.',
    levels: [
      {
        id: 'com-cli-nivel-1',
        roman: 'I',
        code: 'CLIENTE I',
        levelCode: 'N2',
        title: 'Comunicação com Cliente I: Clareza Técnica e Gestão de Expectativas',
        duration: '2h 00m',
        badgeTitle: 'Certificado Comunicação com Cliente I',
        badgeColor: '#f87f06',
        description: 'Aprenda a explicar regras de apuração e status de chamados com transparência e previsibilidade.',
        topics: ['Tom de Voz SplitC', 'Tradução Técnico → Negócio', 'Comunicação Proativa de Prazos'],
        lessons: [
          {
            title: '1. Explicando Cálculos e Regras com Transparência',
            duration: '17:30',
            videoTitle: 'Como demonstrar o extrato de cálculo da SplitC para o gestor do cliente',
            notes: 'Sempre apoiar a explicação nos dados auditáveis da plataforma.'
          }
        ],
        recommendations: [
          {
            title: 'Cases de Sucesso SplitC',
            type: 'Cases Oficiais',
            url: 'https://www.splitc.com.br/clientes',
            description: 'Conheça as histórias reais dos clientes atendidos pela SplitC.'
          }
        ],
        quiz: [
          {
            question: '1. Quando um cliente reporta uma dúvida sobre o cálculo de comissão de um vendedor, qual a postura correta?',
            options: [
              'Responder apenas com um código técnico sem contexto',
              'Demonstrar com transparência o extrato da regra aplicada no motor SplitC, explicando cada etapa em linguagem de negócio',
              'Demorar dias para dar retorno',
              'Culpar o usuário'
            ],
            correctIndex: 1
          },
          {
            question: '2. Se uma validação de dados vai levar mais tempo do que o previsto, como gerenciar a expectativa do cliente?',
            options: [
              'Ficar em silêncio até a semana seguinte',
              'Avisar proativamente sobre o andamento da análise e informar o novo horário previsto para retorno',
              'Encerrar o chamado sem resposta',
              'Ignorar a mensagem'
            ],
            correctIndex: 1
          },
          {
            question: '3. Qual é o tom de voz oficial da SplitC no relacionamento com parceiros e clientes?',
            options: [
              'Consultivo, ágil, transparente e orientado à solução',
              'Frio e robótico',
              'Informal demais com gírias',
              'Defensivo'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'com-cli-nivel-2',
        roman: 'II',
        code: 'CLIENTE II',
        levelCode: 'N3',
        title: 'Comunicação com Cliente II: Gestão de Crise, Fechamento Crítico e QBR',
        duration: '2h 15m',
        badgeTitle: 'Certificado Comunicação com Cliente II',
        badgeColor: '#cc6805',
        description: 'Conduza momentos críticos de fechamento de folha/comissão com serenidade, plano de ação e liderança.',
        topics: ['Protocolo de Incidentes', 'Reuniões Executivas (QBR)', 'Negociação de Escopo e SLA'],
        lessons: [
          {
            title: '1. Estrutura de Resposta em Fechamentos Críticos',
            duration: '21:10',
            videoTitle: 'Reconhecimento, Diagnóstico, Plano de Ação e Próxima Atualização',
            notes: 'Como transmitir máxima confiança técnica para diretores e gestores do cliente.'
          }
        ],
        recommendations: [
          {
            title: 'Central de Suporte SplitC',
            type: 'Base de Conhecimento',
            url: 'https://suporte.splitc.com.br/',
            description: 'Documentação oficial de apoio ao cliente.'
          }
        ],
        quiz: [
          {
            question: '1. Quais são os 4 pilares de uma comunicação executiva durante um incidente ou ajuste urgente em dia de fechamento?',
            options: [
              'Reconhecimento imediato, Status atual claro, Plano de ação em andamento e Horário da próxima atualização',
              'Prometer prazos impossíveis sem consultar a engenharia',
              'Omitir o que aconteceu',
              'Transferir a responsabilidade para outro time na frente do cliente'
            ],
            correctIndex: 0
          },
          {
            question: '2. Qual é o objetivo de uma reunião de QBR (Quarterly Business Review) com o cliente SplitC?',
            options: [
              'Apresentar o valor gerado (tempo economizado, volume apurado, evolução da operação) e alinhar os próximos passos estratégicos',
              'Apenas conversar sem pauta e sem dados',
              'Discutir chamados antigos já resolvidos',
              'Ler o contrato em voz alta'
            ],
            correctIndex: 0
          },
          {
            question: '3. Quando o cliente solicita uma mudança de regra fora do escopo combinado em cima da hora do pagamento, como agir?',
            options: [
              'Acolher a necessidade, explicar com transparência o impacto no prazo/validação e alinhar a melhor janela segura de execução',
              'Alterar direto em produção sem testar',
              'Dizer apenas "não" sem explicar o motivo',
              'Desligar a chamada'
            ],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 5. CURSO: PROCESSOS DE HANDOFF (Níveis I, II)
  {
    id: 'proc-handoff',
    code: 'HANDOFF',
    title: 'Processos de Handoff',
    subtitle: 'Passagem de Bastão Estruturada entre Comercial, Implantação, Dados e Customer Success',
    categoryId: 'processos',
    area: 'Revenue',
    areas: ['Revenue', 'CS'],
    levelCodes: ['N3', 'N4'],
    hasExam: true,
    keywords: ['Processos de Handoff', 'Comunicação Corporativa', 'SplitC'],
    topicTag: 'Handoff I e II • Fluxos',
    instructor: 'Excelência Operacional SplitC',
    thumbGradient: 'from-[#190d01] via-[#462302] to-[#fbab5b]',
    thumbLabel: 'HANDOFF • I E II',
    thumbIcon: 'paymentLock',
    summary: 'Garanta continuidade total e zero perda de contexto em todas as transições de projetos e clientes dentro da SplitC.',
    whatYouWillLearn: [
      'Executar o checklist obrigatório de transição Comercial (Sales) → Implantação',
      'Documentar regras de comissão, fontes de dados, homologação e critérios de aceite para CS',
      'Auditar SLAs e impedir que o cliente precise repetir informações já fornecidas'
    ],
    requirements: [
      'Conhecimento geral da jornada do cliente na SplitC'
    ],
    purpose: 'Eliminar retrabalho interno e proporcionar uma experiência fluida para o cliente desde a assinatura do contrato até a operação contínua.',
    levels: [
      {
        id: 'handoff-nivel-1',
        roman: 'I',
        code: 'HANDOFF I',
        levelCode: 'N3',
        title: 'Handoff I: Transição Sales → Implantação & Kickoff Perfeito',
        duration: '1h 50m',
        badgeTitle: 'Certificado Handoff I — Sales & Implantação',
        badgeColor: '#f87f06',
        description: 'Tudo o que precisa estar documentado no fechamento comercial para iniciar a implantação com velocidade.',
        topics: ['Dossiê do Cliente', 'Mapeamento Inicial de Fontes (ERP/CRM)', 'Critérios de Aceite de Kickoff'],
        lessons: [
          {
            title: '1. O Checklist Obrigatório antes do Kickoff com o Cliente',
            duration: '16:45',
            videoTitle: 'Validando escopo contratado, regras de RV e stakeholders do cliente',
            notes: 'O time de Implantação revisa todo o dossiê antes da primeira reunião com o cliente.'
          }
        ],
        recommendations: [
          {
            title: 'Visão Geral do Produto SplitC',
            type: 'Tour Oficial',
            url: 'https://www.splitc.com.br/produto',
            description: 'As 4 etapas da operação: Integração, Regras, Dashboards e Pagamento.'
          }
        ],
        quiz: [
          {
            question: '1. Qual é o principal objetivo de um processo estruturado de Handoff entre duas áreas da SplitC?',
            options: [
              'Burocratizar o trabalho',
              'Garantir continuidade sem perda de contexto, evitando retrabalho e evitando que o cliente repita informações',
              'Transferir problemas sem documentação',
              'Eliminar checklists'
            ],
            correctIndex: 1
          },
          {
            question: '2. Quando uma passagem de bastão (Handoff) é considerada oficialmente concluída?',
            options: [
              'Assim que um link solto é enviado no chat',
              'Quando o checklist padrão está completo e a área receptora valida que possui todos os insumos para seguir',
              'Quando o prazo já venceu',
              'Sem preencher nenhuma regra'
            ],
            correctIndex: 1
          },
          {
            question: '3. O que deve acontecer caso falte uma informação crítica no momento do Handoff?',
            options: [
              'Assumir qualquer valor aleatório',
              'Acionar imediatamente o responsável pela etapa anterior com base nos critérios de aceite para completar o dado',
              'Ignorar a falha',
              'Cancelar o projeto'
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: 'handoff-nivel-2',
        roman: 'II',
        code: 'HANDOFF II',
        levelCode: 'N4',
        title: 'Handoff II: Transição Implantação → Operação Contínua (CS & Dados)',
        duration: '2h 10m',
        badgeTitle: 'Certificado Handoff II — Go-Live & CS',
        badgeColor: '#cc6805',
        description: 'Critérios técnicos de Go-Live, entrega do primeiro ciclo homologado e passagem definitiva para CS.',
        topics: ['Termo de Homologação do 1º Ciclo', 'Documentação Técnica das Regras', 'Rito de Passagem para CS'],
        lessons: [
          {
            title: '1. Garantindo um Go-Live Estável e Documentado',
            duration: '19:20',
            videoTitle: 'Entregando o mapa de integrações e memória de cálculo para o time de CS',
            notes: 'Como garantir que qualquer analista de CS entenda as particularidades da conta em 10 minutos.'
          }
        ],
        recommendations: [
          {
            title: 'Tour Guiado da Plataforma SplitC',
            type: 'Experiência Interativa',
            url: 'https://www.splitc.com.br/tour-guiado',
            description: 'Navegue pelo fluxo completo de operação do cliente.'
          }
        ],
        quiz: [
          {
            question: '1. Qual é o marco técnico indispensável para que um projeto saia de Implantação e seja entregue para CS (Operação Contínua)?',
            options: [
              'Ter o primeiro ciclo de apuração calculado, homologado pelo cliente e com regras/integrações 100% documentadas',
              'Apenas ter criado o login do cliente sem nenhuma regra configurada',
              'Não ter testado os cálculos',
              'Fazer a passagem sem reunião de alinhamento'
            ],
            correctIndex: 0
          },
          {
            question: '2. Por que a memória de cálculo e as exceções do cliente devem ficar registradas no documento de Handoff?',
            options: [
              'Para que o time de CS e Dados tenha rastreabilidade imediata nos próximos ciclos mensais sem depender da memória individual',
              'Apenas para ocupar espaço',
              'Porque as regras mudam sozinhas',
              'Para esconder informações do time'
            ],
            correctIndex: 0
          },
          {
            question: '3. Quem participa do rito final de passagem de Implantação para CS?',
            options: [
              'O especialista de Implantação, o CSM que assumirá a conta e, no marco de encerramento de setup, os pontos focais do cliente',
              'Ninguém',
              'Apenas fornecedores externos',
              'Somente quem não participou do projeto'
            ],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 6. CURSO: PROCESSOS DE DADOS & INTEGRAÇÕES (Níveis I, II)
  {
    id: 'proc-dados',
    code: 'PROC DADOS',
    title: 'Processos de Dados',
    subtitle: 'Governança, Integrações (+500 Fontes), Qualidade de Dados (QA) e Segurança LGPD',
    categoryId: 'processos',
    area: 'Engenharia',
    areas: ['Engenharia', 'CS'],
    levelCodes: ['N4', 'N5'],
    hasExam: true,
    keywords: ['Processos de Dados', 'SQL', 'BigQuery', 'SplitC'],
    topicTag: 'Governança I e II • QA',
    instructor: 'Governança & Engenharia de Dados SplitC',
    thumbGradient: 'from-[#242424] via-[#190d01] to-[#f87f06]',
    thumbLabel: 'PROCESSOS DADOS • I E II',
    thumbIcon: 'integration',
    summary: 'Domine o fluxo oficial de integração com ERPs/CRMs, especificação de demandas, QA numérico de apurações e conformidade LGPD.',
    whatYouWillLearn: [
      'Especificar demandas de integração e dados com clareza de campos, chaves, granularidade e SLA',
      'Executar o protocolo de QA (Quality Assurance) e batimento numérico antes de liberar apurações',
      'Cumprir integralmente as diretrizes de Segurança da Informação, ICP-Brasil e LGPD na SplitC'
    ],
    requirements: [
      'Recomendado para todos os analistas de Engenharia, Dados e CS'
    ],
    purpose: 'Assegurar integridade absoluta, rastreabilidade para auditoria e segurança jurídica desde a ingestão dos dados até o pagamento das comissões.',
    levels: [
      {
        id: 'proc-dados-nivel-1',
        roman: 'I',
        code: 'DADOS I',
        levelCode: 'N4',
        title: 'Processos de Dados I: Integrações, Especificação e SLA',
        duration: '2h 00m',
        badgeTitle: 'Certificado Processos de Dados I — Integrações',
        badgeColor: '#f87f06',
        description: 'Como conectar APIs, bancos de dados, ERPs e CRMs mantendo consistência e rastreabilidade.',
        topics: ['Conectores Plug-and-Play & APIs', 'Briefing Técnico de Dados', 'Gestão de Filas e SLA'],
        lessons: [
          {
            title: '1. Como Especificar uma Integração ou Demanda de Dados',
            duration: '15:50',
            videoTitle: 'Mapeando endpoints, chaves primárias, periodicidade e volume',
            notes: 'Uma especificação bem feita evita 70% dos ciclos de retrabalho.'
          }
        ],
        recommendations: [
          {
            title: 'Documentação Oficial de Integrações SplitC',
            type: 'Portal Técnico',
            url: 'https://suporte.splitc.com.br/docs/integra%C3%A7%C3%B5es',
            description: 'Guias de integração via API, Webhooks, SFTP e conectores nativos.'
          }
        ],
        quiz: [
          {
            question: '1. Ao abrir uma solicitação para o time de Dados configurar uma integração ou relatório, o que deve constar obrigatoriamente?',
            options: [
              'Apenas a frase "Preciso disso urgente"',
              'Objetivo da regra, campos de origem (ERP/CRM), filtros/período, granularidade e critérios de validação',
              'Somente a cor do painel',
              'Nenhum contexto'
            ],
            correctIndex: 1
          },
          {
            question: '2. Por que centralizamos informações que antes estavam espalhadas em planilhas dentro da plataforma SplitC?',
            options: [
              'Para manter a operação de Remuneração Variável atualizada, auditável e pronta para cálculo com risco zero',
              'Para dificultar o acesso',
              'Porque cada vendedor deve calcular no papel',
              'Apenas por estética'
            ],
            correctIndex: 0
          },
          {
            question: '3. Qual mecanismo permite que um ERP ou CRM envie eventos de vendas em tempo real para a SplitC?',
            options: ['APIs REST e Webhooks', 'Correio impresso', 'Arquivo de áudio', 'Protetor de tela'],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'proc-dados-nivel-2',
        roman: 'II',
        code: 'DADOS II',
        levelCode: 'N5',
        title: 'Processos de Dados II: QA de Apuração, Auditoria e LGPD',
        duration: '2h 30m',
        badgeTitle: 'Certificado Processos de Dados II — Governança & QA',
        badgeColor: '#d96b00',
        description: 'Protocolo de validação de qualidade numérica, proteção de dados sensíveis (LGPD) e validade jurídica.',
        topics: ['Checklist de QA Numérico', 'Mascaramento & LGPD', 'Trilha de Auditoria e Assinatura ICP-Brasil'],
        lessons: [
          {
            title: '1. Dupla Checagem e Homologação de Números antes do Pagamento',
            duration: '20:35',
            videoTitle: 'Batimento de soma total, contagem de CPFs/CNPJs e detecção de outliers',
            notes: 'Regra de ouro: nenhum lote financeiro segue sem validação de sanidade.'
          }
        ],
        recommendations: [
          {
            title: 'Política de Privacidade e Conformidade SplitC',
            type: 'Governança & LGPD',
            url: 'https://www.splitc.com.br/politica-de-privacidade',
            description: 'Práticas oficiais de proteção de dados e segurança da informação.'
          }
        ],
        quiz: [
          {
            question: '1. Antes de liberar um ciclo de apuração ou dashboard para o cliente, qual etapa do Processo de Dados é obrigatória?',
            options: [
              'Executar o checklist de QA/homologação validando se os totais batem com a base de origem',
              'Enviar sem conferir os números para ganhar tempo',
              'Apagar os filtros de data',
              'Alterar os valores manualmente'
            ],
            correctIndex: 0
          },
          {
            question: '2. Segundo a LGPD e as políticas de segurança da SplitC, como devemos tratar dados pessoais e financeiros de comissionados?',
            options: [
              'Com acesso restrito pelo princípio do privilégio mínimo, sem compartilhar planilhas com dados reais em canais públicos',
              'Publicando em links abertos na internet',
              'Enviando senhas por chat',
              'Salvando em computadores públicos'
            ],
            correctIndex: 0
          },
          {
            question: '3. Qual recurso da SplitC garante segurança jurídica no aceite de políticas de comissão pelos participantes?',
            options: [
              'Módulo de aceite de políticas e assinatura digital com validade jurídica (padrão ICP-Brasil) e trilha de auditoria',
              'Acordo verbal sem registro',
              'Mensagem temporária',
              'Post-it na mesa'
            ],
            correctIndex: 0
          }
        ]
      }
    ]
  }
];

// ============================================================================
// PERSISTÊNCIA DINÂMICA DO CATÁLOGO DE CURSOS & PALAVRAS-CHAVE (PAINEL ADMIN)
// ============================================================================
const CUSTOM_COURSES_STORAGE_KEY = 'universidade_splitc_catalog_v5';
const CUSTOM_KEYWORDS_STORAGE_KEY = 'universidade_splitc_keywords_v5';

// Guarda cópia imutável dos cursos padrão para permitir restauração
const DEFAULT_COURSES = JSON.parse(JSON.stringify(COURSES));
const DEFAULT_KEYWORDS = [...FILTER_GROUPS.keywords.options];

function loadDynamicCatalogIntoMemory() {
  try {
    // Migra automaticamente cursos customizados salvos em chaves anteriores (v3/v4) se v5 ainda não existir
    if (!localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY)) {
      const legacyCatalog =
        localStorage.getItem('universidade_splitc_catalog_v4') ||
        localStorage.getItem('universidade_splitc_catalog_v3');
      if (legacyCatalog) {
        localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, legacyCatalog);
      }
    }

    const rawKeywords = localStorage.getItem(CUSTOM_KEYWORDS_STORAGE_KEY);
    if (rawKeywords) {
      const parsedKw = JSON.parse(rawKeywords);
      if (Array.isArray(parsedKw) && parsedKw.length > 0) {
        FILTER_GROUPS.keywords.options = parsedKw;
      }
    }

    const rawCourses = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    if (rawCourses) {
      const parsedCourses = JSON.parse(rawCourses);
      if (Array.isArray(parsedCourses) && parsedCourses.length > 0) {
        COURSES.length = 0;
        parsedCourses.forEach(c => COURSES.push(c));
      }
    }
  } catch (e) {
    console.warn('Usando catálogo padrão da Universidade SplitC:', e);
  }
}

function saveCatalogToStorage(coursesArray) {
  const list = Array.isArray(coursesArray) ? coursesArray : [...COURSES];
  try {
    const serialized = JSON.stringify(list);
    localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, serialized);
  } catch (err) {
    console.warn('Limite do localStorage atingido com vídeo inline; salvando sem binário pesado:', err);
    const slimList = list.map(c => ({
      ...c,
      levels: (c.levels || []).map(lvl => ({
        ...lvl,
        lessons: (lvl.lessons || []).map(les => ({
          ...les,
          videoUrl: les.videoUrl && les.videoUrl.startsWith('data:') ? '' : les.videoUrl
        }))
      }))
    }));
    localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, JSON.stringify(slimList));
  }
  loadDynamicCatalogIntoMemory();
}

function saveKeywordsToStorage(keywordsArray) {
  const list = Array.isArray(keywordsArray) ? keywordsArray : FILTER_GROUPS.keywords.options;
  localStorage.setItem(CUSTOM_KEYWORDS_STORAGE_KEY, JSON.stringify(list));
  FILTER_GROUPS.keywords.options = list;
}

function upsertCourseFromAdmin(courseObj) {
  loadDynamicCatalogIntoMemory();
  const idx = COURSES.findIndex(c => c.id === courseObj.id);
  if (idx !== -1) {
    COURSES[idx] = courseObj;
  } else {
    COURSES.push(courseObj);
  }

  // Garante que novas palavras-chave marcadas no curso também entrem no filtro global
  const currentKw = new Set(FILTER_GROUPS.keywords.options);
  (courseObj.keywords || []).forEach(k => currentKw.add(k));
  saveKeywordsToStorage([...currentKw]);

  saveCatalogToStorage(COURSES);
  return courseObj;
}

function deleteCourseFromAdmin(courseId) {
  loadDynamicCatalogIntoMemory();
  const filtered = COURSES.filter(c => c.id !== courseId);
  saveCatalogToStorage(filtered);
}

// Inicializa o catálogo dinâmico imediatamente ao carregar app.js
loadDynamicCatalogIntoMemory();

// --- Helpers para buscar Cursos e Níveis ---
function getCourseById(courseId) {
  return COURSES.find(c => c.id === courseId) || null;
}

function getAllCourseLevelsFlat() {
  const all = [];
  COURSES.forEach(course => {
    (course.levels || []).forEach((lvl, idx) => {
      all.push({
        ...lvl,
        parentCourseId: course.id,
        parentCourseTitle: course.title,
        levelIndex: idx,
        previousLevelId: idx > 0 ? course.levels[idx - 1].id : null
      });
    });
  });
  return all;
}

function getLevelById(levelId) {
  return getAllCourseLevelsFlat().find(l => l.id === levelId) || null;
}

/**
 * Verifica se as AULAS de determinado nível estão desbloqueadas para o usuário.
 * Regra:
 * - O Nível I (index 0) tem as aulas sempre liberadas.
 * - O Nível II só libera as aulas se o Nível I estiver em `state.completedCourses` (ou se o próprio Nível II já tiver sido concluído via prova!).
 * - IMPORTANTE: A PROVA (`canTakeExam`) é SEMPRE true para qualquer nível!
 */
function isLevelCourseUnlocked(courseId, levelIndex, state) {
  const currentState = state || getAppState();
  const course = getCourseById(courseId);
  if (!course || !course.levels || !course.levels[levelIndex]) return false;

  const targetLevel = course.levels[levelIndex];
  // Se o colaborador já passou na prova deste nível, as aulas também ficam liberadas
  if (currentState.completedCourses.includes(targetLevel.id)) return true;

  // Nível I sempre liberado
  if (levelIndex === 0) return true;

  // Para Nível II, III, IV: exige que o nível imediatamente anterior esteja concluído
  const prevLevel = course.levels[levelIndex - 1];
  return currentState.completedCourses.includes(prevLevel.id);
}

// --- Controle de Sessão / Login Obrigatório na Entrada ---
// Salva tanto em localStorage quanto em sessionStorage para funcionar em novas abas e rotas no Vercel
const AUTH_SESSION_KEY = 'universidade_splitc_auth_session_v1';

function setLoggedInSession(isAuth) {
  try {
    if (isAuth) {
      sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      localStorage.setItem(AUTH_SESSION_KEY, 'true');
    } else {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      localStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch (e) {
    console.warn('Erro ao atualizar sessão:', e);
  }
}

function isUserLoggedIn() {
  try {
    return (
      sessionStorage.getItem(AUTH_SESSION_KEY) === 'true' ||
      localStorage.getItem(AUTH_SESSION_KEY) === 'true'
    );
  } catch (e) {
    return true;
  }
}

function requireAuthOrRedirectToLogin() {
  loadDynamicCatalogIntoMemory();
  if (!isUserLoggedIn()) {
    window.location.replace('login.html');
    return false;
  }
  return true;
}

function logoutAndGoToLogin() {
  setLoggedInSession(false);
  window.location.href = 'login.html';
}

// --- Gerenciamento de Estado Local ---
function getShortDisplayName(fullName) {
  const parts = (fullName || 'Colaborador SplitC')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return parts.slice(0, 2).join(' ');
}

function renderNavbarUserAvatar(avatarEl, state) {
  if (!avatarEl) return;
  const currentState = state || getAppState();
  if (currentState.customPhotoDataUrl) {
    avatarEl.innerHTML = `<img src="${currentState.customPhotoDataUrl}" alt="${currentState.name}" class="w-full h-full rounded-full object-cover" />`;
  } else {
    avatarEl.textContent = currentState.avatarSeed || 'VC';
  }
}

// Garante que ao voltar pelo botão "Voltar" do navegador (bfcache) ou alternar abas, os cursos e o perfil estejam atualizados
if (typeof window !== 'undefined') {
  window.addEventListener('pageshow', function () {
    loadDynamicCatalogIntoMemory();
  });
}

function getAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_USER));
      return { ...DEFAULT_USER };
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_USER,
      ...parsed,
      completedCourses: Array.isArray(parsed.completedCourses) ? parsed.completedCourses : DEFAULT_USER.completedCourses,
      completedDates: parsed.completedDates || DEFAULT_USER.completedDates,
      examScores: parsed.examScores || DEFAULT_USER.examScores
    };
  } catch (e) {
    return { ...DEFAULT_USER };
  }
}

function saveAppState(newState) {
  const merged = { ...getAppState(), ...newState };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch (err) {
    console.warn('Imagem de perfil muito grande para o localStorage, mantendo demais dados:', err);
    const fallback = { ...merged };
    delete fallback.customPhotoDataUrl;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
  }
  return merged;
}

function markCourseCompleted(levelId, scoreText) {
  const state = getAppState();
  const today = new Date().toLocaleDateString('pt-BR');
  if (!state.completedCourses.includes(levelId)) {
    state.completedCourses.push(levelId);
  }
  state.completedDates[levelId] = today;
  state.examScores[levelId] = scoreText;
  saveAppState(state);
  return state;
}

function resetDemoState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_USER));
  localStorage.removeItem(CUSTOM_COURSES_STORAGE_KEY);
  localStorage.removeItem(CUSTOM_KEYWORDS_STORAGE_KEY);
  localStorage.removeItem(FORUM_STORAGE_KEY);
  window.location.reload();
}

// ============================================================================
// BANCO DE DADOS SQL REAL NO NAVEGADOR (ALASQL GRATUITO) + VALIDADOR AUTOMÁTICO
// ============================================================================
const SPLITC_SQL_SCHEMA_TABLES = [
  {
    name: 'apuracoes',
    description: 'Cálculos de comissão por vendedor e ciclo',
    primaryKey: 'id_apuracao',
    foreignKeys: [{ column: 'id_vendedor', references: 'vendedores.id_vendedor' }],
    columns: ['id_apuracao', 'id_vendedor', 'nome_vendedor', 'regional', 'ciclo', 'valor_venda', 'valor_comissao', 'status'],
    columnMeta: [
      { name: 'id_apuracao', type: 'INT', key: 'PK' },
      { name: 'id_vendedor', type: 'INT', key: 'FK → vendedores' },
      { name: 'nome_vendedor', type: 'VARCHAR', key: '' },
      { name: 'regional', type: 'VARCHAR', key: '' },
      { name: 'ciclo', type: 'VARCHAR', key: '' },
      { name: 'valor_venda', type: 'NUMERIC', key: '' },
      { name: 'valor_comissao', type: 'NUMERIC', key: '' },
      { name: 'status', type: 'VARCHAR', key: '' }
    ],
    rows: [
      { id_apuracao: 101, id_vendedor: 1, nome_vendedor: 'Ana Souza', regional: 'Sudeste', ciclo: '2026-10', valor_venda: 85000, valor_comissao: 4250, status: 'APROVADO' },
      { id_apuracao: 102, id_vendedor: 1, nome_vendedor: 'Ana Souza', regional: 'Sudeste', ciclo: '2026-11', valor_venda: 95000, valor_comissao: 4750, status: 'APROVADO' },
      { id_apuracao: 103, id_vendedor: 2, nome_vendedor: 'Bruno Lima', regional: 'Sul', ciclo: '2026-10', valor_venda: 60000, valor_comissao: 3000, status: 'APROVADO' },
      { id_apuracao: 104, id_vendedor: 2, nome_vendedor: 'Bruno Lima', regional: 'Sul', ciclo: '2026-11', valor_venda: 55000, valor_comissao: 2750, status: 'PENDENTE' },
      { id_apuracao: 105, id_vendedor: 3, nome_vendedor: 'Carla Mendes', regional: 'Sudeste', ciclo: '2026-11', valor_venda: 120000, valor_comissao: 7200, status: 'APROVADO' },
      { id_apuracao: 106, id_vendedor: 4, nome_vendedor: 'Diego Rocha', regional: 'Nordeste', ciclo: '2026-11', valor_venda: 72000, valor_comissao: 3600, status: 'APROVADO' }
    ]
  },
  {
    name: 'vendedores',
    description: 'Cadastro de executivos comerciais e metas',
    primaryKey: 'id_vendedor',
    foreignKeys: [],
    columns: ['id_vendedor', 'nome', 'cargo', 'regional', 'meta_mensal'],
    columnMeta: [
      { name: 'id_vendedor', type: 'INT', key: 'PK' },
      { name: 'nome', type: 'VARCHAR', key: '' },
      { name: 'cargo', type: 'VARCHAR', key: '' },
      { name: 'regional', type: 'VARCHAR', key: '' },
      { name: 'meta_mensal', type: 'NUMERIC', key: '' }
    ],
    rows: [
      { id_vendedor: 1, nome: 'Ana Souza', cargo: 'Account Executive', regional: 'Sudeste', meta_mensal: 80000 },
      { id_vendedor: 2, nome: 'Bruno Lima', cargo: 'Account Executive', regional: 'Sul', meta_mensal: 60000 },
      { id_vendedor: 3, nome: 'Carla Mendes', cargo: 'Enterprise Executive', regional: 'Sudeste', meta_mensal: 100000 },
      { id_vendedor: 4, nome: 'Diego Rocha', cargo: 'Account Executive', regional: 'Nordeste', meta_mensal: 70000 }
    ]
  },
  {
    name: 'vendas',
    description: 'Transações de vendas vindas do ERP/CRM',
    primaryKey: 'id_venda',
    foreignKeys: [{ column: 'id_vendedor', references: 'vendedores.id_vendedor' }],
    columns: ['id_venda', 'id_vendedor', 'cliente', 'valor_venda', 'ciclo', 'status_pagamento'],
    columnMeta: [
      { name: 'id_venda', type: 'INT', key: 'PK' },
      { name: 'id_vendedor', type: 'INT', key: 'FK → vendedores' },
      { name: 'cliente', type: 'VARCHAR', key: '' },
      { name: 'valor_venda', type: 'NUMERIC', key: '' },
      { name: 'ciclo', type: 'VARCHAR', key: '' },
      { name: 'status_pagamento', type: 'VARCHAR', key: '' }
    ],
    rows: [
      { id_venda: 501, id_vendedor: 1, cliente: 'Movida', valor_venda: 85000, ciclo: '2026-10', status_pagamento: 'PAGO' },
      { id_venda: 502, id_vendedor: 1, cliente: 'Cacau Show', valor_venda: 95000, ciclo: '2026-11', status_pagamento: 'PAGO' },
      { id_venda: 503, id_vendedor: 2, cliente: 'Direcional', valor_venda: 60000, ciclo: '2026-10', status_pagamento: 'PAGO' },
      { id_venda: 504, id_vendedor: 2, cliente: 'Fini', valor_venda: 55000, ciclo: '2026-11', status_pagamento: 'AGUARDANDO' },
      { id_venda: 505, id_vendedor: 3, cliente: 'Volvo', valor_venda: 120000, ciclo: '2026-11', status_pagamento: 'PAGO' },
      { id_venda: 506, id_vendedor: 4, cliente: 'Grupo Ultra', valor_venda: 72000, ciclo: '2026-11', status_pagamento: 'PAGO' }
    ]
  },
  {
    name: 'regras_split',
    description: 'Regras de cálculo de comissão parametrizadas',
    primaryKey: 'id_regra',
    foreignKeys: [],
    columns: ['id_regra', 'nome_regra', 'percentual_comissao', 'teto_comissao', 'ativo'],
    columnMeta: [
      { name: 'id_regra', type: 'INT', key: 'PK' },
      { name: 'nome_regra', type: 'VARCHAR', key: '' },
      { name: 'percentual_comissao', type: 'DECIMAL', key: '' },
      { name: 'teto_comissao', type: 'NUMERIC', key: '' },
      { name: 'ativo', type: 'VARCHAR', key: '' }
    ],
    rows: [
      { id_regra: 1, nome_regra: 'Comissão Padrão AE (5%)', percentual_comissao: 5.0, teto_comissao: 15000, ativo: 'SIM' },
      { id_regra: 2, nome_regra: 'Acelerador Supermeta Enterprise (6%)', percentual_comissao: 6.0, teto_comissao: 25000, ativo: 'SIM' },
      { id_regra: 3, nome_regra: 'Bônus Trimestral SDR (3%)', percentual_comissao: 3.0, teto_comissao: 8000, ativo: 'SIM' }
    ]
  }
];

/**
 * Renderiza o visual de Banco Relacional (Diagrama de Tabelas PK/FK + Grade Real com os Dados de cada Tabela)
 * para ser exibido tanto para o aluno na prova quanto como preview para o Admin ao criar a questão.
 */
function renderRelationalDatabaseExplorerHtml(visibleTableNames, uniquePrefix = 'db') {
  const allTables = SPLITC_SQL_SCHEMA_TABLES;
  const selectedNames = Array.isArray(visibleTableNames) && visibleTableNames.length > 0
    ? visibleTableNames
    : allTables.map(t => t.name);

  const tablesToRender = allTables.filter(t => selectedNames.includes(t.name));
  if (tablesToRender.length === 0) {
    tablesToRender.push(allTables[0]);
  }

  // Verifica se há relacionamento PK <-> FK entre as tabelas selecionadas para exibir badge de ligação
  const hasVendedoresJoin =
    selectedNames.includes('vendedores') &&
    (selectedNames.includes('vendas') || selectedNames.includes('apuracoes'));

  const tablesCardsHtml = tablesToRender.map(tbl => {
    const colBadges = (tbl.columnMeta || []).map(cm => {
      const isPk = cm.key === 'PK';
      const isFk = cm.key.startsWith('FK');
      return `
        <div class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-mono border ${
          isPk
            ? 'bg-[#fff7f0] border-[#f87f06] text-[#190d01] font-bold'
            : isFk
            ? 'bg-amber-50/70 border-[#fccc9c] text-[#9b5108] font-bold'
            : 'bg-[#f7f7f7] border-[#e5e5e5] text-[#242424]'
        }">
          ${
            isPk
              ? `<span class="px-1 py-0.2 rounded bg-[#f87f06] text-white text-[9px] font-sans font-extrabold">PK</span>`
              : isFk
              ? `<span class="px-1 py-0.2 rounded bg-[#9b5108] text-white text-[9px] font-sans font-extrabold">${cm.key}</span>`
              : ''
          }
          <span>${cm.name}</span>
          <span class="text-[9px] text-[#525252] opacity-75">${cm.type}</span>
        </div>
      `;
    }).join('');

    const thHtml = tbl.columns.map(c => {
      const meta = (tbl.columnMeta || []).find(m => m.name === c);
      const isKey = meta && meta.key;
      return `
        <th class="px-2.5 py-1.5 text-left font-mono text-[11px] font-bold whitespace-nowrap border-b border-[#fee5cd] ${
          isKey ? 'bg-[#fff7f0] text-[#f87f06]' : 'bg-[#fcfcfc] text-[#190d01]'
        }">
          ${c}
        </th>
      `;
    }).join('');

    const trHtml = tbl.rows.map(row => `
      <tr class="border-b border-[#efefef] last:border-0 hover:bg-[#fff7f0]/50 transition">
        ${tbl.columns.map(c => {
          const val = row[c];
          const isStatus = c === 'status' || c === 'status_pagamento' || c === 'ativo';
          return `
            <td class="px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap ${
              isStatus ? 'font-bold text-[#9b5108]' : 'text-[#242424]'
            }">
              ${typeof val === 'string' ? `'${val}'` : val}
            </td>
          `;
        }).join('')}
      </tr>
    `).join('');

    return `
      <div class="rounded-2xl border border-[#e5e5e5] bg-white overflow-hidden shadow-2xs">
        <!-- Cabeçalho da Tabela Relacional -->
        <div class="px-3.5 py-2.5 bg-gradient-to-r from-[#190d01] to-[#2b1603] text-white flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-6 h-6 rounded-lg bg-[#f87f06]/20 border border-[#f87f06]/40 flex items-center justify-center text-[#ffa84b]">
              ${SPLITC_ICONS.database('w-3.5 h-3.5 text-[#ffa84b]')}
            </span>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs sm:text-sm font-extrabold text-[#ffa84b]">${tbl.name}</span>
                <span class="px-2 py-0.2 rounded-full text-[10px] font-semibold bg-white/10 text-[#fee5cd]">
                  ${tbl.rows.length} linhas
                </span>
              </div>
              <p class="text-[10px] text-[#fee5cd]/80">${tbl.description}</p>
            </div>
          </div>
          <span class="text-[10px] font-mono text-[#fee5cd]/70">
            PK: <strong class="text-white">${tbl.primaryKey}</strong>
          </span>
        </div>

        <!-- Esquema de Colunas, Tipos e Chaves (PK / FK) -->
        <div class="px-3.5 py-2 bg-[#fff7f0]/40 border-b border-[#e5e5e5] flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#9b5108] mr-1">Colunas:</span>
          ${colBadges}
        </div>

        <!-- Dados Reais da Tabela (Para o aluno enxergar os registros e montar a query) -->
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-left">
            <thead>
              <tr>${thHtml}</tr>
            </thead>
            <tbody>
              ${trHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div id="${uniquePrefix}_schema_explorer" class="rounded-2xl bg-[#fff7f0]/60 border border-[#fee5cd] p-3.5 sm:p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-[#190d01]">
            Banco Relacional do Desafio (${tablesToRender.length} ${tablesToRender.length === 1 ? 'Tabela Disponível' : 'Tabelas Disponíveis'})
          </span>
        </div>
        ${
          hasVendedoresJoin
            ? `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white text-[#9b5108] border border-[#fccc9c]">
                 Relacionamento: id_vendedor (PK) ⇄ id_vendedor (FK)
               </span>`
            : `<span class="text-[10px] text-[#525252]">
                 Strings entre aspas simples (ex: 'APROVADO')
               </span>`
        }
      </div>

      <div class="grid grid-cols-1 gap-3">
        ${tablesCardsHtml}
      </div>
    </div>
  `;
}

function ensureSplitcInBrowserDatabase() {
  if (typeof window === 'undefined' || typeof window.alasql === 'undefined') {
    return false;
  }
  try {
    SPLITC_SQL_SCHEMA_TABLES.forEach(tbl => {
      window.alasql(`DROP TABLE IF EXISTS ${tbl.name}`);
      window.alasql(`CREATE TABLE ${tbl.name}`);
      window.alasql.tables[tbl.name].data = JSON.parse(JSON.stringify(tbl.rows));
    });
    return true;
  } catch (err) {
    console.warn('Erro ao inicializar banco SQL em memória SplitC:', err);
    return false;
  }
}

/**
 * Normaliza um conjunto de linhas retornadas pelo AlaSQL para comparar se o resultado
 * da query do aluno produz exatamente os mesmos valores que o resultado da query gabarito,
 * independentemente do alias da coluna (ex: `SUM(valor_comissao)` vs `total_comissao`)
 * ou da ordem das linhas quando não há ORDER BY.
 */
function serializeResultRowsForComparison(rows, respectOrder = false) {
  if (!Array.isArray(rows)) return '';
  const rowSignatures = rows.map(row => {
    if (!row || typeof row !== 'object') return String(row);
    const vals = Object.keys(row).map(k => {
      const v = row[k];
      if (typeof v === 'number') {
        return Number.isInteger(v) ? String(v) : v.toFixed(2);
      }
      return String(v ?? '').trim().toUpperCase();
    });
    return vals.join('|');
  });

  if (!respectOrder) {
    rowSignatures.sort();
  }
  return rowSignatures.join(';;');
}

/**
 * Analisa erros comuns de sintaxe SQL na query do aluno e retorna dicas claras em português
 * (em vez de mostrar apenas o "Parse error" técnico em inglês do motor SQL).
 */
function diagnoseCommonSqlMistakes(rawSql, engineError) {
  const tips = [];
  const text = rawSql || '';

  // 1. Comandos grudados sem espaço (ex: INNERJOIN, LEFTJOIN, GROUPBY, ORDERBY)
  if (/\bINNERJOIN\b/i.test(text)) {
    tips.push('Você escreveu "INNERJOIN" tudo junto. Em SQL precisa ter espaço: escreva "INNER JOIN".');
  }
  if (/\bLEFTJOIN\b/i.test(text)) {
    tips.push('Você escreveu "LEFTJOIN" tudo junto. Escreva separado: "LEFT JOIN".');
  }
  if (/\bGROUPBY\b/i.test(text)) {
    tips.push('Você escreveu "GROUPBY" tudo junto. Escreva separado: "GROUP BY".');
  }
  if (/\bORDERBY\b/i.test(text)) {
    tips.push('Você escreveu "ORDERBY" tudo junto. Escreva separado: "ORDER BY".');
  }

  // 2. Vírgula indevida antes do ON, WHERE, FROM, JOIN ou GROUP BY (ex: INNER JOIN vendas, ON ...)
  if (/,\s*\b(ON|FROM|WHERE|JOIN|INNER|LEFT|GROUP|HAVING|ORDER)\b/i.test(text)) {
    tips.push('Há uma vírgula (,) sobrando antes de uma cláusula SQL (como antes do ON, FROM ou WHERE). Remova essa vírgula.');
  }

  // 3. Nome de tabela no singular quando a tabela real é no plural (ex: vendedor.id_vendedor vs vendedores.id_vendedor)
  if (/\bvendedor\./i.test(text) && !/\bJOIN\s+\w+\s+(AS\s+)?vendedor\b/i.test(text) && !/\bFROM\s+\w+\s+(AS\s+)?vendedor\b/i.test(text)) {
    tips.push('O nome da tabela é "vendedores" (no plural), mas foi usado "vendedor.id_vendedor". Use "vendedores.id_vendedor".');
  }
  if (/\bvenda\./i.test(text) && !/\bJOIN\s+\w+\s+(AS\s+)?venda\b/i.test(text) && !/\bFROM\s+\w+\s+(AS\s+)?venda\b/i.test(text)) {
    tips.push('O nome da tabela é "vendas" (no plural), mas foi usado "venda.". Use "vendas.".');
  }
  if (/\bapuracao\./i.test(text)) {
    tips.push('O nome da tabela é "apuracoes" (no plural). Use "apuracoes.".');
  }

  // 4. Uso de aspas duplas ("PAGO") em vez de aspas simples ('PAGO') em filtro de texto
  if (/=\s*"[^"]+"/.test(text)) {
    tips.push('Em SQL padrão, valores de texto no WHERE devem ficar entre aspas simples (ex: \'PAGO\') em vez de aspas duplas ("PAGO").');
  }

  if (tips.length > 0) {
    return `Corrija os seguintes detalhes de sintaxe na sua query: ${tips.join(' • ')}`;
  }

  return `Erro de sintaxe SQL próximo a: ${(engineError || '').replace(/^Parse error on line \d+:\s*/i, '').slice(0, 140)}`;
}

function executeSqlInBrowserDb(sqlQuery) {
  if (!ensureSplitcInBrowserDatabase()) {
    return {
      available: false,
      success: false,
      rows: [],
      columns: [],
      error: null
    };
  }

  try {
    // Converte aspas duplas em comparações `= "VALOR"` para aspas simples `= 'VALOR'` para evitar que o motor trate como nome de coluna
    const cleaned = (sqlQuery || '')
      .trim()
      .replace(/;+\s*$/, '')
      .replace(/(=|<>|!=)\s*"([^"]+)"/g, "$1 '$2'");
    const res = window.alasql(cleaned);
    const rows = Array.isArray(res) ? res : [];
    const columns = rows.length > 0 && typeof rows[0] === 'object' ? Object.keys(rows[0]) : [];
    return {
      available: true,
      success: true,
      rows,
      columns,
      error: null
    };
  } catch (err) {
    const rawErr = err && err.message ? err.message : String(err);
    return {
      available: true,
      success: false,
      rows: [],
      columns: [],
      error: diagnoseCommonSqlMistakes(sqlQuery, rawErr)
    };
  }
}

function normalizeSqlText(str) {
  return (str || '')
    .replace(/--.*$/gm, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Avalia automaticamente uma questão de prova de qualquer tipo:
 * - 'multiple_choice' (Múltipla Escolha)
 * - 'sql_code' (Executa no Banco de Dados SQL Real no Navegador + Valida Resultado e Estrutura)
 * - 'open_text' (Resposta Discursiva / Fórmula Excel avaliada por conceitos-chave)
 */
function evaluateQuizAnswer(questionObj, userValue) {
  const qType = questionObj.type || 'multiple_choice';

  // 1. Múltipla Escolha
  if (qType === 'multiple_choice') {
    const isCorrect =
      userValue !== null &&
      userValue !== undefined &&
      userValue !== '' &&
      Number(userValue) === Number(questionObj.correctIndex);

    return {
      passed: isCorrect,
      score: isCorrect ? 100 : 0,
      feedback: isCorrect
        ? 'Alternativa correta!'
        : 'Alternativa incorreta.',
      matchedTokens: [],
      missingTokens: [],
      sqlExecution: null
    };
  }

  // 2. Execução em Banco de Dados SQL Real no Navegador + Análise Estrutural
  if (qType === 'sql_code') {
    const rawCode = (userValue || '').trim();
    if (!rawCode) {
      return {
        passed: false,
        score: 0,
        feedback: 'Digite sua query SQL no editor e clique em "Executar no Banco & Validar".',
        matchedTokens: [],
        missingTokens: questionObj.requiredKeywords || [],
        sqlExecution: null
      };
    }

    const cleanCode = normalizeSqlText(rawCode);
    const upperCode = cleanCode.toUpperCase();

    // Verifica balanceamento de parênteses e aspas
    const openParens = (cleanCode.match(/\(/g) || []).length;
    const closeParens = (cleanCode.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      return {
        passed: false,
        score: 20,
        feedback: `Erro de sintaxe SQL: parênteses desbalanceados (${openParens} abertos vs ${closeParens} fechados).`,
        matchedTokens: [],
        missingTokens: ['Parênteses () balanceados'],
        sqlExecution: null
      };
    }

    const singleQuotes = (cleanCode.match(/'/g) || []).length;
    if (singleQuotes % 2 !== 0) {
      return {
        passed: false,
        score: 20,
        feedback: 'Erro de sintaxe SQL: há uma string com aspas simples (\') não fechada.',
        matchedTokens: [],
        missingTokens: ["Fechamento de aspas simples (')"],
        sqlExecution: null
      };
    }

    // Verifica estrutura SQL mínima (SELECT/WITH)
    const hasSelectOrWith = /\b(SELECT|WITH)\b/i.test(cleanCode);
    if (!hasSelectOrWith) {
      return {
        passed: false,
        score: 15,
        feedback: 'Sua consulta precisa iniciar com uma instrução SQL de leitura (SELECT ou WITH).',
        matchedTokens: [],
        missingTokens: ['SELECT'],
        sqlExecution: null
      };
    }

    // Extrai tokens obrigatórios definidos pelo Admin OU deriva da query gabarito
    let requiredList = Array.isArray(questionObj.requiredKeywords)
      ? questionObj.requiredKeywords.map(k => k.trim()).filter(Boolean)
      : [];

    if (requiredList.length === 0 && questionObj.referenceSolution) {
      const refUpper = normalizeSqlText(questionObj.referenceSolution).toUpperCase();
      const autoClauses = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'JOIN', 'LEFT JOIN', 'INNER JOIN', 'ORDER BY', 'SUM', 'COUNT', 'COALESCE'];
      requiredList = autoClauses.filter(c => refUpper.includes(c));
    }

    if (requiredList.length === 0) {
      requiredList = ['SELECT', 'FROM'];
    }

    const matchedTokens = [];
    const missingTokens = [];

    requiredList.forEach(token => {
      const normToken = token.toUpperCase().replace(/\s+/g, ' ');
      if (upperCode.includes(normToken)) {
        matchedTokens.push(token);
      } else {
        missingTokens.push(token);
      }
    });

    // Executa a query real no banco em memória AlaSQL
    const userExec = executeSqlInBrowserDb(rawCode);

    if (userExec.available && !userExec.success) {
      return {
        passed: false,
        score: 30,
        feedback: `O Banco SQL retornou um erro ao executar sua query: ${userExec.error}`,
        matchedTokens,
        missingTokens,
        sqlExecution: {
          executed: true,
          error: userExec.error,
          rows: [],
          columns: [],
          expectedRows: [],
          matchesReferenceData: false
        }
      };
    }

    // Se houver uma query gabarito (`referenceSolution`), executa também no banco real e compara os resultados!
    let refExec = null;
    let matchesReferenceData = null;

    if (userExec.available && questionObj.referenceSolution && questionObj.referenceSolution.trim()) {
      // Verifica se o aluno usou um prefixo de tabela inexistente no ON ou SELECT (ex: vendedor.id_vendedor quando a tabela é vendedores)
      const tipSingular = diagnoseCommonSqlMistakes(rawCode, '');
      if (tipSingular.startsWith('Corrija os seguintes detalhes')) {
        return {
          passed: false,
          score: 50,
          feedback: tipSingular,
          matchedTokens,
          missingTokens,
          sqlExecution: {
            executed: true,
            error: tipSingular,
            rows: userExec.rows,
            columns: userExec.columns,
            expectedRows: [],
            matchesReferenceData: false
          }
        };
      }

      refExec = executeSqlInBrowserDb(questionObj.referenceSolution);
      if (refExec.success && refExec.rows.length > 0) {
        const hasOrderBy = /\bORDER\s+BY\b/i.test(questionObj.referenceSolution);
        const userSig = serializeResultRowsForComparison(userExec.rows, hasOrderBy);
        const refSig = serializeResultRowsForComparison(refExec.rows, hasOrderBy);
        matchesReferenceData = userSig === refSig;
      }
    }

    const tokenRatio = requiredList.length > 0 ? matchedTokens.length / requiredList.length : 1;

    // Caso 1: O banco real executou e temos gabarito executável para comparar os dados reais
    if (userExec.available && matchesReferenceData !== null) {
      if (matchesReferenceData && (missingTokens.length === 0 || tokenRatio >= 0.75)) {
        return {
          passed: true,
          score: 100,
          feedback: `Query executada no banco com sucesso! Os dados retornados (${userExec.rows.length} ${userExec.rows.length === 1 ? 'linha' : 'linhas'}) batem 100% com o resultado esperado.`,
          matchedTokens,
          missingTokens,
          sqlExecution: {
            executed: true,
            error: null,
            rows: userExec.rows,
            columns: userExec.columns,
            expectedRows: refExec ? refExec.rows : [],
            matchesReferenceData: true
          }
        };
      }

      if (!matchesReferenceData) {
        const expectedCount = refExec ? refExec.rows.length : 0;
        const gotCount = userExec.rows.length;
        const score = Math.round(tokenRatio * 65);
        return {
          passed: false,
          score,
          feedback: `Sua query rodou no banco (${gotCount} ${gotCount === 1 ? 'linha retornada' : 'linhas retornadas'}), mas o resultado ainda não bate com o gabarito esperado (${expectedCount} ${expectedCount === 1 ? 'linha' : 'linhas'}). Confira as colunas, filtros ou agrupamentos!`,
          matchedTokens,
          missingTokens,
          sqlExecution: {
            executed: true,
            error: null,
            rows: userExec.rows,
            columns: userExec.columns,
            expectedRows: refExec ? refExec.rows : [],
            matchesReferenceData: false
          }
        };
      }
    }

    // Caso 2: Query customizada do Admin (ou tabela não padrão) -> avalia execução sem erro + tokens obrigatórios
    const score = Math.round(tokenRatio * 100);
    const passed = (missingTokens.length === 0 || (requiredList.length >= 4 && tokenRatio >= 0.8)) &&
                   (!userExec.available || userExec.rows.length > 0);

    const feedback = passed
      ? `Query SQL executada e validada com sucesso (${score}% de aderência técnica)!`
      : userExec.available && userExec.rows.length === 0
      ? 'Sua query rodou, mas retornou 0 linhas. Verifique os valores do seu filtro WHERE/HAVING.'
      : `A query ainda precisa de ajustes (${score}%). Elementos esperados: ${missingTokens.join(', ')}.`;

    return {
      passed,
      score,
      feedback,
      matchedTokens,
      missingTokens,
      sqlExecution: userExec.available
        ? {
            executed: true,
            error: null,
            rows: userExec.rows,
            columns: userExec.columns,
            expectedRows: refExec && refExec.success ? refExec.rows : [],
            matchesReferenceData: passed
          }
        : null
    };
  }

  // 3. Questão Discursiva / Fórmula / Texto Aberto
  const rawText = (userValue || '').trim();
  if (!rawText) {
    return {
      passed: false,
      score: 0,
      feedback: 'Preencha sua resposta no campo de texto.',
      matchedTokens: [],
      missingTokens: questionObj.requiredKeywords || []
    };
  }

  const upperText = rawText.toUpperCase();
  const reqWords = Array.isArray(questionObj.requiredKeywords)
    ? questionObj.requiredKeywords.map(k => k.trim()).filter(Boolean)
    : [];

  if (reqWords.length === 0) {
    const passedLen = rawText.length >= 10;
    return {
      passed: passedLen,
      score: passedLen ? 100 : 30,
      feedback: passedLen ? 'Resposta registrada e validada!' : 'Desenvolva um pouco mais sua resposta.',
      matchedTokens: [],
      missingTokens: []
    };
  }

  const matched = [];
  const missing = [];
  reqWords.forEach(w => {
    if (upperText.includes(w.toUpperCase())) {
      matched.push(w);
    } else {
      missing.push(w);
    }
  });

  const ratio = matched.length / reqWords.length;
  const score = Math.round(ratio * 100);
  const passed = ratio >= 0.65 || missing.length === 0;

  return {
    passed,
    score,
    feedback: passed
      ? `Resposta validada (${score}% dos conceitos-chave identificados)!`
      : `Conceitos importantes que faltaram na resposta: ${missing.join(', ')}.`,
    matchedTokens: matched,
    missingTokens: missing
  };
}

// --- Utilitário para Extrair Embed do YouTube ou Identificar Arquivo de Vídeo ---
function getYoutubeEmbedUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Já é link de embed
  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return `https://www.youtube.com/embed/${embedMatch[1]}?rel=0`;

  // Formato watch?v=ID
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}?rel=0`;

  // Formato youtu.be/ID ou youtube.com/shorts/ID
  const shortMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}?rel=0`;

  return null;
}

// --- Ilustração SVG para a Thumbnail usando os Ícones Oficiais Ikonik do site SplitC ---
function getCourseThumbnailIllustration(course) {
  const iconFn = SPLITC_ICONS[course.thumbIcon] || SPLITC_ICONS.integration;
  return `
    <div class="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg shrink-0">
      ${iconFn('w-9 h-9 text-[#ffa84b]')}
    </div>
  `;
}

/**
 * Template Oficial e Único de Card de Curso (`renderCourseCardTemplate`)
 * Usado pela listagem automática da Home e pronto para renderizar qualquer novo curso
 * cadastrado via painel de Admin (mantendo altura, botões e espaçamentos 100% padronizados).
 */
function renderCourseCardTemplate(course, state, isStandalonePreview = false) {
  const currentState = state || getAppState();
  const levels = Array.isArray(course.levels) ? course.levels : [];
  const completedCount = levels.filter(lvl => currentState.completedCourses.includes(lvl.id)).length;
  const illustration = getCourseThumbnailIllustration(course);
  const courseUrl = `course.html?id=${encodeURIComponent(course.id)}`;
  const firstLevelUrl = levels[0]
    ? `${courseUrl}&level=${encodeURIComponent(levels[0].id)}&tab=exam`
    : courseUrl;

  const firstRoman = levels[0] ? levels[0].roman : 'I';
  const lastRoman = levels[levels.length - 1] ? levels[levels.length - 1].roman : 'I';
  const autoThumbLabel = course.thumbLabel || `NÍVEIS ${firstRoman} AO ${lastRoman}`;

  const levelsPillsHtml = levels.map(lvl => {
    const isLvlDone = currentState.completedCourses.includes(lvl.id);
    return `
      <span class="px-2 py-0.5 rounded text-[10px] font-bold border ${
        isLvlDone
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : 'bg-[#fff7f0] text-[#9b5108] border-[#fee5cd]'
      }">
        Nível ${lvl.roman}
      </span>
    `;
  }).join('');

  const widthClass = isStandalonePreview
    ? 'w-full'
    : 'w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]';

  return `
    <article class="${widthClass} bg-white border border-[#e5e5e5] rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-[#fccc9c] transition">
      <div>
        <!-- Thumbnail Padronizada do Template -->
        <a
          href="${courseUrl}"
          class="cursor-pointer aspect-[16/9] w-full rounded-xl bg-gradient-to-br ${course.thumbGradient || 'from-[#190d01] via-[#3a1d04] to-[#f87f06]'} relative overflow-hidden p-4 flex items-center justify-between gap-3 group"
        >
          <div class="z-10 text-left space-y-1.5 max-w-[65%]">
            <span class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-white/15 text-[#fff7f0] backdrop-blur-sm truncate max-w-full">
              ${autoThumbLabel}
            </span>
            <p class="text-base font-extrabold text-white leading-snug line-clamp-2">
              ${course.title}
            </p>
          </div>

          <div class="z-10 transform group-hover:scale-105 transition shrink-0">
            ${illustration}
          </div>

          ${
            completedCount > 0
              ? `<span class="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-600 text-white shadow">
                   ${SPLITC_ICONS.checkCircle('w-3 h-3 text-white')}
                   <span>${completedCount}/${levels.length} Níveis</span>
                 </span>`
              : ''
          }
        </a>

        <!-- Pílulas Automáticas dos Níveis Cadastrados (I, II, III, IV...) -->
        <div class="flex flex-wrap items-center gap-1.5 mt-3 min-h-[22px]">
          ${levelsPillsHtml}
        </div>

        <!-- Nome do Curso e Descrição Padronizada (3 linhas de visualização) -->
        <h3 class="mt-2.5">
          <a
            href="${courseUrl}"
            class="font-bold text-base text-[#190d01] hover:text-[#f87f06] transition leading-snug line-clamp-1 block"
          >
            ${course.title}
          </a>
        </h3>
        <p class="text-xs text-[#525252] mt-1.5 line-clamp-3 leading-relaxed min-h-[58px]">
          ${course.subtitle || course.summary || ''}
        </p>
      </div>

      <!-- Botão Único no Formato e Coloração Oficial do Site SplitC (Pílula Degradê #f87f06 -> #f7a205 -> #ff5e69 + Círculo com Seta) -->
      <div class="mt-4 pt-2">
        <a
          href="${courseUrl}"
          class="group/btn w-full pl-4 pr-1.5 py-1.5 rounded-full bg-gradient-to-r from-[#f87f06] via-[#f7a205] to-[#ff5e69] hover:brightness-105 text-white font-bold text-xs shadow-sm hover:shadow-md transition flex items-center justify-between gap-2"
        >
          <span class="truncate">Ver Curso, Níveis &amp; Plano</span>
          <span class="w-7 h-7 rounded-full bg-white/25 group-hover/btn:bg-white/35 flex items-center justify-center shrink-0 transition">
            ${SPLITC_ICONS.arrowRight('w-3.5 h-3.5 text-white')}
          </span>
        </a>
      </div>
    </article>
  `;
}

// --- Gerador de Broche Oficial Minimalista & Redondo (Apenas Logo SplitC, Nome do Curso e APROVADO) ---
function getBadgeSvgMarkup(item) {
  const color = item.badgeColor || '#f87f06';
  const safeId = (item.id || 'badge').replace(/[^a-zA-Z0-9_-]/g, '');
  const courseLabel = (item.code || item.title || 'SPLITC').toUpperCase();
  const fontSize = courseLabel.length > 9 ? 23 : courseLabel.length > 6 ? 27 : 32;

  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="100%" height="100%">
    <defs>
      <linearGradient id="ringGrad-${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f87f06" />
        <stop offset="50%" stop-color="#f7a205" />
        <stop offset="100%" stop-color="#ff5e69" />
      </linearGradient>
      <radialGradient id="coreGrad-${safeId}" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#2b1603" />
        <stop offset="100%" stop-color="#190d01" />
      </radialGradient>
      <filter id="drop-${safeId}" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="${color}" flood-opacity="0.24"/>
      </filter>
    </defs>

    <!-- Medalhão Circular Principal -->
    <circle cx="160" cy="160" r="136"
      fill="url(#coreGrad-${safeId})"
      stroke="url(#ringGrad-${safeId})"
      stroke-width="10"
      filter="url(#drop-${safeId})" />

    <!-- Anel Interno Minimalista -->
    <circle cx="160" cy="160" r="118"
      fill="none"
      stroke="#fee5cd"
      stroke-opacity="0.22"
      stroke-width="1.5" />

    <!-- Símbolo Oficial da Logo SplitC (2 Órbitas Entrelaçadas + 2 Nós) + Wordmark SplitC -->
    <g transform="translate(104, 56)">
      <!-- Órbita 1 -->
      <ellipse cx="22" cy="22" rx="19" ry="15" transform="rotate(-28 22 22)"
        fill="none" stroke="url(#ringGrad-${safeId})" stroke-width="2.6" />
      <!-- Órbita 2 -->
      <ellipse cx="22" cy="22" rx="19" ry="15" transform="rotate(28 22 22)"
        fill="none" stroke="url(#ringGrad-${safeId})" stroke-width="2.6" />
      <!-- Nó Superior Direito -->
      <circle cx="35" cy="10" r="4.5" fill="#190d01" stroke="#f87f06" stroke-width="2.5" />
      <!-- Nó Inferior Esquerdo -->
      <circle cx="9" cy="34" r="4.5" fill="#190d01" stroke="#f87f06" stroke-width="2.5" />

      <!-- Escrita da Logo: SplitC -->
      <text x="52" y="29" font-family="Ubuntu, Inter, system-ui, sans-serif" font-size="22" font-weight="800" fill="#ffffff" letter-spacing="-0.5">Split<tspan fill="#f87f06">C</tspan></text>
    </g>

    <!-- Linha Divisória Minimalista -->
    <line x1="96" y1="114" x2="224" y2="114" stroke="#f87f06" stroke-opacity="0.3" stroke-width="1.5" stroke-linecap="round" />

    <!-- Nome / Código do Curso no Centro -->
    <text x="160" y="172"
      font-family="Ubuntu, Inter, system-ui, sans-serif"
      font-size="${fontSize}"
      font-weight="800"
      fill="#ffffff"
      text-anchor="middle"
      letter-spacing="0.5">${courseLabel}</text>

    <!-- Selo Minimalista: APROVADO -->
    <rect x="98" y="208" width="124" height="30" rx="15"
      fill="url(#ringGrad-${safeId})" />
    <text x="160" y="227"
      font-family="Ubuntu, Inter, system-ui, sans-serif"
      font-size="11.5"
      font-weight="800"
      fill="#ffffff"
      text-anchor="middle"
      letter-spacing="2.5">APROVADO</text>
  </svg>`;
}

function downloadCourseBadge(levelOrCourseId) {
  const item = getLevelById(levelOrCourseId) || getCourseById(levelOrCourseId);
  if (!item) return;

  const svgString = getBadgeSvgMarkup(item).trim();

  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  const img = new Image();
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    canvas.toBlob(function (pngBlob) {
      if (!pngBlob) return;
      const downloadUrl = URL.createObjectURL(pngBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `broche-${item.id}-splitc.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
    }, 'image/png');
  };

  img.src = url;
}

// ============================================================================
// FÓRUM DE DISCUSSÕES POR CURSOS EM VIGOR & NÍVEIS (PERSISTÊNCIA LOCAL)
// ============================================================================
const FORUM_STORAGE_KEY = 'universidade_splitc_forum_v1';

const FORUM_CATEGORIES = {
  duvida: { id: 'duvida', label: 'Dúvida Técnica' },
  dica: { id: 'dica', label: 'Dica Prática' },
  discussao: { id: 'discussao', label: 'Discussão de Aula' },
  sugestao: { id: 'sugestao', label: 'Sugestão' }
};

const DEFAULT_FORUM_TOPICS = [
  {
    id: 'topic-sql-join-auditoria',
    courseId: 'sql',
    levelId: 'sql-nivel-2',
    category: 'duvida',
    title: 'Como evitar duplicação de valor_venda ao cruzar vendas com apuracoes no LEFT JOIN?',
    content: 'Pessoal, estou revisando a aula 2 do SQL II sobre auditoria de comissões. Quando uma mesma venda gera comissões para dois cargos diferentes (ex: SDR + Account Executive) na tabela apuracoes, fazer o JOIN direto acaba somando o valor_venda duplicado. Qual o padrão que usamos no BigQuery da SplitC para evitar isso?',
    codeSnippet: "SELECT v.id_venda, v.valor_venda, a.valor_comissao\nFROM vendas v\nLEFT JOIN apuracoes a ON v.id_vendedor = a.id_vendedor;",
    authorName: 'Mariana Costa',
    authorEmail: 'mariana.costa@splitc.com.br',
    authorRole: 'Analista de Implantação • CS',
    authorSeed: 'MC',
    authorPhoto: '',
    createdAt: '01/12/2026 às 16:40',
    resolved: true,
    likedBy: ['vinicius@splitc.com.br', 'lucas.dados@splitc.com.br'],
    replies: [
      {
        id: 'reply-sql-join-1',
        authorName: 'Lucas Andrade',
        authorEmail: 'lucas.dados@splitc.com.br',
        authorRole: 'Engenheiro de Dados • Engenharia',
        authorSeed: 'LA',
        authorPhoto: '',
        createdAt: '01/12/2026 às 17:05',
        content: 'Excelente pergunta, Mari! Sempre que a cardinalidade é 1:N (1 venda para N apurações), o ideal é pré-agregar a tabela de apurações por chave antes de fazer o LEFT JOIN com vendas (usando uma CTE ou subquery). Assim você garante 1 linha por venda e nunca duplica o faturamento!',
        codeSnippet: "WITH comissoes_por_vendedor AS (\n  SELECT id_vendedor, SUM(valor_comissao) AS total_comissao\n  FROM apuracoes\n  GROUP BY id_vendedor\n)\nSELECT vd.id_venda, vd.valor_venda, c.total_comissao\nFROM vendas vd\nLEFT JOIN comissoes_por_vendedor c ON vd.id_vendedor = c.id_vendedor;"
      },
      {
        id: 'reply-sql-join-2',
        authorName: 'Mariana Costa',
        authorEmail: 'mariana.costa@splitc.com.br',
        authorRole: 'Analista de Implantação • CS',
        authorSeed: 'MC',
        authorPhoto: '',
        createdAt: '01/12/2026 às 17:18',
        content: 'Ficou super claro com a CTE pré-agregada! Testei no fechamento e bateu 100%. Obrigada!',
        codeSnippet: ''
      }
    ]
  },
  {
    id: 'topic-sql-coalesce-n1',
    courseId: 'sql',
    levelId: 'sql-nivel-1',
    category: 'dica',
    title: 'Dica rápida para a prova de SQL I: cuidado com valores NULL em somas e filtros',
    content: 'Compartilhando um aprendizado das aulas de SQL I: sempre que forem somar ou comparar colunas que podem vir nulas de integrações de ERP, vale envolver com COALESCE(coluna, 0). Além disso, lembrem que no desafio prático o filtro de texto exige aspas simples como \'APROVADO\'.',
    codeSnippet: "SELECT id_vendedor, SUM(COALESCE(valor_comissao, 0)) AS total_comissao\nFROM apuracoes\nWHERE status = 'APROVADO'\nGROUP BY id_vendedor;",
    authorName: 'Rafael Mendes',
    authorEmail: 'rafael.mendes@splitc.com.br',
    authorRole: 'Customer Success Manager • CS',
    authorSeed: 'RM',
    authorPhoto: '',
    createdAt: '30/11/2026 às 11:20',
    resolved: false,
    likedBy: ['vinicius@splitc.com.br'],
    replies: [
      {
        id: 'reply-sql-n1-1',
        authorName: 'Beatriz Rocha',
        authorEmail: 'beatriz.rocha@splitc.com.br',
        authorRole: 'Analista de Operações • Revenue',
        authorSeed: 'BR',
        authorPhoto: '',
        createdAt: '30/11/2026 às 14:12',
        content: 'Boa! Essa dica das aspas simples e do espaço no GROUP BY me salvou no validador do navegador.',
        codeSnippet: ''
      }
    ]
  },
  {
    id: 'topic-excel-homologacao-n3',
    courseId: 'excel-splitc',
    levelId: 'excel-nivel-3',
    category: 'discussao',
    title: 'Diferenças de arredondamento (2 casas vs todas as casas) na Homologação Paralela',
    content: 'No Nível III de Excel & Migração SplitC falamos sobre a Homologação Paralela. Já pegaram casos em que a planilha antiga do cliente usava ARRED() no meio da fórmula e dava centavos de diferença em relação ao cálculo exato do motor SplitC? Como vocês costumam alinhar com o ponto focal?',
    codeSnippet: '',
    authorName: 'Camila Ferreira',
    authorEmail: 'camila.ferreira@splitc.com.br',
    authorRole: 'Especialista de Implantação • CS',
    authorSeed: 'CF',
    authorPhoto: '',
    createdAt: '29/11/2026 às 15:30',
    resolved: true,
    likedBy: ['mariana.costa@splitc.com.br'],
    replies: [
      {
        id: 'reply-excel-1',
        authorName: 'Thiago Alves',
        authorEmail: 'thiago.alves@splitc.com.br',
        authorRole: 'Tech Lead de Regras • Engenharia',
        authorSeed: 'TA',
        authorPhoto: '',
        createdAt: '29/11/2026 às 16:05',
        content: 'Sim! Isso é bem comum. Na reunião de homologação mostramos o extrato aberto da SplitC provando matematicamente a precisão das casas decimais e configuramos a regra de truncamento/arredondamento exatamente conforme a política assinada pelo RH/Financeiro do cliente.',
        codeSnippet: ''
      }
    ]
  },
  {
    id: 'topic-handoff-checklist-n1',
    courseId: 'proc-handoff',
    levelId: 'handoff-nivel-1',
    category: 'dica',
    title: 'Os 3 pontos do Dossiê de Handoff Sales → Implantação que mais aceleram o Kickoff',
    content: 'Fiz a trilha de Processos de Handoff I e queria reforçar com o time de Sales e CS os 3 itens que mais dão velocidade quando chegam completos: 1) Exemplo real da planilha/política atual do cliente, 2) Qual ERP/CRM é a fonte oficial do faturamento, e 3) Calendário de corte da folha.',
    codeSnippet: '',
    authorName: 'Fernanda Lima',
    authorEmail: 'fernanda.lima@splitc.com.br',
    authorRole: 'Account Executive • Revenue',
    authorSeed: 'FL',
    authorPhoto: '',
    createdAt: '28/11/2026 às 09:50',
    resolved: false,
    likedBy: ['vinicius@splitc.com.br', 'camila.ferreira@splitc.com.br', 'rafael.mendes@splitc.com.br'],
    replies: []
  },
  {
    id: 'topic-dados-qa-lgpd',
    courseId: 'proc-dados',
    levelId: 'proc-dados-nivel-2',
    category: 'discussao',
    title: 'Checklist rápido de QA numérico antes de liberar lote para aprovação do cliente',
    content: 'Pessoal de Engenharia e Dados, além do batimento de COUNT(*) de comissionados e SUM(valor_comissao), vocês costumam rodar alguma query padrão para pegar outliers (ex: comissão maior que o teto da regra) antes de liberar o ciclo?',
    codeSnippet: "SELECT id_vendedor, nome_vendedor, valor_comissao\nFROM apuracoes\nWHERE valor_comissao > 15000;",
    authorName: 'Lucas Andrade',
    authorEmail: 'lucas.dados@splitc.com.br',
    authorRole: 'Engenheiro de Dados • Engenharia',
    authorSeed: 'LA',
    authorPhoto: '',
    createdAt: '27/11/2026 às 18:10',
    resolved: false,
    likedBy: ['thiago.alves@splitc.com.br'],
    replies: []
  }
];

function escapeForumHtml(raw) {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatForumNowTimestamp() {
  const now = new Date();
  const datePart = now.toLocaleDateString('pt-BR');
  const timePart = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${datePart} às ${timePart}`;
}

function loadRawForumTopics() {
  try {
    const raw = localStorage.getItem(FORUM_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(FORUM_STORAGE_KEY, JSON.stringify(DEFAULT_FORUM_TOPICS));
      return JSON.parse(JSON.stringify(DEFAULT_FORUM_TOPICS));
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return JSON.parse(JSON.stringify(DEFAULT_FORUM_TOPICS));
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_FORUM_TOPICS));
  }
}

function saveForumTopics(topicsList) {
  const safeList = Array.isArray(topicsList) ? topicsList : [];
  try {
    localStorage.setItem(FORUM_STORAGE_KEY, JSON.stringify(safeList));
  } catch (err) {
    console.warn('Erro ao salvar tópicos do fórum no localStorage:', err);
  }
  return safeList;
}

/**
 * Retorna os tópicos do fórum enriquecidos com os metadados reais dos cursos e níveis em vigor (`COURSES`).
 * Se um curso for removido no Admin, seus tópicos deixam de aparecer quando `onlyActiveCourses = true`.
 */
function getForumTopics(onlyActiveCourses = true) {
  loadDynamicCatalogIntoMemory();
  const rawTopics = loadRawForumTopics();
  const activeCourseMap = new Map(COURSES.map(c => [c.id, c]));

  const filtered = onlyActiveCourses
    ? rawTopics.filter(t => activeCourseMap.has(t.courseId))
    : rawTopics;

  return filtered.map(topic => {
    const course = activeCourseMap.get(topic.courseId) || null;
    const levels = course && Array.isArray(course.levels) ? course.levels : [];
    const matchedLevel = topic.levelId ? levels.find(l => l.id === topic.levelId) : null;
    const catMeta = FORUM_CATEGORIES[topic.category] || FORUM_CATEGORIES.discussao;

    return {
      ...topic,
      replies: Array.isArray(topic.replies) ? topic.replies : [],
      likedBy: Array.isArray(topic.likedBy) ? topic.likedBy : [],
      categoryLabel: catMeta.label,
      courseTitle: course ? course.title : 'Curso Geral',
      courseCode: course ? course.code : 'GERAL',
      levelTitle: matchedLevel ? matchedLevel.title : 'Geral do Curso',
      levelCode: matchedLevel ? `${matchedLevel.code} (${matchedLevel.levelCode})` : 'Todos os Níveis',
      levelRoman: matchedLevel ? matchedLevel.roman : null
    };
  });
}

function createForumTopic({ courseId, levelId, category, title, content, codeSnippet }) {
  loadDynamicCatalogIntoMemory();
  const state = getAppState();
  const allTopics = loadRawForumTopics();

  const initials = (state.avatarSeed || getShortDisplayName(state.name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('')) || 'SC';

  const newTopic = {
    id: `topic-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    courseId: courseId || (COURSES[0] ? COURSES[0].id : 'sql'),
    levelId: levelId || '',
    category: FORUM_CATEGORIES[category] ? category : 'discussao',
    title: (title || '').trim(),
    content: (content || '').trim(),
    codeSnippet: (codeSnippet || '').trim(),
    authorName: getShortDisplayName(state.name),
    authorEmail: state.email || 'colaborador@splitc.com.br',
    authorRole: `${state.role || 'Colaborador'} • ${state.department || 'SplitC'}`,
    authorSeed: initials,
    authorPhoto: state.customPhotoDataUrl || '',
    createdAt: formatForumNowTimestamp(),
    resolved: false,
    likedBy: [],
    replies: []
  };

  allTopics.unshift(newTopic);
  saveForumTopics(allTopics);
  return newTopic;
}

function addForumReply(topicId, { content, codeSnippet }) {
  const state = getAppState();
  const allTopics = loadRawForumTopics();
  const idx = allTopics.findIndex(t => t.id === topicId);
  if (idx === -1) return null;

  if (!Array.isArray(allTopics[idx].replies)) {
    allTopics[idx].replies = [];
  }

  const initials = (state.avatarSeed || 'SC');
  const newReply = {
    id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    authorName: getShortDisplayName(state.name),
    authorEmail: state.email || 'colaborador@splitc.com.br',
    authorRole: `${state.role || 'Colaborador'} • ${state.department || 'SplitC'}`,
    authorSeed: initials,
    authorPhoto: state.customPhotoDataUrl || '',
    createdAt: formatForumNowTimestamp(),
    content: (content || '').trim(),
    codeSnippet: (codeSnippet || '').trim()
  };

  allTopics[idx].replies.push(newReply);
  saveForumTopics(allTopics);
  return newReply;
}

function toggleForumTopicLike(topicId) {
  const state = getAppState();
  const userKey = (state.email || state.name || 'user').toLowerCase();
  const allTopics = loadRawForumTopics();
  const topic = allTopics.find(t => t.id === topicId);
  if (!topic) return null;

  if (!Array.isArray(topic.likedBy)) topic.likedBy = [];
  if (topic.likedBy.includes(userKey)) {
    topic.likedBy = topic.likedBy.filter(u => u !== userKey);
  } else {
    topic.likedBy.push(userKey);
  }

  saveForumTopics(allTopics);
  return topic;
}

function toggleForumTopicResolved(topicId) {
  const allTopics = loadRawForumTopics();
  const topic = allTopics.find(t => t.id === topicId);
  if (!topic) return null;
  topic.resolved = !topic.resolved;
  saveForumTopics(allTopics);
  return topic;
}

function deleteForumTopic(topicId) {
  const allTopics = loadRawForumTopics();
  const next = allTopics.filter(t => t.id !== topicId);
  saveForumTopics(next);
  return next;
}

function deleteForumReply(topicId, replyId) {
  const allTopics = loadRawForumTopics();
  const topic = allTopics.find(t => t.id === topicId);
  if (!topic || !Array.isArray(topic.replies)) return null;
  topic.replies = topic.replies.filter(r => r.id !== replyId);
  saveForumTopics(allTopics);
  return topic;
}
