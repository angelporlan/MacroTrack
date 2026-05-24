/* ==========================================================================
   MacroTrack UI Manager | Motor de Renderizado de Vistas & Modales
   ========================================================================== */

import { store } from './store.js';

class UIManager {
  constructor() {
    this.appContainer = document.getElementById('app-container');
    this.currentView = 'dashboard';
    this.selectedDate = store.getTodayDateStr();
    this.libraryActiveTab = 'foods'; // 'foods' o 'meals'
    this.searchQuery = '';
    
    // Variables para el creador de comidas (Ingredientes temporales en memoria)
    this.tempMealIngredients = [];
  }

  // Inicializa el UIManager y bindea eventos globales (navegación y cierres de modal)
  init() {
    this.bindGlobalEvents();
    this.render();
  }

  // Renderiza la vista activa actual
  render() {
    // Vaciar contenedor con efecto de transición fade-in
    this.appContainer.innerHTML = '';
    
    const viewWrapper = document.createElement('div');
    viewWrapper.className = 'view-fade-in';

    switch (this.currentView) {
      case 'dashboard':
        this.renderDashboard(viewWrapper);
        break;
      case 'library':
        this.renderLibrary(viewWrapper);
        break;
      case 'settings':
        this.renderSettings(viewWrapper);
        break;
    }

    this.appContainer.appendChild(viewWrapper);
    this.updateBottomNav();
    this.updateFAB();
  }

  // Cambiar de vista activa
  setView(viewName) {
    if (this.currentView === viewName) return;
    this.currentView = viewName;
    this.render();
  }

  // Actualiza el estado visual de la barra de navegación inferior
  updateBottomNav() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
      if (tab.dataset.view === this.currentView) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });
  }

  // Controla la visibilidad y acción del botón flotante (FAB)
  updateFAB() {
    // Eliminar FAB anterior si existía
    const oldFab = document.querySelector('.fab-container');
    if (oldFab) oldFab.remove();

    if (this.currentView === 'library') {
      const fabContainer = document.createElement('div');
      fabContainer.className = 'fab-container';
      
      const fabBtn = document.createElement('button');
      fabBtn.className = 'btn-fab';
      fabBtn.setAttribute('aria-label', this.libraryActiveTab === 'foods' ? 'Añadir alimento' : 'Crear comida');
      
      // Icono "+" en SVG
      fabBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      `;

      fabBtn.addEventListener('click', () => {
        if (this.libraryActiveTab === 'foods') {
          this.openAddFoodModal();
        } else {
          this.openCreateMealModal();
        }
      });

      fabContainer.appendChild(fabBtn);
      document.body.appendChild(fabContainer);
    }
  }

  // ==========================================
  // RENDER: DASHBOARD / DIARIO (Home)
  // ==========================================
  renderDashboard(container) {
    const totals = store.getDailyTotals(this.selectedDate);
    
    // 1. Cabecera del Dashboard (Anillo de Kcal y barras de macros)
    const summaryCard = document.createElement('div');
    summaryCard.className = 'card dashboard-summary-card';
    
    // Cálculo para el SVG Ring (Circunferencia = 2 * PI * R, para R=70, C=440)
    const maxOffset = 440;
    const progressPercent = totals.percentages.kcal;
    const isKcalExceeded = totals.consumed.kcal > totals.targets.kcalTarget;
    const strokeDashoffset = isKcalExceeded 
      ? 0 
      : maxOffset - (progressPercent / 100) * maxOffset;

    // Determinar leyenda de calorías restantes
    const kcalNet = totals.remaining.kcalNet;
    const kcalRemainText = kcalNet >= 0 
      ? `${kcalNet} kcal rest.` 
      : `${Math.abs(kcalNet)} kcal desc.`;
    const kcalRemainClass = kcalNet >= 0 ? '' : 'negative';

    summaryCard.innerHTML = `
      <!-- Anillo de progreso central SVG -->
      <div class="calories-progress-container">
        <svg class="progress-ring-svg" viewBox="0 0 160 160" width="160" height="160">
          <circle class="progress-ring-circle-bg" cx="80" cy="80" r="70" />
          <circle class="progress-ring-circle ${isKcalExceeded ? 'exceeded' : ''}" 
                  cx="80" cy="80" r="70" 
                  style="stroke-dashoffset: ${strokeDashoffset};" />
        </svg>
        <div class="calories-label">
          <span class="calories-val">${totals.consumed.kcal}</span>
          <span class="calories-lbl">Kcal de ${totals.targets.kcalTarget}</span>
          <span class="calories-remain ${kcalRemainClass}">${kcalRemainText}</span>
        </div>
      </div>

      <!-- Barras de progreso de macros -->
      <div class="macros-bars-container">
        <!-- PROTEÍNAS -->
        <div class="macro-bar-row">
          <div class="macro-bar-header">
            <span class="macro-name">
              <span class="macro-color-dot prot"></span>Proteína
            </span>
            <span class="macro-vals">
              ${totals.consumed.protein}g <span class="macro-target">/ ${totals.targets.proteinTarget}g</span>
            </span>
          </div>
          <div class="progress-track">
            <div class="progress-bar prot ${totals.consumed.protein > totals.targets.proteinTarget ? 'exceeded' : ''}" 
                 style="width: ${totals.percentages.protein}%;"></div>
          </div>
        </div>

        <!-- CARBOIDRATOS -->
        <div class="macro-bar-row">
          <div class="macro-bar-header">
            <span class="macro-name">
              <span class="macro-color-dot carb"></span>Carbohidratos
            </span>
            <span class="macro-vals">
              ${totals.consumed.carbs}g <span class="macro-target">/ ${totals.targets.carbsTarget}g</span>
            </span>
          </div>
          <div class="progress-track">
            <div class="progress-bar carb ${totals.consumed.carbs > totals.targets.carbsTarget ? 'exceeded' : ''}" 
                 style="width: ${totals.percentages.carbs}%;"></div>
          </div>
        </div>

        <!-- GRASAS -->
        <div class="macro-bar-row">
          <div class="macro-bar-header">
            <span class="macro-name">
              <span class="macro-color-dot fat"></span>Grasa
            </span>
            <span class="macro-vals">
              ${totals.consumed.fat}g <span class="macro-target">/ ${totals.targets.fatTarget}g</span>
            </span>
          </div>
          <div class="progress-track">
            <div class="progress-bar fat ${totals.consumed.fat > totals.targets.fatTarget ? 'exceeded' : ''}" 
                 style="width: ${totals.percentages.fat}%;"></div>
          </div>
        </div>
      </div>
    `;
    container.appendChild(summaryCard);

    // 2. Selector de Fecha
    const dateCard = document.createElement('div');
    dateCard.className = 'card date-selector-card';
    dateCard.innerHTML = `
      <button class="btn-nav-date" id="btn-prev-date" aria-label="Día anterior">
        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.5" fill="none">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>
      <span class="current-date-display">${this.getFriendlyDateDisplay(this.selectedDate)}</span>
      <button class="btn-nav-date" id="btn-next-date" aria-label="Día siguiente">
        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.5" fill="none">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </button>
    `;
    
    // Bindear navegación de fecha
    dateCard.querySelector('#btn-prev-date').addEventListener('click', () => this.changeDate(-1));
    dateCard.querySelector('#btn-next-date').addEventListener('click', () => this.changeDate(1));
    
    container.appendChild(dateCard);

    // 3. Diario del Día dividido por Momentos (Slots)
    const dailyLog = store.getDailyLog(this.selectedDate);
    const slots = [
      { id: 'Comida 1', name: 'Comida 1 (Desayuno)' },
      { id: 'Comida 2', name: 'Comida 2 (Media Mañana)' },
      { id: 'Comida 3', name: 'Comida 3 (Almuerzo)' },
      { id: 'Comida 4', name: 'Comida 4 (Merienda)' },
      { id: 'Comida 5', name: 'Comida 5 (Cena / Postre)' }
    ];

    slots.forEach(slot => {
      const slotGroup = document.createElement('div');
      slotGroup.className = 'meal-slot-group';

      // Filtrar registros de este slot
      const entries = dailyLog.filter(e => e.mealSlot === slot.id);

      slotGroup.innerHTML = `
        <div class="meal-slot-header">
          <span class="meal-slot-title">${slot.name}</span>
          <button class="btn-add-to-slot" data-slot="${slot.id}">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Añadir
          </button>
        </div>
        <div class="daily-log-entries">
          ${entries.length === 0 
            ? `<div class="empty-slot-msg">Sin alimentos registrados aún</div>` 
            : ''}
        </div>
      `;

      // Renderizar y añadir cada card de alimento consumido
      const entriesContainer = slotGroup.querySelector('.daily-log-entries');
      entries.forEach(entry => {
        const entryCard = document.createElement('div');
        entryCard.className = 'log-entry-card';

        // Detalle de cantidad y gramos
        const qtyLabel = entry.type === 'food' 
          ? `${entry.grams}g` 
          : `${entry.grams} porc.`;

        entryCard.innerHTML = `
          <div class="log-entry-info">
            <span class="log-entry-name">${entry.name}</span>
            <div class="log-entry-macros">
              <span class="log-entry-macro-item"><strong>${qtyLabel}</strong></span>
              <span class="log-entry-macro-item"><strong>${entry.kcal}</strong> kcal</span>
              <span class="log-entry-macro-item">P: <strong>${entry.protein}g</strong></span>
              <span class="log-entry-macro-item">CH: <strong>${entry.carbs}g</strong></span>
              <span class="log-entry-macro-item">G: <strong>${entry.fat}g</strong></span>
              ${entry.sodium ? `<span class="log-entry-macro-item">Na: <strong>${entry.sodium}mg</strong></span>` : ''}
            </div>
          </div>
          <div class="log-entry-actions">
            <button class="btn-edit-grams" data-id="${entry.id}" aria-label="Editar gramos">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            </button>
            <button class="btn-delete-entry" data-id="${entry.id}" aria-label="Eliminar registro">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        `;

        // Bindeos de edición y eliminación
        entryCard.querySelector('.btn-edit-grams').addEventListener('click', () => this.openEditGramsModal(entry));
        entryCard.querySelector('.btn-delete-entry').addEventListener('click', () => this.deleteLogEntry(entry.id));

        entriesContainer.appendChild(entryCard);
      });

      // Evento de añadir rápido a este slot
      slotGroup.querySelector('.btn-add-to-slot').addEventListener('click', () => {
        this.libraryActiveTab = 'foods'; // Por defecto llevar a biblioteca de alimentos
        this.setView('library');
        // Auto-seleccionar el slot de comida en los dropdowns
        const slotSelect = document.getElementById('log-meal-slot');
        if (slotSelect) slotSelect.value = slot.id;
      });

      container.appendChild(slotGroup);
    });
  }

  // ==========================================
  // RENDER: BIBLIOTECA (Library)
  // ==========================================
  renderLibrary(container) {
    // 1. Buscador reactivo superior
    const searchCard = document.createElement('div');
    searchCard.className = 'search-box';
    searchCard.innerHTML = `
      <svg class="search-icon" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2.5" fill="none">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      <input type="text" class="search-input" id="library-search" 
             placeholder="Buscar alimento o comida..." 
             value="${this.searchQuery}" autocomplete="off">
    `;
    
    const searchInput = searchCard.querySelector('#library-search');
    searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.filterLibraryItems();
    });

    container.appendChild(searchCard);

    // 2. Selector de Tabs
    const tabsCard = document.createElement('div');
    tabsCard.className = 'tabs-container';
    tabsCard.innerHTML = `
      <button class="tab-btn ${this.libraryActiveTab === 'foods' ? 'active' : ''}" data-tab="foods">
        Alimentos Libres
      </button>
      <button class="tab-btn ${this.libraryActiveTab === 'meals' ? 'active' : ''}" data-tab="meals">
        Mis Comidas Creadas
      </button>
    `;

    tabsCard.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.libraryActiveTab = btn.dataset.tab;
        this.searchQuery = ''; // Limpiar buscador
        this.render();
      });
    });

    container.appendChild(tabsCard);

    // 3. Grid de items de biblioteca
    const libraryGrid = document.createElement('div');
    libraryGrid.className = 'library-grid';
    libraryGrid.id = 'library-items-container';
    container.appendChild(libraryGrid);

    // Llenar el catálogo de items filtrado
    this.filterLibraryItems();
  }

  // Filtra y renderiza los alimentos o comidas de la biblioteca
  filterLibraryItems() {
    const container = document.getElementById('library-items-container');
    if (!container) return;

    container.innerHTML = '';

    if (this.libraryActiveTab === 'foods') {
      // 1. Biblioteca de Alimentos Individuales
      const foods = store.getFoodLibrary().filter(f => 
        f.name.toLowerCase().includes(this.searchQuery)
      );

      if (foods.length === 0) {
        container.innerHTML = `<div class="empty-library-msg">No se encontraron alimentos en la librería. Pulsa el botón flotante (+) para registrar uno nuevo.</div>`;
        return;
      }

      foods.forEach(food => {
        const itemCard = document.createElement('div');
        itemCard.className = 'card library-item-card';
        itemCard.innerHTML = `
          <div class="library-item-info">
            <span class="library-item-name">${food.name}</span>
            <div class="library-item-macros">
              <span class="library-item-macro-chip"><strong>${food.kcal}</strong> kcal</span>
              <span class="library-item-macro-chip">P: <strong>${food.protein}g</strong></span>
              <span class="library-item-macro-chip">CH: <strong>${food.carbs}g</strong></span>
              <span class="library-item-macro-chip">G: <strong>${food.fat}g</strong></span>
              ${food.sodium ? `<span class="library-item-macro-chip">Sodio: <strong>${food.sodium}mg</strong></span>` : ''}
            </div>
          </div>
          <div class="library-item-actions">
            <!-- Añadir al Diario rápido -->
            <button class="btn-item-action add" data-id="${food.id}" title="Registrar ingesta">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
            <button class="btn-item-action edit" data-id="${food.id}" title="Editar alimento">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            </button>
            <button class="btn-item-action delete" data-id="${food.id}" title="Eliminar alimento">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        `;

        // Acciones
        itemCard.querySelector('.btn-item-action.add').addEventListener('click', () => this.openAddLogModal(food, 'food'));
        itemCard.querySelector('.btn-item-action.edit').addEventListener('click', () => this.openEditFoodModal(food));
        itemCard.querySelector('.btn-item-action.delete').addEventListener('click', () => this.deleteFood(food.id));

        container.appendChild(itemCard);
      });

    } else {
      // 2. Biblioteca de Comidas Agrupadas
      const meals = store.getMeals().filter(m => 
        m.name.toLowerCase().includes(this.searchQuery)
      );

      if (meals.length === 0) {
        container.innerHTML = `<div class="empty-library-msg">No hay comidas grupales creadas. Pulsa el botón flotante (+) para combinar varios alimentos e ingredientes.</div>`;
        return;
      }

      meals.forEach(meal => {
        const totalMacros = store.getMealTotalMacros(meal.ingredients);
        const itemCard = document.createElement('div');
        itemCard.className = 'card library-item-card';
        
        // Detalle en texto de ingredientes
        const ingredientNames = meal.ingredients
          .map(ing => {
            const foodObj = store.getFoodById(ing.foodId);
            return foodObj ? `${foodObj.name} (${ing.grams}g)` : 'Alimento desconocido';
          })
          .join(', ');

        itemCard.innerHTML = `
          <div class="library-item-info">
            <span class="library-item-name">${meal.name}</span>
            <div class="library-item-macros" style="margin-bottom: 0.3rem;">
              <span class="library-item-macro-chip" style="background: hsla(145, 63%, 49%, 0.1); border: 1px solid rgba(46, 204, 113, 0.15)">
                <strong>${totalMacros.kcal}</strong> kcal
              </span>
              <span class="library-item-macro-chip">P: <strong>${totalMacros.protein}g</strong></span>
              <span class="library-item-macro-chip">CH: <strong>${totalMacros.carbs}g</strong></span>
              <span class="library-item-macro-chip">G: <strong>${totalMacros.fat}g</strong></span>
            </div>
            <div style="font-size: 0.72rem; color: var(--text-muted); line-height: 1.3;">
              <strong>Componentes:</strong> ${ingredientNames}
            </div>
          </div>
          <div class="library-item-actions">
            <!-- Registrar Comida entera en Diario -->
            <button class="btn-item-action add" data-id="${meal.id}" title="Registrar comida entera">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
            <button class="btn-item-action edit" data-id="${meal.id}" title="Editar comida">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            </button>
            <button class="btn-item-action delete" data-id="${meal.id}" title="Eliminar comida">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        `;

        // Acciones
        itemCard.querySelector('.btn-item-action.add').addEventListener('click', () => this.openAddLogModal(meal, 'meal'));
        itemCard.querySelector('.btn-item-action.edit').addEventListener('click', () => this.openEditMealModal(meal));
        itemCard.querySelector('.btn-item-action.delete').addEventListener('click', () => this.deleteMeal(meal.id));

        container.appendChild(itemCard);
      });
    }
  }

  // ==========================================
  // RENDER: CONFIGURACIÓN DE OBJETIVOS (Settings)
  // ==========================================
  renderSettings(container) {
    const settings = store.getSettings();

    // 1. Título y explicación
    const titleSection = document.createElement('div');
    titleSection.className = 'view-title-section';
    titleSection.innerHTML = `<h2>Objetivos Diarios</h2>`;
    container.appendChild(titleSection);

    // 2. Tarjeta con ayuda
    const helpCard = document.createElement('div');
    helpCard.className = 'card settings-info-card';
    helpCard.innerHTML = `
      <p>
        Define tus metas diarias para la fase de definición. 
        Recuerda la regla energética: 
        <br><strong>1g Prot = 4 kcal</strong> | 
        <strong>1g Carb = 4 kcal</strong> | 
        <strong>1g Grasa = 9 kcal</strong>.
        <br><br>
        Las barras y el anillo de calorías del diario se calibrarán automáticamente en base a las metas que definas aquí.
      </p>
    `;
    container.appendChild(helpCard);

    // 3. Formulario principal
    const formCard = document.createElement('div');
    formCard.className = 'card';
    
    formCard.innerHTML = `
      <form id="settings-form" class="settings-form">
        <div class="form-group">
          <label for="settings-kcal">Meta de Calorías (kcal)</label>
          <input type="number" id="settings-kcal" required min="800" max="10000" value="${settings.kcalTarget}">
        </div>
        <div class="form-group">
          <label for="settings-protein">Meta de Proteínas (g)</label>
          <input type="number" id="settings-protein" required min="30" max="500" value="${settings.proteinTarget}">
        </div>
        <div class="form-group">
          <label for="settings-carbs">Meta de Carbohidratos (g)</label>
          <input type="number" id="settings-carbs" required min="10" max="800" value="${settings.carbsTarget}">
        </div>
        <div class="form-group">
          <label for="settings-fat">Meta de Grasas (g)</label>
          <input type="number" id="settings-fat" required min="5" max="300" value="${settings.fatTarget}">
        </div>

        <button type="submit" class="btn-primary" style="margin-top: 0.5rem;">Guardar Objetivos</button>
      </form>
    `;

    formCard.querySelector('#settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      
      const newSettings = {
        kcalTarget: document.getElementById('settings-kcal').value,
        proteinTarget: document.getElementById('settings-protein').value,
        carbsTarget: document.getElementById('settings-carbs').value,
        fatTarget: document.getElementById('settings-fat').value
      };

      store.updateSettings(newSettings);
      
      // Mostrar feedback visual elegante
      const btn = e.target.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = '¡Objetivos actualizados! ✓';
      btn.style.background = 'var(--accent-green)';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.disabled = false;
        // Cambiar vista al dashboard para ver los cambios
        this.setView('dashboard');
      }, 1000);
    });

    container.appendChild(formCard);
  }

  // ==========================================
  // OPERACIONES DE NAVEGACIÓN Y UTILS
  // ==========================================
  
  // Retroceder o avanzar de fecha
  changeDate(days) {
    const currentDate = new Date(this.selectedDate);
    currentDate.setDate(currentDate.getDate() + days);
    
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    
    this.selectedDate = `${year}-${month}-${day}`;
    this.render();
  }

  // Formatea YYYY-MM-DD a un texto amigable como "Hoy", "Ayer", o "Domingo, 24 Mayo"
  getFriendlyDateDisplay(dateStr) {
    const today = store.getTodayDateStr();
    
    // Obtener "Ayer"
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const yesterday = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    if (dateStr === today) return 'Hoy';
    if (dateStr === yesterday) return 'Ayer';

    const dateObj = new Date(dateStr + 'T00:00:00');
    const options = { weekday: 'long', day: 'numeric', month: 'short' };
    
    // Capitalizar la primera letra
    const formatted = dateObj.toLocaleDateString('es-ES', options);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  // ==========================================
  // MODALES: ALIMENTOS (NUEVO / EDICIÓN)
  // ==========================================
  openAddFoodModal() {
    const dialog = document.getElementById('modal-add-food');
    const form = document.getElementById('form-add-food');
    form.reset();
    
    document.getElementById('food-edit-id').value = '';
    dialog.querySelector('h2').textContent = 'Nuevo Alimento';
    dialog.querySelector('#btn-save-food').textContent = 'Guardar';

    dialog.showModal();
  }

  openEditFoodModal(food) {
    const dialog = document.getElementById('modal-add-food');
    
    document.getElementById('food-edit-id').value = food.id;
    document.getElementById('food-name').value = food.name;
    document.getElementById('food-kcal').value = food.kcal;
    document.getElementById('food-protein').value = food.protein;
    document.getElementById('food-carbs').value = food.carbs;
    document.getElementById('food-fat').value = food.fat;
    document.getElementById('food-sodium').value = food.sodium || 0;

    dialog.querySelector('h2').textContent = 'Editar Alimento';
    dialog.querySelector('#btn-save-food').textContent = 'Guardar Cambios';

    dialog.showModal();
  }

  deleteFood(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este alimento de tu librería? Esto también lo eliminará de cualquier comida combinada.')) {
      store.deleteFood(id);
      this.render();
    }
  }

  // ==========================================
  // MODALES: COMIDAS (NUEVO / EDICIÓN RECETA)
  // ==========================================
  openCreateMealModal() {
    const dialog = document.getElementById('modal-create-meal');
    const form = document.getElementById('form-create-meal');
    form.reset();

    document.getElementById('meal-edit-id').value = '';
    document.getElementById('meal-modal-title').textContent = 'Crear Comida';
    dialog.querySelector('button[type="submit"]').textContent = 'Crear Comida';

    this.tempMealIngredients = [];
    this.refreshMealIngredientsUI();
    this.populateIngredientSelectDropdown();

    dialog.showModal();
  }

  openEditMealModal(meal) {
    const dialog = document.getElementById('modal-create-meal');
    const form = document.getElementById('form-create-meal');
    form.reset();

    document.getElementById('meal-edit-id').value = meal.id;
    document.getElementById('meal-name').value = meal.name;
    document.getElementById('meal-modal-title').textContent = 'Editar Comida';
    dialog.querySelector('button[type="submit"]').textContent = 'Guardar Cambios';

    // Copiar ingredientes existentes
    this.tempMealIngredients = meal.ingredients.map(ing => ({ ...ing }));
    this.refreshMealIngredientsUI();
    this.populateIngredientSelectDropdown();

    dialog.showModal();
  }

  populateIngredientSelectDropdown() {
    const select = document.getElementById('ingredient-select');
    select.innerHTML = '<option value="" disabled selected>Selecciona un alimento...</option>';

    // Cargar alimentos de la librería
    const foods = store.getFoodLibrary();
    foods.forEach(f => {
      // No repetir si ya está en la lista de ingredientes temporales
      const exists = this.tempMealIngredients.some(ing => ing.foodId === f.id);
      if (!exists) {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = `${f.name} (${f.kcal} kcal/100g)`;
        select.appendChild(opt);
      }
    });
  }

  refreshMealIngredientsUI() {
    const container = document.getElementById('meal-ingredients-list');
    container.innerHTML = '';

    if (this.tempMealIngredients.length === 0) {
      container.innerHTML = `<div style="font-size: 0.8rem; color: var(--text-muted); font-style: italic;">Sin ingredientes en la receta</div>`;
    } else {
      this.tempMealIngredients.forEach((ing, idx) => {
        const food = store.getFoodById(ing.foodId);
        if (!food) return;

        const row = document.createElement('div');
        row.className = 'ingredient-row';
        row.innerHTML = `
          <span class="ingredient-row-name">${food.name}</span>
          <input type="number" class="ingredient-row-grams" data-index="${idx}" min="1" max="2000" value="${ing.grams}">
          <span style="font-size: 0.8rem; color: var(--text-muted); margin-left: 2px;">g</span>
          <button type="button" class="btn-remove-ingredient" data-index="${idx}" aria-label="Remover">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        `;

        // Evento cambio de gramos en vivo
        row.querySelector('.ingredient-row-grams').addEventListener('input', (e) => {
          const val = Math.max(1, Number(e.target.value));
          this.tempMealIngredients[idx].grams = val;
          this.updateMealPreviewMacros();
        });

        // Evento eliminar fila
        row.querySelector('.btn-remove-ingredient').addEventListener('click', () => {
          this.tempMealIngredients.splice(idx, 1);
          this.refreshMealIngredientsUI();
          this.populateIngredientSelectDropdown();
        });

        container.appendChild(row);
      });
    }

    this.updateMealPreviewMacros();
  }

  updateMealPreviewMacros() {
    const totals = store.getMealTotalMacros(this.tempMealIngredients);
    
    document.getElementById('meal-preview-kcal').textContent = totals.kcal;
    document.getElementById('meal-preview-protein').textContent = `${totals.protein}g`;
    document.getElementById('meal-preview-carbs').textContent = `${totals.carbs}g`;
    document.getElementById('meal-preview-fat').textContent = `${totals.fat}g`;
  }

  addIngredientRow() {
    const select = document.getElementById('ingredient-select');
    const foodId = select.value;
    if (!foodId) return;

    // Gramos por defecto = 100g
    this.tempMealIngredients.push({ foodId, grams: 100 });
    this.refreshMealIngredientsUI();
    this.populateIngredientSelectDropdown();
  }

  deleteMeal(id) {
    if (confirm('¿Estás seguro de que deseas eliminar esta comida de tu biblioteca?')) {
      store.deleteMeal(id);
      this.render();
    }
  }

  // ==========================================
  // MODALES: REGISTRO DE DIARIO (AÑADIR LOG / EDITAR GRAMOS)
  // ==========================================
  openAddLogModal(item, type) {
    const dialog = document.getElementById('modal-add-log');
    const form = document.getElementById('form-add-log');
    form.reset();

    document.getElementById('log-item-id').value = item.id;
    document.getElementById('log-item-type').value = type;
    document.getElementById('log-item-name').textContent = item.name;

    // Determinar valores para previsualización base
    const gramsInput = document.getElementById('log-grams');
    const gramsContainer = document.getElementById('log-grams-container');
    const labelInfo = gramsContainer.querySelector('.label-info');

    if (type === 'food') {
      labelInfo.textContent = '(en gramos)';
      gramsInput.value = 100; // Por defecto 100g para alimentos
      document.getElementById('log-item-detail').textContent = `${item.kcal} kcal | P: ${item.protein}g, CH: ${item.carbs}g, G: ${item.fat}g (por 100g)`;
      this.updateLogPreviewMacros(item, 100, 'food');
    } else {
      labelInfo.textContent = '(1 = Porción completa, 0.5 = Media porción)';
      gramsInput.value = 1; // Por defecto 1 porción entera para comidas
      const totalMealMacros = store.getMealTotalMacros(item.ingredients);
      document.getElementById('log-item-detail').textContent = `${totalMealMacros.kcal} kcal | P: ${totalMealMacros.protein}g, CH: ${totalMealMacros.carbs}g, G: ${totalMealMacros.fat}g (Porción Base)`;
      this.updateLogPreviewMacros(item, 1, 'meal');
    }

    // Configurar dropdown de slot de comida según dónde estemos
    const slotSelect = document.getElementById('log-meal-slot');
    // Si ya tiene un valor pre-asociado, no tocarlo. Sino, por defecto Comida 1

    dialog.showModal();
  }

  updateLogPreviewMacros(item, quantity, type) {
    let kcal = 0, protein = 0, carbs = 0, fat = 0;

    if (type === 'food') {
      const factor = quantity / 100;
      kcal = Math.round(item.kcal * factor);
      protein = parseFloat((item.protein * factor).toFixed(1));
      carbs = parseFloat((item.carbs * factor).toFixed(1));
      fat = parseFloat((item.fat * factor).toFixed(1));
    } else {
      const totalMealMacros = store.getMealTotalMacros(item.ingredients);
      kcal = Math.round(totalMealMacros.kcal * quantity);
      protein = parseFloat((totalMealMacros.protein * quantity).toFixed(1));
      carbs = parseFloat((totalMealMacros.carbs * quantity).toFixed(1));
      fat = parseFloat((totalMealMacros.fat * quantity).toFixed(1));
    }

    document.getElementById('log-preview-kcal').textContent = kcal;
    document.getElementById('log-preview-protein').textContent = `${protein}g`;
    document.getElementById('log-preview-carbs').textContent = `${carbs}g`;
    document.getElementById('log-preview-fat').textContent = `${fat}g`;
  }

  openEditGramsModal(entry) {
    const dialog = document.getElementById('modal-edit-log');
    
    document.getElementById('edit-log-entry-id').value = entry.id;
    document.getElementById('edit-log-name').textContent = entry.name;
    document.getElementById('edit-log-grams').value = entry.grams;

    const labelInfo = dialog.querySelector('.label-info');
    if (entry.type === 'food') {
      labelInfo.textContent = '(en gramos)';
      const food = store.getFoodById(entry.referenceId);
      const baseDesc = food ? `${food.kcal} kcal/100g` : 'Alimento original modificado';
      document.getElementById('edit-log-detail').textContent = baseDesc;
    } else {
      labelInfo.textContent = '(1 = Porción completa, 0.5 = Media porción)';
      document.getElementById('edit-log-detail').textContent = 'Porción / Combo Completo';
    }

    dialog.showModal();
  }

  deleteLogEntry(entryId) {
    if (confirm('¿Eliminar este registro del diario?')) {
      store.deleteLogEntry(this.selectedDate, entryId);
      this.render();
    }
  }

  // ==========================================
  // BINDEO DE EVENTOS GLOBALES Y MODALES
  // ==========================================
  bindGlobalEvents() {
    // 1. Navegación entre vistas
    document.querySelectorAll('.bottom-nav button').forEach(button => {
      button.addEventListener('click', (e) => {
        const view = e.currentTarget.dataset.view;
        this.setView(view);
      });
    });

    // 2. Escuchadores de botones "Cancelar" y cerrar de todos los modales
    document.querySelectorAll('.modal-dialog').forEach(dialog => {
      // Botón "x"
      dialog.querySelector('.btn-close-modal').addEventListener('click', () => dialog.close());
      // Botón "Cancelar"
      const cancelBtn = dialog.querySelector('.btn-cancel');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => dialog.close());
      }
    });

    // 3. Formulario: Guardar Alimento (Añadir o Editar)
    document.getElementById('form-add-food').addEventListener('submit', (e) => {
      const editId = document.getElementById('food-edit-id').value;
      const foodData = {
        name: document.getElementById('food-name').value,
        kcal: document.getElementById('food-kcal').value,
        protein: document.getElementById('food-protein').value,
        carbs: document.getElementById('food-carbs').value,
        fat: document.getElementById('food-fat').value,
        sodium: document.getElementById('food-sodium').value
      };

      if (editId) {
        store.updateFood(editId, foodData);
      } else {
        store.addFood(foodData);
      }

      this.render();
    });

    // 4. Formulario: Combinador de Comida (Añadir ingredientes a Receta)
    document.getElementById('btn-add-ingredient-row').addEventListener('click', () => {
      this.addIngredientRow();
    });

    document.getElementById('form-create-meal').addEventListener('submit', (e) => {
      const editId = document.getElementById('meal-edit-id').value;
      
      if (this.tempMealIngredients.length === 0) {
        alert('Debes añadir al menos un alimento como ingrediente para crear la comida.');
        e.preventDefault();
        return;
      }

      const mealData = {
        name: document.getElementById('meal-name').value,
        ingredients: this.tempMealIngredients
      };

      if (editId) {
        store.updateMeal(editId, mealData);
      } else {
        store.addMeal(mealData);
      }

      this.render();
    });

    // 5. Formulario: Registrar Ingesta al Diario
    const logGramsInput = document.getElementById('log-grams');
    logGramsInput.addEventListener('input', (e) => {
      const val = Math.max(0.01, Number(e.target.value));
      const itemId = document.getElementById('log-item-id').value;
      const itemType = document.getElementById('log-item-type').value;
      
      let item;
      if (itemType === 'food') {
        item = store.getFoodById(itemId);
      } else {
        item = store.getMealById(itemId);
      }
      if (item) {
        this.updateLogPreviewMacros(item, val, itemType);
      }
    });

    document.getElementById('form-add-log').addEventListener('submit', (e) => {
      const entryData = {
        referenceId: document.getElementById('log-item-id').value,
        type: document.getElementById('log-item-type').value,
        mealSlot: document.getElementById('log-meal-slot').value,
        grams: Number(document.getElementById('log-grams').value)
      };

      store.addLogEntry(this.selectedDate, entryData);
      this.setView('dashboard'); // Redirigir al Diario tras registrar
    });

    // 6. Formulario: Editar gramos en el diario
    document.getElementById('form-edit-log').addEventListener('submit', (e) => {
      const entryId = document.getElementById('edit-log-entry-id').value;
      const newGrams = Number(document.getElementById('edit-log-grams').value);

      store.updateLogEntryGrams(this.selectedDate, entryId, newGrams);
      this.render();
    });
  }
}

// Instancia única global
export const uiManager = new UIManager();
