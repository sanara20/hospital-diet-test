import React, { useState, useMemo, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  Utensils,
  Settings,
  Calendar,
  Save,
  Printer,
  Plus,
  Trash2,
  Edit,
  X,
  ChefHat,
  UserCheck,
  Brain,
  Activity,
  FileText,
  Database,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Search,
  Coffee,
  Sun,
  Moon,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  History,
  Coins,
  ChevronRight,
  Eye,
  Info
} from 'lucide-react';

import {
  ScaleItem,
  RecipeDish,
  SpiceScaleItem,
  StockItem,
  DayCategoryMenu,
  CommonExtraItem,
  StaffCounts,
  PatientCounts,
  SavedOrderRecord
} from './types';

import {
  DEFAULT_STOCK_ITEMS,
  DEFAULT_EXTRA_ITEMS_LIST,
  DEFAULT_COMMON_EXTRA_ITEMS,
  DEFAULT_SPICES,
  DEFAULT_STAFF_SCALES,
  DEFAULT_NORMAL_PATIENT_SCALES,
  DEFAULT_NO01_SCALES,
  DEFAULT_NO06_SCALES,
  DEFAULT_NO08_SCALES,
  DEFAULT_MENTAL_PATIENT_SCALES,
  DEFAULT_CHILD_SCALES,
  DEFAULT_RECIPES,
  DEFAULT_ITEM_DISPLAY_ORDER,
  buildInitialMenuData
} from './defaultData';

import { AdminSettingsModal } from './components/AdminSettingsModal';
import { Form730aView, FormRow } from './components/Form730aView';
import { FormLayout } from './formLayout';

export default function App() {
  // --------------------------------------------------------------------------
  // Core State
  // --------------------------------------------------------------------------
  const [indentDate, setIndentDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Active Order Sheet Tab
  // 1. staff (සේවක), 2. normal (සාමාන්‍ය රෝගී), 3. mental (මානසික රෝගී), 4. consolidated (ඒකාබද්ධ)
  const [activeOrderTab, setActiveOrderTab] = useState<'staff' | 'normal' | 'mental' | 'consolidated'>('staff');

  // Stock Master
  const [stockList, setStockList] = useState<StockItem[]>(() => {
    const saved = localStorage.getItem('hospital_stock_list');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_STOCK_ITEMS;
  });

  // Common Extra Items for Patient Extra Sheet Popup
  const [commonExtraItems, setCommonExtraItems] = useState<CommonExtraItem[]>(() => {
    const saved = localStorage.getItem('hospital_common_extra_items');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_COMMON_EXTRA_ITEMS;
  });

  // Daily Menu Data (Monday - Sunday per category)
  const [menuData, setMenuData] = useState<Record<string, Record<string, DayCategoryMenu>>>(() => {
    const saved = localStorage.getItem('hospital_menu_data');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return buildInitialMenuData();
  });

  // Scales
  const [categoryScales, setCategoryScales] = useState<Record<string, { name: string; items: ScaleItem[] }>>(() => {
    const base: Record<string, { name: string; items: ScaleItem[] }> = {
      staff: { name: '👨‍🍳 සේවක (Staff)', items: DEFAULT_STAFF_SCALES },
      normal: { name: '🏥 No 04 (සාමාන්‍ය රෝගීන්)', items: DEFAULT_NORMAL_PATIENT_SCALES },
      no01: { name: '🥣 No 01 (දියර ආහාර)', items: DEFAULT_NO01_SCALES },
      no06: { name: '🥗 No 06 (දියවැඩියා රෝගීන්)', items: DEFAULT_NO06_SCALES },
      no08: { name: '🥩 No 08 (අධි ප්‍රෝටීන්)', items: DEFAULT_NO08_SCALES },
      mental: { name: '🧠 මානසික රෝගී (Mental)', items: DEFAULT_MENTAL_PATIENT_SCALES }
    };
    const saved = localStorage.getItem('hospital_category_scales');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...base, ...parsed };
      } catch (e) { /* ignore */ }
    }
    return base;
  });

  const [childScalesData, setChildScalesData] = useState(() => {
    const saved = localStorage.getItem('hospital_child_scales');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_CHILD_SCALES;
  });

  const [recipes, setRecipes] = useState<RecipeDish[]>(() => {
    const saved = localStorage.getItem('hospital_recipes');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_RECIPES;
  });

  const [spicesScales, setSpicesScales] = useState<SpiceScaleItem[]>(() => {
    const saved = localStorage.getItem('hospital_spices');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_SPICES;
  });

  // Item Display Order (Requirement 12.b: Custom ordering in Admin Settings)
  const [itemDisplayOrder, setItemDisplayOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem('hospital_item_display_order');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_ITEM_DISPLAY_ORDER;
  });

  // Health 730a form layout (which section/row each item appears in)
  const [formLayout, setFormLayout] = useState<FormLayout>(() => {
    const saved = localStorage.getItem('hospital_form_layout');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return {};
  });
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Headcounts - REQUIREMENT (5): Start empty on launch!
  const [staffCounts, setStaffCounts] = useState<StaffCounts>({
    dinner: '',
    lunch: '',
    breakfast: ''
  });

  const [patientCounts, setPatientCounts] = useState<PatientCounts>({
    no01: '',
    no04: '',
    no06: '',
    no08: '',
    s1: '',
    s2: '',
    s3: '',
    s4: ''
  });

  const [mentalCounts, setMentalCounts] = useState<PatientCounts>({
    no01: '',
    no04: '',
    no06: '',
    no08: '',
    s1: '',
    s2: '',
    s3: '',
    s4: ''
  });

  // Extra Sheet Quantities (Requirements 3 & 12.a)
  const [patientExtraQtys, setPatientExtraQtys] = useState<Record<string, number>>({});
  const [mentalExtraQtys, setMentalExtraQtys] = useState<Record<string, number>>({});

  // Saved Orders Database in localStorage
  const [savedOrders, setSavedOrders] = useState<Record<string, SavedOrderRecord>>(() => {
    const saved = localStorage.getItem('hospital_saved_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return {};
  });

  // Dirty / Unsaved state for current date order
  const [isOrderDirty, setIsOrderDirty] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Modals & Panels
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminActiveTab, setAdminActiveTab] = useState<'menu' | 'scales' | 'recipes' | 'spices' | 'stock' | 'common_extra' | 'item_order'>('menu');
  const [isSettingsDirty, setIsSettingsDirty] = useState(false);
  const [showSettingsDirtyAlert, setShowSettingsDirtyAlert] = useState(false);
  const [pendingSettingsAction, setPendingSettingsAction] = useState<(() => void) | null>(null);

  // Extra Sheet Modal state
  const [extraSheetModal, setExtraSheetModal] = useState<{
    open: boolean;
    category: 'normal' | 'mental';
    selectedStockItemToAdd: string;
    adhocQty: number | '';
  }>({
    open: false,
    category: 'normal',
    selectedStockItemToAdd: '',
    adhocQty: ''
  });

  // Unsaved Order Confirmation Modal (for Print / Clear / Date change)
  const [unsavedOrderPrompt, setUnsavedOrderPrompt] = useState<{
    open: boolean;
    title: string;
    description: string;
    onSaveAndProceed: () => void;
    onProceedWithoutSaving: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    onSaveAndProceed: () => {},
    onProceedWithoutSaving: () => {}
  });

  // Notification Banner
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Order History Drawer
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // --------------------------------------------------------------------------
  // Date and Weekday Calculations
  // --------------------------------------------------------------------------
  const dayOfWeekInfo = useMemo(() => {
    try {
      const d = new Date(indentDate + 'T00:00:00');
      const enDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const siDays = ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'];
      return {
        en: enDays[d.getDay()] || 'Monday',
        si: siDays[d.getDay()] || 'සඳුදා'
      };
    } catch {
      return { en: 'Monday', si: 'සඳුදා' };
    }
  }, [indentDate]);

  // Diet types for today from menu
  const dayDietTypes = useMemo(() => {
    const dayMenus = menuData[dayOfWeekInfo.en] || {};
    const staffType = dayMenus['සේවක (Staff)']?.day_type || 'V';
    const patientType = dayMenus['සාමාන්‍ය රෝගී (Normal Patient)']?.day_type || 'F';
    const mentalType = dayMenus['මානසික රෝගී (Mental Patient)']?.day_type || 'E';
    return { staff: staffType, normal: patientType, mental: mentalType };
  }, [menuData, dayOfWeekInfo]);

  // Load existing saved record when indentDate changes (Requirements 6 & 7)
  useEffect(() => {
    const existing = savedOrders[indentDate];
    if (existing) {
      setStaffCounts(existing.staffCounts);
      setPatientCounts(existing.patientCounts);
      setMentalCounts(existing.mentalCounts);
      setPatientExtraQtys(existing.patientExtraQtys || {});
      setMentalExtraQtys(existing.mentalExtraQtys || {});
      setIsOrderDirty(false);
      setLastSavedTime(existing.updatedAt || existing.savedAt);
      showToast(`📁 ${indentDate} දිනට සුරකින ලද ඇණවුම් දත්ත සොයාගන්නා ලදී (Loaded from storage).`, 'info');
    } else {
      // Empty fields for unsaved fresh date
      setStaffCounts({ dinner: '', lunch: '', breakfast: '' });
      setPatientCounts({ no01: '', no04: '', no06: '', no08: '', s1: '', s2: '', s3: '', s4: '' });
      setMentalCounts({ no01: '', no04: '', no06: '', no08: '', s1: '', s2: '', s3: '', s4: '' });
      setPatientExtraQtys({});
      setMentalExtraQtys({});
      setIsOrderDirty(false);
      setLastSavedTime(null);
    }
  }, [indentDate, savedOrders]);

  // Auto-sync storage for configuration
  useEffect(() => {
    localStorage.setItem('hospital_stock_list', JSON.stringify(stockList));
  }, [stockList]);

  useEffect(() => {
    localStorage.setItem('hospital_common_extra_items', JSON.stringify(commonExtraItems));
  }, [commonExtraItems]);

  useEffect(() => {
    localStorage.setItem('hospital_item_display_order', JSON.stringify(itemDisplayOrder));
  }, [itemDisplayOrder]);

  useEffect(() => {
    localStorage.setItem('hospital_form_layout', JSON.stringify(formLayout));
  }, [formLayout]);

  // Mark the page while the 730a view is open so only it is printed
  useEffect(() => {
    if (isFormOpen) document.body.setAttribute('data-print730', '1');
    else document.body.removeAttribute('data-print730');
    return () => document.body.removeAttribute('data-print730');
  }, [isFormOpen]);

  useEffect(() => {
    localStorage.setItem('hospital_menu_data', JSON.stringify(menuData));
  }, [menuData]);

  useEffect(() => {
    localStorage.setItem('hospital_category_scales', JSON.stringify(categoryScales));
  }, [categoryScales]);

  useEffect(() => {
    localStorage.setItem('hospital_child_scales', JSON.stringify(childScalesData));
  }, [childScalesData]);

  useEffect(() => {
    localStorage.setItem('hospital_recipes', JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    localStorage.setItem('hospital_spices', JSON.stringify(spicesScales));
  }, [spicesScales]);

  useEffect(() => {
    localStorage.setItem('hospital_saved_orders', JSON.stringify(savedOrders));
  }, [savedOrders]);

  // --------------------------------------------------------------------------
  // Headcount Handling
  // --------------------------------------------------------------------------
  // Staff order: රාත්‍රී, දිවා, උදේ (දිවා + රාත්‍රී = උදේ) - Requirement (1) & (9)
  const handleStaffCountChange = (field: 'dinner' | 'lunch' | 'breakfast', val: string) => {
    setIsOrderDirty(true);
    const num = val === '' ? '' : Math.max(0, parseInt(val, 10) || 0);

    setStaffCounts(prev => {
      const next = { ...prev, [field]: num };
      // Auto-compute breakfast = dinner + lunch if user edits dinner or lunch
      if (field === 'dinner' || field === 'lunch') {
        const d = typeof next.dinner === 'number' ? next.dinner : 0;
        const l = typeof next.lunch === 'number' ? next.lunch : 0;
        next.breakfast = d + l > 0 ? d + l : '';
      }
      return next;
    });
  };

  const handlePatientCountChange = (
    category: 'normal' | 'mental',
    field: keyof PatientCounts,
    val: string
  ) => {
    setIsOrderDirty(true);
    const num = val === '' ? '' : Math.max(0, parseInt(val, 10) || 0);
    const updater = category === 'normal' ? setPatientCounts : setMentalCounts;
    updater(prev => ({ ...prev, [field]: num }));
  };

  // Helper getters for numeric totals
  const numOrZero = (v: number | '') => (typeof v === 'number' ? v : 0);

  const staffNums = useMemo(() => ({
    dinner: numOrZero(staffCounts.dinner),
    lunch: numOrZero(staffCounts.lunch),
    breakfast: numOrZero(staffCounts.breakfast)
  }), [staffCounts]);

  const patientNums = useMemo(() => ({
    no01: numOrZero(patientCounts.no01),
    no04: numOrZero(patientCounts.no04),
    no06: numOrZero(patientCounts.no06),
    no08: numOrZero(patientCounts.no08),
    s1: numOrZero(patientCounts.s1),
    s2: numOrZero(patientCounts.s2),
    s3: numOrZero(patientCounts.s3),
    s4: numOrZero(patientCounts.s4),
    adultsTotal: numOrZero(patientCounts.no01) + numOrZero(patientCounts.no04) + numOrZero(patientCounts.no06) + numOrZero(patientCounts.no08),
    childrenTotal: numOrZero(patientCounts.s1) + numOrZero(patientCounts.s2) + numOrZero(patientCounts.s3) + numOrZero(patientCounts.s4),
    get grandTotal() { return this.adultsTotal + this.childrenTotal; }
  }), [patientCounts]);

  const mentalNums = useMemo(() => ({
    no01: numOrZero(mentalCounts.no01),
    no04: numOrZero(mentalCounts.no04),
    no06: numOrZero(mentalCounts.no06),
    no08: numOrZero(mentalCounts.no08),
    s1: numOrZero(mentalCounts.s1),
    s2: numOrZero(mentalCounts.s2),
    s3: numOrZero(mentalCounts.s3),
    s4: numOrZero(mentalCounts.s4),
    adultsTotal: numOrZero(mentalCounts.no01) + numOrZero(mentalCounts.no04) + numOrZero(mentalCounts.no06) + numOrZero(mentalCounts.no08),
    childrenTotal: numOrZero(mentalCounts.s1) + numOrZero(mentalCounts.s2) + numOrZero(mentalCounts.s3) + numOrZero(mentalCounts.s4),
    get grandTotal() { return this.adultsTotal + this.childrenTotal; }
  }), [mentalCounts]);

  // Overall headcounts
  const totalHeadcount = useMemo(() => {
    return staffNums.dinner + staffNums.lunch + patientNums.grandTotal + mentalNums.grandTotal;
  }, [staffNums, patientNums, mentalNums]);

  // Active extra item counts for badges
  const patientActiveExtraCount = useMemo(() => {
    return Object.values(patientExtraQtys).filter(q => q > 0).length;
  }, [patientExtraQtys]);

  const mentalActiveExtraCount = useMemo(() => {
    return Object.values(mentalExtraQtys).filter(q => q > 0).length;
  }, [mentalExtraQtys]);

  // --------------------------------------------------------------------------
  // ORDER CALCULATION ENGINE
  // Requirements (9, 10, 11, 12):
  // - Columns: රාත්‍රී (Night Qty), දිවා (Lunch Qty), මුළු ප්‍රමාණය (Total), ඒකකය (Unit)
  // - Breakfast as a separate section/list
  // - Extra items at the very end of Patient and Mental sheets
  // - Sequence ordered according to itemDisplayOrder
  // --------------------------------------------------------------------------

  // Helper to sort items by custom admin sequence
  const sortItemsBySequence = (items: Array<{ item: string; [key: string]: any }>) => {
    return [...items].sort((a, b) => {
      const idxA = itemDisplayOrder.findIndex(o => a.item.toLowerCase().includes(o.toLowerCase()) || o.toLowerCase().includes(a.item.toLowerCase()));
      const idxB = itemDisplayOrder.findIndex(o => b.item.toLowerCase().includes(o.toLowerCase()) || o.toLowerCase().includes(b.item.toLowerCase()));
      const posA = idxA === -1 ? 9999 : idxA;
      const posB = idxB === -1 ? 9999 : idxB;
      return posA - posB;
    });
  };

  // 1. STAFF ORDER CALCULATIONS
  const staffCalculations = useMemo(() => {
    // Night Qty based on staffNums.dinner
    // Lunch Qty based on staffNums.lunch
    // Breakfast Qty based on staffNums.breakfast
    const scales = categoryScales.staff?.items || [];
    const lunchDinnerItems: Array<{
      item: string;
      nightQty: number;
      lunchQty: number;
      totalQty: number;
      unit: string;
    }> = [];

    const breakfastItems: Array<{
      item: string;
      qty: number;
      unit: string;
    }> = [];

    scales.forEach(scale => {
      const unit = scale.name.includes('පොල්') ? 'ගෙඩි' : 'kg';

      if (scale.name.includes('තේ') || scale.name.includes('සීනි')) {
        // Breakfast items
        const totalGrams = scale.weightGrams * staffNums.breakfast;
        const qty = Number((totalGrams / 1000).toFixed(2));
        breakfastItems.push({ item: scale.name, qty, unit });
      } else {
        // Lunch and Dinner scale items
        const nightGrams = scale.weightGrams * staffNums.dinner;
        const lunchGrams = scale.weightGrams * staffNums.lunch;
        const nightQty = Number((nightGrams / 1000).toFixed(2));
        const lunchQty = Number((lunchGrams / 1000).toFixed(2));
        const totalQty = Number((nightQty + lunchQty).toFixed(2));

        lunchDinnerItems.push({
          item: scale.name,
          nightQty,
          lunchQty,
          totalQty,
          unit
        });
      }
    });

    // Add today's menu extra items or breakfast bread/rice if specified
    const currentMenu = menuData[dayOfWeekInfo.en]?.['සේවක (Staff)'];
    if (currentMenu?.Breakfast?.main) {
      // Add breakfast main (e.g. බත් / පාන්)
      const mainName = currentMenu.Breakfast.main;
      if (!breakfastItems.some(b => b.item.includes(mainName))) {
        const estQty = mainName === 'පාන්' ? Number(((staffNums.breakfast * 100) / 450).toFixed(1)) : Number(((staffNums.breakfast * 100) / 1000).toFixed(2));
        const u = mainName === 'පාන්' ? 'ගෙඩි' : 'kg';
        breakfastItems.unshift({ item: `ප්‍රධාන ආහාරය: ${mainName}`, qty: estQty, unit: u });
      }
    }

    if (currentMenu?.Breakfast?.extra && currentMenu.Breakfast.extra !== 'නැත') {
      breakfastItems.push({
        item: `අමතර: ${currentMenu.Breakfast.extra}`,
        qty: Number(((staffNums.breakfast * 25) / 1000).toFixed(2)),
        unit: 'kg'
      });
    }

    return {
      lunchDinner: sortItemsBySequence(lunchDinnerItems),
      breakfast: breakfastItems
    };
  }, [categoryScales, staffNums, menuData, dayOfWeekInfo, itemDisplayOrder]);

  // 2. NORMAL PATIENT CALCULATIONS (Adults + Paediatric S1-S4 merged, Extra items at end)
  const normalPatientCalculations = useMemo(() => {
    const scales = categoryScales.normal?.items || [];
    const lunchDinnerMap: Record<string, { nightQty: number; lunchQty: number; unit: string }> = {};
    const breakfastItems: Array<{ item: string; qty: number; unit: string }> = [];

    // Adult portions by diet category: No 04 (normal), No 01 (liquid), No 06 (diabetic), No 08 (high protein)
    const adultTiers: Array<{ count: number; items: ScaleItem[] }> = [
      { count: patientNums.no04, items: categoryScales.normal?.items || [] },
      { count: patientNums.no01, items: categoryScales.no01?.items || [] },
      { count: patientNums.no06, items: categoryScales.no06?.items || [] },
      { count: patientNums.no08, items: categoryScales.no08?.items || [] }
    ];

    adultTiers.forEach(tier => {
      if (tier.count <= 0) return;
      tier.items.forEach(scale => {
        const unit = scale.unit || (scale.name.includes('පොල්') ? 'ගෙඩි' : 'kg');

        if (scale.name.includes('තේ') || scale.name.includes('සීනි') || scale.name.includes('කිරි') || scale.name.includes('බාර්ලි') || scale.name.includes('සව්')) {
          const grams = scale.weightGrams * tier.count;
          const qty = Number((grams / 1000).toFixed(2));
          const ex = breakfastItems.find(b => b.item === scale.name);
          if (ex) {
            ex.qty = Number((ex.qty + qty).toFixed(2));
          } else {
            breakfastItems.push({ item: scale.name, qty, unit });
          }
        } else {
          const gramsOneMeal = scale.weightGrams * tier.count;
          const qtyOneMeal = Number((unit === 'ගෙඩි' ? (scale.weightGrams * tier.count) : (gramsOneMeal / 1000)).toFixed(2));

          if (lunchDinnerMap[scale.name]) {
            lunchDinnerMap[scale.name].nightQty = Number((lunchDinnerMap[scale.name].nightQty + qtyOneMeal).toFixed(2));
            lunchDinnerMap[scale.name].lunchQty = Number((lunchDinnerMap[scale.name].lunchQty + qtyOneMeal).toFixed(2));
          } else {
            lunchDinnerMap[scale.name] = {
              nightQty: qtyOneMeal,
              lunchQty: qtyOneMeal,
              unit
            };
          }
        }
      });
    });

    // Merge Paediatric S1-S4 child portions into Normal Patient sheet! (Requirement 2)
    (['s1', 's2', 's3', 's4'] as const).forEach(sKey => {
      const count = patientNums[sKey];
      if (count <= 0) return;

      const sItems: Array<{ name: string; weightGrams: number; unit?: string }> = childScalesData[`child_${sKey}` as keyof typeof childScalesData] || [];
      sItems.forEach((item: { name: string; weightGrams: number; unit?: string }) => {
        let val = 0;
        let u = item.unit || 'kg';

        if (u === 'g') {
          val = Number(((item.weightGrams * count) / 1000).toFixed(3));
          u = 'kg';
        } else if (u === 'මි.ලී.') {
          val = Number((item.weightGrams * count).toFixed(1));
          if (val >= 1000) { val = Number((val / 1000).toFixed(2)); u = 'Litre'; }
        } else {
          val = Number((item.weightGrams * count).toFixed(2));
        }

        // Split between breakfast and lunch/dinner
        if (item.name.includes('තේ') || item.name.includes('සීනි') || item.name.includes('කිරි') || item.name.includes('විස්කෝතු')) {
          const ex = breakfastItems.find(b => b.item === item.name);
          if (ex) {
            ex.qty = Number((ex.qty + val).toFixed(2));
          } else {
            breakfastItems.push({ item: item.name, qty: val, unit: u });
          }
        } else {
          // Regular meal items: split 50% night / 50% lunch
          const half = Number((val / 2).toFixed(2));
          if (lunchDinnerMap[item.name]) {
            lunchDinnerMap[item.name].nightQty = Number((lunchDinnerMap[item.name].nightQty + half).toFixed(2));
            lunchDinnerMap[item.name].lunchQty = Number((lunchDinnerMap[item.name].lunchQty + half).toFixed(2));
          } else {
            lunchDinnerMap[item.name] = {
              nightQty: half,
              lunchQty: half,
              unit: u
            };
          }
        }
      });
    });

    const lunchDinnerList = Object.entries(lunchDinnerMap).map(([item, data]) => ({
      item,
      nightQty: data.nightQty,
      lunchQty: data.lunchQty,
      totalQty: Number((data.nightQty + data.lunchQty).toFixed(2)),
      unit: data.unit
    }));

    // Extra Sheet items for Normal Patient (Requirements 3 & 12.a - Appear at end only if qty > 0)
    const extraItems: Array<{ item: string; qty: number; unit: string }> = [];
    Object.entries(patientExtraQtys).forEach(([exName, qty]) => {
      if (qty > 0) {
        const stockMatch = stockList.find(s => s.name === exName);
        const commonMatch = commonExtraItems.find(c => c.name === exName);
        const u = stockMatch?.unit || commonMatch?.unit || 'ඒකක';
        extraItems.push({ item: exName, qty, unit: u });
      }
    });

    return {
      lunchDinner: sortItemsBySequence(lunchDinnerList),
      breakfast: breakfastItems,
      extraItems
    };
  }, [categoryScales, patientNums, childScalesData, patientExtraQtys, stockList, commonExtraItems, itemDisplayOrder]);

  // 3. MENTAL PATIENT CALCULATIONS (Adults + Paediatric S1-S4 merged, Extra items at end)
  const mentalPatientCalculations = useMemo(() => {
    const scales = categoryScales.mental?.items || [];
    const lunchDinnerMap: Record<string, { nightQty: number; lunchQty: number; unit: string }> = {};
    const breakfastItems: Array<{ item: string; qty: number; unit: string }> = [];

    // Adult portions by diet category: No 04 (mental default), No 01 (liquid), No 06 (diabetic), No 08 (high protein)
    const adultTiers: Array<{ count: number; items: ScaleItem[] }> = [
      { count: mentalNums.no04, items: categoryScales.mental?.items || [] },
      { count: mentalNums.no01, items: categoryScales.no01?.items || [] },
      { count: mentalNums.no06, items: categoryScales.no06?.items || [] },
      { count: mentalNums.no08, items: categoryScales.no08?.items || [] }
    ];

    adultTiers.forEach(tier => {
      if (tier.count <= 0) return;
      tier.items.forEach(scale => {
        const unit = scale.unit || (scale.name.includes('පොල්') ? 'ගෙඩි' : 'kg');

        if (scale.name.includes('තේ') || scale.name.includes('සීනි') || scale.name.includes('කිරි') || scale.name.includes('බාර්ලි') || scale.name.includes('සව්')) {
          const grams = scale.weightGrams * tier.count;
          const qty = Number((grams / 1000).toFixed(2));
          const ex = breakfastItems.find(b => b.item === scale.name);
          if (ex) {
            ex.qty = Number((ex.qty + qty).toFixed(2));
          } else {
            breakfastItems.push({ item: scale.name, qty, unit });
          }
        } else {
          const gramsOneMeal = scale.weightGrams * tier.count;
          const qtyOneMeal = Number((unit === 'ගෙඩි' ? (scale.weightGrams * tier.count) : (gramsOneMeal / 1000)).toFixed(2));

          if (lunchDinnerMap[scale.name]) {
            lunchDinnerMap[scale.name].nightQty = Number((lunchDinnerMap[scale.name].nightQty + qtyOneMeal).toFixed(2));
            lunchDinnerMap[scale.name].lunchQty = Number((lunchDinnerMap[scale.name].lunchQty + qtyOneMeal).toFixed(2));
          } else {
            lunchDinnerMap[scale.name] = {
              nightQty: qtyOneMeal,
              lunchQty: qtyOneMeal,
              unit
            };
          }
        }
      });
    });

    // Merge mental child portions if any
    (['s1', 's2', 's3', 's4'] as const).forEach(sKey => {
      const count = mentalNums[sKey];
      if (count <= 0) return;

      const sItems: Array<{ name: string; weightGrams: number; unit?: string }> = childScalesData[`child_${sKey}` as keyof typeof childScalesData] || [];
      sItems.forEach((item: { name: string; weightGrams: number; unit?: string }) => {
        let val = 0;
        let u = item.unit || 'kg';

        if (u === 'g') {
          val = Number(((item.weightGrams * count) / 1000).toFixed(3));
          u = 'kg';
        } else if (u === 'මි.ලී.') {
          val = Number((item.weightGrams * count).toFixed(1));
          if (val >= 1000) { val = Number((val / 1000).toFixed(2)); u = 'Litre'; }
        } else {
          val = Number((item.weightGrams * count).toFixed(2));
        }

        if (item.name.includes('තේ') || item.name.includes('සීනි') || item.name.includes('කිරි') || item.name.includes('විස්කෝතු')) {
          const ex = breakfastItems.find(b => b.item === item.name);
          if (ex) {
            ex.qty = Number((ex.qty + val).toFixed(2));
          } else {
            breakfastItems.push({ item: item.name, qty: val, unit: u });
          }
        } else {
          const half = Number((val / 2).toFixed(2));
          if (lunchDinnerMap[item.name]) {
            lunchDinnerMap[item.name].nightQty = Number((lunchDinnerMap[item.name].nightQty + half).toFixed(2));
            lunchDinnerMap[item.name].lunchQty = Number((lunchDinnerMap[item.name].lunchQty + half).toFixed(2));
          } else {
            lunchDinnerMap[item.name] = {
              nightQty: half,
              lunchQty: half,
              unit: u
            };
          }
        }
      });
    });

    const lunchDinnerList = Object.entries(lunchDinnerMap).map(([item, data]) => ({
      item,
      nightQty: data.nightQty,
      lunchQty: data.lunchQty,
      totalQty: Number((data.nightQty + data.lunchQty).toFixed(2)),
      unit: data.unit
    }));

    // Extra Sheet items for Mental Patient
    const extraItems: Array<{ item: string; qty: number; unit: string }> = [];
    Object.entries(mentalExtraQtys).forEach(([exName, qty]) => {
      if (qty > 0) {
        const stockMatch = stockList.find(s => s.name === exName);
        const commonMatch = commonExtraItems.find(c => c.name === exName);
        const u = stockMatch?.unit || commonMatch?.unit || 'ඒකක';
        extraItems.push({ item: exName, qty, unit: u });
      }
    });

    return {
      lunchDinner: sortItemsBySequence(lunchDinnerList),
      breakfast: breakfastItems,
      extraItems
    };
  }, [categoryScales, mentalNums, childScalesData, mentalExtraQtys, stockList, commonExtraItems, itemDisplayOrder]);

  // 4. CONSOLIDATED TOTALS (Combined for kitchen master summary)
  const consolidatedCalculations = useMemo(() => {
    const combinedMap: Record<string, { totalQty: number; unit: string; isExtra?: boolean }> = {};

    // Combine staff
    staffCalculations.lunchDinner.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit };
      combinedMap[i.item].totalQty += i.totalQty;
    });
    staffCalculations.breakfast.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit };
      combinedMap[i.item].totalQty += i.qty;
    });

    // Combine normal patient
    normalPatientCalculations.lunchDinner.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit };
      combinedMap[i.item].totalQty += i.totalQty;
    });
    normalPatientCalculations.breakfast.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit };
      combinedMap[i.item].totalQty += i.qty;
    });
    normalPatientCalculations.extraItems.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit, isExtra: true };
      combinedMap[i.item].totalQty += i.qty;
    });

    // Combine mental patient
    mentalPatientCalculations.lunchDinner.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit };
      combinedMap[i.item].totalQty += i.totalQty;
    });
    mentalPatientCalculations.breakfast.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit };
      combinedMap[i.item].totalQty += i.qty;
    });
    mentalPatientCalculations.extraItems.forEach(i => {
      if (!combinedMap[i.item]) combinedMap[i.item] = { totalQty: 0, unit: i.unit, isExtra: true };
      combinedMap[i.item].totalQty += i.qty;
    });

    const list = Object.entries(combinedMap).map(([item, data]) => ({
      item,
      totalQty: Number(data.totalQty.toFixed(2)),
      unit: data.unit,
      isExtra: data.isExtra
    }));

    return sortItemsBySequence(list);
  }, [staffCalculations, normalPatientCalculations, mentalPatientCalculations, itemDisplayOrder]);

  // Rows and header lines for the Health 730a view of the active sheet
  const form730Data = useMemo(() => {
    const calc: any =
      activeOrderTab === 'normal' ? normalPatientCalculations :
      activeOrderTab === 'mental' ? mentalPatientCalculations :
      staffCalculations;
    const map = new Map<string, FormRow>();
    const get = (item: string, unit: string) => {
      let r = map.get(item);
      if (!r) {
        r = { item, unit, night: 0, day: 0, breakfast: 0, extra: 0 };
        map.set(item, r);
      }
      return r;
    };
    (calc.lunchDinner || []).forEach((x: any) => {
      const r = get(x.item, x.unit); r.night += x.nightQty; r.day += x.lunchQty;
    });
    (calc.breakfast || []).forEach((x: any) => { get(x.item, x.unit).breakfast += x.qty; });
    (calc.extraItems || []).forEach((x: any) => { get(x.item, x.unit).extra += x.qty; });

    let title = 'සේවක (Servants)';
    let headerLines: string[] = [`රාත්‍රී: ${staffNums.dinner}`, `දිවා: ${staffNums.lunch}`, `උදේ: ${staffNums.breakfast}`];
    if (activeOrderTab === 'normal' || activeOrderTab === 'mental') {
      const n = activeOrderTab === 'normal' ? patientNums : mentalNums;
      title = activeOrderTab === 'normal' ? 'සාමාන්‍ය රෝගී (Patients)' : 'මානසික රෝගී (Mental Patients)';
      headerLines = [`01: ${n.no01}`, `04: ${n.no04}`, `06: ${n.no06}`, `08: ${n.no08}`, `S1: ${n.s1}`, `S2: ${n.s2}`, `S3: ${n.s3}`, `S4: ${n.s4}`];
    }
    return { rows: Array.from(map.values()), title, headerLines };
  }, [activeOrderTab, staffCalculations, normalPatientCalculations, mentalPatientCalculations, staffNums, patientNums, mentalNums]);

  // Estimated Cost Calculation from Stock Prices
  const totalEstimatedCost = useMemo(() => {
    let cost = 0;
    consolidatedCalculations.forEach(row => {
      const stock = stockList.find(s => s.name.toLowerCase().includes(row.item.split(' ')[0].toLowerCase()) || row.item.toLowerCase().includes(s.name.split(' ')[0].toLowerCase()));
      if (stock) {
        cost += row.totalQty * stock.unit_price;
      }
    });
    return Math.round(cost);
  }, [consolidatedCalculations, stockList]);

  // --------------------------------------------------------------------------
  // SAVE, CLEAR & PRINT ACTIONS (Requirements 4, 6, 7)
  // --------------------------------------------------------------------------
  const executeSaveOrder = () => {
    const isOverwrite = !!savedOrders[indentDate];
    const nowIso = new Date().toLocaleString('si-LK');

    const newRecord: SavedOrderRecord = {
      id: `ord_${indentDate}`,
      date: indentDate,
      dayNameEn: dayOfWeekInfo.en,
      dayNameSi: dayOfWeekInfo.si,
      savedAt: savedOrders[indentDate]?.savedAt || nowIso,
      updatedAt: nowIso,
      staffCounts,
      patientCounts,
      mentalCounts,
      patientExtraQtys,
      mentalExtraQtys,
      dietTypes: {
        staff: dayDietTypes.staff,
        normal: dayDietTypes.normal,
        mental: dayDietTypes.mental
      },
      totalHeadcount,
      estimatedCost: totalEstimatedCost
    };

    setSavedOrders(prev => ({
      ...prev,
      [indentDate]: newRecord
    }));

    // Update Stock Ledger issued_to_date
    setStockList(prev => prev.map(stock => {
      const match = consolidatedCalculations.find(c => c.item.includes(stock.name.split(' ')[0]));
      if (match) {
        return {
          ...stock,
          issued_to_date: Number((stock.issued_to_date + match.totalQty).toFixed(2))
        };
      }
      return stock;
    }));

    setIsOrderDirty(false);
    setLastSavedTime(nowIso);

    if (isOverwrite) {
      showToast(`✅ [${indentDate}] දිනට අදාළ දත්ත සාර්ථකව Overwrite කර යාවත්කාලීන කරන ලදී!`, 'success');
    } else {
      showToast(`✅ [${indentDate}] දිනට අදාළ ඇණවුම සාර්ථකව දත්ත ගබඩාවට සුරකින ලදී!`, 'success');
    }
  };

  const handleSaveOrderButton = () => {
    executeSaveOrder();
  };

  // Requirement (4): Clear button per sheet
  const handleClearSheet = (sheet: 'staff' | 'normal' | 'mental') => {
    if (sheet === 'staff') {
      setStaffCounts({ dinner: '', lunch: '', breakfast: '' });
      setIsOrderDirty(true);
      showToast('🧹 සේවක සංඛ්‍යාවන් හිස් කරන ලදී.', 'info');
    } else if (sheet === 'normal') {
      setPatientCounts({ no01: '', no04: '', no06: '', no08: '', s1: '', s2: '', s3: '', s4: '' });
      setPatientExtraQtys({});
      setIsOrderDirty(true);
      showToast('🧹 සාමාන්‍ය රෝගී සංඛ්‍යාවන් සහ Extra Sheet හිස් කරන ලදී.', 'info');
    } else if (sheet === 'mental') {
      setMentalCounts({ no01: '', no04: '', no06: '', no08: '', s1: '', s2: '', s3: '', s4: '' });
      setMentalExtraQtys({});
      setIsOrderDirty(true);
      showToast('🧹 මානසික රෝගී සංඛ්‍යාවන් සහ Extra Sheet හිස් කරන ලදී.', 'info');
    }
  };

  // Requirement (4 & 6): Print with Unsaved Check
  const handlePrintClick = () => {
    if (isOrderDirty || !savedOrders[indentDate]) {
      setUnsavedOrderPrompt({
        open: true,
        title: '⚠️ ඇණවුම තවමත් සුරැකී නැත (Unsaved Order)',
        description: `ඔබ ${indentDate} දිනට අදාළ ඇණවුමේ පුද්ගල සංඛ්‍යාවන් හෝ වෙනස්කම් තවමත් Save කර නැත. වියදම් වාර්තා, තොග ලෙජරය සහ පසු විපරම් සඳහා දත්ත මතකයේ ගබඩා වීම අත්‍යාවශ්‍ය වේ. Print කිරීමට පෙර Save කිරීමට අවශ්‍යද?`,
        onSaveAndProceed: () => {
          executeSaveOrder();
          setUnsavedOrderPrompt(p => ({ ...p, open: false }));
          setTimeout(() => window.print(), 300);
        },
        onProceedWithoutSaving: () => {
          setUnsavedOrderPrompt(p => ({ ...p, open: false }));
          window.print();
        }
      });
    } else {
      window.print();
    }
  };

  // Requirement (8): Admin Settings Unsaved Changes Alert
  const handleCloseAdminWithCheck = () => {
    if (isSettingsDirty) {
      setShowSettingsDirtyAlert(true);
      setPendingSettingsAction(() => () => {
        setIsAdminOpen(false);
        setIsSettingsDirty(false);
      });
    } else {
      setIsAdminOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30">

      {/* =========================================================================
          TOP APP HEADER
      ========================================================================= */}
      <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <Utensils className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                රෝහල් ආහාර පාලන පද්ධතිය
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
                Government Hospital Edition
              </span>
            </div>
            <p className="text-xs text-slate-400">
              සේවක, සාමාන්‍ය රෝගී, මානසික රෝගී ඇණවුම් පත්‍රිකා සහ ආහාර පරිමාණ කළමනාකරණය
            </p>
          </div>
        </div>

        {/* Global Header Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Status Indicator */}
          {isOrderDirty ? (
            <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-bold">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span>සුරැකී නැත (Unsaved)</span>
            </span>
          ) : lastSavedTime ? (
            <span className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>සුරකින ලදී ({lastSavedTime.split(',')[1] || lastSavedTime})</span>
            </span>
          ) : null}

          {/* History Button */}
          <button
            onClick={() => setIsHistoryOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
            title="පැරණි ඇණවුම් ඉතිහාසය සහ වියදම් වාර්තා"
          >
            <History className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden sm:inline">ඉතිහාසය (History)</span>
          </button>

          {/* Global Save Button */}
          <button
            onClick={handleSaveOrderButton}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow ${
              isOrderDirty
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 ring-2 ring-emerald-400/50'
                : 'bg-emerald-700 hover:bg-emerald-600 text-white'
            }`}
          >
            <Save className="h-3.5 w-3.5" />
            <span>සුරකින්න (Save)</span>
          </button>

          {/* Admin Settings Button */}
          <button
            onClick={() => setIsAdminOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin Settings</span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div className={`border-b px-6 py-2.5 text-xs font-semibold flex items-center justify-between transition-all ${
          toastMessage.type === 'success'
            ? 'bg-emerald-950 border-emerald-500/40 text-emerald-300'
            : toastMessage.type === 'warning'
            ? 'bg-amber-950 border-amber-500/40 text-amber-300'
            : 'bg-blue-950 border-blue-500/40 text-blue-300'
        }`}>
          <div className="flex items-center gap-2">
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            )}
            <span>{toastMessage.text}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="opacity-70 hover:opacity-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* =========================================================================
          MAIN APPLICATION CONTENT
      ========================================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-5">

        {/* 1. Date Selector & Shift Overview Bar (Requirements 9 & 10) */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-400" />
              <label className="text-xs font-bold text-slate-300">දිනය (Date):</label>
              <input
                type="date"
                value={indentDate}
                onChange={(e) => {
                  if (isOrderDirty) {
                    const targetDate = e.target.value;
                    setUnsavedOrderPrompt({
                      open: true,
                      title: '⚠️ වෙනස්කම් සුරැකී නැත (Unsaved Order)',
                      description: `${indentDate} දිනට අදාළ දත්ත තවමත් Save කර නැත. වෙනත් දිනයකට මාරුවීමට පෙර Save කිරීමට අවශ්‍යද?`,
                      onSaveAndProceed: () => {
                        executeSaveOrder();
                        setUnsavedOrderPrompt(p => ({ ...p, open: false }));
                        setIndentDate(targetDate);
                      },
                      onProceedWithoutSaving: () => {
                        setUnsavedOrderPrompt(p => ({ ...p, open: false }));
                        setIndentDate(targetDate);
                      }
                    });
                  } else {
                    setIndentDate(e.target.value);
                  }
                }}
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-mono font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700">
                {dayOfWeekInfo.si} ({dayOfWeekInfo.en})
              </span>
              {savedOrders[indentDate] && (
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono">
                  💾 පෙර සුරකින ලදි
                </span>
              )}
            </div>
          </div>

          {/* Auto-selected Diet Types badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 text-[11px] font-medium mr-1">අද මෙනු වර්ග (Diet Types):</span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold">
              සේවක: <strong>{dayDietTypes.staff}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300 font-semibold">
              රෝගී: <strong>{dayDietTypes.normal}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 font-semibold">
              මානසික: <strong>{dayDietTypes.mental}</strong>
            </span>
          </div>
        </section>

        {/* 2. ORDER SHEET TABS - Requirement (1): 3 Primary Sheets (No Child Sheet) */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 print:hidden">
            <div className="flex items-center gap-2 overflow-x-auto max-w-full">
              <button
                onClick={() => setActiveOrderTab('staff')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap ${
                  activeOrderTab === 'staff'
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 ring-1 ring-emerald-400'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <ChefHat className="h-4 w-4" />
                <span>1. සේවක ඇණවුම් පත්‍රිකාව (Staff Sheet)</span>
                {staffNums.dinner + staffNums.lunch > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-slate-950/40 text-[10px]">
                    {staffNums.dinner + staffNums.lunch}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveOrderTab('normal')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap ${
                  activeOrderTab === 'normal'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-1 ring-blue-400'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <UserCheck className="h-4 w-4" />
                <span>2. සාමාන්‍ය රෝගී ඇණවුම් පත්‍රිකාව (Normal Patient)</span>
                {patientNums.grandTotal > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-slate-950/40 text-[10px]">
                    {patientNums.grandTotal}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveOrderTab('mental')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap ${
                  activeOrderTab === 'mental'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20 ring-1 ring-purple-400'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Brain className="h-4 w-4" />
                <span>3. මානසික රෝගී ඇණවුම් පත්‍රිකාව (Mental Patient)</span>
                {mentalNums.grandTotal > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-slate-950/40 text-[10px]">
                    {mentalNums.grandTotal}
                  </span>
                )}
              </button>

              {activeOrderTab !== 'consolidated' && (
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20"
                  title="Health 730a පත්‍රයේ පිළිවෙලට පෙන්වන්න"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>📄 730a පෙනුම</span>
                </button>
              )}

              <button
                onClick={() => setActiveOrderTab('consolidated')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap ${
                  activeOrderTab === 'consolidated'
                    ? 'bg-slate-700 text-white ring-1 ring-slate-500'
                    : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>📋 ඒකාබද්ධ සාරාංශය (Consolidated)</span>
              </button>
            </div>

            {/* Total Heads Overview */}
            <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-slate-300 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
              <span className="text-slate-500">මුළු ආහාර ගන්නා සංඛ්‍යාව:</span>
              <strong className="text-emerald-400 text-sm font-bold">{totalHeadcount}</strong>
              <span className="text-slate-500">දෙනෙකි</span>
            </div>
          </div>

          {/* =========================================================================
              PRINT-ONLY OFFICIAL HEADER (Government Hospital Standard)
          ========================================================================= */}
          <div className="hidden print:block mb-4 border-b-2 border-black pb-3 text-black">
            <div className="text-center">
              <h2 className="text-lg font-bold uppercase tracking-wide">දිස්ත්‍රික් මහ රෝහල - මුළුතැන්ගෙයි ආහාර ඇණවුම් පත්‍රිකාව</h2>
              <p className="text-xs font-semibold">Hospital Diet Requisition &amp; Kitchen Issue Slip</p>
              <div className="flex justify-between items-center text-xs mt-2 border-t border-dotted border-black pt-1">
                <span>දිනය: <strong>{indentDate} ({dayOfWeekInfo.si})</strong></span>
                <span>
                  අංශය: <strong>
                    {activeOrderTab === 'staff' ? 'සේවක අංශය (Staff)' : activeOrderTab === 'normal' ? 'සාමාන්‍ය රෝගී අංශය (Normal Patients)' : activeOrderTab === 'mental' ? 'මානසික රෝගී අංශය (Mental Patients)' : 'ඒකාබද්ධ මුළු ඇණවුම'}
                  </strong>
                </span>
                <span>Diet Type: <strong>{dayDietTypes[activeOrderTab === 'mental' ? 'mental' : activeOrderTab === 'normal' ? 'normal' : 'staff']}</strong></span>
              </div>
            </div>
          </div>

          {/* =========================================================================
              SHEET 1: සේවක ඇණවුම් පත්‍රිකාව (STAFF ORDER SHEET)
          ========================================================================= */}
          {activeOrderTab === 'staff' && (
            <div className="space-y-4">
              
              {/* HEADCOUNT INPUT SECTION AT TOP - Requirement (1): Order: රාත්‍රී, දිවා, උදේ (දිවා+රාත්‍රී=උදේ) */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400"></div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      <ChefHat className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <span>සේවක පුද්ගල සංඛ්‍යාවන් (Staff Headcounts)</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono">
                          පිටුව 67 පරිමාණය
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        රාත්‍රී, දිවා සහ උදේ වේල් සඳහා සේවක සංඛ්‍යාවන් (දිවා + රාත්‍රී = උදේ ස්වයංක්‍රීයව ගණනය වේ)
                      </p>
                    </div>
                  </div>

                  {/* Sheet Action Buttons: CLEAR & PRINT - Requirement (4) */}
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={() => handleClearSheet('staff')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear (හිස් කරන්න)</span>
                    </button>
                    <button
                      onClick={handlePrintClick}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 transition shadow"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print (මුද්‍රණය කරන්න)</span>
                    </button>
                  </div>
                </div>

                {/* Requirement (1) & (9): 3 Inputs in Exact Sequence: රාත්‍රී -> දිවා -> උදේ */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  
                  {/* 1. රාත්‍රී (Dinner/Night) */}
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Moon className="h-4 w-4 text-indigo-400" />
                        <span>1. රාත්‍රී සේවක සංඛ්‍යාව (Night)</span>
                      </span>
                      <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/30 font-semibold">
                        අද හවස ඇණවුම
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">භාරගැනීම: අද හවස</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={staffCounts.dinner}
                        onChange={(e) => handleStaffCountChange('dinner', e.target.value)}
                        className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-center font-mono font-bold text-emerald-400 text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* 2. දිවා (Lunch/Day) */}
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                        <Sun className="h-4 w-4 text-amber-400" />
                        <span>2. දිවා සේවක සංඛ්‍යාව (Day)</span>
                      </span>
                      <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30 font-semibold">
                        හෙට දවල් ඇණවුම
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400">භාරගැනීම: හෙට උදේ</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={staffCounts.lunch}
                        onChange={(e) => handleStaffCountChange('lunch', e.target.value)}
                        className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-center font-mono font-bold text-emerald-400 text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* 3. උදේ (Breakfast/Morning) - Auto: (දිවා + රාත්‍රී = උදේ) */}
                  <div className="bg-emerald-950/30 p-3.5 rounded-xl border border-emerald-500/30 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                        <Coffee className="h-4 w-4 text-emerald-400" />
                        <span>3. උදේ සේවක සංඛ්‍යාව (Morning)</span>
                      </span>
                      <span className="text-[10px] text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/40 font-semibold">
                        හෙට උදේ ඇණවුම
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-emerald-400/80">
                        භාරගැනීම: අද හවස (දිවා + රාත්‍රී = උදේ)
                      </span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={staffCounts.breakfast}
                        onChange={(e) => handleStaffCountChange('breakfast', e.target.value)}
                        className="w-20 bg-slate-900 border border-emerald-500/60 rounded-lg px-2.5 py-1 text-center font-mono font-bold text-emerald-300 text-sm focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>

                </div>

                {/* Requirement (9): Shift Timing Schedule Notice */}
                <div className="mt-3 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Info className="h-3.5 w-3.5 text-emerald-400" />
                    <span><strong>භාරගැනීමේ පිළිවෙල:</strong> අද රාත්‍රී සහ හෙට උදේ ඇණවුම <strong>අද හවස</strong> භාර ගැනෙන අතර, හෙට දවල් අවශ්‍ය ප්‍රමාණය <strong>හෙට උදේ</strong> භාර ගැනේ.</span>
                  </div>
                  <div className="text-slate-300 font-mono">
                    මුළු සේවක වේල්: <strong>{staffNums.dinner + staffNums.lunch}</strong>
                  </div>
                </div>
              </div>

              {/* Requirement (11): TABLE 1 - රාත්‍රී සහ දිවා COLUMNS SIDE-BY-SIDE */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                    <span>දිවා සහ රාත්‍රී ආහාර සඳහා අවශ්‍ය ද්‍රව්‍යයන් (Lunch &amp; Dinner Requisition)</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    රාත්‍රී: {staffNums.dinner} | දිවා: {staffNums.lunch}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                      <tr>
                        <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                        <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය (Item Name)</th>
                        <th className="px-4 py-2.5 text-right text-indigo-400">රාත්‍රී ප්‍රමාණය (Night)</th>
                        <th className="px-4 py-2.5 text-right text-amber-400">දිවා ප්‍රමාණය (Lunch)</th>
                        <th className="px-4 py-2.5 text-right text-emerald-400">මුළු ප්‍රමාණය (Total)</th>
                        <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {staffCalculations.lunchDinner.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50 transition">
                          <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                          <td className="px-4 py-2 font-semibold text-slate-200">{row.item}</td>
                          <td className="px-4 py-2 text-right font-mono text-indigo-300 font-bold">{row.nightQty}</td>
                          <td className="px-4 py-2 text-right font-mono text-amber-300 font-bold">{row.lunchQty}</td>
                          <td className="px-4 py-2 text-right font-mono text-emerald-400 font-bold text-sm">{row.totalQty}</td>
                          <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Requirement (11): TABLE 2 - උදෑසන ආහාරය සඳහා අවශ්‍ය ද්‍රව්‍යයන් (BREAKFAST SEPARATE LIST) */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <Coffee className="h-4 w-4 text-emerald-400" />
                    <span>🌅 උදෑසන ආහාරය සඳහා අවශ්‍ය ද්‍රව්‍යයන් (Breakfast Requirements - භාරගැනීම: අද හවස)</span>
                  </h3>
                  <span className="text-[11px] text-emerald-400 font-mono font-bold">
                    උදේ සේවක සංඛ්‍යාව: {staffNums.breakfast}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                      <tr>
                        <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                        <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය (Item Name)</th>
                        <th className="px-4 py-2.5 text-right text-emerald-400">අවශ්‍ය ප්‍රමාණය (Required Qty)</th>
                        <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {staffCalculations.breakfast.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50 transition">
                          <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                          <td className="px-4 py-2 font-semibold text-slate-200">{row.item}</td>
                          <td className="px-4 py-2 text-right font-mono text-emerald-400 font-bold text-sm">{row.qty}</td>
                          <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* =========================================================================
              SHEET 2: සාමාන්‍ය රෝගී ඇණවුම් පත්‍රිකාව (NORMAL PATIENT ORDER SHEET)
          ========================================================================= */}
          {activeOrderTab === 'normal' && (
            <div className="space-y-4">

              {/* HEADCOUNT INPUT SECTION AT TOP - Requirement (1 & 2): Adult Diets + Child S1-S4 merged directly! */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-400"></div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      <UserCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <span>සාමාන්‍ය රෝගී සංඛ්‍යාවන් (Normal Patient Headcounts)</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-mono">
                          වැඩිහිටි {patientNums.adultsTotal} + ළමා {patientNums.childrenTotal} = {patientNums.grandTotal}
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        වැඩිහිටි (No 01, 04, 06, 08) සහ ළමා (S1, S2, S3, S4) සංඛ්‍යාවන් ඇතුළත් කරන්න
                      </p>
                    </div>
                  </div>

                  {/* Actions: EXTRA SHEET, CLEAR & PRINT - Requirements (3 & 4) */}
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={() => setExtraSheetModal({ open: true, category: 'normal', selectedStockItemToAdd: '', adhocQty: '' })}
                      className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 text-xs font-bold flex items-center gap-1.5 transition shadow"
                    >
                      <FileText className="h-3.5 w-3.5 text-blue-400" />
                      <span>Extra Sheet</span>
                      {patientActiveExtraCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-blue-500 text-slate-950 text-[10px] font-bold">
                          {patientActiveExtraCount}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => handleClearSheet('normal')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                    <button
                      onClick={handlePrintClick}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                {/* Headcount Inputs Grid: Adult and Child side by side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  
                  {/* Adult Diets: No 01, No 04, No 06, No 08 */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">
                        1. වැඩිහිටි ආහාර (Adult Diets)
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        එකතුව: {patientNums.adultsTotal}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['no01', 'no04', 'no06', 'no08'] as const).map(k => {
                        const labels: Record<string, string> = {
                          no01: 'No 01 (දියර ආහාර)',
                          no04: 'No 04 (සාමාන්‍ය රෝගීන්)',
                          no06: 'No 06 (දියවැඩියා රෝගීන්)',
                          no08: 'No 08 (අධි ප්‍රෝටීන්)'
                        };
                        return (
                          <div key={k} className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex flex-col justify-between">
                            <span className="text-[10px] text-slate-300 mb-1 truncate">{labels[k]}</span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={patientCounts[k]}
                              onChange={(e) => handlePatientCountChange('normal', k, e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-center font-mono font-bold text-blue-400 text-xs focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Paediatric Diets: S1, S2, S3, S4 - Requirement (2): Incorporated directly */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-pink-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider">
                        2. ළමා රෝගී (Upalēkhana 04: S1 - S4)
                      </span>
                      <span className="text-[10px] text-pink-400 font-mono">
                        එකතුව: {patientNums.childrenTotal}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['s1', 's2', 's3', 's4'] as const).map(k => {
                        const labels: Record<string, string> = {
                          s1: 'S1 (06-12 Yrs)',
                          s2: 'S2 (02-06 Yrs)',
                          s3: 'S3 (01-02 Yrs)',
                          s4: 'S4 (06m-01 Yr)'
                        };
                        return (
                          <div key={k} className="bg-slate-900/80 p-2 rounded-lg border border-pink-500/20 flex flex-col justify-between">
                            <span className="text-[10px] text-pink-200 mb-1 truncate">{labels[k]}</span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={patientCounts[k]}
                              onChange={(e) => handlePatientCountChange('normal', k, e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-center font-mono font-bold text-pink-400 text-xs focus:outline-none focus:border-pink-500"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* Requirement (10): Shift Timing Schedule Notice */}
                <div className="mt-3 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Info className="h-3.5 w-3.5 text-blue-400" />
                    <span><strong>භාරගැනීමේ පිළිවෙල:</strong> අද රාත්‍රී සහ හෙට උදේ ඇණවුම <strong>අද හවස</strong> භාර ගැනේ. හෙට දවල් අවශ්‍ය ප්‍රමාණය <strong>හෙට උදේ</strong> භාර ගැනේ. ({dayOfWeekInfo.si} මෙනුව වේල් 3ටම වලංගු වේ).</span>
                  </div>
                  <div className="text-blue-300 font-mono font-bold">
                    සම්පූර්ණ රෝගී සංඛ්‍යාව: {patientNums.grandTotal}
                  </div>
                </div>
              </div>

              {/* Requirement (11): TABLE 1 - දිවා සහ රාත්‍රී Side-by-side */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-400"></span>
                    <span>දිවා සහ රාත්‍රී ආහාර සඳහා අවශ්‍ය ද්‍රව්‍යයන් (Lunch &amp; Dinner Requisition)</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    රෝගීන්: {patientNums.grandTotal} (වැඩිහිටි {patientNums.adultsTotal} + ළමා {patientNums.childrenTotal})
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                      <tr>
                        <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                        <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය (Item Name)</th>
                        <th className="px-4 py-2.5 text-right text-indigo-400">රාත්‍රී ප්‍රමාණය (Night)</th>
                        <th className="px-4 py-2.5 text-right text-amber-400">දිවා ප්‍රමාණය (Lunch)</th>
                        <th className="px-4 py-2.5 text-right text-blue-400">මුළු ප්‍රමාණය (Total)</th>
                        <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {normalPatientCalculations.lunchDinner.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50 transition">
                          <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                          <td className="px-4 py-2 font-semibold text-slate-200">{row.item}</td>
                          <td className="px-4 py-2 text-right font-mono text-indigo-300 font-bold">{row.nightQty}</td>
                          <td className="px-4 py-2 text-right font-mono text-amber-300 font-bold">{row.lunchQty}</td>
                          <td className="px-4 py-2 text-right font-mono text-blue-400 font-bold text-sm">{row.totalQty}</td>
                          <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Requirement (11): TABLE 2 - උදෑසන ආහාරය (BREAKFAST SEPARATE LIST) */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <Coffee className="h-4 w-4 text-blue-400" />
                    <span>🌅 උදෑසන ආහාරය සඳහා අවශ්‍ය ද්‍රව්‍යයන් (Breakfast Requirements - භාරගැනීම: අද හවස)</span>
                  </h3>
                  <span className="text-[11px] text-blue-300 font-mono font-bold">
                    රෝගීන්: {patientNums.grandTotal}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                      <tr>
                        <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                        <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය (Item Name)</th>
                        <th className="px-4 py-2.5 text-right text-blue-400">අවශ්‍ය ප්‍රමාණය (Required Qty)</th>
                        <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {normalPatientCalculations.breakfast.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50 transition">
                          <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                          <td className="px-4 py-2 font-semibold text-slate-200">{row.item}</td>
                          <td className="px-4 py-2 text-right font-mono text-blue-400 font-bold text-sm">{row.qty}</td>
                          <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Requirement (3 & 12.a): TABLE 3 - EXTRA SHEET ITEMS AT VERY END (Only if qty > 0) */}
              {normalPatientCalculations.extraItems.length > 0 && (
                <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h3 className="text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-amber-400" />
                      <span>🍲 අමතර ආහාර (Extra Sheet Items - ලැයිස්තුවේ අන්තිමට)</span>
                    </h3>
                    <span className="text-[11px] text-amber-400 font-mono font-bold">
                      අයිතම {normalPatientCalculations.extraItems.length}ක්
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-amber-500/20 bg-slate-950">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-amber-950/20 text-amber-300 font-bold border-b border-amber-500/20">
                        <tr>
                          <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                          <th className="px-4 py-2.5">අමතර ආහාර වර්ගය (Extra Item)</th>
                          <th className="px-4 py-2.5 text-right text-amber-400">ඇණවුම් කළ ප්‍රමාණය (Qty)</th>
                          <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {normalPatientCalculations.extraItems.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/50 transition">
                            <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                            <td className="px-4 py-2 font-semibold text-slate-200">
                              <span>{row.item}</span>
                              <span className="ml-2 px-1.5 py-0.2 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                Extra
                              </span>
                            </td>
                            <td className="px-4 py-2 text-right font-mono text-amber-400 font-bold text-sm">{row.qty}</td>
                            <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* =========================================================================
              SHEET 3: මානසික රෝගී ඇණවුම් පත්‍රිකාව (MENTAL PATIENT ORDER SHEET)
          ========================================================================= */}
          {activeOrderTab === 'mental' && (
            <div className="space-y-4">

              {/* HEADCOUNT INPUT SECTION AT TOP - Requirement (1 & 2): Adult Diets + Child S1-S4 */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30">
                      <Brain className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                        <span>මානසික රෝගී සංඛ්‍යාවන් (Mental Patient Headcounts)</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 font-mono">
                          වැඩිහිටි {mentalNums.adultsTotal} + ළමා {mentalNums.childrenTotal} = {mentalNums.grandTotal}
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        වැඩිහිටි (No 01, 04, 06, 08) සහ ළමා (S1, S2, S3, S4) සංඛ්‍යාවන් ඇතුළත් කරන්න
                      </p>
                    </div>
                  </div>

                  {/* Actions: EXTRA SHEET, CLEAR & PRINT */}
                  <div className="flex items-center gap-2 print:hidden">
                    <button
                      onClick={() => setExtraSheetModal({ open: true, category: 'mental', selectedStockItemToAdd: '', adhocQty: '' })}
                      className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5 transition shadow"
                    >
                      <FileText className="h-3.5 w-3.5 text-purple-400" />
                      <span>Extra Sheet</span>
                      {mentalActiveExtraCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-purple-500 text-slate-950 text-[10px] font-bold">
                          {mentalActiveExtraCount}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => handleClearSheet('mental')}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:text-rose-300 text-slate-400 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                    <button
                      onClick={handlePrintClick}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                {/* Headcount Inputs Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  
                  {/* Adult Diets */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider">
                        1. වැඩිහිටි ආහාර (Adult Diets)
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        එකතුව: {mentalNums.adultsTotal}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['no01', 'no04', 'no06', 'no08'] as const).map(k => {
                        const labels: Record<string, string> = {
                          no01: 'No 01 (දියර ආහාර)',
                          no04: 'No 04 (සාමාන්‍ය රෝගීන්)',
                          no06: 'No 06 (දියවැඩියා රෝගීන්)',
                          no08: 'No 08 (අධි ප්‍රෝටීන්)'
                        };
                        return (
                          <div key={k} className="bg-slate-900/80 p-2 rounded-lg border border-slate-800 flex flex-col justify-between">
                            <span className="text-[10px] text-slate-300 mb-1 truncate">{labels[k]}</span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={mentalCounts[k]}
                              onChange={(e) => handlePatientCountChange('mental', k, e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-center font-mono font-bold text-purple-400 text-xs focus:outline-none focus:border-purple-500"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Paediatric Diets */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-pink-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-pink-300 uppercase tracking-wider">
                        2. ළමා රෝගී (Upalēkhana 04: S1 - S4)
                      </span>
                      <span className="text-[10px] text-pink-400 font-mono">
                        එකතුව: {mentalNums.childrenTotal}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(['s1', 's2', 's3', 's4'] as const).map(k => {
                        const labels: Record<string, string> = {
                          s1: 'S1 (06-12 Yrs)',
                          s2: 'S2 (02-06 Yrs)',
                          s3: 'S3 (01-02 Yrs)',
                          s4: 'S4 (06m-01 Yr)'
                        };
                        return (
                          <div key={k} className="bg-slate-900/80 p-2 rounded-lg border border-pink-500/20 flex flex-col justify-between">
                            <span className="text-[10px] text-pink-200 mb-1 truncate">{labels[k]}</span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={mentalCounts[k]}
                              onChange={(e) => handlePatientCountChange('mental', k, e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-center font-mono font-bold text-pink-400 text-xs focus:outline-none focus:border-pink-500"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* Timing notice */}
                <div className="mt-3 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Info className="h-3.5 w-3.5 text-purple-400" />
                    <span><strong>භාරගැනීමේ පිළිවෙල:</strong> අද රාත්‍රී සහ හෙට උදේ ඇණවුම <strong>අද හවස</strong> භාර ගැනේ. හෙට දවල් අවශ්‍ය ප්‍රමාණය <strong>හෙට උදේ</strong> භාර ගැනේ.</span>
                  </div>
                  <div className="text-purple-300 font-mono font-bold">
                    සම්පූර්ණ රෝගී සංඛ්‍යාව: {mentalNums.grandTotal}
                  </div>
                </div>
              </div>

              {/* TABLE 1 - දිවා සහ රාත්‍රී Side-by-side */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-purple-400"></span>
                    <span>දිවා සහ රාත්‍රී ආහාර සඳහා අවශ්‍ය ද්‍රව්‍යයන් (Lunch &amp; Dinner Requisition)</span>
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    රෝගීන්: {mentalNums.grandTotal}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                      <tr>
                        <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                        <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය (Item Name)</th>
                        <th className="px-4 py-2.5 text-right text-indigo-400">රාත්‍රී ප්‍රමාණය (Night)</th>
                        <th className="px-4 py-2.5 text-right text-amber-400">දිවා ප්‍රමාණය (Lunch)</th>
                        <th className="px-4 py-2.5 text-right text-purple-400">මුළු ප්‍රමාණය (Total)</th>
                        <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {mentalPatientCalculations.lunchDinner.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50 transition">
                          <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                          <td className="px-4 py-2 font-semibold text-slate-200">{row.item}</td>
                          <td className="px-4 py-2 text-right font-mono text-indigo-300 font-bold">{row.nightQty}</td>
                          <td className="px-4 py-2 text-right font-mono text-amber-300 font-bold">{row.lunchQty}</td>
                          <td className="px-4 py-2 text-right font-mono text-purple-400 font-bold text-sm">{row.totalQty}</td>
                          <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TABLE 2 - උදෑසන ආහාරය */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                    <Coffee className="h-4 w-4 text-purple-400" />
                    <span>🌅 උදෑසන ආහාරය සඳහා අවශ්‍ය ද්‍රව්‍යයන් (Breakfast Requirements - භාරගැනීම: අද හවස)</span>
                  </h3>
                  <span className="text-[11px] text-purple-300 font-mono font-bold">
                    රෝගීන්: {mentalNums.grandTotal}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                      <tr>
                        <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                        <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය (Item Name)</th>
                        <th className="px-4 py-2.5 text-right text-purple-400">අවශ්‍ය ප්‍රමාණය (Required Qty)</th>
                        <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-medium">
                      {mentalPatientCalculations.breakfast.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50 transition">
                          <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                          <td className="px-4 py-2 font-semibold text-slate-200">{row.item}</td>
                          <td className="px-4 py-2 text-right font-mono text-purple-400 font-bold text-sm">{row.qty}</td>
                          <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TABLE 3 - EXTRA SHEET ITEMS AT VERY END */}
              {mentalPatientCalculations.extraItems.length > 0 && (
                <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h3 className="text-xs sm:text-sm font-bold text-amber-300 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-amber-400" />
                      <span>🍲 අමතර ආහාර (Extra Sheet Items - ලැයිස්තුවේ අන්තිමට)</span>
                    </h3>
                    <span className="text-[11px] text-amber-400 font-mono font-bold">
                      අයිතම {mentalPatientCalculations.extraItems.length}ක්
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-amber-500/20 bg-slate-950">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-amber-950/20 text-amber-300 font-bold border-b border-amber-500/20">
                        <tr>
                          <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                          <th className="px-4 py-2.5">අමතර ආහාර වර්ගය (Extra Item)</th>
                          <th className="px-4 py-2.5 text-right text-amber-400">ඇණවුම් කළ ප්‍රමාණය (Qty)</th>
                          <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {mentalPatientCalculations.extraItems.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/50 transition">
                            <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                            <td className="px-4 py-2 font-semibold text-slate-200">
                              <span>{row.item}</span>
                              <span className="ml-2 px-1.5 py-0.2 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                Extra
                              </span>
                            </td>
                            <td className="px-4 py-2 text-right font-mono text-amber-400 font-bold text-sm">{row.qty}</td>
                            <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* =========================================================================
              SHEET 4: ඒකාබද්ධ මුළු ඇණවුම (CONSOLIDATED KITCHEN MASTER SHEET)
          ========================================================================= */}
          {activeOrderTab === 'consolidated' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    <span>📋 සම්පූර්ණ ඒකාබද්ධ මුළු ඇණවුම (Consolidated Kitchen Slip)</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    සේවක, සාමාන්‍ය රෝගී, මානසික රෝගී සහ Extra Sheet සියල්ලේම එකතුව
                  </p>
                </div>
                <div className="flex items-center gap-2 print:hidden">
                  <button
                    onClick={handlePrintClick}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print Master Slip</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900 text-slate-300 font-bold border-b border-slate-800">
                    <tr>
                      <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                      <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය (Item Name)</th>
                      <th className="px-4 py-2.5 text-right text-emerald-400">මුළු අවශ්‍ය ප්‍රමාණය (Total Qty)</th>
                      <th className="px-4 py-2.5 text-center">ඒකකය (Unit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium">
                    {consolidatedCalculations.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/50 transition">
                        <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                        <td className="px-4 py-2 font-bold text-slate-200">
                          <span>{row.item}</span>
                          {row.isExtra && (
                            <span className="ml-2 px-1.5 py-0.2 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30">
                              Extra Sheet
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-emerald-400 font-bold text-sm">
                          {row.totalQty}
                        </td>
                        <td className="px-4 py-2 text-center text-slate-400 font-mono">{row.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================================
              PRINT-ONLY SIGNATURE BLOCK (Government Audit Compliance)
          ========================================================================= */}
          <div className="hidden print:grid grid-cols-3 gap-6 mt-12 pt-6 border-t border-black text-black text-xs font-semibold">
            <div className="text-center">
              <div className="h-10"></div>
              <p className="border-t border-black pt-1">සකස් කළ නිලධාරී (ලිපිකරු)</p>
            </div>
            <div className="text-center">
              <div className="h-10"></div>
              <p className="border-t border-black pt-1">භාරදුන් නිලධාරී (ආහාර භාරකරු)</p>
            </div>
            <div className="text-center">
              <div className="h-10"></div>
              <p className="border-t border-black pt-1">භාරගත් නිලධාරී (ප්‍රධාන මුළුතැන්ගෙය)</p>
            </div>
          </div>

        </section>

      </main>

      {/* =========================================================================
          EXTRA SHEET POPUP MODAL - Requirement (3)
          - Common items configured by Admin in Settings
          - Daily ad-hoc items from Stock Master dropdown
          - If qty is 0, it doesn't appear on the order sheet!
      ========================================================================= */}
      {extraSheetModal.open && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${
                  extraSheetModal.category === 'normal' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                }`}>
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <span>📋 අමතර ආහාර පත්‍රිකාව (Extra Sheet)</span>
                    <span className={`text-xs px-2 py-0.5 rounded-lg border font-semibold ${
                      extraSheetModal.category === 'normal' ? 'bg-blue-500/10 text-blue-300 border-blue-500/30' : 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                    }`}>
                      {extraSheetModal.category === 'normal' ? 'සාමාන්‍ය රෝගී' : 'මානසික රෝගී'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    පොදු ද්‍රව්‍ය සහ දෛනික අමතර ද්‍රව්‍ය (ප්‍රමාණය 0 නම් ඇණවුමට එකතු නොවේ)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setExtraSheetModal(prev => ({ ...prev, open: false }))}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
              
              {/* PART 1: පොදු ආහාර ලැයිස්තුව (Common Items from Admin Settings) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span>1. පොදු අමතර ආහාර ලැයිස්තුව (Common Items)</span>
                    <span className="text-[10px] text-slate-500 font-normal">(Admin Settings මඟින් සකසන ලද)</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    අවශ්‍ය ප්‍රමාණය ඇතුළත් කරන්න
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {commonExtraItems.map((item, idx) => {
                    const currentMap = extraSheetModal.category === 'normal' ? patientExtraQtys : mentalExtraQtys;
                    const val = currentMap[item.name] ?? '';
                    const isOrdered = typeof val === 'number' && val > 0;

                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl border transition flex items-center justify-between ${
                          isOrdered
                            ? 'bg-slate-950 border-emerald-500/40 shadow-sm'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <span className={`text-xs font-semibold block truncate ${isOrdered ? 'text-white' : 'text-slate-300'}`}>
                            {item.name}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            ඒකකය: {item.unit} {isOrdered && <strong className="text-emerald-400 ml-1">• ඇණවුමේ ඇත</strong>}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            placeholder="0"
                            value={val}
                            onChange={(e) => {
                              setIsOrderDirty(true);
                              const newQty = e.target.value === '' ? 0 : parseFloat(e.target.value) || 0;
                              const updater = extraSheetModal.category === 'normal' ? setPatientExtraQtys : setMentalExtraQtys;
                              updater(prev => ({
                                ...prev,
                                [item.name]: Math.max(0, newQty)
                              }));
                            }}
                            className={`w-20 bg-slate-900 border rounded-lg px-2 py-1 text-right font-mono font-bold text-xs focus:outline-none ${
                              isOrdered ? 'border-emerald-500 text-emerald-300 bg-emerald-950/20' : 'border-slate-700 text-slate-400'
                            }`}
                          />
                          <span className="text-[11px] text-slate-400 w-10 truncate">{item.unit}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PART 2: දෛනිකව / වරින් වර එන ආහාර වර්ග (Ad-hoc Items from Stock Master Dropdown) */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span>2. දෛනිකව / වරින් වර එන අමතර ආහාර (Ad-hoc Items from Stock)</span>
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    Stock Master එකෙන් තෝරා ගන්න
                  </span>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="sm:col-span-7">
                      <label className="text-[10px] text-slate-400 block mb-1">ආහාර ද්‍රව්‍යය තෝරන්න (Select Stock Item):</label>
                      <select
                        value={extraSheetModal.selectedStockItemToAdd}
                        onChange={(e) => setExtraSheetModal(prev => ({ ...prev, selectedStockItemToAdd: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                      >
                        <option value="">-- ආහාර ද්‍රව්‍යයක් තෝරන්න --</option>
                        {stockList.map(stock => (
                          <option key={stock.id} value={stock.name}>
                            [{stock.code}] {stock.name} ({stock.unit})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="text-[10px] text-slate-400 block mb-1">ප්‍රමාණය:</label>
                      <input
                        type="number"
                        min="0.1"
                        step="any"
                        placeholder="1"
                        value={extraSheetModal.adhocQty}
                        onChange={(e) => setExtraSheetModal(prev => ({ ...prev, adhocQty: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 }))}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-amber-400 text-right"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (!extraSheetModal.selectedStockItemToAdd) return;
                          const qty = typeof extraSheetModal.adhocQty === 'number' ? extraSheetModal.adhocQty : 1;
                          if (qty <= 0) return;

                          setIsOrderDirty(true);
                          const updater = extraSheetModal.category === 'normal' ? setPatientExtraQtys : setMentalExtraQtys;
                          updater(prev => ({
                            ...prev,
                            [extraSheetModal.selectedStockItemToAdd]: qty
                          }));
                          setExtraSheetModal(prev => ({ ...prev, selectedStockItemToAdd: '', adhocQty: '' }));
                        }}
                        className="w-full py-1.5 px-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 shadow"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>එකතු කරන්න</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Display Ad-hoc items currently active */}
                {(() => {
                  const currentMap = extraSheetModal.category === 'normal' ? patientExtraQtys : mentalExtraQtys;
                  const commonNames = new Set(commonExtraItems.map(c => c.name));
                  const adhocEntries = Object.entries(currentMap).filter(([name, q]) => !commonNames.has(name) && q > 0);

                  if (adhocEntries.length === 0) return null;

                  return (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-slate-300 block">දැනට එකතු කර ඇති වෙනත් ආහාර ද්‍රව්‍ය:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {adhocEntries.map(([name, qty]) => {
                          const stockItem = stockList.find(s => s.name === name);
                          const unit = stockItem?.unit || 'ඒකක';

                          return (
                            <div key={name} className="bg-slate-950 p-2.5 rounded-xl border border-amber-500/30 flex items-center justify-between">
                              <div>
                                <span className="text-xs font-semibold text-amber-200 block truncate">{name}</span>
                                <span className="text-[10px] text-slate-400">ප්‍රමාණය: <strong className="text-white font-mono">{qty} {unit}</strong></span>
                              </div>
                              <button
                                onClick={() => {
                                  setIsOrderDirty(true);
                                  const updater = extraSheetModal.category === 'normal' ? setPatientExtraQtys : setMentalExtraQtys;
                                  updater(prev => {
                                    const next = { ...prev };
                                    delete next[name];
                                    return next;
                                  });
                                }}
                                className="p-1 rounded bg-slate-800 hover:bg-rose-900 text-slate-400 hover:text-rose-200 transition"
                                title="ඉවත් කරන්න"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                අගය 0 ට වඩා වැඩි අයිතම පමණක් ඇණවුම් පත්‍රිකාවේ අන්තිමට පෙනෙනු ඇත.
              </span>
              <button
                onClick={() => setExtraSheetModal(prev => ({ ...prev, open: false }))}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow"
              >
                සම්පූර්ණයි (Done)
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          UNSAVED ORDER PROMPT MODAL - Requirement (6)
      ========================================================================= */}
      {unsavedOrderPrompt.open && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-amber-500/50 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{unsavedOrderPrompt.title}</h3>
                <span className="text-xs text-amber-400 font-semibold">දත්ත ගබඩා කිරීමේ ආරක්ෂක පියවරක්</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {unsavedOrderPrompt.description}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setUnsavedOrderPrompt(p => ({ ...p, open: false }))}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                නැවතී සිටින්න (Cancel)
              </button>
              <button
                onClick={unsavedOrderPrompt.onProceedWithoutSaving}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-rose-300 border border-rose-500/30 text-xs font-semibold"
              >
                Save නොකර ඉදිරියට යන්න
              </button>
              <button
                onClick={unsavedOrderPrompt.onSaveAndProceed}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30"
              >
                💾 Save කර ඉදිරියට යන්න
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ORDER HISTORY & LEDGER DRAWER - Requirements (6 & 7)
      ========================================================================= */}
      {isHistoryOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-end">
          <div className="bg-slate-900 border-l border-slate-800 w-full max-w-xl h-full flex flex-col shadow-2xl p-4 sm:p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  <History className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">පැරණි ඇණවුම් ඉතිහාසය (Order History)</h3>
                  <p className="text-xs text-slate-400">සුරකින ලද දිනපතා ඇණවුම් සහ වියදම් සාරාංශය</p>
                </div>
              </div>
              <button
                onClick={() => setIsHistoryOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {Object.keys(savedOrders).length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  තවමත් කිසිදු ඇණවුමක් සුරැකී නොමැත. ඇණවුම් කළ පසු මෙහි සටහන් වේ.
                </div>
              ) : (
                Object.values(savedOrders)
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map(rec => (
                    <div
                      key={rec.id}
                      className={`p-3.5 rounded-xl border transition flex items-center justify-between ${
                        rec.date === indentDate
                          ? 'bg-slate-950 border-emerald-500/50 shadow'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-xs font-bold text-white">{rec.date}</strong>
                          <span className="text-[10px] text-slate-400 font-semibold">{rec.dayNameSi} ({rec.dayNameEn})</span>
                          {rec.date === indentDate && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                              දැනට විවෘතව ඇත
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-3">
                          <span>මුළු හිස්: <strong className="text-slate-200">{rec.totalHeadcount}</strong></span>
                          <span>ඇස්තමේන්තු වියදම: <strong className="text-emerald-400 font-mono">රු. {rec.estimatedCost.toLocaleString()}</strong></span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          යාවත්කාලීන කළේ: {rec.updatedAt || rec.savedAt}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setIndentDate(rec.date);
                            setIsHistoryOpen(false);
                          }}
                          className="px-2.5 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Load</span>
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADMIN SETTINGS MODAL (Requirements 1, 2, 3, 4, 5, 6)
      ========================================================================= */}
      <AdminSettingsModal
        isOpen={isAdminOpen}
        onClose={handleCloseAdminWithCheck}
        isSettingsDirty={isSettingsDirty}
        setIsSettingsDirty={setIsSettingsDirty}
        showToast={showToast}
        stockList={stockList}
        setStockList={setStockList}
        menuData={menuData}
        setMenuData={setMenuData}
        categoryScales={categoryScales}
        setCategoryScales={setCategoryScales}
        childScalesData={childScalesData}
        setChildScalesData={setChildScalesData}
        recipes={recipes}
        setRecipes={setRecipes}
        spicesScales={spicesScales}
        setSpicesScales={setSpicesScales}
        commonExtraItems={commonExtraItems}
        setCommonExtraItems={setCommonExtraItems}
        itemDisplayOrder={itemDisplayOrder}
        setItemDisplayOrder={setItemDisplayOrder}
        formLayout={formLayout}
        setFormLayout={setFormLayout}
      />

      <Form730aView
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={form730Data.title}
        dateLabel={indentDate}
        headerLines={form730Data.headerLines}
        rows={form730Data.rows}
        layout={formLayout}
      />

      {/* =========================================================================
          SETTINGS DIRTY WARNING ALERT MODAL - Requirement (8)
      ========================================================================= */}
      {showSettingsDirtyAlert && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">සුරැකීමට පෙර පිටවීමට අවශ්‍යද?</h3>
                <span className="text-xs text-amber-400">Settings වෙනස්කම් තවමත් Save කර නැත</span>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              ඔබ Admin Settings තුළ සිදුකළ වෙනස්කම් තවමත් Save කර නොමැත. වෙනස්කම් ඉවත දමා පිටවීමට හෝ දැන්ම Save කිරීමට තෝරන්න.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSettingsDirtyAlert(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                නැවතී සිටින්න (Stay)
              </button>
              <button
                onClick={() => {
                  setShowSettingsDirtyAlert(false);
                  setIsSettingsDirty(false);
                  if (pendingSettingsAction) pendingSettingsAction();
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-500/30 text-xs font-semibold"
              >
                ඉවතලන්න (Discard)
              </button>
              <button
                onClick={() => {
                  setShowSettingsDirtyAlert(false);
                  setIsSettingsDirty(false);
                  showToast("💾 Admin Settings සාර්ථකව සුරකින ලදී!", "success");
                  if (pendingSettingsAction) pendingSettingsAction();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
              >
                සුරකින්න (Save & Continue)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
