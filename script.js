/**
 * ==========================================================================
 * IMC FitPro - Logic & Interactive Controller
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // 1. DOM Elements Selection
  // ------------------------------------------------------------------------
  const themeToggleBtn = document.getElementById('theme-toggle');
  const imcForm = document.getElementById('imc-form');
  const weightInput = document.getElementById('weight-input');
  const heightInput = document.getElementById('height-input');
  const ageInput = document.getElementById('age-input');
  const weightError = document.getElementById('weight-error');
  const heightError = document.getElementById('height-error');
  const btnReset = document.getElementById('btn-reset');
  const genderBtns = document.querySelectorAll('.gender-btn');

  // Result Elements
  const resultPlaceholder = document.getElementById('result-placeholder');
  const resultContent = document.getElementById('result-content');
  const bmiValueEl = document.getElementById('bmi-value');
  const bmiStatusBadge = document.getElementById('bmi-status-badge');
  const bmiMessageEl = document.getElementById('bmi-message');
  const gaugeNeedle = document.getElementById('gauge-needle');
  const statHealthyRange = document.getElementById('stat-healthy-range');
  const statWeightDiff = document.getElementById('stat-weight-diff');
  const statWaterIntake = document.getElementById('stat-water-intake');
  const recommendationsList = document.getElementById('recommendations-list');
  const btnCopy = document.getElementById('btn-copy');
  const btnShare = document.getElementById('btn-share');

  // History & Table Elements
  const historyEmpty = document.getElementById('history-empty');
  const historyListWrapper = document.getElementById('history-list-wrapper');
  const historyList = document.getElementById('history-list');
  const btnClearHistory = document.getElementById('btn-clear-history');
  const tableRows = document.querySelectorAll('.bmi-table tbody tr');
  const toastContainer = document.getElementById('toast-container');

  // App State
  let currentGender = 'female';
  let lastCalculatedData = null;
  const STORAGE_KEY_HISTORY = 'imcp_history_v1';
  const STORAGE_KEY_THEME = 'imcp_theme_pref';

  // ------------------------------------------------------------------------
  // 2. Theme Management (Dark / Light)
  // ------------------------------------------------------------------------
  function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialTheme = prefersDark ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', initialTheme);
    }
    updateThemeToggle();
  }

  function updateThemeToggle() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    themeToggleBtn.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(STORAGE_KEY_THEME, newTheme);
    updateThemeToggle();
    showToast(`Modo ${newTheme === 'dark' ? 'escuro' : 'claro'} ativado`);
  }

  themeToggleBtn.addEventListener('click', toggleTheme);
  initTheme();

  // ------------------------------------------------------------------------
  // 3. Gender Selection & Stepper Buttons
  // ------------------------------------------------------------------------
  genderBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      genderBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      currentGender = btn.getAttribute('data-gender');

      // If already calculated, re-run calculation with new gender context
      if (lastCalculatedData) {
        handleCalculate(new Event('submit'));
      }
    });
  });

  // Handle Stepper (+ / -) Buttons
  document.querySelectorAll('.btn-step').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-target');
      const action = btn.getAttribute('data-action');
      const step = parseFloat(btn.getAttribute('data-step') || '1');
      const input = document.getElementById(targetId);

      if (!input) return;

      let val = parseNumber(input.value);
      if (isNaN(val)) {
        val = targetId === 'height-input' ? 170 : targetId === 'weight-input' ? 70 : 25;
      }

      if (action === 'increment') {
        val += step;
      } else if (action === 'decrement') {
        val = Math.max(1, val - step);
      }

      // Format back to input
      if (targetId === 'weight-input') {
        input.value = val.toFixed(1).replace('.', ',');
      } else if (targetId === 'height-input') {
        input.value = val % 1 === 0 ? val.toString() : val.toFixed(2).replace('.', ',');
      } else {
        input.value = Math.round(val);
      }

      clearErrors();
    });
  });

  // ------------------------------------------------------------------------
  // 4. Input Parsing & Validation Utilities
  // ------------------------------------------------------------------------
  function parseNumber(str) {
    if (!str) return NaN;
    const cleanStr = String(str).trim().replace(',', '.');
    return parseFloat(cleanStr);
  }

  function clearErrors() {
    weightInput.closest('.input-control')?.classList.remove('error');
    heightInput.closest('.input-control')?.classList.remove('error');
    weightError.classList.remove('active');
    weightError.textContent = '';
    heightError.classList.remove('active');
    heightError.textContent = '';
  }

  [weightInput, heightInput, ageInput].forEach(inp => {
    inp.addEventListener('input', () => {
      clearErrors();
    });
  });

  function validateInputs() {
    clearErrors();
    let isValid = true;

    const weightVal = parseNumber(weightInput.value);
    const heightVal = parseNumber(heightInput.value);

    // Validate Weight
    if (isNaN(weightVal) || weightVal <= 0) {
      showInputError(weightInput, weightError, 'Por favor, informe um peso válido.');
      isValid = false;
    } else if (weightVal < 20 || weightVal > 400) {
      showInputError(weightInput, weightError, 'O peso deve estar entre 20 kg e 400 kg.');
      isValid = false;
    }

    // Validate Height
    if (isNaN(heightVal) || heightVal <= 0) {
      showInputError(heightInput, heightError, 'Por favor, informe uma altura válida.');
      isValid = false;
    } else {
      // Check meters or cm
      let heightInMeters = heightVal;
      if (heightVal > 3) {
        heightInMeters = heightVal / 100; // was entered as cm
      }

      if (heightInMeters < 0.5 || heightInMeters > 2.8) {
        showInputError(heightInput, heightError, 'Altura deve estar entre 50 cm e 280 cm.');
        isValid = false;
      }
    }

    return isValid;
  }

  function showInputError(inputEl, errorEl, message) {
    inputEl.closest('.input-control')?.classList.add('error');
    errorEl.textContent = message;
    errorEl.classList.add('active');
  }

  // ------------------------------------------------------------------------
  // 5. BMI Calculation & Classification
  // ------------------------------------------------------------------------
  const BMI_CATEGORIES = [
    {
      key: 'underweight',
      name: 'Abaixo do peso',
      badgeClass: 'badge-underweight',
      color: '#38bdf8',
      min: 0,
      max: 18.49,
      description: 'Seu IMC indica que você está abaixo da faixa recomendada de peso.',
      tips: [
        'Consulte um nutricionista para um plano de superávit calórico saudável.',
        'Inclua fontes de proteínas de qualidade e gorduras boas (oleaginosas, azeite, abacate).',
        'Pratique exercícios de força (musculação) para estímulo de ganho de massa magra.'
      ]
    },
    {
      key: 'normal',
      name: 'Peso normal',
      badgeClass: 'badge-normal',
      color: '#10b981',
      min: 18.5,
      max: 24.99,
      description: 'Parabéns! Seu peso está dentro da faixa considerada saudável pela OMS.',
      tips: [
        'Mantenha uma dieta equilibrada rica em vegetais, frutas e fibras.',
        'Pratique ao menos 150 minutos de atividade física moderada por semana.',
        'Priorize sono de qualidade e hidratação diária constante.'
      ]
    },
    {
      key: 'overweight',
      name: 'Sobrepeso',
      badgeClass: 'badge-overweight',
      color: '#f59e0b',
      min: 25.0,
      max: 29.99,
      description: 'Seu IMC está na faixa de sobrepeso. Pequenos ajustes de hábitos trazem grandes benefícios.',
      tips: [
        'Reduza o consumo de alimentos ultraprocessados, frituras e açúcares adicionados.',
        'Aumente o nível de atividade diária: combine aeróbicos e treino de força.',
        'Coma com atenção plena (mindful eating) e evite beliscar fora dos horários.'
      ]
    },
    {
      key: 'obese1',
      name: 'Obesidade Grau I',
      badgeClass: 'badge-obese1',
      color: '#f97316',
      min: 30.0,
      max: 34.99,
      description: 'Seu IMC aponta Obesidade Grau I. É aconselhável buscar acompanhamento profissional.',
      tips: [
        'Agende uma consulta com um médico e nutricionista para check-up de saúde.',
        'Inicie atividades físicas de baixo impacto para proteger suas articulações (caminhada, natação).',
        'Estabeleça metas graduais e sustentáveis de perda de peso (ex: 5% a 10% do peso).'
      ]
    },
    {
      key: 'obese2',
      name: 'Obesidade Grau II',
      badgeClass: 'badge-obese2',
      color: '#ef4444',
      min: 35.0,
      max: 39.99,
      description: 'Seu IMC aponta Obesidade Grau II. O acompanhamento multidisciplinar é fundamental.',
      tips: [
        'Acompanhamento médico contínuo para avaliação de exames cardiometabólicos.',
        'Adote um plano alimentar personalizado com foco em densidade nutricional.',
        'Evite dietas restritivas extremas sem supervisão profissional.'
      ]
    },
    {
      key: 'obese3',
      name: 'Obesidade Grau III',
      badgeClass: 'badge-obese3',
      color: '#b91c1c',
      min: 40.0,
      max: Infinity,
      description: 'Seu IMC aponta Obesidade Grau III (mórbida). Procure apoio médico especializado.',
      tips: [
        'Consulte uma equipe multidisciplinar (médico, nutricionista e educador físico).',
        'Avalie possíveis causas hormonais e fatores metabólicos associados.',
        'Foque em mudanças progressivas na rotina com suporte contínuo.'
      ]
    }
  ];

  function getBMICategory(bmi) {
    return BMI_CATEGORIES.find(cat => bmi >= cat.min && bmi <= cat.max) || BMI_CATEGORIES[1];
  }

  // ------------------------------------------------------------------------
  // 6. Handle Form Submit & Calculation Flow
  // ------------------------------------------------------------------------
  function handleCalculate(e) {
    if (e && e.preventDefault) e.preventDefault();

    if (!validateInputs()) {
      return;
    }

    const weightVal = parseNumber(weightInput.value);
    let heightVal = parseNumber(heightInput.value);
    const ageVal = parseInt(ageInput.value, 10) || null;

    // Normalize height to meters
    if (heightVal > 3) {
      heightVal = heightVal / 100;
    }

    // Calculate IMC: weight / height^2
    const bmi = weightVal / (heightVal * heightVal);
    const category = getBMICategory(bmi);

    // Calculate Healthy Weight Range (IMC 18.5 - 24.9)
    const minHealthyWeight = 18.5 * (heightVal * heightVal);
    const maxHealthyWeight = 24.9 * (heightVal * heightVal);

    // Calculate Difference
    let diffText = '';
    if (weightVal < minHealthyWeight) {
      const needed = (minHealthyWeight - weightVal).toFixed(1);
      diffText = `+${needed} kg para normal`;
    } else if (weightVal > maxHealthyWeight) {
      const over = (weightVal - maxHealthyWeight).toFixed(1);
      diffText = `-${over} kg para normal`;
    } else {
      diffText = 'No peso ideal 🎉';
    }

    // Recommended Daily Water Intake (approx. 35ml per kg)
    const dailyWaterLiters = ((weightVal * 35) / 1000).toFixed(1);

    // Save current calculation data
    lastCalculatedData = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      weight: weightVal,
      height: heightVal,
      age: ageVal,
      gender: currentGender,
      bmi: parseFloat(bmi.toFixed(1)),
      category: category.name,
      badgeClass: category.badgeClass,
      color: category.color,
      healthyRange: `${minHealthyWeight.toFixed(1)} kg a ${maxHealthyWeight.toFixed(1)} kg`,
      diffText,
      waterIntake: `${dailyWaterLiters} L / dia`
    };

    // Render results
    renderResult(lastCalculatedData, category);

    // Save to History
    saveToHistory(lastCalculatedData);

    // Highlight row in WHO table
    highlightTableRow(category.key);
  }

  imcForm.addEventListener('submit', handleCalculate);

  // ------------------------------------------------------------------------
  // 7. Render Result & Animations
  // ------------------------------------------------------------------------
  function renderResult(data, category) {
    resultPlaceholder.classList.add('hidden');
    resultContent.classList.remove('hidden');

    // Update Badge
    bmiStatusBadge.className = `badge ${category.badgeClass}`;
    bmiStatusBadge.textContent = category.name;

    // Animated Counter for BMI value
    animateNumber(parseFloat(bmiValueEl.textContent) || 0, data.bmi, 700, (val) => {
      bmiValueEl.textContent = val.toFixed(1);
    });

    // Update Message
    bmiMessageEl.textContent = category.description;

    // Update Gauge Needle Position
    // Map BMI range [15, 45] to percentage [2%, 98%]
    const minGauge = 15;
    const maxGauge = 45;
    const clampedBmi = Math.min(Math.max(data.bmi, minGauge), maxGauge);
    const percentage = ((clampedBmi - minGauge) / (maxGauge - minGauge)) * 96 + 2;
    gaugeNeedle.style.left = `${percentage}%`;

    // Update Stats
    statHealthyRange.textContent = data.healthyRange;
    statWeightDiff.textContent = data.diffText;
    statWaterIntake.textContent = data.waterIntake;

    // Populate Recommendations
    recommendationsList.innerHTML = '';
    category.tips.forEach(tip => {
      const li = document.createElement('li');
      li.textContent = tip;
      recommendationsList.appendChild(li);
    });

    // Scroll slightly if mobile
    if (window.innerWidth < 860) {
      resultContent.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // Number Counter Animation Helper
  function animateNumber(start, end, duration, callback) {
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentVal = start + (end - start) * easeOut;
      callback(currentVal);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }
    requestAnimationFrame(update);
  }

  // ------------------------------------------------------------------------
  // 8. WHO Table Active Row Highlighting
  // ------------------------------------------------------------------------
  function highlightTableRow(rangeKey) {
    tableRows.forEach(row => {
      if (row.getAttribute('data-range') === rangeKey) {
        row.classList.add('active-row');
      } else {
        row.classList.remove('active-row');
      }
    });
  }

  // ------------------------------------------------------------------------
  // 9. History Management (localStorage)
  // ------------------------------------------------------------------------
  function getHistory() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function saveToHistory(entry) {
    let history = getHistory();
    // Add to top of list, maximum 15 items
    history = [entry, ...history.filter(item => item.id !== entry.id)].slice(0, 15);
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // LocalStorage full or private mode
    }
    renderHistory();
  }

  function deleteHistoryItem(id) {
    let history = getHistory();
    history = history.filter(item => item.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {}
    renderHistory();
    showToast('Registro excluído do histórico');
  }

  function clearAllHistory() {
    const history = getHistory();
    if (history.length === 0) {
      showToast('O histórico já está vazio');
      return;
    }
    localStorage.removeItem(STORAGE_KEY_HISTORY);
    renderHistory();
    showToast('Histórico limpo com sucesso');
  }

  btnClearHistory.addEventListener('click', clearAllHistory);

  function renderHistory() {
    const history = getHistory();

    if (history.length === 0) {
      historyEmpty.classList.remove('hidden');
      historyListWrapper.classList.add('hidden');
      historyList.innerHTML = '';
      return;
    }

    historyEmpty.classList.add('hidden');
    historyListWrapper.classList.remove('hidden');
    historyList.innerHTML = '';

    history.forEach(item => {
      const li = document.createElement('li');
      li.className = 'history-item';
      li.innerHTML = `
        <div class="history-main-info">
          <div class="history-bmi-badge" style="color: ${item.color || 'var(--primary)'}">
            ${item.bmi.toFixed(1)}
          </div>
          <div class="history-details">
            <span class="history-specs">${item.weight} kg • ${(item.height * 100).toFixed(0)} cm • ${item.category}</span>
            <span class="history-date">${item.date} às ${item.time}</span>
          </div>
        </div>
        <button type="button" class="btn-item-delete" title="Excluir este registro" data-id="${item.id}" aria-label="Excluir registro">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;

      li.querySelector('.btn-item-delete').addEventListener('click', () => {
        deleteHistoryItem(item.id);
      });

      historyList.appendChild(li);
    });
  }

  // Load history initially
  renderHistory();

  // ------------------------------------------------------------------------
  // 10. Reset Form & UI
  // ------------------------------------------------------------------------
  btnReset.addEventListener('click', () => {
    imcForm.reset();
    clearErrors();
    lastCalculatedData = null;
    resultPlaceholder.classList.remove('hidden');
    resultContent.classList.add('hidden');
    tableRows.forEach(row => row.classList.remove('active-row'));
    weightInput.focus();
    showToast('Campos limpos');
  });

  // ------------------------------------------------------------------------
  // 11. Copy & Share Functionality
  // ------------------------------------------------------------------------
  function generateSummaryText(data) {
    return `📊 *Resultado IMC FitPro*\n` +
      `• Peso: ${data.weight} kg\n` +
      `• Altura: ${(data.height * 100).toFixed(0)} cm\n` +
      `• IMC: ${data.bmi.toFixed(1)} kg/m² (${data.category})\n` +
      `• Faixa Saudável: ${data.healthyRange}\n` +
      `• Meta de Água: ${data.waterIntake}\n` +
      `• Diagnóstico: ${data.diffText}\n` +
      `\nCalcule o seu também com IMC FitPro! 🚀`;
  }

  btnCopy.addEventListener('click', async () => {
    if (!lastCalculatedData) return;
    const text = generateSummaryText(lastCalculatedData);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Resumo copiado para a área de transferência!');
    } catch {
      // Fallback
      const tempArea = document.createElement('textarea');
      tempArea.value = text;
      document.body.appendChild(tempArea);
      tempArea.select();
      document.execCommand('copy');
      document.body.removeChild(tempArea);
      showToast('Resumo copiado com sucesso!');
    }
  });

  btnShare.addEventListener('click', async () => {
    if (!lastCalculatedData) return;
    const text = generateSummaryText(lastCalculatedData);

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Meu Resultado de IMC',
          text: text
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          // Fallback to copy
          await navigator.clipboard.writeText(text);
          showToast('Resumo copiado para compartilhamento!');
        }
      }
    } else {
      // Web share not supported, fallback to clipboard
      await navigator.clipboard.writeText(text);
      showToast('Texto copiado! Cole no WhatsApp ou redes sociais.');
    }
  });

  // ------------------------------------------------------------------------
  // 12. Toast Notification Helper
  // ------------------------------------------------------------------------
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  }
});
