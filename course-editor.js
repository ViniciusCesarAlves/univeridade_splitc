const isCourseSubmissionPage = document.body.dataset.courseMode === 'submission';
let reviewingSubmissionId = null;
let sentSubmissionId = null;

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

let editingCourseId = null;
let selectedAreasInForm = ['CS'];
let selectedKeywordsInForm = ['SplitC'];
let builderLevels = [];
let activeBuilderLevelIndex = 0;

function createEmptyBuilderLevel(idx) {
  const roman = ROMAN_NUMERALS[idx] || `${idx + 1}`;
  const codePrefix = (document.getElementById('fieldCode')?.value || 'BQ').trim().toUpperCase();
  return {
    id: `custom-lvl-${Date.now()}-${idx}`,
    roman,
    code: `${codePrefix} ${roman}`,
    levelCode: `N${Math.min(6, idx + 1)}`,
    title: '',
    duration: '',
    badgeTitle: `Certificado ${codePrefix} ${roman}`,
    badgeColor: '#f87f06',
    description: '',
    topics: [],
    lessons: [
      {
        title: '',
        duration: '',
        videoUrl: '',
        videoTitle: '',
        notes: ''
      }
    ],
    recommendations: [
      {
        title: 'Documentação Oficial SplitC',
        type: 'Material Complementar',
        url: 'https://suporte.splitc.com.br/',
        description: 'Referência oficial para aprofundar o estudo deste nível.'
      }
    ],
    quiz: [
      {
        type: 'multiple_choice',
        question: '',
        options: ['', '', '', ''],
        correctIndex: 0
      },
      {
        type: 'sql_code',
        question: '',
        visibleTables: ['apuracoes'],
        referenceSolution: '',
        requiredKeywords: []
      }
    ]
  };
}

function initAdminPage() {
  if (!requireAuthOrRedirectToLogin()) return;
  const state = getAppState();
  const navNameEl = document.getElementById('navUserName');
  const navCountEl = document.getElementById('navBadgeCount');
  if (navNameEl) navNameEl.textContent = getShortDisplayName(state.name);
  if (navCountEl) navCountEl.textContent = state.completedCourses.length;
  renderNavbarUserAvatar(document.getElementById('navAvatar'), state);
  renderCourseSubmissions();
  renderAdminCoursesQuickList();
  startNewCourseForm();
}

function renderAdminCoursesQuickList() {
  if (isCourseSubmissionPage) return;
  const listEl = document.getElementById('adminCoursesQuickList');
  listEl.innerHTML = COURSES.map(course => {
    const isEditing = editingCourseId === course.id;
    const levelsCount = (course.levels || []).length;
    return `
      <div class="p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
        isEditing
          ? 'bg-[#fff7f0] border-[#f87f06]'
          : 'bg-white border-[#e5e5e5] hover:border-[#fccc9c]'
      }">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#190d01] text-white">${course.code}</span>
            <span class="text-[11px] font-semibold text-[#9b5108]">${levelsCount} ${levelsCount === 1 ? 'Nível' : 'Níveis'}</span>
          </div>
          <h4 class="text-sm font-bold text-[#190d01] mt-1 truncate">${course.title}</h4>
          <p class="text-[11px] text-[#525252] truncate">${(course.areas || [course.area]).join(', ')}</p>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onclick="loadCourseIntoEditor('${course.id}')"
            class="px-3 py-1.5 rounded-full bg-white hover:bg-[#fff7f0] text-[#190d01] font-bold text-xs border border-[#e5e5e5] hover:border-[#f87f06] transition"
          >
            Editar
          </button>
          <a
            href="course.html?id=${encodeURIComponent(course.id)}"
            class="px-3 py-1.5 rounded-full bg-[#fff7f0] hover:bg-[#fee5cd] text-[#9b5108] font-bold text-xs border border-[#fee5cd] transition"
          >
            Abrir
          </a>
        </div>
      </div>
    `;
  }).join('');
}

function renderAreasAndKeywordsCheckboxes() {
  // Áreas
  const areasEl = document.getElementById('adminAreasCheckboxes');
  areasEl.innerHTML = FILTER_GROUPS.areas.options.map(area => {
    const isChecked = selectedAreasInForm.includes(area);
    return `
      <button
        type="button"
        onclick="toggleAdminArea('${area}')"
        class="px-3.5 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1.5 ${
          isChecked
            ? 'bg-[#f87f06] text-white border-[#f87f06]'
            : 'bg-white text-[#525252] border-[#e5e5e5] hover:border-[#fccc9c]'
        }"
      >
        ${
          isChecked
            ? `<svg class="w-3 h-3 text-white shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
            : ''
        }
        <span>${area}</span>
      </button>
    `;
  }).join('');

  // Palavras-chave
  const kwEl = document.getElementById('adminKeywordsCheckboxes');
  kwEl.innerHTML = FILTER_GROUPS.keywords.options.map(kw => {
    const isChecked = selectedKeywordsInForm.includes(kw);
    return `
      <button
        type="button"
        onclick="toggleAdminKeyword('${kw}')"
        class="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
          isChecked
            ? 'bg-[#fff7f0] text-[#190d01] border-[#f87f06] font-bold'
            : 'bg-white text-[#525252] border-[#e5e5e5] hover:border-[#fccc9c]'
        }"
      >
        ${
          isChecked
            ? `<svg class="w-3 h-3 text-[#f87f06] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
            : ''
        }
        <span>${kw}</span>
      </button>
    `;
  }).join('');
}

function toggleAdminArea(area) {
  if (selectedAreasInForm.includes(area)) {
    if (selectedAreasInForm.length > 1) {
      selectedAreasInForm = selectedAreasInForm.filter(a => a !== area);
    }
  } else {
    selectedAreasInForm.push(area);
  }
  renderAreasAndKeywordsCheckboxes();
  updateLivePreview();
}

function toggleAdminKeyword(kw) {
  if (selectedKeywordsInForm.includes(kw)) {
    selectedKeywordsInForm = selectedKeywordsInForm.filter(k => k !== kw);
  } else {
    selectedKeywordsInForm.push(kw);
  }
  renderAreasAndKeywordsCheckboxes();
  updateLivePreview();
}

function addNewCustomKeyword() {
  const input = document.getElementById('newKeywordInput');
  const val = (input.value || '').trim();
  if (!val) return;

  if (!FILTER_GROUPS.keywords.options.includes(val)) {
    if (isCourseSubmissionPage) {
      FILTER_GROUPS.keywords.options.push(val);
    } else {
      saveKeywordsToStorage([...FILTER_GROUPS.keywords.options, val]);
    }
  }
  if (!selectedKeywordsInForm.includes(val)) {
    selectedKeywordsInForm.push(val);
  }
  input.value = '';
  renderAreasAndKeywordsCheckboxes();
  updateLivePreview();
}

function startNewCourseForm() {
  reviewingSubmissionId = null;
  sentSubmissionId = null;
  editingCourseId = null;
  document.getElementById('formModeHeading').textContent = 'Informações do Bloco do Curso';
  document.getElementById('editingBadgeIndicator').textContent = 'Novo Curso';
  document.getElementById('btnDeleteCourse').classList.add('hidden');
  document.getElementById('adminSaveFeedback').classList.add('hidden');

  // Campos iniciam vazios (os textos de exemplo ficam apenas no placeholder)
  document.getElementById('fieldTitle').value = '';
  document.getElementById('fieldCode').value = '';
  document.getElementById('fieldSubtitle').value = '';
  document.getElementById('fieldInstructor').value = '';
  document.getElementById('fieldThumbIcon').value = 'database';
  document.getElementById('fieldThumbGradient').value = 'from-[#190d01] via-[#3a1d04] to-[#f87f06]';

  selectedAreasInForm = ['CS'];
  selectedKeywordsInForm = ['SplitC'];

  document.getElementById('fieldWhatYouWillLearn').value = '';
  document.getElementById('fieldPurpose').value = '';
  document.getElementById('fieldRequirements').value = '';

  builderLevels = [createEmptyBuilderLevel(0), createEmptyBuilderLevel(1)];
  activeBuilderLevelIndex = 0;

  renderAdminCoursesQuickList();
  renderAreasAndKeywordsCheckboxes();
  renderBuilderLevelsUI();
  updateLivePreview();
}

function loadCourseIntoEditor(courseId, submittedCourse = null) {
  if (isCourseSubmissionPage) return;
  reviewingSubmissionId = null;
  const course = submittedCourse || getCourseById(courseId);
  if (!course) return;

  editingCourseId = course.id;
  document.getElementById('formModeHeading').textContent = `Editando Curso: ${course.title}`;
  document.getElementById('editingBadgeIndicator').textContent = `Editando: ${course.code}`;
  document.getElementById('btnDeleteCourse').classList.remove('hidden');
  document.getElementById('adminSaveFeedback').classList.add('hidden');

  document.getElementById('fieldTitle').value = course.title || '';
  document.getElementById('fieldCode').value = course.code || '';
  document.getElementById('fieldSubtitle').value = course.subtitle || course.summary || '';
  document.getElementById('fieldInstructor').value = course.instructor || '';
  document.getElementById('fieldThumbIcon').value = course.thumbIcon || 'database';
  document.getElementById('fieldThumbGradient').value = course.thumbGradient || 'from-[#190d01] via-[#3a1d04] to-[#f87f06]';

  selectedAreasInForm = Array.isArray(course.areas) && course.areas.length > 0 ? [...course.areas] : [course.area || 'CS'];
  selectedKeywordsInForm = Array.isArray(course.keywords) ? [...course.keywords] : ['SplitC'];

  const hasExamRadio = document.querySelector(`input[name="adminHasExam"][value="${course.hasExam !== false ? 'true' : 'false'}"]`);
  if (hasExamRadio) hasExamRadio.checked = true;

  document.getElementById('fieldWhatYouWillLearn').value = (course.whatYouWillLearn || []).join('\n');
  document.getElementById('fieldPurpose').value = course.purpose || course.summary || '';
  document.getElementById('fieldRequirements').value = (course.requirements || []).join('\n');

  builderLevels = JSON.parse(JSON.stringify(course.levels || [createEmptyBuilderLevel(0)]));
  activeBuilderLevelIndex = 0;

  renderAdminCoursesQuickList();
  renderAreasAndKeywordsCheckboxes();
  renderBuilderLevelsUI();
  updateLivePreview();
}

function addNewLevelToBuilder() {
  syncCurrentBuilderLevelFromInputs();
  const nextIdx = builderLevels.length;
  builderLevels.push(createEmptyBuilderLevel(nextIdx));
  activeBuilderLevelIndex = nextIdx;
  renderBuilderLevelsUI();
  updateLivePreview();
}

function removeBuilderLevel(idx) {
  if (builderLevels.length <= 1) return;
  builderLevels.splice(idx, 1);
  builderLevels.forEach((lvl, i) => {
    lvl.roman = ROMAN_NUMERALS[i] || `${i + 1}`;
  });
  activeBuilderLevelIndex = Math.max(0, activeBuilderLevelIndex - 1);
  renderBuilderLevelsUI();
  updateLivePreview();
}

function selectBuilderLevelTab(idx) {
  syncCurrentBuilderLevelFromInputs();
  activeBuilderLevelIndex = idx;
  renderBuilderLevelsUI();
  updateLivePreview();
}

function renderBuilderLevelsUI() {
  const tabsBar = document.getElementById('adminLevelTabsBar');
  const editorEl = document.getElementById('adminActiveLevelEditor');

  tabsBar.innerHTML = builderLevels.map((lvl, idx) => {
    const isActive = idx === activeBuilderLevelIndex;
    return `
      <button
        type="button"
        onclick="selectBuilderLevelTab(${idx})"
        class="px-4 py-2 rounded-full text-xs font-bold border transition flex items-center gap-2 ${
          isActive
            ? 'bg-[#f87f06] text-white border-[#f87f06] shadow-2xs'
            : 'bg-white text-[#525252] border-[#e5e5e5] hover:border-[#fccc9c]'
        }"
      >
        <span>Nível ${lvl.roman} (${lvl.levelCode})</span>
      </button>
    `;
  }).join('');

  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl) return;

  const lessonsHtml = (lvl.lessons || []).map((les, lIdx) => {
    const ytEmbed = getYoutubeEmbedUrl(les.videoUrl);
    const hasLocalFile = Boolean(les.videoFileName);

    return `
    <div class="p-4 rounded-2xl bg-[#fff7f0]/40 border border-[#fee5cd] space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#9b5108]">Aula Gravada #${lIdx + 1}</span>
          ${
            ytEmbed
              ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">YouTube Vinculado</span>`
              : hasLocalFile
              ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#fff7f0] text-[#f87f06] border border-[#fccc9c]">Arquivo: ${les.videoFileName}</span>`
              : ''
          }
        </div>
        ${
          lvl.lessons.length > 1
            ? `<button type="button" onclick="removeLessonFromActiveLevel(${lIdx})" class="text-[11px] font-bold text-rose-600 hover:underline">Remover</button>`
            : ''
        }
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        <div class="sm:col-span-3">
          <input
            type="text"
            data-lesson-title="${lIdx}"
            value="${les.title || ''}"
            oninput="syncCurrentBuilderLevelFromInputs()"
            placeholder="Título da aula (ex: 1. Consultando Tabelas no BigQuery)"
            class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs text-[#190d01] focus:outline-none focus:border-[#f87f06]"
          />
        </div>
        <div>
          <input
            type="text"
            data-lesson-duration="${lIdx}"
            value="${les.duration || ''}"
            oninput="syncCurrentBuilderLevelFromInputs()"
            placeholder="Ex: 15:00"
            class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs text-[#190d01] focus:outline-none focus:border-[#f87f06]"
          />
        </div>
      </div>

      <!-- Campo de Link do YouTube (Principal) + Opção de Subir Arquivo de Vídeo (.mp4/.webm) -->
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div class="relative flex-1">
          <input
            type="url"
            data-lesson-video-url="${lIdx}"
            value="${les.videoUrl && !les.videoUrl.startsWith('data:') && !les.videoUrl.startsWith('blob:') ? les.videoUrl : ''}"
            oninput="syncCurrentBuilderLevelFromInputs()"
            placeholder="Cole o link do vídeo do YouTube (ex: https://www.youtube.com/watch?v=...) ou URL .mp4"
            class="w-full rounded-xl bg-white border border-[#e5e5e5] pl-8 pr-3 py-2 text-xs text-[#190d01] focus:outline-none focus:border-[#f87f06]"
          />
          <svg class="w-4 h-4 text-[#f87f06] absolute left-2.5 top-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="3"></rect>
            <polygon points="10 9 15 12 10 15 10 9"></polygon>
          </svg>
        </div>

        <label class="cursor-pointer shrink-0 px-3.5 py-2 rounded-xl bg-white hover:bg-[#fff7f0] text-[#9b5108] font-bold text-xs border border-[#fccc9c] transition flex items-center justify-center gap-1.5">
          <svg class="w-3.5 h-3.5 text-[#f87f06] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          <span>${hasLocalFile ? 'Trocar Arquivo' : 'Ou Subir Arquivo'}</span>
          <input
            type="file"
            accept="video/mp4,video/webm,video/ogg"
            class="hidden"
            onchange="handleLessonVideoFileUpload(${lIdx}, event)"
          />
        </label>
      </div>

      <input
        type="text"
        data-lesson-notes="${lIdx}"
        value="${les.notes || ''}"
        oninput="syncCurrentBuilderLevelFromInputs()"
        placeholder="Resumo e notas principais desta aula..."
        class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs text-[#525252] focus:outline-none focus:border-[#f87f06]"
      />
    </div>
  `;
  }).join('');

  const quizHtml = (lvl.quiz || []).map((q, qIdx) => {
    const qType = q.type || 'multiple_choice';

    let typeSpecificFieldsHtml = '';
    if (qType === 'multiple_choice') {
      typeSpecificFieldsHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${(q.options || ['', '', '', '']).map((opt, oIdx) => `
            <div class="flex items-center gap-2 bg-white border border-[#e5e5e5] rounded-xl px-2.5 py-1.5">
              <input
                type="radio"
                name="admin_correct_q_${qIdx}"
                value="${oIdx}"
                ${(q.correctIndex || 0) === oIdx ? 'checked' : ''}
                onchange="syncCurrentBuilderLevelFromInputs()"
                title="Marcar como resposta correta"
                class="w-3.5 h-3.5 shrink-0 accent-[#f87f06]"
              />
              <input
                type="text"
                data-quiz-opt="${qIdx}-${oIdx}"
                value="${opt}"
                oninput="syncCurrentBuilderLevelFromInputs()"
                placeholder="Ex: Alternativa ${oIdx + 1}${oIdx === 0 ? ' (Correta)' : ''}"
                class="flex-1 bg-transparent text-xs text-[#242424] focus:outline-none"
              />
            </div>
          `).join('')}
        </div>
      `;
    } else if (qType === 'sql_code') {
      const selectedTables =
        Array.isArray(q.visibleTables) && q.visibleTables.length > 0
          ? q.visibleTables
          : ['apuracoes'];

      const tableSelectorButtonsHtml = (typeof SPLITC_SQL_SCHEMA_TABLES !== 'undefined' ? SPLITC_SQL_SCHEMA_TABLES : []).map(tbl => {
        const isSelected = selectedTables.includes(tbl.name);
        return `
          <button
            type="button"
            onclick="toggleQuestionSqlTable(${qIdx}, '${tbl.name}')"
            class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition flex items-center gap-1.5 ${
              isSelected
                ? 'bg-[#f87f06] text-white border-[#f87f06] shadow-2xs'
                : 'bg-white text-[#525252] border-[#e5e5e5] hover:border-[#fccc9c]'
            }"
          >
            ${
              isSelected
                ? `<svg class="w-3.5 h-3.5 text-white shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
                : ''
            }
            <span>${tbl.name}</span>
            <span class="text-[10px] font-sans font-normal ${isSelected ? 'text-[#fff7f0]' : 'text-[#9b5108]'}">(${tbl.rows.length} linhas)</span>
          </button>
        `;
      }).join('');

      const adminRelationalPreviewHtml =
        typeof renderRelationalDatabaseExplorerHtml === 'function'
          ? renderRelationalDatabaseExplorerHtml(selectedTables, `admin_q_${qIdx}`)
          : '';

      typeSpecificFieldsHtml = `
        <div class="space-y-3 pt-1">
          <!-- Seletor de Tabelas Relacionais que aparecerão para o Aluno neste Desafio -->
          <div class="p-3.5 rounded-2xl bg-white border border-[#e5e5e5] space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="block text-[11px] font-bold uppercase tracking-wider text-[#190d01]">
                  1. Quais tabelas do Banco Relacional devem aparecer para o aluno neste desafio?
                </span>
                <span class="text-[11px] text-[#525252]">
                  Selecione 1 tabela (para consultas simples) ou 2+ tabelas (para desafios com JOIN). O aluno verá as colunas, chaves PK/FK e os dados abaixo.
                </span>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              ${tableSelectorButtonsHtml}
            </div>
          </div>

          <!-- Preview Exato do Banco Relacional que o Aluno verá na Prova -->
          <div class="space-y-1.5">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-[#9b5108]">
              Preview Visual do Banco Relacional (Exatamente como aparecerá para o aluno consultar):
            </span>
            ${adminRelationalPreviewHtml}
          </div>

          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-[#9b5108] mb-1">
              2. Query SQL Gabarito / Referência (Executada no banco real para comparar o resultado com o do aluno)
            </label>
            <textarea
              rows="3"
              data-quiz-sql-ref="${qIdx}"
              oninput="syncCurrentBuilderLevelFromInputs()"
              placeholder="Ex: SELECT id_vendedor, SUM(valor_comissao) FROM apuracoes WHERE status = 'APROVADO' GROUP BY id_vendedor;"
              class="w-full rounded-xl bg-[#190d01] text-[#ffa84b] font-mono border border-[#e5e5e5] px-3 py-2 text-xs focus:outline-none focus:border-[#f87f06]"
            >${q.referenceSolution || ''}</textarea>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-[#525252] mb-1">
              3. Comandos / Tabelas Obrigatórios na Query do Aluno (separados por vírgula)
            </label>
            <input
              type="text"
              data-quiz-req-kw="${qIdx}"
              value="${(q.requiredKeywords || []).join(', ')}"
              oninput="syncCurrentBuilderLevelFromInputs()"
              placeholder="Ex: SELECT, SUM, FROM, apuracoes, WHERE, GROUP BY"
              class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs text-[#190d01] focus:outline-none focus:border-[#f87f06]"
            />
          </div>
        </div>
      `;
    } else {
      typeSpecificFieldsHtml = `
        <div class="space-y-2 pt-1">
          <label class="block text-[10px] font-bold uppercase tracking-wider text-[#9b5108] mb-1">
            Palavras-Chave / Fórmulas Esperadas na Resposta Escrita (separadas por vírgula — avaliadas automaticamente)
          </label>
          <input
            type="text"
            data-quiz-req-kw="${qIdx}"
            value="${(q.requiredKeywords || []).join(', ')}"
            oninput="syncCurrentBuilderLevelFromInputs()"
            placeholder="Ex: PROCX, SOMASES, Contexto, Objetivo, Prazo"
            class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs text-[#190d01] focus:outline-none focus:border-[#f87f06]"
          />
        </div>
      `;
    }

    return `
      <div class="p-4 rounded-2xl bg-[#f7f7f7]/60 border border-[#e5e5e5] space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#190d01]">Questão #${qIdx + 1}</span>
            <select
              onchange="changeQuestionTypeInActiveLevel(${qIdx}, this.value)"
              class="rounded-full bg-white border border-[#e5e5e5] px-2.5 py-1 text-[11px] font-bold text-[#9b5108] focus:outline-none focus:border-[#f87f06]"
            >
              <option value="multiple_choice" ${qType === 'multiple_choice' ? 'selected' : ''}>Múltipla Escolha</option>
              <option value="sql_code" ${qType === 'sql_code' ? 'selected' : ''}>Desafio de Código SQL (Análise Automática)</option>
              <option value="open_text" ${qType === 'open_text' ? 'selected' : ''}>Texto Aberto / Fórmula (Análise Automática)</option>
            </select>
          </div>

          ${
            lvl.quiz.length > 1
              ? `<button type="button" onclick="removeQuestionFromActiveLevel(${qIdx})" class="text-[11px] font-bold text-rose-600 hover:underline">Remover Questão</button>`
              : ''
          }
        </div>

        <input
          type="text"
          data-quiz-question="${qIdx}"
          value="${q.question || ''}"
          oninput="syncCurrentBuilderLevelFromInputs()"
          placeholder="${
            qType === 'sql_code'
              ? `Ex: ${qIdx + 1}. Escreva uma query SQL que selecione o total de comissões por vendedor na tabela apuracoes:`
              : qType === 'open_text'
              ? `Ex: ${qIdx + 1}. Explique ou escreva a fórmula utilizada para conciliar duas planilhas:`
              : `Ex: ${qIdx + 1}. Qual comando SQL é utilizado para filtrar grupos agregados?`
          }"
          class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs font-bold text-[#190d01] focus:outline-none focus:border-[#f87f06]"
        />

        ${typeSpecificFieldsHtml}
      </div>
    `;
  }).join('');

  editorEl.innerHTML = `
    <div class="flex items-center justify-between border-b border-[#e5e5e5] pb-3">
      <span class="text-xs font-extrabold uppercase tracking-wider text-[#f87f06]">
        Configuração do Nível ${lvl.roman}
      </span>
      ${
        builderLevels.length > 1
          ? `<button type="button" onclick="removeBuilderLevel(${activeBuilderLevelIndex})" class="text-xs font-bold text-rose-600 hover:underline">Excluir Nível ${lvl.roman}</button>`
          : ''
      }
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
      <div class="sm:col-span-2">
        <label class="block text-[11px] font-bold uppercase text-[#3b3b3b] mb-1">Título do Nível ${lvl.roman}</label>
        <input
          id="lvlFieldTitle"
          type="text"
          value="${lvl.title || ''}"
          placeholder="Ex: Nível ${lvl.roman}: Fundamentos e Consultas Base"
          oninput="syncCurrentBuilderLevelFromInputs()"
          class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs font-bold text-[#190d01] focus:outline-none focus:border-[#f87f06]"
        />
      </div>
      <div>
        <label class="block text-[11px] font-bold uppercase text-[#3b3b3b] mb-1">Filtro (N1 a N6)</label>
        <select
          id="lvlFieldCode"
          onchange="syncCurrentBuilderLevelFromInputs()"
          class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs font-bold text-[#190d01] focus:outline-none focus:border-[#f87f06]"
        >
          ${['N1', 'N2', 'N3', 'N4', 'N5', 'N6'].map(n => `<option value="${n}" ${lvl.levelCode === n ? 'selected' : ''}>${n}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="block text-[11px] font-bold uppercase text-[#3b3b3b] mb-1">Duração</label>
        <input
          id="lvlFieldDuration"
          type="text"
          value="${lvl.duration || ''}"
          placeholder="Ex: 2h 00m"
          oninput="syncCurrentBuilderLevelFromInputs()"
          class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs text-[#190d01] focus:outline-none focus:border-[#f87f06]"
        />
      </div>
    </div>

    <div>
      <label class="block text-[11px] font-bold uppercase text-[#3b3b3b] mb-1">Tópicos deste Nível (separados por vírgula)</label>
      <input
        id="lvlFieldTopics"
        type="text"
        value="${(lvl.topics || []).join(', ')}"
        oninput="syncCurrentBuilderLevelFromInputs()"
        placeholder="Ex: SELECT, WHERE, GROUP BY"
        class="w-full rounded-xl bg-white border border-[#e5e5e5] px-3 py-2 text-xs text-[#190d01] focus:outline-none focus:border-[#f87f06]"
      />
    </div>

    <!-- Aulas Gravadas deste Nível -->
    <div class="space-y-3 pt-1">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-[#190d01]">Aulas Gravadas do Nível ${lvl.roman}</span>
        <button
          type="button"
          onclick="addLessonToActiveLevel()"
          class="px-3.5 py-1 rounded-full bg-[#fff7f0] hover:bg-[#fee5cd] text-[#9b5108] font-bold text-xs border border-[#fee5cd] transition"
        >
          + Adicionar Aula
        </button>
      </div>
      <div class="space-y-2.5">${lessonsHtml}</div>
    </div>

    <!-- Questões da Prova deste Nível (Com botões para Adicionar Múltipla Escolha, Desafio SQL ou Texto Aberto) -->
    <div class="space-y-3 pt-2 border-t border-[#e5e5e5]">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span class="block text-xs font-bold text-[#190d01]">Mini Prova do Nível ${lvl.roman}</span>
          <span class="text-[11px] text-[#525252]">Adicione questões de múltipla escolha, desafios de query SQL ou respostas escritas com correção automática.</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onclick="addQuestionToActiveLevel('multiple_choice')"
            class="px-3 py-1.5 rounded-full bg-white hover:bg-[#fff7f0] text-[#190d01] font-bold text-xs border border-[#e5e5e5] hover:border-[#f87f06] transition"
          >
            + Múltipla Escolha
          </button>
          <button
            type="button"
            onclick="addQuestionToActiveLevel('sql_code')"
            class="px-3 py-1.5 rounded-full bg-[#fff7f0] hover:bg-[#fee5cd] text-[#9b5108] font-bold text-xs border border-[#fee5cd] transition"
          >
            + Desafio SQL
          </button>
          <button
            type="button"
            onclick="addQuestionToActiveLevel('open_text')"
            class="px-3 py-1.5 rounded-full bg-white hover:bg-[#fff7f0] text-[#525252] hover:text-[#190d01] font-bold text-xs border border-[#e5e5e5] transition"
          >
            + Texto Aberto
          </button>
        </div>
      </div>
      <div class="space-y-2.5">${quizHtml}</div>
    </div>
  `;
}

function addQuestionToActiveLevel(questionType = 'multiple_choice') {
  syncCurrentBuilderLevelFromInputs();
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl) return;
  if (!Array.isArray(lvl.quiz)) lvl.quiz = [];

  if (questionType === 'sql_code') {
    lvl.quiz.push({
      type: 'sql_code',
      question: '',
      visibleTables: ['apuracoes'],
      referenceSolution: '',
      requiredKeywords: []
    });
  } else if (questionType === 'open_text') {
    lvl.quiz.push({
      type: 'open_text',
      question: '',
      requiredKeywords: []
    });
  } else {
    lvl.quiz.push({
      type: 'multiple_choice',
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0
    });
  }

  renderBuilderLevelsUI();
  updateLivePreview();
}

function removeQuestionFromActiveLevel(qIdx) {
  syncCurrentBuilderLevelFromInputs();
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl || !Array.isArray(lvl.quiz) || lvl.quiz.length <= 1) return;
  lvl.quiz.splice(qIdx, 1);
  renderBuilderLevelsUI();
  updateLivePreview();
}

function changeQuestionTypeInActiveLevel(qIdx, newType) {
  syncCurrentBuilderLevelFromInputs();
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl || !lvl.quiz || !lvl.quiz[qIdx]) return;

  const currentQ = lvl.quiz[qIdx];
  currentQ.type = newType;
  if (newType === 'multiple_choice' && !Array.isArray(currentQ.options)) {
    currentQ.options = ['', '', '', ''];
    currentQ.correctIndex = 0;
  }
  if (newType === 'sql_code' && (!Array.isArray(currentQ.visibleTables) || currentQ.visibleTables.length === 0)) {
    currentQ.visibleTables = ['apuracoes'];
  }
  if (!Array.isArray(currentQ.requiredKeywords)) {
    currentQ.requiredKeywords = [];
  }

  renderBuilderLevelsUI();
  updateLivePreview();
}

function toggleQuestionSqlTable(qIdx, tableName) {
  syncCurrentBuilderLevelFromInputs();
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl || !lvl.quiz || !lvl.quiz[qIdx]) return;

  const q = lvl.quiz[qIdx];
  if (!Array.isArray(q.visibleTables) || q.visibleTables.length === 0) {
    q.visibleTables = ['apuracoes'];
  }

  if (q.visibleTables.includes(tableName)) {
    if (q.visibleTables.length > 1) {
      q.visibleTables = q.visibleTables.filter(t => t !== tableName);
    }
  } else {
    q.visibleTables.push(tableName);
  }

  renderBuilderLevelsUI();
  updateLivePreview();
}

function addLessonToActiveLevel() {
  syncCurrentBuilderLevelFromInputs();
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl) return;
  lvl.lessons.push({
    title: '',
    duration: '',
    videoUrl: '',
    videoTitle: '',
    notes: ''
  });
  renderBuilderLevelsUI();
  updateLivePreview();
}

function removeLessonFromActiveLevel(lessonIdx) {
  syncCurrentBuilderLevelFromInputs();
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl || lvl.lessons.length <= 1) return;
  lvl.lessons.splice(lessonIdx, 1);
  renderBuilderLevelsUI();
  updateLivePreview();
}

function handleLessonVideoFileUpload(lessonIdx, event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  syncCurrentBuilderLevelFromInputs();
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl || !lvl.lessons[lessonIdx]) return;

  const lesson = lvl.lessons[lessonIdx];
  lesson.videoFileName = file.name;

  // Para arquivos pequenos (<= 4MB), armazena em dataURL para persistir no localStorage;
  // para arquivos maiores, usa ObjectURL da sessão para rodar direto no navegador
  if (file.size <= 4 * 1024 * 1024) {
    const reader = new FileReader();
    reader.onload = function (e) {
      lesson.videoUrl = e.target.result;
      renderBuilderLevelsUI();
      updateLivePreview();
    };
    reader.readAsDataURL(file);
  } else {
    lesson.videoUrl = URL.createObjectURL(file);
    renderBuilderLevelsUI();
    updateLivePreview();
  }
}

function syncCurrentBuilderLevelFromInputs() {
  const lvl = builderLevels[activeBuilderLevelIndex];
  if (!lvl) return;

  const codePrefix = (document.getElementById('fieldCode')?.value || 'CURSO').trim().toUpperCase();
  lvl.code = `${codePrefix} ${lvl.roman}`;

  const titleEl = document.getElementById('lvlFieldTitle');
  const codeEl = document.getElementById('lvlFieldCode');
  const durEl = document.getElementById('lvlFieldDuration');
  const topicsEl = document.getElementById('lvlFieldTopics');

  if (titleEl) lvl.title = titleEl.value;
  if (codeEl) lvl.levelCode = codeEl.value;
  if (durEl) lvl.duration = durEl.value;
  lvl.badgeTitle = `Certificado ${lvl.code}`;
  if (topicsEl) {
    lvl.topics = topicsEl.value
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
  }

  // Aulas (incluindo Link do YouTube ou URL de Vídeo)
  (lvl.lessons || []).forEach((les, lIdx) => {
    const t = document.querySelector(`[data-lesson-title="${lIdx}"]`);
    const d = document.querySelector(`[data-lesson-duration="${lIdx}"]`);
    const v = document.querySelector(`[data-lesson-video-url="${lIdx}"]`);
    const n = document.querySelector(`[data-lesson-notes="${lIdx}"]`);
    if (t) les.title = t.value;
    if (d) les.duration = d.value;
    if (v) {
      const typedUrl = v.value.trim();
      if (typedUrl) {
        les.videoUrl = typedUrl;
        delete les.videoFileName;
      } else if (!les.videoFileName) {
        les.videoUrl = '';
      }
    }
    if (n) {
      les.notes = n.value;
      les.videoTitle = n.value.slice(0, 70) || 'Aula gravada SplitC';
    }
  });

  // Prova (Múltipla Escolha, Código SQL e Texto Aberto)
  (lvl.quiz || []).forEach((q, qIdx) => {
    const qInput = document.querySelector(`[data-quiz-question="${qIdx}"]`);
    if (qInput) q.question = qInput.value;

    const qType = q.type || 'multiple_choice';
    if (qType === 'multiple_choice') {
      const checkedRadio = document.querySelector(`input[name="admin_correct_q_${qIdx}"]:checked`);
      if (checkedRadio) q.correctIndex = Number(checkedRadio.value);

      if (!Array.isArray(q.options)) q.options = ['', '', '', ''];
      q.options.forEach((_, oIdx) => {
        const optInput = document.querySelector(`[data-quiz-opt="${qIdx}-${oIdx}"]`);
        if (optInput) q.options[oIdx] = optInput.value;
      });
    } else {
      const sqlRef = document.querySelector(`[data-quiz-sql-ref="${qIdx}"]`);
      if (sqlRef) q.referenceSolution = sqlRef.value;

      const reqKwInput = document.querySelector(`[data-quiz-req-kw="${qIdx}"]`);
      if (reqKwInput) {
        q.requiredKeywords = reqKwInput.value
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);
      }
    }
  });

  updateLivePreview();
}

function buildDraftCourseObject() {
  const rawTitle = (document.getElementById('fieldTitle').value || '').trim();
  const rawCode = (document.getElementById('fieldCode').value || '').trim().toUpperCase();
  const rawSubtitle = (document.getElementById('fieldSubtitle').value || '').trim();
  const rawInstructor = (document.getElementById('fieldInstructor').value || '').trim();

  const title = rawTitle || 'Nome do Curso (Ex: BigQuery)';
  const code = rawCode || 'SIGLA';
  const subtitle = rawSubtitle || 'A descrição curta do curso aparecerá aqui em até 3 linhas conforme você digitar no formulário ao lado.';
  const instructor = rawInstructor || 'Time SplitC';
  const thumbIcon = document.getElementById('fieldThumbIcon').value || 'database';
  const thumbGradient = document.getElementById('fieldThumbGradient').value;
  const hasExam = document.querySelector('input[name="adminHasExam"]:checked')?.value !== 'false';

  const slugId =
    editingCourseId ||
    rawTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') ||
    `curso-${Date.now()}`;

  // Faz uma cópia dos níveis para não preencher os inputs vazios do formulário com texto oficial
  const clonedLevels = JSON.parse(JSON.stringify(builderLevels)).map((lvl, i) => {
    const roman = ROMAN_NUMERALS[i] || `${i + 1}`;
    return {
      ...lvl,
      roman,
      code: `${code} ${roman}`,
      id: lvl.id && !lvl.id.startsWith('custom-lvl-') ? lvl.id : `${slugId}-nivel-${i + 1}`,
      title: lvl.title || `Nível ${roman}: ${title}`,
      duration: lvl.duration || '2h 00m'
    };
  });

  const firstRoman = clonedLevels[0] ? clonedLevels[0].roman : 'I';
  const lastRoman = clonedLevels[clonedLevels.length - 1] ? clonedLevels[clonedLevels.length - 1].roman : 'I';
  const thumbLabel =
    clonedLevels.length > 1
      ? `TRILHA ${code} • ${firstRoman} AO ${lastRoman}`
      : `CURSO ${code} • NÍVEL ${firstRoman}`;

  const whatYouWillLearn = (document.getElementById('fieldWhatYouWillLearn').value || '')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);

  const requirements = (document.getElementById('fieldRequirements').value || '')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);

  const purpose = (document.getElementById('fieldPurpose').value || subtitle).trim();

  return {
    id: slugId,
    code,
    title,
    subtitle,
    summary: subtitle,
    categoryId: 'dados',
    area: selectedAreasInForm[0] || 'CS',
    areas: [...selectedAreasInForm],
    levelCodes: [...new Set(clonedLevels.map(l => l.levelCode))],
    hasExam,
    keywords: [...selectedKeywordsInForm],
    topicTag: `${title} • ${firstRoman} ao ${lastRoman}`,
    instructor,
    thumbGradient,
    thumbLabel,
    thumbIcon,
    whatYouWillLearn: whatYouWillLearn.length > 0 ? whatYouWillLearn : ['Domínio prático do conteúdo aplicado à SplitC'],
    requirements: requirements.length > 0 ? requirements : ['Acesso institucional @splitc.com.br'],
    purpose,
    levels: clonedLevels
  };
}

function saveCurrentCourseAndPublish(redirectToHome = false) {
  syncCurrentBuilderLevelFromInputs();

  const rawTitleInput = document.getElementById('fieldTitle');
  const rawCodeInput = document.getElementById('fieldCode');
  if (!rawTitleInput.value.trim()) {
    rawTitleInput.focus();
    rawTitleInput.classList.add('border-rose-500', 'ring-2', 'ring-rose-200');
    setTimeout(() => rawTitleInput.classList.remove('border-rose-500', 'ring-2', 'ring-rose-200'), 2500);
    const fb = document.getElementById('adminSaveFeedback');
    fb.className = 'rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs sm:text-sm font-bold text-rose-800 flex items-center justify-between';
    document.getElementById('adminSaveFeedbackText').textContent = 'Preencha o Nome do Curso antes de salvar e publicar o card.';
    fb.classList.remove('hidden');
    fb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return null;
  }

  if (!rawCodeInput.value.trim()) {
    rawCodeInput.value = rawTitleInput.value.trim().slice(0, 6).toUpperCase();
  }

  const courseObj = buildDraftCourseObject();
  if (isCourseSubmissionPage) {
    try {
      sentSubmissionId = submitCourseForReview(courseObj, sentSubmissionId).id;
    } catch (err) {
      alert(err.message);
      return null;
    }
    const fb = document.getElementById('adminSaveFeedback');
    fb.className = 'rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-bold text-emerald-800';
    document.getElementById('adminSaveFeedbackText').textContent =
      'Curso enviado para análise dos techleads. Ele aparecerá no catálogo somente após aprovação.';
    fb.classList.remove('hidden');
    document.getElementById('editingBadgeIndicator').textContent = 'Aguardando aprovação';
    renderCourseSubmissions();
    if (redirectToHome) window.location.href = 'index.html';
    return courseObj;
  }
  try {
    if (reviewingSubmissionId) {
      reviewCourseSubmission(reviewingSubmissionId, 'approved', courseObj);
      reviewingSubmissionId = null;
      renderCourseSubmissions();
    } else {
      upsertCourseFromAdmin(courseObj);
    }
  } catch (err) {
    alert(err.message);
    return null;
  }
  editingCourseId = courseObj.id;

  renderAdminCoursesQuickList();
  document.getElementById('editingBadgeIndicator').textContent = `Salvo (${courseObj.code})`;
  document.getElementById('btnDeleteCourse').classList.remove('hidden');

  const fb = document.getElementById('adminSaveFeedback');
  fb.className = 'rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs sm:text-sm font-bold text-emerald-800 flex items-center justify-between';
  document.getElementById('adminSaveFeedbackText').textContent =
    `Curso "${courseObj.title}" (${courseObj.levels.length} níveis) salvo com sucesso! O card já foi publicado na página inicial.`;
  fb.classList.remove('hidden');
  fb.scrollIntoView({ behavior: 'smooth', block: 'center' });

  if (redirectToHome) {
    window.location.href = 'index.html';
  }
  return courseObj;
}

function updateLivePreview() {
  const draft = buildDraftCourseObject();
  const state = getAppState();

  // Passa `isStandalonePreview = true` para o card ocupar 100% da largura do container de preview sem esmagar!
  const previewContainer = document.getElementById('liveCardPreviewContainer');
  if (previewContainer) {
    previewContainer.innerHTML = renderCourseCardTemplate(draft, state, true);
  }

  // Renderiza o Broche Redondo Minimalista do nível ativo
  const activeLvl = draft.levels[activeBuilderLevelIndex] || draft.levels[0];
  if (activeLvl) {
    document.getElementById('liveBadgeLevelCode').textContent = activeLvl.code;
    document.getElementById('liveBadgePreviewContainer').innerHTML = getBadgeSvgMarkup(activeLvl);
  }
}

document.getElementById('adminCourseForm').addEventListener('submit', function (e) {
  e.preventDefault();
  saveCurrentCourseAndPublish(false);
});

function handleDeleteCurrentCourse() {
  if (isCourseSubmissionPage || reviewingSubmissionId || !editingCourseId) return;
  if (COURSES.length <= 1) {
    alert('Mantenha pelo menos 1 curso ativo no catálogo.');
    return;
  }
  deleteCourseFromAdmin(editingCourseId);
  startNewCourseForm();
}



function renderCourseSubmissions() {
  const container = document.getElementById('courseSubmissionsList');
  container.replaceChildren();
  const state = getAppState();
  const entries = getCourseSubmissions().filter(entry =>
    isCourseSubmissionPage ? entry.authorEmail === state.email.toLowerCase() : entry.status === 'pending'
  );
  if (!entries.length) {
    const empty = document.createElement('p');
    empty.className = 'text-sm text-[#525252]';
    empty.textContent = isCourseSubmissionPage ? 'Você ainda não enviou cursos para análise.' : 'Nenhum curso aguardando aprovação.';
    container.appendChild(empty);
    return;
  }
  entries.forEach(entry => {
    const row = document.createElement('div');
    row.className = 'p-4 rounded-2xl border border-[#e5e5e5] space-y-3';
    const title = document.createElement('h3');
    title.className = 'font-bold text-[#190d01]';
    title.textContent = entry.course.title;
    const info = document.createElement('p');
    info.className = 'text-sm text-[#525252]';
    const labels = { pending: 'Aguardando aprovação', approved: 'Aprovado', rejected: 'Recusado' };
    info.textContent = labels[entry.status] + ' ? ' + entry.authorName + ' ? ' +
      new Date(entry.createdAt).toLocaleDateString('pt-BR');
    row.append(title, info);
    if (entry.reviewedBy) {
      const review = document.createElement('p');
      review.className = 'text-sm text-[#525252]';
      review.textContent = 'Analisado por ' + entry.reviewedBy;
      row.appendChild(review);
    }
    if (!isCourseSubmissionPage) {
      const actions = document.createElement('div');
      actions.className = 'flex flex-wrap gap-2';
      [['Revisar curso', () => openCourseSubmission(entry.id)],
       ['Recusar', () => rejectCourseSubmission(entry.id)]].forEach(([label, handler]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'px-4 py-2 rounded-full bg-[#fff7f0] border border-[#fee5cd] text-sm font-bold text-[#9b5108]';
        button.textContent = label;
        button.onclick = handler;
        actions.appendChild(button);
      });
      row.appendChild(actions);
    }
    container.appendChild(row);
  });
}

function openCourseSubmission(id) {
  const entry = getCourseSubmissions().find(item => item.id === id && item.status === 'pending');
  if (!entry) return;
  loadCourseIntoEditor(entry.course.id, entry.course);
  reviewingSubmissionId = id;
  document.getElementById('btnDeleteCourse').classList.add('hidden');
  document.getElementById('formModeHeading').textContent = 'Revisão: ' + entry.course.title;
  document.getElementById('editingBadgeIndicator').textContent = 'Em análise';
  document.getElementById('adminEditorSection').scrollIntoView({ behavior: 'smooth' });
}

function rejectCourseSubmission(id) {
  if (!confirm('Recusar este curso? Ele não será publicado no catálogo.')) return;
  try {
    reviewCourseSubmission(id, 'rejected');
    if (reviewingSubmissionId === id) startNewCourseForm();
    renderCourseSubmissions();
  } catch (err) {
    alert(err.message);
  }
}

window.addEventListener('storage', event => {
  if (event.key === COURSE_SUBMISSIONS_STORAGE_KEY) renderCourseSubmissions();
});

initAdminPage();
