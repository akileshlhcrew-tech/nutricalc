import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { ToastContainer } from './components/layout/ToastContainer';

import { HomePage } from './pages/HomePage';
import { CalculatorsDirectoryPage } from './pages/CalculatorsDirectoryPage';
import { CalorieCalculatorPage } from './pages/calculators/CalorieCalculatorPage';
import { BmiCalculatorPage } from './pages/calculators/BmiCalculatorPage';
import {
  AgeCalculatorPage,
  BmrCalculatorPage,
  BodyFatCalculatorPage,
  BodyMeasurementsPage,
  BsaPage,
  FfmiPage,
  HeightConverterPage,
  IdealWeightCalculatorPage,
  LeanBodyMassPage,
  RestingHeartRatePage,
  TdeeCalculatorPage,
  WeightConverterPage,
  WhrPage,
  WhtrPage,
} from './pages/calculators/HealthCalculators';
import {
  ExerciseCaloriePage,
  FiberCalculatorPage,
  FoodEnergyConverterPage,
  MacroCalculatorPage,
  MealCaloriePage,
  NutritionLabelPage,
  ProteinCalculatorPage,
  RecipeNutritionPage,
  ServingSizePage,
  WaterIntakePage,
} from './pages/calculators/NutritionCalculators';

import { FoodDatabasePage } from './pages/FoodDatabasePage';
import { FoodDiaryPage } from './pages/FoodDiaryPage';
import { DailyNutritionPage } from './pages/DailyNutritionPage';
import { FitnessPage } from './pages/FitnessPage';
import { ExerciseDetailPage, ExerciseLibraryPage } from './pages/ExerciseLibraryPage';
import { ScientificReferenceDetailPage, ScientificReferencesListPage } from './pages/ScientificReferencesPage';
import { WeightManagementPage } from './pages/WeightManagementPage';
import { ArticleDetailPage, ArticlesListPage } from './pages/ArticlesPage';
import { AboutPage, ContactPage, HealthDisclaimerPage } from './pages/LegalAndInfoPages';
import { AdvancedReportPage } from './pages/AdvancedReportPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function LegacyArticleRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? `/health-knowledge-center/${slug}` : '/health-knowledge-center'} replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9]">
            <Header />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/calculators" element={<CalculatorsDirectoryPage />} />

                {/* Primary & Health Calculators */}
                <Route path="/calorie-calculator" element={<CalorieCalculatorPage />} />
                <Route path="/bmi-calculator" element={<BmiCalculatorPage />} />
                <Route path="/bmr-calculator" element={<BmrCalculatorPage />} />
                <Route path="/tdee-calculator" element={<TdeeCalculatorPage />} />
                <Route path="/ideal-weight-calculator" element={<IdealWeightCalculatorPage />} />
                <Route path="/body-fat-calculator" element={<BodyFatCalculatorPage />} />
                <Route path="/lean-body-mass-calculator" element={<LeanBodyMassPage />} />
                <Route path="/waist-to-height-ratio-calculator" element={<WhtrPage />} />
                <Route path="/waist-to-hip-ratio-calculator" element={<WhrPage />} />
                <Route path="/body-surface-area-calculator" element={<BsaPage />} />
                <Route path="/weight-converter" element={<WeightConverterPage />} />
                <Route path="/height-converter" element={<HeightConverterPage />} />
                <Route path="/age-calculator" element={<AgeCalculatorPage />} />
                <Route path="/ffmi-calculator" element={<FfmiPage />} />
                <Route path="/resting-heart-rate" element={<RestingHeartRatePage />} />
                <Route path="/body-measurements" element={<BodyMeasurementsPage />} />

                {/* Nutrition Calculators */}
                <Route path="/macro-calculator" element={<MacroCalculatorPage />} />
                <Route path="/protein-calculator" element={<ProteinCalculatorPage />} />
                <Route path="/fiber-calculator" element={<FiberCalculatorPage />} />
                <Route path="/water-intake-calculator" element={<WaterIntakePage />} />
                <Route path="/food-energy-converter" element={<FoodEnergyConverterPage />} />
                <Route path="/exercise-calorie-calculator" element={<ExerciseCaloriePage />} />
                <Route path="/meal-calorie-calculator" element={<MealCaloriePage />} />
                <Route path="/nutrition-label-calculator" element={<NutritionLabelPage />} />
                <Route path="/serving-size-calculator" element={<ServingSizePage />} />
                <Route path="/recipe-nutrition-calculator" element={<RecipeNutritionPage />} />

                {/* Redirects from consolidated duplicate calculators */}
                <Route path="/healthy-weight-range-calculator" element={<Navigate to="/bmi-calculator" replace />} />
                <Route path="/daily-energy-needs-calculator" element={<Navigate to="/tdee-calculator" replace />} />
                <Route path="/calorie-deficit-calculator" element={<Navigate to="/calorie-calculator" replace />} />
                <Route path="/calorie-surplus-calculator" element={<Navigate to="/calorie-calculator" replace />} />
                <Route path="/carbohydrate-calculator" element={<Navigate to="/macro-calculator" replace />} />
                <Route path="/fat-calculator" element={<Navigate to="/macro-calculator" replace />} />

                {/* Nutrition, Fitness & Weight */}
                <Route path="/food-calorie-calculator" element={<FoodDatabasePage />} />
                <Route path="/food-diary" element={<FoodDiaryPage />} />
                <Route path="/daily-nutrition" element={<DailyNutritionPage />} />
                <Route path="/fitness" element={<FitnessPage />} />
                <Route path="/fitness-calculators" element={<Navigate to="/fitness" replace />} />
                <Route path="/exercise-library" element={<ExerciseLibraryPage />} />
                <Route path="/exercise-library/:slug" element={<ExerciseDetailPage />} />
                <Route path="/weight-loss-planner" element={<WeightManagementPage />} />
                <Route path="/advanced" element={<AdvancedReportPage />} />

                {/* Scientific References Center */}
                <Route path="/scientific-references" element={<ScientificReferencesListPage />} />
                <Route path="/scientific-references/:slug" element={<ScientificReferenceDetailPage />} />

                {/* Health Knowledge Center */}
                <Route path="/health-knowledge-center" element={<ArticlesListPage />} />
                <Route path="/health-knowledge-center/:slug" element={<ArticleDetailPage />} />
                <Route path="/health-articles" element={<Navigate to="/health-knowledge-center" replace />} />
                <Route path="/health-articles/:slug" element={<LegacyArticleRedirect />} />
                <Route path="/nutrition-guide" element={<Navigate to="/health-knowledge-center" replace />} />

                {/* Info & Disclaimer */}
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/health-disclaimer" element={<HealthDisclaimerPage />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <GlobalSearchModal />
            <ToastContainer />
          </div>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
