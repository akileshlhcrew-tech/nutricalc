import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  DiaryEntry,
  FoodItem,
  MeasurementEntry,
  SavedMeal,
  ToastMessage,
  UserProfile,
  WeightLogEntry,
  WorkoutEntry,
} from '../types';
import { FOOD_DATABASE } from '../data/foods';
import { readLocal, removeLocal, uid, writeLocal } from '../utils/storage';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  age: 29,
  sex: 'male',
  heightCm: 175,
  weightKg: 72,
  targetWeightKg: 68,
  bodyFatPct: undefined,
  activityLevel: 'moderate',
  unitSystem: 'metric',
  dailyCalorieTarget: 2200,
  macroTargets: {
    proteinPct: 25,
    carbsPct: 45,
    fatPct: 30,
    fiberGrams: 30,
  },
  fitnessWeeklyMinutesGoal: 150,
  waterLitersGoal: 2.5,
  preferredFormula: 'mifflin',
  dietaryPreference: 'vegetarian',
  isPregnant: false,
  isBreastfeeding: false,
  nutrientStandard: 'icmr_nin',
};

const KEYS = {
  theme: 'nutricalc_theme',
  profile: 'nutricalc_profile',
  customFoods: 'nutricalc_custom_foods',
  recentFoods: 'nutricalc_recent_foods',
  diary: 'nutricalc_diary',
  savedMeals: 'nutricalc_saved_meals',
  workouts: 'nutricalc_workouts',
  weights: 'nutricalc_weights',
  measurements: 'nutricalc_measurements',
  searchHistory: 'nutricalc_search_history',
};

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (t: 'light' | 'dark') => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  allFoods: FoodItem[];
  customFoods: FoodItem[];
  addCustomFood: (food: Omit<FoodItem, 'id' | 'isCustom' | 'sourceNote'>) => FoodItem;
  deleteCustomFood: (id: string) => void;
  recentFoodIds: string[];
  markRecentFood: (id: string) => void;
  diaryEntries: DiaryEntry[];
  addDiaryEntry: (entry: Omit<DiaryEntry, 'id'>) => void;
  updateDiaryEntry: (id: string, patch: Partial<DiaryEntry>) => void;
  deleteDiaryEntry: (id: string) => void;
  duplicateDiaryDate: (fromDate: string, toDate: string) => number;
  savedMeals: SavedMeal[];
  addSavedMeal: (meal: Omit<SavedMeal, 'id'>) => void;
  deleteSavedMeal: (id: string) => void;
  workouts: WorkoutEntry[];
  addWorkout: (entry: Omit<WorkoutEntry, 'id'>) => void;
  deleteWorkout: (id: string) => void;
  weightLogs: WeightLogEntry[];
  addWeightLog: (entry: Omit<WeightLogEntry, 'id'>) => void;
  deleteWeightLog: (id: string) => void;
  measurements: MeasurementEntry[];
  addMeasurement: (entry: Omit<MeasurementEntry, 'id'>) => void;
  deleteMeasurement: (id: string) => void;
  searchHistory: string[];
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  exportAllDataJson: () => string;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    const saved = readLocal<string | null>(KEYS.theme, null);
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) return 'dark';
    return 'light';
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = readLocal<Partial<UserProfile> | null>(KEYS.profile, null);
    const safeSaved = saved && typeof saved === 'object' ? saved : {};
    return {
      ...DEFAULT_PROFILE,
      ...safeSaved,
      macroTargets: {
        ...DEFAULT_PROFILE.macroTargets,
        ...(safeSaved.macroTargets && typeof safeSaved.macroTargets === 'object' ? safeSaved.macroTargets : {}),
      },
    };
  });
  const [customFoods, setCustomFoods] = useState<FoodItem[]>(() => {
    const saved = readLocal<unknown>(KEYS.customFoods, []);
    const raw = Array.isArray(saved) ? (saved as FoodItem[]) : [];
    const seen = new Set<string>();
    return raw.filter((item) => {
      if (!item || typeof item.name !== 'string') return false;
      const key = `${item.name.trim().toLowerCase()}::${item.category}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });
  const [recentFoodIds, setRecentFoodIds] = useState<string[]>(() => {
    const raw = readLocal<unknown>(KEYS.recentFoods, []);
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  });
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() => {
    const raw = readLocal<unknown>(KEYS.diary, []);
    return Array.isArray(raw) ? (raw as DiaryEntry[]) : [];
  });
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>(() => {
    const raw = readLocal<unknown>(KEYS.savedMeals, []);
    return Array.isArray(raw) ? (raw as SavedMeal[]) : [];
  });
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>(() => {
    const raw = readLocal<unknown>(KEYS.workouts, []);
    return Array.isArray(raw) ? (raw as WorkoutEntry[]) : [];
  });
  const [weightLogs, setWeightLogs] = useState<WeightLogEntry[]>(() => {
    const saved = readLocal<unknown>(KEYS.weights, []);
    const raw = Array.isArray(saved) ? (saved as WeightLogEntry[]) : [];
    const byDate = new Map<string, WeightLogEntry>();
    for (const item of raw) {
      if (item && typeof item.date === 'string') byDate.set(item.date, item);
    }
    return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  });
  const [measurements, setMeasurements] = useState<MeasurementEntry[]>(() => {
    const saved = readLocal<unknown>(KEYS.measurements, []);
    const raw = Array.isArray(saved) ? (saved as MeasurementEntry[]) : [];
    const byDate = new Map<string, MeasurementEntry>();
    for (const item of raw) {
      if (item && typeof item.date === 'string') byDate.set(item.date, item);
    }
    return Array.from(byDate.values()).sort((a, b) => b.date.localeCompare(a.date));
  });
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    const raw = readLocal<unknown>(KEYS.searchHistory, []);
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Apply theme class to html element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Global keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Persist slices
  useEffect(() => writeLocal(KEYS.profile, profile), [profile]);
  useEffect(() => writeLocal(KEYS.customFoods, customFoods), [customFoods]);
  useEffect(() => writeLocal(KEYS.recentFoods, recentFoodIds), [recentFoodIds]);
  useEffect(() => writeLocal(KEYS.diary, diaryEntries), [diaryEntries]);
  useEffect(() => writeLocal(KEYS.savedMeals, savedMeals), [savedMeals]);
  useEffect(() => writeLocal(KEYS.workouts, workouts), [workouts]);
  useEffect(() => writeLocal(KEYS.weights, weightLogs), [weightLogs]);
  useEffect(() => writeLocal(KEYS.measurements, measurements), [measurements]);
  useEffect(() => writeLocal(KEYS.searchHistory, searchHistory), [searchHistory]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setTheme = useCallback((t: 'light' | 'dark') => setThemeState(t), []);
  const toggleTheme = useCallback(() => setThemeState((p) => (p === 'dark' ? 'light' : 'dark')), []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => ({
      ...prev,
      ...patch,
      macroTargets: patch.macroTargets ? { ...prev.macroTargets, ...patch.macroTargets } : prev.macroTargets,
    }));
  }, []);

  const allFoods = useMemo(() => [...customFoods, ...FOOD_DATABASE], [customFoods]);

  const addCustomFood = useCallback((food: Omit<FoodItem, 'id' | 'isCustom' | 'sourceNote'>): FoodItem => {
    const normalizedName = food.name.trim().toLowerCase();
    const created: FoodItem = {
      ...food,
      name: food.name.trim(),
      id: uid('cf'),
      isCustom: true,
      sourceNote: 'User-created custom food entry saved locally in your browser.',
    };
    setCustomFoods((prev) => [
      created,
      ...prev.filter(
        (item) => !(item.name.trim().toLowerCase() === normalizedName && item.category === food.category)
      ),
    ]);
    return created;
  }, []);

  const deleteCustomFood = useCallback((id: string) => {
    setCustomFoods((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const markRecentFood = useCallback((id: string) => {
    setRecentFoodIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 12));
  }, []);

  const addDiaryEntry = useCallback((entry: Omit<DiaryEntry, 'id'>) => {
    setDiaryEntries((prev) => [{ ...entry, id: uid('de') }, ...prev]);
  }, []);

  const updateDiaryEntry = useCallback((id: string, patch: Partial<DiaryEntry>) => {
    setDiaryEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }, []);

  const deleteDiaryEntry = useCallback((id: string) => {
    setDiaryEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const duplicateDiaryDate = useCallback(
    (fromDate: string, toDate: string): number => {
      if (!fromDate || !toDate || fromDate === toDate) return 0;
      const source = diaryEntries.filter((e) => e.date === fromDate);
      if (source.length === 0) return 0;
      const copied = source.map((e) => ({ ...e, id: uid('de'), date: toDate }));
      setDiaryEntries((prev) => [...copied, ...prev]);
      return copied.length;
    },
    [diaryEntries]
  );

  const addSavedMeal = useCallback((meal: Omit<SavedMeal, 'id'>) => {
    setSavedMeals((prev) => [{ ...meal, id: uid('sm') }, ...prev]);
  }, []);

  const deleteSavedMeal = useCallback((id: string) => {
    setSavedMeals((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addWorkout = useCallback((entry: Omit<WorkoutEntry, 'id'>) => {
    setWorkouts((prev) => [{ ...entry, id: uid('wk') }, ...prev]);
  }, []);

  const deleteWorkout = useCallback((id: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const addWeightLog = useCallback((entry: Omit<WeightLogEntry, 'id'>) => {
    setWeightLogs((prev) => {
      const next = [...prev.filter((w) => w.date !== entry.date), { ...entry, id: uid('wt') }];
      return next.sort((a, b) => a.date.localeCompare(b.date));
    });
  }, []);

  const deleteWeightLog = useCallback((id: string) => {
    setWeightLogs((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const addMeasurement = useCallback((entry: Omit<MeasurementEntry, 'id'>) => {
    setMeasurements((prev) => {
      const next = [...prev.filter((m) => m.date !== entry.date), { ...entry, id: uid('ms') }];
      return next.sort((a, b) => b.date.localeCompare(a.date));
    });
  }, []);

  const deleteMeasurement = useCallback((id: string) => {
    setMeasurements((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const addSearchHistory = useCallback((query: string) => {
    const q = query.trim();
    if (!q) return;
    setSearchHistory((prev) => [q, ...prev.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 8));
  }, []);

  const clearSearchHistory = useCallback(() => setSearchHistory([]), []);

  const exportAllDataJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'NutriCalc',
        profile,
        customFoods,
        diaryEntries,
        savedMeals,
        workouts,
        weightLogs,
        measurements,
      },
      null,
      2
    );
  }, [
    profile,
    customFoods,
    diaryEntries,
    savedMeals,
    workouts,
    weightLogs,
    measurements,
  ]);

  const resetAllData = useCallback(() => {
    Object.values(KEYS).forEach((k) => {
      if (k !== KEYS.theme) removeLocal(k);
    });
    removeLocal('nutricalc_water_today');
    setProfile(DEFAULT_PROFILE);
    setCustomFoods([]);
    setRecentFoodIds([]);
    setDiaryEntries([]);
    setSavedMeals([]);
    setWorkouts([]);
    setWeightLogs([]);
    setMeasurements([]);
    setSearchHistory([]);
    showToast('All local NutriCalc data has been cleared.', 'info');
  }, [showToast]);

  const value: AppContextValue = {
    theme,
    toggleTheme,
    setTheme,
    searchOpen,
    setSearchOpen,
    profile,
    updateProfile,
    allFoods,
    customFoods,
    addCustomFood,
    deleteCustomFood,
    recentFoodIds,
    markRecentFood,
    diaryEntries,
    addDiaryEntry,
    updateDiaryEntry,
    deleteDiaryEntry,
    duplicateDiaryDate,
    savedMeals,
    addSavedMeal,
    deleteSavedMeal,
    workouts,
    addWorkout,
    deleteWorkout,
    weightLogs,
    addWeightLog,
    deleteWeightLog,
    measurements,
    addMeasurement,
    deleteMeasurement,
    searchHistory,
    addSearchHistory,
    clearSearchHistory,
    toasts,
    showToast,
    dismissToast,
    exportAllDataJson,
    resetAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
