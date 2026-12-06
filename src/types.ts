// Data types for Hospital Diet Management System

export interface ScaleItem {
  name: string;
  weightGrams: number;
  unit?: string;
}

export interface RecipeIngredient {
  name: string;
  weightGrams: number;
}

export interface RecipeDish {
  id: string;
  name: string;
  ingredients: RecipeIngredient[];
}

export interface SpiceScaleItem {
  code: string;
  name: string;
  weightGrams: number;
}

export interface StockItem {
  id: number;
  category: string;
  code: string;
  name: string;
  sub_type: string;
  unit: string;
  monthly_qty: number;
  unit_price: number;
  issued_to_date: number;
}

export interface MealConfig {
  main?: string;
  extra?: string;
  drink?: string;
  veg_gedi?: string;
  veg_kola?: string;
}

export interface DayCategoryMenu {
  day_type: string; // V, D, E, F, M
  Breakfast: MealConfig;
  Lunch: MealConfig;
  Dinner: MealConfig;
}

export interface CommonExtraItem {
  name: string;
  unit: string;
}

export interface StaffCounts {
  dinner: number | ''; // රාත්‍රී
  lunch: number | '';  // දිවා
  breakfast: number | ''; // උදේ (දිවා + රාත්‍රී = උදේ)
}

export interface PatientCounts {
  no01: number | '';
  no04: number | '';
  no06: number | '';
  no08: number | '';
  s1: number | '';
  s2: number | '';
  s3: number | '';
  s4: number | '';
}

export interface SavedOrderRecord {
  id: string;
  date: string;
  dayNameEn: string;
  dayNameSi: string;
  savedAt: string;
  updatedAt: string;
  staffCounts: StaffCounts;
  patientCounts: PatientCounts;
  mentalCounts: PatientCounts;
  patientExtraQtys: Record<string, number>;
  mentalExtraQtys: Record<string, number>;
  dietTypes: {
    staff: string;
    normal: string;
    mental: string;
  };
  totalHeadcount: number;
  estimatedCost: number;
}
