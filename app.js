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
  globeLanguage: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="2" y1="12" x2="22" y2="12"></line>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
  `,
  sparklesAi: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"></path>
      <path d="M5 3v4"></path>
      <path d="M3 5h4"></path>
      <path d="M19 17v4"></path>
      <path d="M17 19h4"></path>
    </svg>
  `,
  workflowAutomation: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <rect x="3" y="3" width="6" height="6" rx="1.5"></rect>
      <rect x="15" y="3" width="6" height="6" rx="1.5"></rect>
      <rect x="9" y="15" width="6" height="6" rx="1.5"></rect>
      <path d="M9 6h6"></path>
      <path d="M6 9v3a3 3 0 0 0 3 3"></path>
      <path d="M18 9v3a3 3 0 0 1-3 3"></path>
    </svg>
  `,
  plugConnection: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M12 22v-5"></path>
      <path d="M9 8V2"></path>
      <path d="M15 8V2"></path>
      <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"></path>
    </svg>
  `,
  award: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <circle cx="12" cy="8" r="6"></circle>
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>
    </svg>
  `,
  trophy: (cls = 'w-5 h-5 text-[#f87f06]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
      <path d="M4 22h16"></path>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>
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
      'Processos de Dados',
      'Gestão e Projetos',
      'Idiomas',
      'IA & Produtividade',
      'n8n',
      'APIs & Conexões'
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
  },

  // 7. CURSO: GESTÃO E PROJETOS (Níveis I, II, III)
  {
    id: 'gestao-projetos',
    code: 'PROJETOS',
    title: 'Gestão e Projetos',
    subtitle: 'Planejamento de Escopo, Cronogramas, Metodologias Ágeis e Governança de Entregas na SplitC',
    categoryId: 'processos',
    area: 'CS',
    areas: ['CS', 'Revenue', 'Engenharia'],
    levelCodes: ['N1', 'N2', 'N3'],
    hasExam: true,
    keywords: ['Gestão e Projetos', 'SplitC', 'Processos de Handoff'],
    topicTag: 'Projetos I ao III • Ágil & PMO',
    instructor: 'PMO & Operações SplitC',
    thumbGradient: 'from-[#190d01] via-[#3a1d04] to-[#f87f06]',
    thumbLabel: 'PROJETOS • I AO III',
    thumbIcon: 'targetGoal',
    summary: 'Estruture projetos de ponta a ponta com escopo fechado, marcos claros, ritos ágeis (Kanban/Scrum), mitigação de riscos e previsibilidade de entrega.',
    whatYouWillLearn: [
      'Definir escopo, entregáveis, responsáveis (RACI) e cronograma realista com marcos (milestones)',
      'Aplicar ritos ágeis (Kanban, sprints, dailies objetivas e priorização de backlog) no dia a dia da SplitC',
      'Mapear riscos antecipadamente, gerenciar desvios de escopo e garantir Go-Live no prazo combinado'
    ],
    requirements: [
      'Indicado para todos os times que conduzem implantações, iniciativas internas ou entregas técnicas'
    ],
    purpose: 'Garantir previsibilidade, organização e cumprimento rigoroso de prazos tanto na implantação de clientes quanto nos projetos estratégicos internos da SplitC.',
    levels: [
      {
        id: 'proj-nivel-1',
        roman: 'I',
        code: 'PROJ I',
        levelCode: 'N1',
        title: 'Gestão e Projetos I: Escopo, Cronograma, Marcos e Matriz RACI',
        duration: '2h 00m',
        badgeTitle: 'Certificado Gestão e Projetos I — Fundamentos',
        badgeColor: '#f87f06',
        description: 'Aprenda a transformar demandas abertas em planos de projeto claros, com donos, datas e critérios de pronto.',
        topics: ['Escopo & Não-Escopo', 'Marcos (Milestones)', 'Matriz RACI', 'Kickoff de Projeto'],
        lessons: [
          {
            title: '1. Definindo Escopo, Não-Escopo e Critérios de Aceite',
            duration: '16:30',
            videoTitle: 'Como evitar mal-entendidos logo no primeiro dia do projeto',
            notes: 'Documentar o que NÃO faz parte da fase atual é tão importante quanto documentar o que será entregue.'
          },
          {
            title: '2. Cronograma por Marcos e Matriz de Responsabilidades (RACI)',
            duration: '19:15',
            videoTitle: 'Quem executa (R), quem aprova (A), quem é consultado (C) e informado (I)',
            notes: 'Cada tarefa crítica deve ter exatamente um único dono (Accountable).'
          }
        ],
        recommendations: [
          {
            title: 'Guia Atlassian — Gestão de Projetos e Matriz RACI',
            type: 'Guia Prático',
            url: 'https://www.atlassian.com/br/work-management/project-management',
            description: 'Modelos práticos de estruturação de projetos e papéis.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Na matriz RACI de gestão de projetos, por que cada entregável deve ter clareza sobre quem é o responsável principal (Accountable)?',
            options: [
              'Para evitar que tarefas fiquem sem dono quando todo mundo acha que outra pessoa vai fazer',
              'Para proibir a colaboração entre áreas',
              'Apenas para preencher burocracia',
              'Para eliminar prazos'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Por que devemos registrar explicitamente o "Não-Escopo" na abertura de um projeto?',
            options: [
              'Para alinhar expectativas desde o início e evitar aumento descontrolado de escopo (scope creep)',
              'Para cancelar o projeto',
              'Para esconder entregas do cliente',
              'Porque o cronograma não tem datas'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. O que é um Milestone (Marco) dentro do cronograma de um projeto na SplitC?',
            options: [
              'Um ponto de controle relevante que sinaliza a conclusão de uma etapa crítica (ex: Dados Integrados, 1º Ciclo Homologado, Go-Live)',
              'Qualquer mensagem trocada no chat',
              'Uma tarefa sem data',
              'Um erro no sistema'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'proj-nivel-2',
        roman: 'II',
        code: 'PROJ II',
        levelCode: 'N2',
        title: 'Gestão e Projetos II: Agilidade, Kanban, Priorização e Gestão de Riscos',
        duration: '2h 20m',
        badgeTitle: 'Certificado Gestão e Projetos II — Execução Ágil',
        badgeColor: '#cc6805',
        description: 'Gerencie o fluxo contínuo de entregas, destrave gargalos (WIP) e antecipe riscos antes que virem atrasos.',
        topics: ['Fluxo Kanban & Limite de WIP', 'Priorização Impacto x Esforço', 'Mapeamento de Riscos', 'Status Report Executivo'],
        lessons: [
          {
            title: '1. Controlando WIP (Work In Progress) e Destravando Gargalos',
            duration: '18:10',
            videoTitle: 'Pare de começar e comece a terminar: como ganhar vazão real nas entregas',
            notes: 'Muitas frentes abertas ao mesmo tempo aumentam o tempo de espera de todas elas.'
          },
          {
            title: '2. Gestão Proativa de Riscos e Status Report Semanal',
            duration: '20:40',
            videoTitle: 'Classificando probabilidade x impacto e comunicando planos de contorno',
            notes: 'Risco identificado cedo tem plano de mitigação; risco ignorado vira crise.'
          }
        ],
        recommendations: [
          {
            title: 'Kanban Guide — Princípios de Fluxo e Limite de WIP',
            type: 'Referência Ágil',
            url: 'https://kanbanguides.org/',
            description: 'Guia enxuto sobre gestão visual de fluxo e métricas de entrega.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. No método Kanban, qual é o efeito prático de limitar o WIP (quantidade de tarefas em andamento simultaneamente)?',
            options: [
              'Reduzir troca de contexto, expor gargalos rapidamente e concluir entregas em menos tempo (menor Lead Time)',
              'Deixar o time ocioso',
              'Aumentar o atraso das tarefas',
              'Impedir novas ideias'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Qual é a estrutura ideal de um Status Report semanal de projeto?',
            options: [
              'Saúde do projeto (Farol Verde/Amarelo/Vermelho), o que foi concluído, próximos marcos e bloqueios/riscos com plano de ação',
              'Um texto de 10 páginas sem datas nem responsáveis',
              'Apenas dizer "tudo indo" sem evidências',
              'Enviar somente após o fim do projeto'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Quando duas demandas concorrem pela mesma janela, como aplicar a Matriz Impacto x Esforço?',
            options: [
              'Priorizar primeiro os itens de Alto Impacto e Baixo Esforço (ganhos rápidos) e planejar os de Alto Impacto e Alto Esforço',
              'Fazer primeiro o que tem menor impacto e maior esforço',
              'Escolher por sorteio',
              'Ignorar o impacto no cliente'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'proj-nivel-3',
        roman: 'III',
        code: 'PROJ III',
        levelCode: 'N3',
        title: 'Gestão e Projetos III: Governança Enterprise, Mudança de Escopo e Lições Aprendidas',
        duration: '2h 30m',
        badgeTitle: 'Certificado Gestão e Projetos III — Governança',
        badgeColor: '#9b5108',
        description: 'Conduza projetos multi-equipes de alta complexidade, controle mudanças formais e feche ciclos com melhoria contínua.',
        topics: ['Change Request (Mudança de Escopo)', 'Gestão de Stakeholders', 'Indicadores On-Time Delivery', 'Retrospectiva & Post-Mortem'],
        lessons: [
          {
            title: '1. Governança de Mudanças e Negociação de Prazo/Capacidade',
            duration: '21:15',
            videoTitle: 'Como absorver novos pedidos replanejando prazos de forma transparente',
            notes: 'Toda adição relevante de escopo exige revalidação formal de prazo ou priorização.'
          }
        ],
        recommendations: [
          {
            title: 'Cases Enterprise SplitC',
            type: 'Cases Reais',
            url: 'https://www.splitc.com.br/clientes',
            description: 'Veja como grandes operações estruturaram sua transformação com a SplitC.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Se durante o projeto surge um novo requisito complexo que não estava no escopo original, qual a conduta correta de governança?',
            options: [
              'Formalizar o impacto da mudança, negociando ajuste proporcional de prazo ou substituição de outro item de menor prioridade',
              'Aceitar tudo mantendo a mesma data sem avisar o time técnico',
              'Recusar sem avaliar a necessidade',
              'Entregar sem testes'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Qual é o objetivo da reunião de Retrospectiva / Lições Aprendidas ao encerrar um projeto?',
            options: [
              'Identificar o que funcionou bem e o que pode ser padronizado ou melhorado nos próximos projetos da SplitC',
              'Procurar culpados individuais',
              'Refazer o projeto inteiro',
              'Apenas arquivar pastas'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Qual indicador mede a porcentagem de projetos entregues dentro da data acordada no Kickoff?',
            options: ['On-Time Delivery (OTD)', 'Taxa de Cliques', 'Consumo de Memória', 'Tamanho de Arquivo'],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 8. CURSO: ESPANHOL (Níveis I, II, III)
  {
    id: 'espanhol',
    code: 'ESPANHOL',
    title: 'Espanhol',
    subtitle: 'Comunicação Corporativa, Reuniões e Vocabulário de Negócios e Comissões para América Latina',
    categoryId: 'comunicacao',
    area: 'Revenue',
    areas: ['Revenue', 'CS', 'Engenharia'],
    levelCodes: ['N1', 'N2', 'N3'],
    hasExam: true,
    keywords: ['Idiomas', 'Comunicação com Cliente', 'SplitC'],
    topicTag: 'Espanhol I ao III • LATAM',
    instructor: 'Expansão & Cultura SplitC',
    thumbGradient: 'from-[#190d01] via-[#462302] to-[#ea580c]',
    thumbLabel: 'ESPANHOL • I AO III',
    thumbIcon: 'globeLanguage',
    summary: 'Elimine o "portunhol", domine falsos cognatos e conduza e-mails, demonstrações e reuniões de remuneração variável em espanhol profissional.',
    whatYouWillLearn: [
      'Evitar falsos amigos críticos (heterossemânticos) em reuniões e e-mails corporativos',
      'Dominar o vocabulário de vendas, metas, comissões, planilhas e finanças em espanhol (LATAM)',
      'Conduzir calls de descoberta, implantação e suporte consultivo com fluidez e cortesia profissional'
    ],
    requirements: [
      'Aberto a todos os colaboradores de Revenue, CS e Engenharia'
    ],
    purpose: 'Preparar o time da SplitC para atender operações regionais e clientes na América Latina com postura executiva, clareza e confiança no idioma.',
    levels: [
      {
        id: 'esp-nivel-1',
        roman: 'I',
        code: 'ESP I',
        levelCode: 'N1',
        title: 'Espanhol I: Saudações Executivas, E-mails e Falsos Cognatos',
        duration: '2h 10m',
        badgeTitle: 'Certificado Espanhol I — Comunicação Base',
        badgeColor: '#f87f06',
        description: 'Escreva e-mails claros, apresente seu cargo na SplitC e fuja das armadilhas entre português e espanhol.',
        topics: ['Apresentação Pessoal & Cargo', 'Estrutura de E-mail Formal', 'Falsos Cognatos (Heterossemânticos)', 'Datas, Números e Moedas'],
        lessons: [
          {
            title: '1. Falsos Cognatos que Todo Brasileiro Precisa Evitar em Negócios',
            duration: '15:40',
            videoTitle: 'Diferença real de palavras como "acordar", "escritorio", "fecha", "presupuesto" e "apellido"',
            notes: 'Em espanhol: "fecha" é data, "presupuesto" é orçamento e "apellido" é sobrenome.'
          },
          {
            title: '2. Escrevendo E-mails e Mensagens Corporativas em Espanhol',
            duration: '18:20',
            videoTitle: 'Abertura, pedidos de validação e fechamento cordial (Saludos cordiales)',
            notes: 'Templates prontos para agendar calls e solicitar bases de dados.'
          }
        ],
        recommendations: [
          {
            title: 'Real Academia Española (RAE) — Dicionário Oficial',
            type: 'Consulta Rápida',
            url: 'https://dle.rae.es/',
            description: 'Referência oficial de vocabulário e significados em língua espanhola.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Em uma reunião de negócios em espanhol, o que significa o termo "presupuesto"?',
            options: ['Orçamento', 'Pressuposto teórico', 'Atraso', 'Assinatura'],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Quando um cliente LATAM pergunta "Cuál es la fecha de cierre?", o que ele está perguntando?',
            options: [
              'Qual é a data de fechamento?',
              'Onde fica a fechadura da porta?',
              'Qual é a senha de acesso?',
              'Quem fechou o contrato?'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Qual é a forma profissional adequada para encerrar um e-mail corporativo em espanhol?',
            options: ['Saludos cordiales / Atentamente', 'Chau amigo', 'Hasta nunca', 'Sem despedida'],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'esp-nivel-2',
        roman: 'II',
        code: 'ESP II',
        levelCode: 'N2',
        title: 'Espanhol II: Vocabulário de Remuneração Variável, Dados e Reuniões',
        duration: '2h 30m',
        badgeTitle: 'Certificado Espanhol II — Negócios & RV',
        badgeColor: '#cc6805',
        description: 'Conduza reuniões de alinhamento explicando regras de comissão, planilhas, indicadores e integrações.',
        topics: ['Termos de Comissões & Metas', 'Planilhas (Hojas de Cálculo) & Dados', 'Condução de Calls', 'Confirmação de Próximos Passos'],
        lessons: [
          {
            title: '1. Glossário SplitC em Espanhol: Comisiones, Cuotas, Nómina e Facturación',
            duration: '19:45',
            videoTitle: 'Como traduzir folha de pagamento (nómina), faturamento (facturación) e atingimento (cumplimiento)',
            notes: 'Dominar os termos exatos gera autoridade imediata com diretores financeiros e de RH.'
          }
        ],
        recommendations: [
          {
            title: 'FundéuRAE — Espanhol de Negócios e Tecnologia',
            type: 'Guia de Uso',
            url: 'https://www.fundeu.es/',
            description: 'Recomendações práticas sobre termos técnicos e corporativos em espanhol.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Como nos referimos à "folha de pagamento" e à "planilha" no espanhol corporativo?',
            options: [
              'Nómina (ou planilla de sueldos) e Hoja de cálculo',
              'Hoja de árbol e Carpeta',
              'Oficina e Apellido',
              'Rato e Largo'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Em espanhol, a palavra "largo" ("un proceso muy largo") significa:',
            options: ['Longo / extenso', 'Largo / amplo', 'Rápido', 'Barato'],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Qual frase é ideal ao final de uma call em espanhol para alinhar os próximos passos?',
            options: [
              'Les envío un resumen con los acuerdos y próximos pasos por correo.',
              'No hablamos más.',
              'Cierro la llamada ahora.',
              'Olvidemos la agenda.'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'esp-nivel-3',
        roman: 'III',
        code: 'ESP III',
        levelCode: 'N3',
        title: 'Espanhol III: Apresentações Executivas, Negociação e QBR LATAM',
        duration: '2h 40m',
        badgeTitle: 'Certificado Espanhol III — Fluência Executiva',
        badgeColor: '#9b5108',
        description: 'Apresente resultados de ROI, conduza negociações comerciais e gerencie contas estratégicas em espanhol.',
        topics: ['Pitch de Valor SplitC em Espanhol', 'Contorno de Objeções', 'Apresentação de Dashboards e ROI'],
        lessons: [
          {
            title: '1. Apresentando Economia de Tempo e Transparência da SplitC em Espanhol',
            duration: '22:00',
            videoTitle: 'Estruturando uma QBR e demonstração executiva para líderes LATAM',
            notes: 'Conectando indicadores operacionais aos objetivos estratégicos do cliente.'
          }
        ],
        recommendations: [
          {
            title: 'Harvard Deusto — Artigos de Gestão e Negócios em Espanhol',
            type: 'Leitura Executiva',
            url: 'https://www.harvard-deusto.com/',
            description: 'Pratique leitura de alto nível sobre vendas, liderança e tecnologia.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Qual expressão em espanhol traduz corretamente "retorno sobre o investimento" e "economia de tempo" em uma apresentação executiva?',
            options: [
              'Retorno de la inversión (ROI) y ahorro de tiempo operativo',
              'Gasto de tiempo y pérdida',
              'Cambio de escritorio',
              'Sin indicadores'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Como pedir educadamente para compartilhar sua tela durante uma demonstração em espanhol?',
            options: [
              '¿Me permiten compartir mi pantalla para mostrarles el panel?',
              'Miren aquí rápido.',
              'Apaguen el computador.',
              'No tengo pantalla.'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Quando um executivo menciona "los indicadores clave de rendimiento", ele está falando sobre:',
            options: ['Os KPIs (indicadores-chave de desempenho)', 'Os cabos de rede', 'O endereço do prédio', 'As férias da equipe'],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 9. CURSO: INGLÊS (Níveis I, II, III)
  {
    id: 'ingles',
    code: 'INGLES',
    title: 'Inglês',
    subtitle: 'Business & Tech English para Documentações, Reuniões, SaaS e Comunicação Internacional',
    categoryId: 'comunicacao',
    area: 'Engenharia',
    areas: ['Engenharia', 'CS', 'Revenue'],
    levelCodes: ['N1', 'N2', 'N3'],
    hasExam: true,
    keywords: ['Idiomas', 'SplitC', 'Comunicação Corporativa'],
    topicTag: 'Inglês I ao III • Business & Tech',
    instructor: 'Desenvolvimento Global SplitC',
    thumbGradient: 'from-[#1f2c3d] via-[#2b1806] to-[#f87f06]',
    thumbLabel: 'INGLÊS • I AO III',
    thumbIcon: 'globeLanguage',
    summary: 'Domine o inglês aplicado à rotina de tecnologia, produto, dados e negócios SaaS: leitura técnica, e-mails, calls e termos de Sales Compensation.',
    whatYouWillLearn: [
      'Ler documentações técnicas, changelogs, APIs e materiais globais de SaaS sem depender de tradução literal',
      'Escrever mensagens assíncronas, tickets e e-mails executivos em inglês claro e objetivo',
      'Participar de reuniões usando o vocabulário internacional de comissões (ICM / Sales Compensation), dados e produto'
    ],
    requirements: [
      'Aberto a todas as áreas da SplitC (Engenharia, CS e Revenue)'
    ],
    purpose: 'Ampliar o repertório técnico global da equipe e capacitar colaboradores para interações com parceiros, ferramentas globais e clientes multinacionais.',
    levels: [
      {
        id: 'ing-nivel-1',
        roman: 'I',
        code: 'ING I',
        levelCode: 'N1',
        title: 'Inglês I: Leitura Técnica, Escrita Assíncrona e E-mails Profissionais',
        duration: '2h 15m',
        badgeTitle: 'Certificado Inglês I — Escrita & Leitura Tech',
        badgeColor: '#f87f06',
        description: 'Ganhe autonomia na leitura de documentações em inglês e escreva mensagens corporativas diretas.',
        topics: ['Estrutura de E-mail em Inglês', 'Termos Essenciais de Produto & Dados', 'Phrasal Verbs do Trabalho', 'Falsos Cognatos em Inglês'],
        lessons: [
          {
            title: '1. Escrevendo Mensagens e E-mails Profissionais Claros em Inglês',
            duration: '17:20',
            videoTitle: 'Como ir direto ao ponto com educação: I am reaching out to..., Please let me know by...',
            notes: 'Em inglês corporativo, frases curtas e voz ativa soam muito mais naturais e profissionais.'
          },
          {
            title: '2. Vocabulário Essencial de Tecnologia, Dados e Falsos Cognatos',
            duration: '18:50',
            videoTitle: 'Por que "actually" significa "na verdade" e "pretend" significa "fingir"',
            notes: 'Dominando termos diários como payload, throughput, deprecation, deadline e workaround.'
          }
        ],
        recommendations: [
          {
            title: 'Cambridge Business English Dictionary',
            type: 'Dicionário Oficial',
            url: 'https://dictionary.cambridge.org/dictionary/english/',
            description: 'Consulte pronúncia, exemplos corporativos e colocações naturais em inglês.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Em inglês corporativo, o que significa a palavra "actually" na frase "Actually, the report was updated yesterday"?',
            options: ['Na verdade / de fato', 'Atualmente / hoje em dia', 'Futuramente', 'Infelizmente'],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Qual frase em inglês solicita de maneira educada e profissional uma confirmação de prazo?',
            options: [
              'Could you please confirm if we are on track for Friday\'s deadline?',
              'Give me now.',
              'I pretend to finish.',
              'You are late.'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Em documentações técnicas, o que significa dizer que um recurso está "deprecated"?',
            options: [
              'Está obsoleto/descontinuado e deve ser substituído pela versão mais nova recomendada',
              'É o recurso mais novo e rápido do sistema',
              'É obrigatório usar sempre',
              'Está criptografado'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'ing-nivel-2',
        roman: 'II',
        code: 'ING II',
        levelCode: 'N2',
        title: 'Inglês II: Reuniões, Alinhamento de Projetos e Termos de Sales Compensation',
        duration: '2h 35m',
        badgeTitle: 'Certificado Inglês II — Calls & SaaS Vocabulary',
        badgeColor: '#cc6805',
        description: 'Participe de calls em inglês e domine os termos globais do mercado de Remuneração Variável (ICM) e SaaS.',
        topics: ['Vocabulário Global de Comissões (Quota, Payout, Cap, Cliff)', 'Frases para Conduzir Calls', 'Métricas SaaS (ARR, Churn, NRR)'],
        lessons: [
          {
            title: '1. Glossário Internacional de Remuneração Variável (Sales Compensation)',
            duration: '20:30',
            videoTitle: 'Entendendo Quota Attainment, Commission Tier, Accelerator, Clawback, Cap e Cliff',
            notes: 'Esses são os termos usados por multinacionais ao desenhar planos globais de comissão.'
          }
        ],
        recommendations: [
          {
            title: 'BBC Learning English — English at Work',
            type: 'Prática de Áudio e Vídeo',
            url: 'https://www.bbc.co.uk/learningenglish/english/features/english-at-work',
            description: 'Episódios curtos focados em situações reais de reuniões e escritório.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Em planos globais de comissão de clientes multinacionais, o que significam "Quota Attainment" e "Cap"?',
            options: [
              'Atingimento de meta e Teto máximo de comissão',
              'Cadastro de cliente e Cancelamento',
              'Desconto comercial e Imposto',
              'Férias e Benefícios'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Durante uma call em inglês, se você não ouviu bem um ponto e quer pedir para repetirem com naturalidade, qual frase usar?',
            options: [
              'Sorry, could you go over that last point again, please?',
              'What?',
              'I don\'t care.',
              'Stop talking.'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. O que significa o termo "Clawback" em políticas de remuneração variável?',
            options: [
              'Estorno/reversão de comissão quando uma venda comissionada é cancelada ou inadimplente dentro do período previsto',
              'Bônus de contratação',
              'Aumento de salário fixo',
              'Adiantamento de férias'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'ing-nivel-3',
        roman: 'III',
        code: 'ING III',
        levelCode: 'N3',
        title: 'Inglês III: Apresentações Executivas, Troubleshooting e Negociação Global',
        duration: '2h 50m',
        badgeTitle: 'Certificado Inglês III — Comunicação Executiva',
        badgeColor: '#9b5108',
        description: 'Apresente arquiteturas, dados e propostas de valor com segurança para lideranças internacionais.',
        topics: ['Storytelling com Dados em Inglês', 'Comunicação de Incidentes & SLA', 'Negociação Executiva'],
        lessons: [
          {
            title: '1. Apresentando Indicadores e Resultados para Stakeholders Globais',
            duration: '22:40',
            videoTitle: 'Estruturando contexto, impacto nos negócios e recomendação técnica em inglês',
            notes: 'Como guiar a atenção do público usando transições claras em apresentações.'
          }
        ],
        recommendations: [
          {
            title: 'Harvard Business Review — Communication',
            type: 'Leitura Avançada',
            url: 'https://hbr.org/topic/subject/communication',
            description: 'Artigos em inglês sobre comunicação executiva e liderança.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Ao apresentar um gráfico ou resultado em inglês para executivos, qual abertura destaca a conclusão principal logo de início?',
            options: [
              'The key takeaway from this cycle is an 80% reduction in processing time.',
              'I don\'t know what this chart shows.',
              'Maybe look at the numbers.',
              'Skip this slide.'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Qual expressão em inglês significa "alinhar expectativas e definir responsáveis" ao final de uma reunião?',
            options: [
              'Align expectations and assign clear action owners',
              'Close the browser window',
              'Delay the project',
              'Remove all metrics'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Em uma conversa técnica com o time global de TI do cliente, o que significa "Single Source of Truth (SSOT)"?',
            options: [
              'Fonte única da verdade (base oficial consolidada e confiável para os cálculos)',
              'Servidor desligado',
              'Planilha duplicada manual',
              'Senha compartilhada'
            ],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 10. CURSO: FERRAMENTAS DE IA PARA PRODUTIVIDADE (Níveis I, II, III)
  {
    id: 'ia-produtividade',
    code: 'IA PROD',
    title: 'Ferramentas de IA para Produtividade',
    subtitle: 'Engenharia de Prompt, Aceleração de Análises, Documentação e Uso Seguro (LGPD) na SplitC',
    categoryId: 'dados',
    area: 'CS',
    areas: ['CS', 'Engenharia', 'Revenue'],
    levelCodes: ['N1', 'N2', 'N3'],
    hasExam: true,
    keywords: ['IA & Produtividade', 'SplitC', 'SQL', 'Excel'],
    topicTag: 'IA I ao III • Produtividade & LGPD',
    instructor: 'Inovação & Produtividade SplitC',
    thumbGradient: 'from-[#190d01] via-[#2b1806] to-[#f87f06]',
    thumbLabel: 'IA & PRODUTIVIDADE • I AO III',
    thumbIcon: 'sparklesAi',
    summary: 'Multiplique sua velocidade operacional estruturando prompts precisos para revisar fórmulas/SQL, resumir reuniões e redigir materiais com 100% de segurança LGPD.',
    whatYouWillLearn: [
      'Estruturar prompts de alta precisão usando Papel + Contexto + Tarefa + Formato + Restrições',
      'Aplicar rigorosamente as regras de Segurança da Informação e LGPD (anonimização de dados sensíveis ao usar IA)',
      'Acelerar criação de documentações, atas, fórmulas de Excel, explicação de regras e revisão de queries SQL'
    ],
    requirements: [
      'Obrigatório seguir a diretriz de anonimização de dados sensíveis de clientes (LGPD)'
    ],
    purpose: 'Dar superpoderes de produtividade aos colaboradores da SplitC eliminando tarefas repetitivas de escrita e formatação, sempre com revisão humana e conformidade total de segurança.',
    levels: [
      {
        id: 'ia-nivel-1',
        roman: 'I',
        code: 'IA I',
        levelCode: 'N1',
        title: 'IA I: Engenharia de Prompt Prática e Segurança de Dados (LGPD)',
        duration: '1h 50m',
        badgeTitle: 'Certificado IA I — Prompts & Uso Seguro',
        badgeColor: '#f87f06',
        description: 'Domine a estrutura de um prompt excelente e saiba exatamente o que nunca enviar em ferramentas públicas de IA.',
        topics: ['Framework PCTFR de Prompt', 'Anonimização & LGPD', 'Síntese de Atas e Textos', 'Verificação de Alucinações'],
        lessons: [
          {
            title: '1. Regra de Ouro LGPD: Como Anonimizar Exemplos Antes de Usar IA',
            duration: '14:50',
            videoTitle: 'Nunca colar CPFs, nomes reais de comissionados, valores confidenciais ou chaves de API',
            notes: 'Use sempre dados fictícios/mascarados (ex: Vendedor_A, 1000) para pedir ajuda com lógica ou estrutura.'
          },
          {
            title: '2. Os 5 Blocos de um Prompt que Entrega Resultado na Primeira Tentativa',
            duration: '18:30',
            videoTitle: 'Papel (Role), Contexto, Tarefa, Exemplos (Few-Shot) e Formato de Saída',
            notes: 'Quanto mais específico o formato de saída pedido (tabela, checklist, tópicos), menor o retrabalho.'
          }
        ],
        recommendations: [
          {
            title: 'Google Prompting Guide — Boas Práticas de Engenharia de Prompt',
            type: 'Guia Oficial',
            url: 'https://cloud.google.com/discover/what-is-prompt-engineering',
            description: 'Fundamentos práticos para escrever instruções claras para modelos de linguagem.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Qual cuidado de segurança e LGPD é INDISPENSÁVEL ao usar ferramentas de IA no trabalho?',
            options: [
              'Jamais inserir CPFs, dados pessoais reais de clientes, senhas/tokens ou bases financeiras confidenciais sem anonimização',
              'Subir a planilha inteira de folha de pagamento com CPFs reais em qualquer site público',
              'Colar tokens de produção no prompt',
              'Confiar no texto gerado sem nunca ler'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. O que torna um prompt muito mais eficaz do que um pedido vago de uma linha?',
            options: [
              'Definir contexto claro, objetivo da tarefa, restrições e o formato exato esperado na resposta (ex: tabela ou checklist)',
              'Escrever tudo sem pontuação',
              'Omitir o formato desejado',
              'Usar apenas uma palavra solta'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. O que significa "alucinação" em modelos de IA generativa e como evitá-la no trabalho?',
            options: [
              'Quando a IA inventa uma informação com aparência convincente; evita-se fornecendo a fonte no prompt e fazendo revisão humana obrigatória',
              'Quando o monitor pisca',
              'Quando a internet cai',
              'Significa que a IA nunca erra cálculos'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'ia-nivel-2',
        roman: 'II',
        code: 'IA II',
        levelCode: 'N2',
        title: 'IA II: Acelerando Fórmulas, Queries SQL, Documentação e E-mails',
        duration: '2h 15m',
        badgeTitle: 'Certificado IA II — Copiloto Analítico',
        badgeColor: '#cc6805',
        description: 'Use IA como copiloto para traduzir regras complexas, explicar fórmulas gigantes de Excel e revisar código SQL.',
        topics: ['Explicação de Fórmulas Legadas', 'Geração e Revisão de SQL com Schema Fictício', 'Padronização de Documentação'],
        lessons: [
          {
            title: '1. Traduzindo Fórmulas SE() Gigantes de Planilhas com Apoio de IA',
            duration: '19:40',
            videoTitle: 'Colando apenas a estrutura da fórmula (sem dados do cliente) para extrair as regras de negócio',
            notes: 'Economize horas na leitura de planilhas antigas durante a implantação.'
          },
          {
            title: '2. Revisão de Performance e Sintaxe SQL Usando Apenas o Esquema das Colunas',
            duration: '21:10',
            videoTitle: 'Passando apenas nomes de colunas e tipos para otimizar CTEs e Window Functions',
            notes: 'Sempre valide o resultado final no banco real antes de homologar.'
          }
        ],
        recommendations: [
          {
            title: 'Política de Segurança e Privacidade SplitC',
            type: 'Diretriz Interna',
            url: 'https://www.splitc.com.br/politica-de-privacidade',
            description: 'Diretrizes de proteção de dados aplicadas ao cotidiano operacional.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Qual a maneira segura e eficiente de pedir ajuda a uma IA para montar uma query SQL?',
            options: [
              'Informar apenas a estrutura/nomes das tabelas e colunas (com exemplo fictício) e depois validar a query gerada no banco real',
              'Exportar todos os dados confidenciais dos clientes e colar no chat',
              'Rodar em produção sem testar',
              'Pedir sem dizer quais colunas existem'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Como a IA pode acelerar a etapa de entendimento de uma planilha complexa de comissão?',
            options: [
              'Decompondo uma fórmula extensa em etapas lógicas legíveis em português para conferência do analista',
              'Substituindo a etapa de homologação com o cliente',
              'Aprovando pagamentos sozinha sem revisão',
              'Apagando as abas originais'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. O que é a técnica de "Few-Shot Prompting"?',
            options: [
              'Incluir 1 a 3 exemplos curtos do padrão de entrada e saída desejado dentro do próprio prompt para guiar o modelo',
              'Desligar o computador rapidamente',
              'Fazer perguntas sem verbo',
              'Enviar prompts em branco'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'ia-nivel-3',
        roman: 'III',
        code: 'IA III',
        levelCode: 'N3',
        title: 'IA III: Templates Reutilizáveis, Assistentes de Time e Escala Operacional',
        duration: '2h 20m',
        badgeTitle: 'Certificado IA III — Multiplicador de Produtividade',
        badgeColor: '#9b5108',
        description: 'Crie bibliotecas de prompts padronizados para sua área e combine IA com fluxos de automação.',
        topics: ['Biblioteca de Prompts por Área (CS, Dev, Revenue)', 'Padronização de Handoffs e Atas', 'IA + Fluxos Automatizados'],
        lessons: [
          {
            title: '1. Construindo Prompts Padrão Reutilizáveis para Todo o Time',
            duration: '20:15',
            videoTitle: 'Transformando tarefas recorrentes de 40 minutos em fluxos revisados de 5 minutos',
            notes: 'Padronizar prompts garante qualidade consistente em atas, especificações e comunicados.'
          }
        ],
        recommendations: [
          {
            title: 'Blog SplitC — Eficiência e Automação em Operações',
            type: 'Conteúdo SplitC',
            url: 'https://www.splitc.com.br/blog',
            description: 'Artigos sobre escala operacional, tecnologia e gestão.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Qual o principal ganho de manter uma biblioteca interna de prompts padronizados por área (CS, Engenharia e Revenue)?',
            options: [
              'Garantir consistência de qualidade, segurança e velocidade para todos os membros do time, inclusive novos colaboradores',
              'Impedir que as pessoas revisem textos',
              'Tornar os textos confusos',
              'Aumentar o tempo manual'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Na cultura da SplitC, quem é o responsável final pela exatidão de um e-mail, query ou documento gerado com auxílio de IA?',
            options: [
              'Sempre o colaborador humano que revisou, validou os números e enviou o material',
              'Ninguém',
              'O navegador de internet',
              'O teclado'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Quando NÃO é recomendado usar um modelo de linguagem (LLM) puro sem apoio de calculadora/código/banco?',
            options: [
              'Para somar diretamente milhares de linhas financeiras no olho do texto — cálculos exatos devem rodar em SQL, Python, Excel ou no motor SplitC',
              'Para resumir uma reunião',
              'Para revisar a clareza de um e-mail',
              'Para sugerir estrutura de tópicos'
            ],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 11. CURSO: N8N (Níveis I, II, III)
  {
    id: 'n8n',
    code: 'N8N',
    title: 'n8n',
    subtitle: 'Automação de Workflows, Gatilhos, Manipulação de JSON e Orquestração de Ferramentas sem Fricção',
    categoryId: 'processos',
    area: 'Engenharia',
    areas: ['Engenharia', 'CS', 'Revenue'],
    levelCodes: ['N1', 'N2', 'N3'],
    hasExam: true,
    keywords: ['n8n', 'APIs & Conexões', 'IA & Produtividade', 'SplitC'],
    topicTag: 'n8n I ao III • Automação Visual',
    instructor: 'Automação & Operações SplitC',
    thumbGradient: 'from-[#242424] via-[#3a1d04] to-[#ff5e69]',
    thumbLabel: 'TRILHA N8N • I AO III',
    thumbIcon: 'workflowAutomation',
    summary: 'Construa fluxos automáticos no n8n conectando planilhas, CRMs, alertas internos, Webhooks e HTTP Requests para eliminar trabalho manual repetitivo.',
    whatYouWillLearn: [
      'Dominar os blocos fundamentais do n8n: Triggers (Schedule, Webhook, App Events), Action Nodes e Expressões {{ $json }}',
      'Tratar, filtrar, unir (Merge) e transformar listas de itens JSON usando Set (Edit Fields), IF, Switch e Split Out',
      'Conectar sistemas externos com HTTP Request, configurar credenciais seguras e monitorar falhas com Error Trigger'
    ],
    requirements: [
      'Noções básicas de lógica (SE/ENTÃO) — não exige experiência prévia em programação'
    ],
    purpose: 'Automatizar rotinas operacionais de Revenue, CS e Engenharia, integrando notificações, alertas de SLA, coleta de dados e sincronização entre ferramentas.',
    levels: [
      {
        id: 'n8n-nivel-1',
        roman: 'I',
        code: 'N8N I',
        levelCode: 'N1',
        title: 'n8n I: Conceitos de Workflow, Triggers, Nodes e Expressões JSON',
        duration: '2h 15m',
        badgeTitle: 'Certificado n8n I — Primeiros Workflows',
        badgeColor: '#f87f06',
        description: 'Entenda como dados fluem entre nós no n8n e crie suas primeiras automações agendadas e por evento.',
        topics: ['Triggers vs Action Nodes', 'Estrutura de Itens JSON', 'Expressões Dinâmicas {{ $json.campo }}', 'Pin Data para Testes'],
        lessons: [
          {
            title: '1. Como o n8n Pensa: Gatilhos (Triggers), Nós e Lista de Itens JSON',
            duration: '16:45',
            videoTitle: 'Entendendo Input, Output e como cada item percorre o fluxo automaticamente',
            notes: 'Todo node no n8n recebe um array de objetos JSON e devolve um novo array transformado.'
          },
          {
            title: '2. Mapeando Campos com Drag-and-Drop e Pin Data',
            duration: '19:10',
            videoTitle: 'Fixando dados de teste (Pin Data) para construir o fluxo sem disparar eventos reais toda hora',
            notes: 'Usar Pin Data acelera em 5x a montagem e o teste do workflow.'
          }
        ],
        recommendations: [
          {
            title: 'Documentação Oficial n8n — Quickstart & Core Concepts',
            type: 'Doc Oficial n8n',
            url: 'https://docs.n8n.io/',
            description: 'Guia oficial ilustrado de nós, expressões e conceitos do n8n.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. No n8n, qual é a diferença entre um nó Trigger (Gatilho) e um nó de Ação comum?',
            options: [
              'O Trigger inicia a execução do workflow (por horário, webhook ou evento), enquanto os nós de Ação processam ou enviam os dados em seguida',
              'Não há diferença alguma',
              'O Trigger só serve para apagar dados',
              'Um workflow não pode ter Trigger'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Para que serve o recurso "Pin Data" durante a construção de um workflow no n8n?',
            options: [
              'Para congelar/salvar um exemplo real de resposta em um nó e testar os próximos passos sem precisar reexecutar a fonte externa repetidamente',
              'Para bloquear a tela com senha',
              'Para deletar credenciais',
              'Para desligar o servidor'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Qual sintaxe de expressão o n8n utiliza para referenciar dinamicamente o campo "email" do item atual?',
            options: ['{{ $json.email }}', 'SELECT email', '=PROCV(email)', '<html email>'],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'n8n-nivel-2',
        roman: 'II',
        code: 'N8N II',
        levelCode: 'N2',
        title: 'n8n II: Lógica Condicional (IF/Switch), Edit Fields, Merge e Loops',
        duration: '2h 40m',
        badgeTitle: 'Certificado n8n II — Transformação & Lógica',
        badgeColor: '#cc6805',
        description: 'Padronize campos, separe caminhos por regras de negócio, desmembre listas (Split Out) e cruze duas fontes.',
        topics: ['Edit Fields (Set)', 'IF & Switch', 'Split Out & Aggregate', 'Merge Node (Cruzar Dados)'],
        lessons: [
          {
            title: '1. Limpando Dados com Edit Fields (Set), IF e Switch',
            duration: '21:20',
            videoTitle: 'Roteando alertas diferentes conforme status, valor ou área responsável',
            notes: 'Sempre padronize nomes e tipos dos campos logo após receber os dados.'
          },
          {
            title: '2. Cruzando Duas Fontes no n8n com o Nó Merge (Combine by Matching Fields)',
            duration: '23:15',
            videoTitle: 'O equivalente visual ao JOIN do SQL e ao PROCX do Excel dentro do n8n',
            notes: 'Perfeito para enriquecer dados de um CRM com uma planilha ou banco auxiliar.'
          }
        ],
        recommendations: [
          {
            title: 'n8n Workflows — Galeria Oficial de Templates',
            type: 'Templates Práticos',
            url: 'https://n8n.io/workflows/',
            description: 'Exemplos reais de automações prontas para estudo e inspiração.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Qual nó do n8n funciona de forma semelhante a um JOIN/PROCX para combinar dados de dois ramos diferentes usando uma chave em comum?',
            options: ['Merge (modo Combine / Match)', 'Schedule Trigger', 'Sticky Note', 'Stop and Error'],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Quando uma API devolve um único objeto contendo uma lista interna (ex: `vendas: [...]`) e queremos processar cada venda como um item separado no n8n, qual nó usamos?',
            options: ['Split Out', 'Wait', 'No Operation', 'Webhook'],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Qual nó é mais organizado quando precisamos direcionar o fluxo para 4 caminhos diferentes dependendo da área (CS, Engenharia, Sales ou Financeiro)?',
            options: ['Switch', ' Cinco nós Wait seguidos', 'Apenas Sticky Note', 'Manual Trigger'],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'n8n-nivel-3',
        roman: 'III',
        code: 'N8N III',
        levelCode: 'N3',
        title: 'n8n III: Webhooks, HTTP Request, Credenciais Seguras e Monitoramento de Erros',
        duration: '2h 50m',
        badgeTitle: 'Certificado n8n III — Especialista em Automação',
        badgeColor: '#9b5108',
        description: 'Receba eventos em tempo real via Webhook, conecte qualquer API com HTTP Request e configure alertas automáticos de falha.',
        topics: ['Webhook (Test URL vs Production URL)', 'HTTP Request & Credenciais Cofre', 'Retry On Fail & Rate Limit', 'Error Workflow (Monitoramento)'],
        lessons: [
          {
            title: '1. Recebendo Eventos em Tempo Real com Webhook e Autenticação no Cofre do n8n',
            duration: '22:30',
            videoTitle: 'Por que nunca deixar tokens fixos no texto do nó e sempre usar Credentials do n8n',
            notes: 'Atenção à diferença entre Test URL (enquanto edita) e Production URL (quando o workflow está Ativo).'
          },
          {
            title: '2. Resiliência em Produção: Retry on Fail e Error Trigger',
            duration: '19:50',
            videoTitle: 'Sendo avisado automaticamente no canal da equipe se alguma execução falhar',
            notes: 'Nenhum fluxo crítico entra em produção sem Error Workflow configurado.'
          }
        ],
        recommendations: [
          {
            title: 'n8n Error Handling Best Practices',
            type: 'Guia de Produção',
            url: 'https://docs.n8n.io/flow-logic/error-handling/',
            description: 'Como estruturar tratamento de falhas e retentativas automáticas.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Onde devemos armazenar API Keys e Bearer Tokens ao configurar um nó HTTP Request no n8n?',
            options: [
              'Dentro do gerenciador criptografado de Credentials (Credenciais) do n8n, nunca colados abertos no corpo/URL do workflow',
              'Escritos no nome do workflow',
              'Em uma Sticky Note pública',
              'No título da planilha'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Ao ativar um workflow com nó Webhook para rodar sozinho em produção, qual URL deve ser cadastrada no sistema de origem?',
            options: [
              'A Production URL (e o workflow precisa estar com a chave Active ligada)',
              'A Test URL que só funciona por 120 segundos',
              'localhost:3000',
              'Qualquer link sem domínio'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Qual recurso do n8n permite enviar um alerta automático para o time caso qualquer execução de produção apresente erro?',
            options: ['Error Workflow (usando o nó Error Trigger)', 'Mudar a cor do fundo', 'Desativar logs', 'Executar manualmente'],
            correctIndex: 0
          }
        ]
      }
    ]
  },

  // 12. CURSO: API — CONEXÕES & CONSUMO (Focado 100% em conectar/consumir APIs existentes, NÃO em criar backend)
  {
    id: 'api-conexoes',
    code: 'API CONEX',
    title: 'API: Conexões & Consumo',
    subtitle: 'Como Ler Documentações, Autenticar Chaves, Testar Endpoints e Conectar ERPs/CRMs (Sem Criar Backend)',
    categoryId: 'processos',
    area: 'CS',
    areas: ['CS', 'Engenharia', 'Revenue'],
    levelCodes: ['N1', 'N2', 'N3'],
    hasExam: true,
    keywords: ['APIs & Conexões', 'n8n', 'Processos de Dados', 'SplitC'],
    topicTag: 'Conexões API I ao III • Consumo Prático',
    instructor: 'Integrações & Soluções SplitC',
    thumbGradient: 'from-[#190d01] via-[#1f2c3d] to-[#f87f06]',
    thumbLabel: 'CONEXÕES API • I AO III',
    thumbIcon: 'plugConnection',
    summary: 'Aprenda na prática a conectar ferramentas usando APIs existentes (sem programar APIs do zero): entenda Endpoints, Headers, Tokens, JSON, Paginação e Webhooks.',
    whatYouWillLearn: [
      'Entender como funciona a comunicação cliente-servidor ao consumir uma API (URL Base, Endpoint, GET/POST, Query Params e Status 200/401/404/429/500)',
      'Configurar autenticações reais (API Key, Bearer Token, Basic Auth e OAuth) e testar conexões em ferramentas visuais como Postman, Insomnia ou n8n',
      'Ler documentações de ERPs/CRMs (Swagger/OpenAPI), navegar em respostas JSON, lidar com paginação de dados e diagnosticar falhas de conexão junto ao cliente'
    ],
    requirements: [
      'Não requer programação nem desenvolvimento de backend — foco 100% em conectar, autenticar e consumir APIs já existentes'
    ],
    purpose: 'Dar autonomia técnica para times de CS, Implantação, Dados e Revenue validarem credenciais, testarem endpoints de ERPs/CRMs (+500 fontes) e destravarem conexões com clientes da SplitC.',
    levels: [
      {
        id: 'api-nivel-1',
        roman: 'I',
        code: 'API I',
        levelCode: 'N1',
        title: 'API I: Anatomia de uma Conexão, Endpoints, Métodos HTTP e Códigos de Status',
        duration: '2h 00m',
        badgeTitle: 'Certificado API Conexões I — Fundamentos',
        badgeColor: '#f87f06',
        description: 'Desmistifique o consumo de APIs: entenda o que compõe uma requisição e o que cada código de resposta significa.',
        topics: ['O que é Consumir uma API', 'URL Base, Endpoint & Query Params', 'Métodos GET vs POST', 'Status HTTP (200, 400, 401, 403, 404, 500)'],
        lessons: [
          {
            title: '1. Consumir vs Criar API: Como Sistemas Conversam na Prática',
            duration: '15:30',
            videoTitle: 'Entendendo Requisição (Request) e Resposta (Response) ao buscar vendas em um ERP/CRM',
            notes: 'Na implantação e operação, nós consumimos a API pronta do ERP/CRM do cliente para trazer os dados para a SplitC.'
          },
          {
            title: '2. Lendo URLs, Parâmetros de Filtro (?data_inicio=...) e Status HTTP',
            duration: '18:45',
            videoTitle: 'Sabendo na hora a diferença entre erro de senha (401), permissão (403) e instabilidade do ERP (500/502)',
            notes: 'Identificar o código HTTP economiza dias de troca de e-mails com a TI do cliente.'
          }
        ],
        recommendations: [
          {
            title: 'Portal de Integrações SplitC — Conectores & APIs',
            type: 'Documentação SplitC',
            url: 'https://suporte.splitc.com.br/docs/integra%C3%A7%C3%B5es',
            description: 'Veja como a SplitC se conecta a centenas de ERPs e CRMs do mercado.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Ao conectar a SplitC ao CRM de um cliente para apenas BUSCAR/CONSULTAR a lista de vendas fechadas, qual método HTTP normalmente é utilizado?',
            options: ['GET', 'DELETE', 'DROP', 'FORMAT'],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Durante o teste de conexão com a API do ERP do cliente, o servidor respondeu com Status HTTP 401 (Unauthorized). O que isso indica?',
            options: [
              'A chave de API / token está ausente, vencida ou inválida (problema de autenticação)',
              'A conexão funcionou perfeitamente e trouxe todos os dados',
              'O computador está sem monitor',
              'Os dados já foram calculados'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Na URL `https://api.erpcliente.com/v1/notas?mes=2026-11&status=pago`, o trecho após o `?` é chamado de:',
            options: [
              'Query Parameters (parâmetros de consulta usados para filtrar os dados retornados)',
              'Senha do banco',
              'Erro de digitação',
              'Código de programação backend'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'api-nivel-2',
        roman: 'II',
        code: 'API II',
        levelCode: 'N2',
        title: 'API II: Autenticação (API Key, Bearer Token), Headers e Testes no Postman',
        duration: '2h 25m',
        badgeTitle: 'Certificado API Conexões II — Autenticação & Testes',
        badgeColor: '#cc6805',
        description: 'Aprenda a ler a documentação do fornecedor, configurar Headers de autenticação e testar chamadas sem escrever código.',
        topics: ['Lendo Documentações Swagger/OpenAPI', 'Headers (Authorization, Content-Type)', 'API Key vs Bearer Token vs Basic Auth', 'Testando no Postman / Insomnia'],
        lessons: [
          {
            title: '1. Como Ler a Documentação de API de um ERP/CRM em 5 Minutos',
            duration: '20:10',
            videoTitle: 'Onde encontrar a URL de produção, o tipo de autenticação exigido e os campos retornados',
            notes: 'Foque sempre em 3 itens na doc: Authentication, Endpoint de Vendas/Notas e Limite por página.'
          },
          {
            title: '2. Testando uma Conexão Real no Postman / Insomnia (Passo a Passo Visual)',
            duration: '22:30',
            videoTitle: 'Preenchendo Authorization: Bearer <token> e validando se a chave enviada pelo cliente tem acesso',
            notes: 'Validar o token em 2 minutos no Postman antes de abrir tarefa técnica evita bloqueios na implantação.'
          }
        ],
        recommendations: [
          {
            title: 'Postman Learning Center — Sending Your First Request',
            type: 'Guia Prático Visual',
            url: 'https://learning.postman.com/docs/sending-requests/requests/',
            description: 'Como testar requisições de API visualmente sem precisar programar.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Quando a documentação de uma API pede para enviar um "Bearer Token", em qual parte da requisição ele é configurado?',
            options: [
              'No cabeçalho (Header) `Authorization`, no formato `Bearer SEU_TOKEN` (ou na aba Auth do Postman/n8n)',
              'No nome do arquivo PDF',
              'Público na assinatura do e-mail',
              'Não precisa enviar em lugar nenhum'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. Qual a diferença prática entre receber um erro HTTP 401 e um erro HTTP 403 ao testar a chave de API enviada pelo cliente?',
            options: [
              '401 significa credencial inválida/não autenticada; 403 significa que a chave existe, mas aquele usuário não tem permissão para ler aquele módulo/recurso',
              'Ambos significam sucesso',
              '403 significa internet rápida',
              'Não existe diferença'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Para que serve o Header `Content-Type: application/json` ao enviar dados em uma requisição POST?',
            options: [
              'Para avisar ao sistema de destino que o corpo (Body) da mensagem está estruturado no formato JSON',
              'Para transformar o texto em imagem',
              'Para apagar a tabela',
              'Para cancelar a autenticação'
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: 'api-nivel-3',
        roman: 'III',
        code: 'API III',
        levelCode: 'N3',
        title: 'API III: Leitura de JSON, Paginação, Rate Limit e Webhooks na Operação',
        duration: '2h 35m',
        badgeTitle: 'Certificado API Conexões III — Integrações & JSON',
        badgeColor: '#9b5108',
        description: 'Interprete payloads JSON aninhados, entenda paginação de grandes volumes, limites de requisição e Webhooks.',
        topics: ['Lendo Objetos e Listas JSON', 'Paginação (Page, Limit, Cursor)', 'Rate Limit (Status 429)', 'Polling vs Webhook'],
        lessons: [
          {
            title: '1. Navegando em Respostas JSON e Entendendo Paginação de Dados',
            duration: '21:00',
            videoTitle: 'Por que uma API retorna apenas 100 registros por vez e como funcionam page, limit e next_cursor',
            notes: 'Fundamental para conferir se 100% das notas fiscais do mês vieram na carga.'
          },
          {
            title: '2. Rate Limit (HTTP 429) e Diferença entre Busca Ativa (API GET) e Webhook',
            duration: '19:25',
            videoTitle: 'Quando buscar dados em lote por horário e quando receber eventos automáticos via Webhook',
            notes: 'Enquanto no GET nós perguntamos ao ERP, no Webhook o próprio ERP avisa assim que a venda acontece.'
          }
        ],
        recommendations: [
          {
            title: 'MDN Web Docs — Códigos de Status de Respostas HTTP',
            type: 'Consulta Rápida',
            url: 'https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Status',
            description: 'Referência em português de todos os códigos HTTP encontrados em conexões de API.'
          }
        ],
        quiz: [
          {
            type: 'multiple_choice',
            question: '1. Se um cliente teve 2.500 vendas no mês, mas ao fazer uma chamada simples na API vieram apenas 100 vendas, qual conceito de API explica isso?',
            options: [
              'Paginação (a API divide grandes volumes em páginas, exigindo percorrer `page`/`offset` ou `cursor` até buscar todos os lotes)',
              'As outras 2.400 vendas sumiram do ERP',
              'O formato JSON só aceita 100 linhas no mundo todo',
              'Erro no monitor'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '2. O que significa receber o Status HTTP 429 (Too Many Requests) durante uma sincronização?',
            options: [
              'Atingimos o Rate Limit (limite máximo de requisições por minuto permitido pela API de origem), sendo necessário aguardar/espaçar as chamadas',
              'A senha foi alterada definitivamente',
              'A URL não existe (404)',
              'O arquivo está em branco'
            ],
            correctIndex: 0
          },
          {
            type: 'multiple_choice',
            question: '3. Qual a principal diferença entre consumir uma API via GET agendado e receber um Webhook?',
            options: [
              'No GET nós consultamos a API periodicamente; no Webhook o sistema de origem envia automaticamente uma notificação (POST) assim que um evento ocorre',
              'Webhook é uma planilha impressa',
              'GET só funciona uma vez por ano',
              'Não há diferença entre os dois'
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
const CUSTOM_COURSES_STORAGE_KEY = 'universidade_splitc_catalog_v6';
const CUSTOM_KEYWORDS_STORAGE_KEY = 'universidade_splitc_keywords_v6';
const DELETED_COURSES_STORAGE_KEY = 'universidade_splitc_deleted_ids_v6';

// Guarda cópia imutável dos cursos padrão para permitir restauração e mesclagem automática de novos cursos oficiais
const DEFAULT_COURSES = JSON.parse(JSON.stringify(COURSES));
const DEFAULT_KEYWORDS = [...FILTER_GROUPS.keywords.options];

function getDeletedDefaultCourseIds() {
  try {
    const raw = localStorage.getItem(DELETED_COURSES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function loadDynamicCatalogIntoMemory() {
  try {
    // Migra automaticamente cursos customizados salvos em chaves anteriores (v3/v4/v5) se v6 ainda não existir
    if (!localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY)) {
      const legacyCatalog =
        localStorage.getItem('universidade_splitc_catalog_v5') ||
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
        const mergedKw = [...new Set([...DEFAULT_KEYWORDS, ...parsedKw])];
        FILTER_GROUPS.keywords.options = mergedKw;
      }
    } else {
      FILTER_GROUPS.keywords.options = [...DEFAULT_KEYWORDS];
    }

    const rawCourses = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    if (rawCourses) {
      const parsedCourses = JSON.parse(rawCourses);
      if (Array.isArray(parsedCourses) && parsedCourses.length > 0) {
        const deletedIds = new Set(getDeletedDefaultCourseIds());
        const existingIds = new Set(parsedCourses.map(c => c.id));
        const mergedCourses = [...parsedCourses];

        // Garante que novos cursos oficiais adicionados ao código apareçam automaticamente sem apagar edições do Admin
        DEFAULT_COURSES.forEach(defCourse => {
          if (!existingIds.has(defCourse.id) && !deletedIds.has(defCourse.id)) {
            mergedCourses.push(JSON.parse(JSON.stringify(defCourse)));
          }
        });

        COURSES.length = 0;
        mergedCourses.forEach(c => COURSES.push(c));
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
  const deletedIds = getDeletedDefaultCourseIds().filter(id => id !== courseObj.id);
  localStorage.setItem(DELETED_COURSES_STORAGE_KEY, JSON.stringify(deletedIds));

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
  const deletedIds = new Set(getDeletedDefaultCourseIds());
  deletedIds.add(courseId);
  localStorage.setItem(DELETED_COURSES_STORAGE_KEY, JSON.stringify([...deletedIds]));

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
// Acesso demonstrativo direto enquanto a autenticacao real nao esta integrada.
const AUTH_ENABLED = false;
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
  if (!AUTH_ENABLED) return true;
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
  if (typeof syncActiveUserToRegistry === 'function') {
    syncActiveUserToRegistry(merged);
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
  localStorage.removeItem(DELETED_COURSES_STORAGE_KEY);
  localStorage.removeItem(FORUM_STORAGE_KEY);
  if (typeof REGISTERED_USERS_STORAGE_KEY !== 'undefined') {
    localStorage.removeItem(REGISTERED_USERS_STORAGE_KEY);
  }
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
const FORUM_STORAGE_KEY = 'universidade_splitc_forum_v2';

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
  },
  {
    id: 'topic-api-conexoes-401-403',
    courseId: 'api-conexoes',
    levelId: 'api-nivel-2',
    category: 'dica',
    title: 'Como testar em 1 minuto no Postman se o Token do ERP do cliente tem permissão de leitura',
    content: 'Depois de fazer o Nível II de API: Conexões & Consumo, passei a validar a chave enviada pelo cliente direto no Postman antes de abrir chamado para Engenharia. Se dá 401 peço para regenerar o token; se dá 403 já aviso exatamente qual escopo/módulo falta liberar no usuário de integração!',
    codeSnippet: "GET https://api.erpcliente.com/v1/notas?limit=5\nAuthorization: Bearer <TOKEN_RECEBIDO>",
    authorName: 'Mariana Costa',
    authorEmail: 'mariana.costa@splitc.com.br',
    authorRole: 'Analista de Implantação • CS',
    authorSeed: 'MC',
    authorPhoto: '',
    createdAt: '02/12/2026 às 09:15',
    resolved: false,
    likedBy: ['vinicius@splitc.com.br', 'lucas.dados@splitc.com.br'],
    replies: []
  },
  {
    id: 'topic-n8n-webhook-alertas',
    courseId: 'n8n',
    levelId: 'n8n-nivel-3',
    category: 'discussao',
    title: 'Fluxo no n8n para avisar automaticamente quando um cliente envia base fora do padrão',
    content: 'Alguém já montou um workflow com Webhook + IF + alerta no canal interno usando Error Trigger no n8n? Estou aplicando o Nível III para monitorar recepção de arquivos e queria trocar figurinhas sobre boas práticas.',
    codeSnippet: '',
    authorName: 'Thiago Alves',
    authorEmail: 'thiago.alves@splitc.com.br',
    authorRole: 'Tech Lead de Regras • Engenharia',
    authorSeed: 'TA',
    authorPhoto: '',
    createdAt: '02/12/2026 às 08:45',
    resolved: false,
    likedBy: ['vinicius@splitc.com.br'],
    replies: []
  },
  {
    id: 'topic-ia-prompts-lgpd',
    courseId: 'ia-produtividade',
    levelId: 'ia-nivel-2',
    category: 'dica',
    title: 'Template de prompt seguro (sem dados do cliente) para traduzir fórmulas SE() gigantes',
    content: 'Deixando aqui o modelo de prompt que aprendi no curso de Ferramentas de IA para Produtividade: troco os nomes de abas/clientes por termos genéricos e peço para listar cada regra de elegibilidade e faixa em formato de tabela. Economiza muito tempo!',
    codeSnippet: '',
    authorName: 'Camila Ferreira',
    authorEmail: 'camila.ferreira@splitc.com.br',
    authorRole: 'Especialista de Implantação • CS',
    authorSeed: 'CF',
    authorPhoto: '',
    createdAt: '01/12/2026 às 19:20',
    resolved: true,
    likedBy: ['rafael.mendes@splitc.com.br'],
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
    let raw = localStorage.getItem(FORUM_STORAGE_KEY);
    if (!raw) {
      const legacyV1 = localStorage.getItem('universidade_splitc_forum_v1');
      if (legacyV1) {
        const parsedV1 = JSON.parse(legacyV1);
        if (Array.isArray(parsedV1)) {
          const existingIds = new Set(parsedV1.map(t => t.id));
          const merged = [
            ...parsedV1,
            ...DEFAULT_FORUM_TOPICS.filter(d => !existingIds.has(d.id))
          ];
          localStorage.setItem(FORUM_STORAGE_KEY, JSON.stringify(merged));
          return JSON.parse(JSON.stringify(merged));
        }
      }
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

// ============================================================================
// DIRETÓRIO DE USUÁRIOS CADASTRADOS & MOTOR DE RANKING DE CONHECIMENTO SPLITC
// ============================================================================
const REGISTERED_USERS_STORAGE_KEY = 'universidade_splitc_users_registry_v1';

const DEFAULT_REGISTERED_USERS = [
  {
    name: 'Lucas Andrade',
    email: 'lucas.dados@splitc.com.br',
    role: 'Engenheiro de Dados Sênior',
    department: 'Engenharia',
    areaTag: 'Engenharia',
    joinedAt: 'Janeiro 2024',
    avatarSeed: 'LA',
    customPhotoDataUrl: '',
    completedCourses: [
      'sql-nivel-1',
      'sql-nivel-2',
      'sql-nivel-3',
      'sql-nivel-4',
      'proc-dados-nivel-1',
      'proc-dados-nivel-2',
      'n8n-nivel-1',
      'n8n-nivel-2',
      'api-nivel-1',
      'api-nivel-2',
      'api-nivel-3',
      'ia-nivel-1',
      'ia-nivel-2',
      'ing-nivel-1',
      'ing-nivel-2'
    ],
    completedDates: {
      'sql-nivel-1': '05/09/2026',
      'sql-nivel-2': '12/09/2026',
      'sql-nivel-3': '20/09/2026',
      'sql-nivel-4': '02/10/2026',
      'api-nivel-3': '18/11/2026'
    },
    examScores: {
      'sql-nivel-1': '3/3 (100%)',
      'sql-nivel-2': '3/3 (100%)',
      'sql-nivel-3': '3/3 (100%)',
      'sql-nivel-4': '3/3 (100%)',
      'proc-dados-nivel-1': '3/3 (100%)',
      'proc-dados-nivel-2': '3/3 (100%)',
      'api-nivel-1': '3/3 (100%)',
      'api-nivel-2': '3/3 (100%)',
      'api-nivel-3': '3/3 (100%)'
    }
  },
  {
    name: 'Mariana Costa',
    email: 'mariana.costa@splitc.com.br',
    role: 'Especialista de Implantação & Dados',
    department: 'Customer Success',
    areaTag: 'CS',
    joinedAt: 'Abril 2024',
    avatarSeed: 'MC',
    customPhotoDataUrl: '',
    completedCourses: [
      'sql-nivel-1',
      'sql-nivel-2',
      'sql-nivel-3',
      'excel-nivel-1',
      'excel-nivel-2',
      'excel-nivel-3',
      'com-cli-nivel-1',
      'com-cli-nivel-2',
      'handoff-nivel-1',
      'handoff-nivel-2',
      'proj-nivel-1',
      'proj-nivel-2',
      'api-nivel-1',
      'api-nivel-2'
    ],
    completedDates: {
      'excel-nivel-3': '14/11/2026',
      'sql-nivel-3': '22/11/2026'
    },
    examScores: {
      'excel-nivel-1': '3/3 (100%)',
      'excel-nivel-2': '3/3 (100%)',
      'excel-nivel-3': '3/3 (100%)',
      'sql-nivel-1': '3/3 (100%)',
      'sql-nivel-2': '3/3 (100%)',
      'com-cli-nivel-1': '3/3 (100%)',
      'com-cli-nivel-2': '3/3 (100%)'
    }
  },
  {
    name: 'Thiago Alves',
    email: 'thiago.alves@splitc.com.br',
    role: 'Tech Lead de Regras & Automação',
    department: 'Engenharia',
    areaTag: 'Engenharia',
    joinedAt: 'Fevereiro 2024',
    avatarSeed: 'TA',
    customPhotoDataUrl: '',
    completedCourses: [
      'sql-nivel-1',
      'sql-nivel-2',
      'sql-nivel-3',
      'n8n-nivel-1',
      'n8n-nivel-2',
      'n8n-nivel-3',
      'api-nivel-1',
      'api-nivel-2',
      'api-nivel-3',
      'ia-nivel-1',
      'ia-nivel-2',
      'ia-nivel-3',
      'ing-nivel-1',
      'ing-nivel-2',
      'ing-nivel-3'
    ],
    completedDates: {
      'n8n-nivel-3': '29/11/2026',
      'ia-nivel-3': '25/11/2026'
    },
    examScores: {
      'n8n-nivel-1': '3/3 (100%)',
      'n8n-nivel-2': '3/3 (100%)',
      'n8n-nivel-3': '3/3 (100%)',
      'ia-nivel-1': '3/3 (100%)',
      'ia-nivel-2': '3/3 (100%)',
      'ia-nivel-3': '3/3 (100%)'
    }
  },
  {
    name: 'Camila Ferreira',
    email: 'camila.ferreira@splitc.com.br',
    role: 'Líder de Projetos de Implantação',
    department: 'Customer Success',
    areaTag: 'CS',
    joinedAt: 'Junho 2024',
    avatarSeed: 'CF',
    customPhotoDataUrl: '',
    completedCourses: [
      'excel-nivel-1',
      'excel-nivel-2',
      'excel-nivel-3',
      'proj-nivel-1',
      'proj-nivel-2',
      'proj-nivel-3',
      'handoff-nivel-1',
      'handoff-nivel-2',
      'ia-nivel-1',
      'ia-nivel-2',
      'sql-nivel-1',
      'com-corp-nivel-1',
      'com-corp-nivel-2'
    ],
    completedDates: {
      'proj-nivel-3': '28/11/2026'
    },
    examScores: {
      'proj-nivel-1': '3/3 (100%)',
      'proj-nivel-2': '3/3 (100%)',
      'proj-nivel-3': '3/3 (100%)',
      'excel-nivel-3': '3/3 (100%)'
    }
  },
  {
    name: 'Fernanda Lima',
    email: 'fernanda.lima@splitc.com.br',
    role: 'Enterprise Account Executive',
    department: 'Comercial & Revenue',
    areaTag: 'Revenue',
    joinedAt: 'Agosto 2024',
    avatarSeed: 'FL',
    customPhotoDataUrl: '',
    completedCourses: [
      'esp-nivel-1',
      'esp-nivel-2',
      'esp-nivel-3',
      'ing-nivel-1',
      'ing-nivel-2',
      'handoff-nivel-1',
      'com-cli-nivel-1',
      'com-cli-nivel-2',
      'com-corp-nivel-1',
      'com-corp-nivel-2',
      'ia-nivel-1'
    ],
    completedDates: {
      'esp-nivel-3': '26/11/2026'
    },
    examScores: {
      'esp-nivel-1': '3/3 (100%)',
      'esp-nivel-2': '3/3 (100%)',
      'esp-nivel-3': '3/3 (100%)',
      'handoff-nivel-1': '3/3 (100%)'
    }
  },
  {
    name: 'Rafael Mendes',
    email: 'rafael.mendes@splitc.com.br',
    role: 'Customer Success Manager',
    department: 'Customer Success',
    areaTag: 'CS',
    joinedAt: 'Outubro 2024',
    avatarSeed: 'RM',
    customPhotoDataUrl: '',
    completedCourses: [
      'sql-nivel-1',
      'sql-nivel-2',
      'excel-nivel-1',
      'excel-nivel-2',
      'com-cli-nivel-1',
      'com-cli-nivel-2',
      'proj-nivel-1',
      'api-nivel-1',
      'esp-nivel-1'
    ],
    completedDates: {
      'sql-nivel-2': '24/11/2026'
    },
    examScores: {
      'sql-nivel-1': '3/3 (100%)',
      'com-cli-nivel-1': '3/3 (100%)'
    }
  },
  {
    name: 'Beatriz Rocha',
    email: 'beatriz.rocha@splitc.com.br',
    role: 'Analista de Revenue Operations',
    department: 'Revenue & Financeiro',
    areaTag: 'Revenue',
    joinedAt: 'Janeiro 2025',
    avatarSeed: 'BR',
    customPhotoDataUrl: '',
    completedCourses: [
      'excel-nivel-1',
      'excel-nivel-2',
      'sql-nivel-1',
      'n8n-nivel-1',
      'n8n-nivel-2',
      'ia-nivel-1',
      'ia-nivel-2',
      'handoff-nivel-1'
    ],
    completedDates: {
      'n8n-nivel-2': '30/11/2026'
    },
    examScores: {
      'excel-nivel-1': '3/3 (100%)',
      'n8n-nivel-1': '3/3 (100%)'
    }
  },
  {
    name: 'Gabriel Oliveira',
    email: 'gabriel.oliveira@splitc.com.br',
    role: 'Analista de Integrações',
    department: 'Engenharia',
    areaTag: 'Engenharia',
    joinedAt: 'Fevereiro 2025',
    avatarSeed: 'GO',
    customPhotoDataUrl: '',
    completedCourses: [
      'api-nivel-1',
      'api-nivel-2',
      'api-nivel-3',
      'n8n-nivel-1',
      'sql-nivel-1',
      'proc-dados-nivel-1'
    ],
    completedDates: {
      'api-nivel-3': '20/11/2026'
    },
    examScores: {
      'api-nivel-1': '3/3 (100%)',
      'api-nivel-2': '3/3 (100%)',
      'api-nivel-3': '3/3 (100%)'
    }
  },
  {
    name: 'Juliana Santos',
    email: 'juliana.santos@splitc.com.br',
    role: 'Business Partner & People',
    department: 'People & Cultura',
    areaTag: 'Revenue',
    joinedAt: 'Abril 2025',
    avatarSeed: 'JS',
    customPhotoDataUrl: '',
    completedCourses: [
      'com-corp-nivel-1',
      'com-corp-nivel-2',
      'proj-nivel-1',
      'ing-nivel-1',
      'esp-nivel-1',
      'ia-nivel-1'
    ],
    completedDates: {
      'com-corp-nivel-2': '18/11/2026'
    },
    examScores: {
      'com-corp-nivel-1': '3/3 (100%)',
      'com-corp-nivel-2': '3/3 (100%)'
    }
  },
  {
    name: DEFAULT_USER.name,
    email: DEFAULT_USER.email,
    role: DEFAULT_USER.role,
    department: DEFAULT_USER.department,
    areaTag: 'Engenharia',
    joinedAt: DEFAULT_USER.joinedAt,
    avatarSeed: DEFAULT_USER.avatarSeed,
    customPhotoDataUrl: '',
    completedCourses: [...DEFAULT_USER.completedCourses],
    completedDates: { ...DEFAULT_USER.completedDates },
    examScores: { ...DEFAULT_USER.examScores }
  },
  {
    name: 'Pedro Henrique',
    email: 'pedro.henrique@splitc.com.br',
    role: 'SDR Outbound',
    department: 'Comercial & Revenue',
    areaTag: 'Revenue',
    joinedAt: 'Novembro 2026',
    avatarSeed: 'PH',
    customPhotoDataUrl: '',
    completedCourses: ['com-corp-nivel-1'],
    completedDates: {
      'com-corp-nivel-1': '29/11/2026'
    },
    examScores: {
      'com-corp-nivel-1': '2/3 (67%)'
    }
  }
];

function inferUserAreaTag(departmentOrRole) {
  const txt = String(departmentOrRole || '').toLowerCase();
  if (txt.includes('engenharia') || txt.includes('tecnologia') || txt.includes('produto') || txt.includes('dev') || txt.includes('integra')) {
    return 'Engenharia';
  }
  if (txt.includes('cs') || txt.includes('customer') || txt.includes('implanta') || txt.includes('suporte')) {
    return 'CS';
  }
  return 'Revenue';
}

function loadRawRegisteredUsers() {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_STORAGE_KEY);
    if (!raw) {
      const seed = JSON.parse(JSON.stringify(DEFAULT_REGISTERED_USERS));
      localStorage.setItem(REGISTERED_USERS_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return JSON.parse(JSON.stringify(DEFAULT_REGISTERED_USERS));
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_REGISTERED_USERS));
  }
}

function saveRegisteredUsers(usersList) {
  try {
    localStorage.setItem(REGISTERED_USERS_STORAGE_KEY, JSON.stringify(usersList));
  } catch (err) {
    console.warn('Erro ao salvar lista de usuários no localStorage:', err);
  }
}

/**
 * Sincroniza automaticamente o usuário logado (`getAppState()`) dentro da tabela geral
 * de todos os usuários cadastrados da plataforma.
 */
function syncActiveUserToRegistry(activeUserState) {
  const st = activeUserState || getAppState();
  if (!st || !st.email) return;

  const users = loadRawRegisteredUsers();
  const normEmail = st.email.trim().toLowerCase();
  const idx = users.findIndex(u => (u.email || '').trim().toLowerCase() === normEmail);

  const entry = {
    name: st.name || 'Colaborador SplitC',
    email: normEmail,
    role: st.role || 'Colaborador SplitC',
    department: st.department || 'Operações SplitC',
    areaTag: st.areaTag || inferUserAreaTag(`${st.department || ''} ${st.role || ''}`),
    joinedAt: st.joinedAt || 'Novembro 2026',
    avatarSeed: st.avatarSeed || 'SC',
    customPhotoDataUrl: st.customPhotoDataUrl || '',
    completedCourses: Array.isArray(st.completedCourses) ? [...new Set(st.completedCourses)] : [],
    completedDates: st.completedDates || {},
    examScores: st.examScores || {}
  };

  if (idx !== -1) {
    users[idx] = { ...users[idx], ...entry };
  } else {
    users.push(entry);
  }

  saveRegisteredUsers(users);
}

/**
 * Usado na tela de Login (`login.html`): se o e-mail já existir no diretório da plataforma,
 * restaura os broches e dados daquele colaborador; se for um novo e-mail institucional,
 * cadastra o novo usuário na plataforma automaticamente!
 */
function loginOrRegisterPlatformUser({ name, email, role, department }) {
  const normEmail = (email || '').trim().toLowerCase();
  const cleanName = (name || 'Colaborador SplitC').trim();
  const initials = cleanName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('') || 'SC';

  syncActiveUserToRegistry(getAppState());
  const users = loadRawRegisteredUsers();
  const existing = users.find(u => (u.email || '').trim().toLowerCase() === normEmail);

  if (existing) {
    const updatedState = {
      ...DEFAULT_USER,
      ...existing,
      name: cleanName || existing.name,
      email: normEmail,
      avatarSeed: initials
    };
    return saveAppState(updatedState);
  }

  const newUserState = {
    name: cleanName,
    email: normEmail,
    role: role || 'Colaborador SplitC',
    department: department || 'Time SplitC',
    areaTag: inferUserAreaTag(`${department || ''} ${role || ''}`),
    joinedAt: new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
    bio: 'Colaborador em jornada de capacitação e certificação na Universidade SplitC.',
    avatarSeed: initials,
    customPhotoDataUrl: '',
    bannerTheme: 'orange',
    completedCourses: [],
    completedDates: {},
    examScores: {}
  };

  return saveAppState(newUserState);
}

function getRegisteredPlatformUsers() {
  syncActiveUserToRegistry(getAppState());
  return loadRawRegisteredUsers();
}

/**
 * Calcula quantos pontos de conhecimento cada nível concluído concede no Ranking:
 * - Nível I (index 0): 100 pts
 * - Nível II (index 1): 150 pts
 * - Nível III (index 2): 200 pts
 * - Nível IV+ (index >= 3): 250 pts
 * - Bônus de Excelência: +20 pts quando a nota registrada na prova é 100%
 */
function getLevelKnowledgePoints(levelIndex, examScoreStr) {
  const baseByOrder = [100, 150, 200, 250, 300, 350];
  const base = baseByOrder[Math.min(levelIndex || 0, baseByOrder.length - 1)];
  const isPerfectScore = String(examScoreStr || '').includes('100%');
  return base + (isPerfectScore ? 20 : 0);
}

function getSpecialistBadgeLabel(masteryPct, earnedCount) {
  if (earnedCount === 0) return 'Em Jornada';
  if (masteryPct >= 85 || earnedCount >= 12) return 'Especialista Master';
  if (masteryPct >= 60 || earnedCount >= 7) return 'Avançado';
  if (masteryPct >= 30 || earnedCount >= 3) return 'Praticante';
  return 'Iniciante Certificado';
}

/**
 * Gera o Ranking Oficial de Conhecimento da Universidade SplitC:
 * - `courseId`: 'ALL' (Conhecimento Total de todos os cursos) ou ID de um curso específico (ex: 'sql', 'excel-splitc', 'n8n'...)
 * - `keyword`: 'ALL' ou uma palavra-chave/competência específica (ex: 'BigQuery', 'Idiomas', 'IA & Produtividade')
 * - `areaFilter`: 'ALL' | 'CS' | 'Engenharia' | 'Revenue'
 * - `searchQuery`: filtro textual por nome, cargo ou e-mail
 */
function getPlatformRanking({
  courseId = 'ALL',
  keyword = 'ALL',
  areaFilter = 'ALL',
  searchQuery = ''
} = {}) {
  loadDynamicCatalogIntoMemory();
  const allUsers = getRegisteredPlatformUsers();
  const activeUser = getAppState();
  const activeEmail = (activeUser.email || '').trim().toLowerCase();

  // Seleciona os cursos e níveis que compõem o escopo atual do Ranking
  const scopedCourses = COURSES.filter(course => {
    if (courseId !== 'ALL' && course.id !== courseId) return false;
    if (keyword !== 'ALL') {
      const kws = Array.isArray(course.keywords) ? course.keywords : [];
      if (!kws.includes(keyword)) return false;
    }
    return true;
  });

  const scopedLevels = [];
  scopedCourses.forEach(course => {
    (course.levels || []).forEach((lvl, idx) => {
      scopedLevels.push({
        ...lvl,
        parentCourseId: course.id,
        parentCourseTitle: course.title,
        parentCourseCode: course.code,
        levelIndex: idx
      });
    });
  });

  const scopedLevelMap = new Map(scopedLevels.map(l => [l.id, l]));
  const totalScopeLevels = scopedLevels.length;

  // Mapa global de todos os níveis da plataforma para desempate secundário
  const allPlatformLevels = getAllCourseLevelsFlat();
  const allPlatformLevelIds = new Set(allPlatformLevels.map(l => l.id));

  // Calcula pontuação e domínio de cada usuário cadastrado na plataforma
  const computedUsers = allUsers.map(user => {
    const completedSet = new Set(Array.isArray(user.completedCourses) ? user.completedCourses : []);
    const earnedLevels = [];
    let points = 0;

    scopedLevels.forEach(lvl => {
      if (completedSet.has(lvl.id)) {
        const scoreStr = (user.examScores && user.examScores[lvl.id]) || '3/3 (100%)';
        const lvlPts = getLevelKnowledgePoints(lvl.levelIndex, scoreStr);
        points += lvlPts;
        earnedLevels.push({
          id: lvl.id,
          code: lvl.code,
          roman: lvl.roman,
          levelCode: lvl.levelCode,
          title: lvl.title,
          badgeColor: lvl.badgeColor || '#f87f06',
          parentCourseId: lvl.parentCourseId,
          parentCourseTitle: lvl.parentCourseTitle,
          scoreText: scoreStr,
          completedDate: (user.completedDates && user.completedDates[lvl.id]) || 'Concluído',
          points: lvlPts
        });
      }
    });

    // Quantos cursos completos (todos os níveis daquele curso concluídos) no escopo
    const fullCoursesCompleted = scopedCourses.filter(c => {
      const lvls = c.levels || [];
      return lvls.length > 0 && lvls.every(l => completedSet.has(l.id));
    }).length;

    const earnedCount = earnedLevels.length;
    const masteryPct = totalScopeLevels > 0 ? Math.round((earnedCount / totalScopeLevels) * 100) : 0;
    const totalAllBadges = [...completedSet].filter(id => allPlatformLevelIds.has(id)).length;

    return {
      ...user,
      areaTag: user.areaTag || inferUserAreaTag(`${user.department || ''} ${user.role || ''}`),
      isCurrentUser: (user.email || '').trim().toLowerCase() === activeEmail,
      points,
      earnedCount,
      totalScopeLevels,
      masteryPct,
      fullCoursesCompleted,
      totalAllBadges,
      earnedLevels,
      tierLabel: getSpecialistBadgeLabel(masteryPct, earnedCount)
    };
  });

  // Ordena para definir a posição oficial no escopo selecionado
  computedUsers.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.earnedCount !== a.earnedCount) return b.earnedCount - a.earnedCount;
    if (b.totalAllBadges !== a.totalAllBadges) return b.totalAllBadges - a.totalAllBadges;
    return (a.name || '').localeCompare(b.name || 'pt-BR');
  });

  // Atribui a posição oficial (#1, #2, #3...)
  computedUsers.forEach((u, idx) => {
    u.rank = idx + 1;
  });

  // Aplica filtro opcional de área ou busca por nome mantendo a visibilidade clara
  const q = (searchQuery || '').trim().toLowerCase();
  const visibleEntries = computedUsers.filter(u => {
    if (areaFilter !== 'ALL' && u.areaTag !== areaFilter) return false;
    if (!q) return true;
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.role || '').toLowerCase().includes(q) ||
      (u.department || '').toLowerCase().includes(q)
    );
  });

  // Reatribui posição relativa caso esteja filtrando por Área específica
  visibleEntries.forEach((u, idx) => {
    u.displayRank = areaFilter !== 'ALL' ? idx + 1 : u.rank;
  });

  const currentUserEntry =
    visibleEntries.find(u => u.isCurrentUser) ||
    computedUsers.find(u => u.isCurrentUser) ||
    null;

  return {
    entries: visibleEntries,
    totalRegisteredCount: computedUsers.length,
    certifiedInScopeCount: visibleEntries.filter(u => u.earnedCount > 0).length,
    totalScopeLevels,
    scopedCoursesCount: scopedCourses.length,
    currentUserEntry
  };
}

// Cursos enviados por colaboradores só entram no catálogo após análise no Admin.
const COURSE_SUBMISSIONS_STORAGE_KEY = 'universidade_splitc_course_submissions_v1';

function getCourseSubmissions() {
  const raw = localStorage.getItem(COURSE_SUBMISSIONS_STORAGE_KEY);
  if (!raw) return [];
  const entries = JSON.parse(raw);
  if (!Array.isArray(entries)) throw new Error('Não foi possível carregar os cursos enviados.');
  return entries;
}

function submitCourseForReview(course, submissionId = null) {
  if (!isUserLoggedIn()) throw new Error('Entre na plataforma para enviar um curso.');
  const state = getAppState();
  const entries = getCourseSubmissions();
  const existing = submissionId ? entries.find(entry => entry.id === submissionId) : null;
  if (submissionId && (!existing || existing.status !== 'pending' || existing.authorEmail !== state.email.toLowerCase())) {
    throw new Error('Este envio já foi analisado. Inicie um novo cadastro para enviar outro curso.');
  }
  // Links blob são temporários e não ficam disponíveis para quem revisa depois.
  if ((course.levels || []).some(level => (level.lessons || []).some(lesson =>
    String(lesson.videoUrl || '').startsWith('blob:')))) {
    throw new Error('Para enviar à análise, use um link de vídeo ou um arquivo de até 4 MB.');
  }
  const id = existing ? existing.id : 'submission-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  const submittedCourse = JSON.parse(JSON.stringify(course));
  // IDs próprios evitam sobrescrever cursos existentes com o mesmo título.
  submittedCourse.id = existing ? existing.course.id : course.id + '-' + id;
  submittedCourse.levels.forEach((level, index) => {
    level.id = submittedCourse.id + '-nivel-' + (index + 1);
  });
  const entry = {
    id,
    course: submittedCourse,
    authorName: state.name,
    authorEmail: state.email.toLowerCase(),
    createdAt: existing ? existing.createdAt : new Date().toISOString(),
    status: 'pending'
  };
  if (existing) entries[entries.indexOf(existing)] = entry;
  else entries.unshift(entry);
  try {
    localStorage.setItem(COURSE_SUBMISSIONS_STORAGE_KEY, JSON.stringify(entries));
  } catch (err) {
    throw new Error('Não foi possível salvar o envio. Reduza os vídeos anexados ou use links e tente novamente.');
  }
  return entry;
}

function reviewCourseSubmission(id, decision, reviewedCourse = null) {
  if (!isUserLoggedIn()) throw new Error('Entre na plataforma para analisar um curso.');
  const entries = getCourseSubmissions();
  const entry = entries.find(item => item.id === id);
  if (!entry || entry.status !== 'pending') throw new Error('Este envio já foi analisado ou não está disponível.');
  if (!['approved', 'rejected'].includes(decision)) throw new Error('Decisão inválida.');
  if (decision === 'approved') {
    const course = JSON.parse(JSON.stringify(reviewedCourse || entry.course));
    course.id = entry.course.id;
    upsertCourseFromAdmin(course);
    entry.course = course;
  }
  entry.status = decision;
  entry.reviewedBy = getAppState().name;
  entry.reviewedAt = new Date().toISOString();
  localStorage.setItem(COURSE_SUBMISSIONS_STORAGE_KEY, JSON.stringify(entries));
  return entry;
}
