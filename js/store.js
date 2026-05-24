/* ==========================================================================
   MacroTrack Data Store | Capa de Estado & Lógica de Negocio
   ========================================================================== */

const STORAGE_KEY = 'macrotrack_state';

// Valores por defecto
const DEFAULT_SETTINGS = {
  kcalTarget: 2000,
  proteinTarget: 160, // 160g de proteína
  carbsTarget: 180,   // 180g de carbohidratos
  fatTarget: 60       // 60g de grasas
};

// Alimentos iniciales recomendados para definición
const DEFAULT_FOODS = [
  { id: 'f1', name: 'Pechuga de Pollo (plancha)', kcal: 165, protein: 31.0, carbs: 0.0, fat: 3.6, sodium: 74 },
  { id: 'f2', name: 'Arroz Integral (cocido)', kcal: 111, protein: 2.6, carbs: 23.0, fat: 0.9, sodium: 4 },
  { id: 'f3', name: 'Huevo Entero (hervido)', kcal: 155, protein: 13.0, carbs: 1.1, fat: 11.0, sodium: 124 },
  { id: 'f4', name: 'Avena en Copos', kcal: 389, protein: 16.9, carbs: 66.3, fat: 6.9, sodium: 2 },
  { id: 'f5', name: 'Proteína Whey Isolate (Aislada)', kcal: 370, protein: 85.0, carbs: 3.0, fat: 1.0, sodium: 160 },
  { id: 'f6', name: 'Aguacate', kcal: 160, protein: 2.0, carbs: 9.0, fat: 15.0, sodium: 7 },
  { id: 'f7', name: 'Aceite de Oliva Extra Virgen', kcal: 884, protein: 0.0, carbs: 0.0, fat: 100.0, sodium: 0 },
  { id: 'f8', name: 'Queso Batido 0% (Mercadona)', kcal: 46, protein: 8.0, carbs: 3.5, fat: 0.1, sodium: 40 },
  { id: 'f9', name: 'Salmón Fresco (plancha)', kcal: 208, protein: 22.0, carbs: 0.0, fat: 13.0, sodium: 59 }
];

// Comidas agrupadas predefinidas
const DEFAULT_MEALS = [
  {
    id: 'm1',
    name: 'Desayuno Avena Proteica',
    ingredients: [
      { foodId: 'f4', grams: 60 },  // 60g avena
      { foodId: 'f5', grams: 30 },  // 30g whey
      { foodId: 'f8', grams: 100 }  // 100g queso batido
    ]
  },
  {
    id: 'm2',
    name: 'Almuerzo Culturista Clean',
    ingredients: [
      { foodId: 'f1', grams: 150 }, // 150g pechuga pollo
      { foodId: 'f2', grams: 150 }, // 150g arroz integral
      { foodId: 'f7', grams: 10 }   // 10g aceite oliva
    ]
  }
];

class MacroStore {
  constructor() {
    this.state = this._loadState();
    this.listeners = [];
  }

  // Carga o inicializa el estado
  _loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const today = this.getTodayDateStr();
      const initialState = {
        settings: { ...DEFAULT_SETTINGS },
        foodLibrary: [...DEFAULT_FOODS],
        meals: [...DEFAULT_MEALS],
        dailyLog: {}
      };
      
      // Sembrar datos mockeados en el diario de hoy para demostración inmediata
      initialState.dailyLog[today] = [
        {
          id: 'log-mock-1',
          mealSlot: 'Comida 1',
          type: 'meal',
          referenceId: 'm1',
          name: 'Desayuno Avena Proteica',
          grams: 1, // 1 porción entera
          kcal: 390,
          protein: 43.1,
          carbs: 46.8,
          fat: 5.5,
          sodium: 201
        },
        {
          id: 'log-mock-2',
          mealSlot: 'Comida 3',
          type: 'food',
          referenceId: 'f1',
          name: 'Pechuga de Pollo (plancha)',
          grams: 150,
          kcal: 248,
          protein: 46.5,
          carbs: 0.0,
          fat: 5.4,
          sodium: 111
        },
        {
          id: 'log-mock-3',
          mealSlot: 'Comida 3',
          type: 'food',
          referenceId: 'f2',
          name: 'Arroz Integral (cocido)',
          grams: 150,
          kcal: 167,
          protein: 3.9,
          carbs: 34.5,
          fat: 1.4,
          sodium: 6
        }
      ];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialState));
      return initialState;
    }
    return JSON.parse(raw);
  }

  // Guarda el estado actual en LocalStorage y notifica a los suscriptores
  _save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.listeners.forEach(cb => cb(this.state));
  }

  // Suscribirse a cambios en el Store (para re-renderizar en tiempo real)
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  // Utilidad de fecha en formato YYYY-MM-DD
  getTodayDateStr() {
    const d = new Date();
    // Ajustar zona horaria local
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // ==========================================
  // SECCIÓN: AJUSTES (SETTINGS)
  // ==========================================
  getSettings() {
    return this.state.settings || { ...DEFAULT_SETTINGS };
  }

  updateSettings(newSettings) {
    this.state.settings = {
      kcalTarget: Math.round(Number(newSettings.kcalTarget)),
      proteinTarget: Math.round(Number(newSettings.proteinTarget)),
      carbsTarget: Math.round(Number(newSettings.carbsTarget)),
      fatTarget: Math.round(Number(newSettings.fatTarget))
    };
    this._save();
  }

  // ==========================================
  // SECCIÓN: ALIMENTOS (FOOD LIBRARY)
  // ==========================================
  getFoodLibrary() {
    return this.state.foodLibrary || [];
  }

  getFoodById(id) {
    return this.getFoodLibrary().find(f => f.id === id);
  }

  addFood(food) {
    const newFood = {
      id: 'f_' + Date.now(),
      name: food.name.trim(),
      kcal: Math.round(Number(food.kcal)),
      protein: parseFloat(Number(food.protein).toFixed(1)),
      carbs: parseFloat(Number(food.carbs).toFixed(1)),
      fat: parseFloat(Number(food.fat).toFixed(1)),
      sodium: food.sodium ? Math.round(Number(food.sodium)) : 0
    };
    this.state.foodLibrary.push(newFood);
    this._save();
    return newFood;
  }

  updateFood(id, updatedData) {
    const idx = this.state.foodLibrary.findIndex(f => f.id === id);
    if (idx !== -1) {
      this.state.foodLibrary[idx] = {
        ...this.state.foodLibrary[idx],
        name: updatedData.name.trim(),
        kcal: Math.round(Number(updatedData.kcal)),
        protein: parseFloat(Number(updatedData.protein).toFixed(1)),
        carbs: parseFloat(Number(updatedData.carbs).toFixed(1)),
        fat: parseFloat(Number(updatedData.fat).toFixed(1)),
        sodium: updatedData.sodium ? Math.round(Number(updatedData.sodium)) : 0
      };
      this._save();
    }
  }

  deleteFood(id) {
    // 1. Eliminar alimento de la librería
    this.state.foodLibrary = this.state.foodLibrary.filter(f => f.id !== id);
    
    // 2. Limpiar este alimento de las comidas que lo contengan
    this.state.meals.forEach(meal => {
      meal.ingredients = meal.ingredients.filter(ing => ing.foodId !== id);
    });
    // Eliminar comidas que se hayan quedado vacías de ingredientes
    this.state.meals = this.state.meals.filter(meal => meal.ingredients.length > 0);

    this._save();
  }

  // ==========================================
  // SECCIÓN: COMIDAS (MEALS)
  // ==========================================
  getMeals() {
    return this.state.meals || [];
  }

  getMealById(id) {
    return this.getMeals().find(m => m.id === id);
  }

  // Calcula los macros acumulados de una comida por cada porción/total ingredientes
  getMealTotalMacros(ingredients) {
    let kcal = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let sodium = 0;

    ingredients.forEach(ing => {
      const food = this.getFoodById(ing.foodId);
      if (food) {
        const factor = ing.grams / 100;
        kcal += food.kcal * factor;
        protein += food.protein * factor;
        carbs += food.carbs * factor;
        fat += food.fat * factor;
        if (food.sodium) {
          sodium += food.sodium * factor;
        }
      }
    });

    return {
      kcal: Math.round(kcal),
      protein: parseFloat(protein.toFixed(1)),
      carbs: parseFloat(carbs.toFixed(1)),
      fat: parseFloat(fat.toFixed(1)),
      sodium: Math.round(sodium)
    };
  }

  addMeal(mealData) {
    const newMeal = {
      id: 'm_' + Date.now(),
      name: mealData.name.trim(),
      ingredients: mealData.ingredients.map(ing => ({
        foodId: ing.foodId,
        grams: Math.round(Number(ing.grams))
      }))
    };
    this.state.meals.push(newMeal);
    this._save();
    return newMeal;
  }

  updateMeal(id, updatedData) {
    const idx = this.state.meals.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.state.meals[idx] = {
        ...this.state.meals[idx],
        name: updatedData.name.trim(),
        ingredients: updatedData.ingredients.map(ing => ({
          foodId: ing.foodId,
          grams: Math.round(Number(ing.grams))
        }))
      };
      this._save();
    }
  }

  deleteMeal(id) {
    this.state.meals = this.state.meals.filter(m => m.id !== id);
    this._save();
  }

  // ==========================================
  // SECCIÓN: DIARIO DE DIETA (DAILY LOG)
  // ==========================================
  getDailyLog(dateStr) {
    return this.state.dailyLog[dateStr] || [];
  }

  addLogEntry(dateStr, entryData) {
    if (!this.state.dailyLog[dateStr]) {
      this.state.dailyLog[dateStr] = [];
    }

    let calculatedMacros = {};

    if (entryData.type === 'food') {
      const food = this.getFoodById(entryData.referenceId);
      if (!food) return;

      const factor = entryData.grams / 100;
      calculatedMacros = {
        name: food.name,
        grams: Math.round(entryData.grams),
        kcal: Math.round(food.kcal * factor),
        protein: parseFloat((food.protein * factor).toFixed(1)),
        carbs: parseFloat((food.carbs * factor).toFixed(1)),
        fat: parseFloat((food.fat * factor).toFixed(1)),
        sodium: food.sodium ? Math.round(food.sodium * factor) : 0
      };
    } else if (entryData.type === 'meal') {
      const meal = this.getMealById(entryData.referenceId);
      if (!meal) return;

      // Calcular macros sumados totales de sus ingredientes
      const totalMealMacros = this.getMealTotalMacros(meal.ingredients);
      
      // Las comidas se añaden de forma íntegra por defecto (1 porción = factor 1)
      const factor = entryData.grams ? Number(entryData.grams) : 1; 
      
      calculatedMacros = {
        name: meal.name,
        grams: factor, // Guardamos la porción como "grams" (ej: 1, 0.5, 2)
        kcal: Math.round(totalMealMacros.kcal * factor),
        protein: parseFloat((totalMealMacros.protein * factor).toFixed(1)),
        carbs: parseFloat((totalMealMacros.carbs * factor).toFixed(1)),
        fat: parseFloat((totalMealMacros.fat * factor).toFixed(1)),
        sodium: totalMealMacros.sodium ? Math.round(totalMealMacros.sodium * factor) : 0
      };
    }

    const newEntry = {
      id: 'log_' + Date.now() + Math.random().toString(36).substr(2, 4),
      mealSlot: entryData.mealSlot,
      type: entryData.type,
      referenceId: entryData.referenceId,
      ...calculatedMacros
    };

    this.state.dailyLog[dateStr].push(newEntry);
    this._save();
    return newEntry;
  }

  deleteLogEntry(dateStr, entryId) {
    if (this.state.dailyLog[dateStr]) {
      this.state.dailyLog[dateStr] = this.state.dailyLog[dateStr].filter(e => e.id !== entryId);
      this._save();
    }
  }

  updateLogEntryGrams(dateStr, entryId, newGrams) {
    if (!this.state.dailyLog[dateStr]) return;
    
    const entry = this.state.dailyLog[dateStr].find(e => e.id === entryId);
    if (!entry) return;

    if (entry.type === 'food') {
      const food = this.getFoodById(entry.referenceId);
      if (!food) return;

      entry.grams = Math.round(newGrams);
      const factor = entry.grams / 100;
      
      entry.kcal = Math.round(food.kcal * factor);
      entry.protein = parseFloat((food.protein * factor).toFixed(1));
      entry.carbs = parseFloat((food.carbs * factor).toFixed(1));
      entry.fat = parseFloat((food.fat * factor).toFixed(1));
      entry.sodium = food.sodium ? Math.round(food.sodium * factor) : 0;

    } else if (entry.type === 'meal') {
      const meal = this.getMealById(entry.referenceId);
      if (!meal) return;

      const totalMealMacros = this.getMealTotalMacros(meal.ingredients);
      // Para comidas, newGrams representa el factor de la porción (ej: 1, 0.5, 2.0)
      const factor = parseFloat(newGrams);
      
      entry.grams = factor;
      entry.kcal = Math.round(totalMealMacros.kcal * factor);
      entry.protein = parseFloat((totalMealMacros.protein * factor).toFixed(1));
      entry.carbs = parseFloat((totalMealMacros.carbs * factor).toFixed(1));
      entry.fat = parseFloat((totalMealMacros.fat * factor).toFixed(1));
      entry.sodium = totalMealMacros.sodium ? Math.round(totalMealMacros.sodium * factor) : 0;
    }

    this._save();
  }

  // ==========================================
  // SECCIÓN: ANÁLISIS Y SUMATORIAS
  // ==========================================
  getDailyTotals(dateStr) {
    const entries = this.getDailyLog(dateStr);
    
    let kcal = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let sodium = 0;

    entries.forEach(e => {
      kcal += e.kcal || 0;
      protein += e.protein || 0;
      carbs += e.carbs || 0;
      fat += e.fat || 0;
      sodium += e.sodium || 0;
    });

    const settings = this.getSettings();

    // Redondear a decimales amigables
    return {
      consumed: {
        kcal: Math.round(kcal),
        protein: parseFloat(protein.toFixed(1)),
        carbs: parseFloat(carbs.toFixed(1)),
        fat: parseFloat(fat.toFixed(1)),
        sodium: Math.round(sodium)
      },
      targets: settings,
      remaining: {
        kcal: Math.max(0, settings.kcalTarget - Math.round(kcal)),
        protein: Math.max(0, parseFloat((settings.proteinTarget - protein).toFixed(1))),
        carbs: Math.max(0, parseFloat((settings.carbsTarget - carbs).toFixed(1))),
        fat: Math.max(0, parseFloat((settings.fatTarget - fat).toFixed(1))),
        // Net values including exceeded cases
        kcalNet: settings.kcalTarget - Math.round(kcal),
        proteinNet: parseFloat((settings.proteinTarget - protein).toFixed(1)),
        carbsNet: parseFloat((settings.carbsTarget - carbs).toFixed(1)),
        fatNet: parseFloat((settings.fatTarget - fat).toFixed(1))
      },
      percentages: {
        kcal: Math.min(100, Math.round((kcal / settings.kcalTarget) * 100)) || 0,
        protein: Math.min(100, Math.round((protein / settings.proteinTarget) * 100)) || 0,
        carbs: Math.min(100, Math.round((carbs / settings.carbsTarget) * 100)) || 0,
        fat: Math.min(100, Math.round((fat / settings.fatTarget) * 100)) || 0,
        // Raw percentages (exceeding 100%)
        kcalRaw: Math.round((kcal / settings.kcalTarget) * 100) || 0,
        proteinRaw: Math.round((protein / settings.proteinTarget) * 100) || 0,
        carbsRaw: Math.round((carbs / settings.carbsTarget) * 100) || 0,
        fatRaw: Math.round((fat / settings.fatTarget) * 100) || 0
      }
    };
  }
}

// Instancia global única
export const store = new MacroStore();
