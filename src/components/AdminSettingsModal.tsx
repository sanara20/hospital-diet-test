import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  Settings,
  X,
  Save,
  Plus,
  Trash2,
  Edit,
  Upload,
  Coffee,
  Sun,
  Moon,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  AlertTriangle,
  GripVertical,
  ChefHat,
  Baby,
  UserCheck,
  Brain,
  Layers,
  Download
} from 'lucide-react';
import {
  StockItem,
  DayCategoryMenu,
  ScaleItem,
  RecipeDish,
  SpiceScaleItem,
  CommonExtraItem
} from '../types';
import { DEFAULT_ITEM_DISPLAY_ORDER, DEFAULT_EXTRA_ITEMS_LIST } from '../defaultData';
import { downloadProjectZip } from '../utils/projectExport';
import { FormLayoutEditor } from './FormLayoutEditor';
import { FormLayout } from '../formLayout';

interface AdminSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSettingsDirty: boolean;
  setIsSettingsDirty: (dirty: boolean) => void;
  showToast: (text: string, type?: 'success' | 'info' | 'warning') => void;
  stockList: StockItem[];
  setStockList: React.Dispatch<React.SetStateAction<StockItem[]>>;
  menuData: Record<string, Record<string, DayCategoryMenu>>;
  setMenuData: React.Dispatch<React.SetStateAction<Record<string, Record<string, DayCategoryMenu>>>>;
  categoryScales: Record<string, { name: string; items: ScaleItem[] }>;
  setCategoryScales: React.Dispatch<React.SetStateAction<Record<string, { name: string; items: ScaleItem[] }>>>;
  childScalesData: Record<string, Array<{ name: string; weightGrams: number; unit?: string }>>;
  setChildScalesData: React.Dispatch<React.SetStateAction<any>>;
  recipes: RecipeDish[];
  setRecipes: React.Dispatch<React.SetStateAction<RecipeDish[]>>;
  spicesScales: SpiceScaleItem[];
  setSpicesScales: React.Dispatch<React.SetStateAction<SpiceScaleItem[]>>;
  commonExtraItems: CommonExtraItem[];
  setCommonExtraItems: React.Dispatch<React.SetStateAction<CommonExtraItem[]>>;
  itemDisplayOrder: string[];
  setItemDisplayOrder: React.Dispatch<React.SetStateAction<string[]>>;
  formLayout: FormLayout;
  setFormLayout: React.Dispatch<React.SetStateAction<FormLayout>>;
}

export const AdminSettingsModal: React.FC<AdminSettingsModalProps> = ({
  isOpen,
  onClose,
  isSettingsDirty,
  setIsSettingsDirty,
  showToast,
  stockList,
  setStockList,
  menuData,
  setMenuData,
  categoryScales,
  setCategoryScales,
  childScalesData,
  setChildScalesData,
  recipes,
  setRecipes,
  spicesScales,
  setSpicesScales,
  commonExtraItems,
  setCommonExtraItems,
  itemDisplayOrder,
  setItemDisplayOrder,
  formLayout,
  setFormLayout
}) => {
  if (!isOpen) return null;

  // Requirement 5: Exactly 7 tabs in requested order:
  // 1. menu, 2. scales, 3. recipes, 4. spices, 5. common_extra, 6. item_order, 7. stock
  const [adminActiveTab, setAdminActiveTab] = useState<
    'menu' | 'scales' | 'recipes' | 'spices' | 'common_extra' | 'item_order' | 'stock' | 'form_layout'
  >('menu');

  // Menu tab state
  const [adminMenuDay, setAdminMenuDay] = useState('Monday');
  const [adminMenuCat, setAdminMenuCat] = useState('සේවක (Staff)');

  // Main food options list (with 'නැත')
  const [mainFoodsList, setMainFoodsList] = useState<string[]>([
    'බත්',
    'කිරිබත්',
    'පාන්',
    'ඉඳිආප්ප',
    'නැත'
  ]);

  // Extra food options list (with 'නැත')
  const [extraFoodsList, setExtraFoodsList] = useState<string[]>([
    'පරිප්පු හොද්ද',
    'පොල් සම්බෝල',
    'ලුණු මිරිස්',
    'කැරට් සම්බෝල',
    'අල හොද්ද',
    'නැත'
  ]);

  // Drinks list (with 'නැත')
  const [drinkFoodsList, setDrinkFoodsList] = useState<string[]>([
    'තේ',
    'කිරි තේ',
    'ඉඟුරු තේ',
    'කෝපි',
    'නැත'
  ]);

  // Vegetables from Stock (Monthly Qty > 0) + 'නැත'
  const gediVegList = useMemo(() => {
    const list = stockList
      .filter(s => s.sub_type === 'ගෙඩි එළවළු' && s.monthly_qty > 0)
      .map(s => s.name);
    const combined = Array.from(new Set([...list, 'බෝංචි (Beans)', 'වම්බටු (Brinjal)', 'අල', 'කැරට්', 'නැත']));
    return combined;
  }, [stockList]);

  const kolaVegList = useMemo(() => {
    const list = stockList
      .filter(s => s.sub_type === 'කොළ එළවළු' && s.monthly_qty > 0)
      .map(s => s.name);
    const combined = Array.from(new Set([...list, 'මුකුණුවැන්න (Mukunuwenna)', 'කංකුං (Kankun)', 'ගෝවා', 'නැත']));
    return combined;
  }, [stockList]);

  // Modal for quick adding custom option to menu dropdowns (Requirement 1.ii)
  const [customOptionModal, setCustomOptionModal] = useState<{
    open: boolean;
    targetMeal: 'Breakfast' | 'Lunch' | 'Dinner';
    targetField: 'main' | 'extra' | 'drink' | 'veg_gedi' | 'veg_kola';
    label: string;
    value: string;
  }>({
    open: false,
    targetMeal: 'Breakfast',
    targetField: 'main',
    label: '',
    value: ''
  });

  // Scales Tab Sub-tab: staff, normal, mental, child, or custom cat (Requirement 2.i & 2.ii)
  const [scalesActiveSubTab, setScalesActiveSubTab] = useState<string>('staff');
  const [childActiveSubPill, setChildActiveSubPill] = useState<'s1' | 's2' | 's3' | 's4'>('s1');

  // Modals for Adding New Category / Adding Scale Item (Requirement 2.iii & 2.iv)
  const [addCategoryModal, setAddCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const [addScaleItemModal, setAddScaleItemModal] = useState<{
    open: boolean;
    catKey: string;
    childKey?: string;
    name: string;
    weight: number | '';
    unit: string;
    selectedSubCat: string;
  }>({
    open: false,
    catKey: 'staff',
    name: '',
    weight: '',
    unit: 'g',
    selectedSubCat: 'සියල්ල (All)'
  });

  // Recipe Modals (Requirement 3.i & 3.ii)
  const [addRecipeModal, setAddRecipeModal] = useState(false);
  const [newRecipeName, setNewRecipeName] = useState('');

  const [addIngredientModal, setAddIngredientModal] = useState<{
    open: boolean;
    recipeId: string;
    name: string;
    weight: number | '';
    selectedSubCat: string;
  }>({
    open: false,
    recipeId: '',
    name: '',
    weight: '',
    selectedSubCat: 'සියල්ල (All)'
  });

  // Spices Modal (Requirement 2.v & 2.vi)
  const [addSpiceModal, setAddSpiceModal] = useState<{
    open: boolean;
    code: string;
    name: string;
    weight: number | '';
    selectedSubCat: string;
  }>({
    open: false,
    code: '',
    name: '',
    weight: '',
    selectedSubCat: 'සියල්ල (All)'
  });

  // Stock Master state (Requirement 4)
  const [stockSearchQuery, setStockSearchQuery] = useState('');
  const [selectedStockCat, setSelectedStockCat] = useState('සියල්ල (All)');
  const [editingStockItem, setEditingStockItem] = useState<StockItem | null>(null);
  const [addStockModal, setAddStockModal] = useState(false);
  const [newStockItem, setNewStockItem] = useState<Partial<StockItem>>({
    category: 'වියලි ආහාර',
    code: '',
    name: '',
    sub_type: '-',
    unit: 'kg',
    monthly_qty: 0,
    unit_price: 0
  });

  // Drag and Drop state for Item Display Sequence (Requirement 6)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Common Extra Item selection from Stock Master (dropdown + auto unit)
  const [selectedCommonExtraStockId, setSelectedCommonExtraStockId] = useState<string>('');
  const [isExportingZip, setIsExportingZip] = useState(false);

  const handleDownloadSourceZip = async () => {
    try {
      setIsExportingZip(true);
      const count = await downloadProjectZip();
      showToast(`📦 සම්පූර්ණ ව්‍යාපෘතියේ ගොනු ${count}ක් (.zip) සාර්ථකව බාගත විය!`, 'success');
    } catch (err) {
      console.error('Failed to export project zip:', err);
      showToast('ZIP ගොනුව සකස් කිරීමේදී දෝෂයක් ඇති විය.', 'warning');
    } finally {
      setIsExportingZip(false);
    }
  };

  const selectedStockItemForCommon = useMemo(() => {
    return stockList.find(s => String(s.id) === selectedCommonExtraStockId);
  }, [stockList, selectedCommonExtraStockId]);

  const stockCategoriesForCommon = useMemo(() => {
    return Array.from(new Set(stockList.map(s => s.category || 'වෙනත්')));
  }, [stockList]);

  // Unique sub-categories and categories from Stock Master (Requirement 2.vi)
  const stockSubCategories = useMemo(() => {
    const set = new Set<string>();
    stockList.forEach(s => {
      if (s.sub_type && s.sub_type !== '-') set.add(s.sub_type);
      if (s.category) set.add(s.category);
    });
    return ['සියල්ල (All)', ...Array.from(set)];
  }, [stockList]);

  // Dynamic menu categories including scales & custom categories (Requirement 2.ii)
  const availableMenuCategories = useMemo(() => {
    const base = [
      'සේවක (Staff)',
      'සාමාන්‍ය රෝගී (Normal Patient)',
      'No 01 (දියර ආහාර)',
      'No 06 (දියවැඩියා රෝගීන්)',
      'No 08 (අධි ප්‍රෝටීන්)',
      'මානසික රෝගී (Mental Patient)',
      'ළමා රෝගී (Paediatric)'
    ];
    Object.entries(categoryScales).forEach(([k, v]) => {
      if (!['staff', 'normal', 'mental', 'no01', 'no06', 'no08'].includes(k)) {
        if (!base.includes(v.name)) base.push(v.name);
      }
    });
    return base;
  }, [categoryScales]);

  // Available stock items for Add Scale Item popup (only items not already in the active scale sub-tab)
  const availableScaleStockItems = useMemo(() => {
    if (!addScaleItemModal.open) return [];
    let currentNames = new Set<string>();
    if (addScaleItemModal.catKey === 'child' && addScaleItemModal.childKey) {
      const list = childScalesData[`child_${addScaleItemModal.childKey}` as keyof typeof childScalesData] || [];
      currentNames = new Set(list.map(i => i.name.trim().toLowerCase()));
    } else {
      const list = categoryScales[addScaleItemModal.catKey]?.items || [];
      currentNames = new Set(list.map(i => i.name.trim().toLowerCase()));
    }

    return stockList.filter(s => {
      if (currentNames.has(s.name.trim().toLowerCase())) return false;
      const sel = addScaleItemModal.selectedSubCat || 'සියල්ල (All)';
      if (sel === 'සියල්ල (All)') return true;
      return s.sub_type === sel || s.category === sel;
    });
  }, [addScaleItemModal.open, addScaleItemModal.catKey, addScaleItemModal.childKey, addScaleItemModal.selectedSubCat, childScalesData, categoryScales, stockList]);

  // Available stock items for Add Ingredient popup (only items not already in the target recipe)
  const availableRecipeStockItems = useMemo(() => {
    if (!addIngredientModal.open) return [];
    const recipe = recipes.find(r => r.id === addIngredientModal.recipeId);
    const currentNames = new Set((recipe?.ingredients || []).map(i => i.name.trim().toLowerCase()));

    return stockList.filter(s => {
      if (currentNames.has(s.name.trim().toLowerCase())) return false;
      const sel = addIngredientModal.selectedSubCat || 'සියල්ල (All)';
      if (sel === 'සියල්ල (All)') return true;
      return s.sub_type === sel || s.category === sel;
    });
  }, [addIngredientModal.open, addIngredientModal.recipeId, addIngredientModal.selectedSubCat, recipes, stockList]);

  // Available stock items for Add Spice popup (only items not already in spicesScales)
  const availableSpiceStockItems = useMemo(() => {
    if (!addSpiceModal.open) return [];
    const currentNames = new Set(spicesScales.map(s => s.name.trim().toLowerCase()));

    return stockList.filter(s => {
      if (currentNames.has(s.name.trim().toLowerCase())) return false;
      const sel = addSpiceModal.selectedSubCat || 'සියල්ල (All)';
      if (sel === 'සියල්ල (All)') return true;
      return s.sub_type === sel || s.category === sel;
    });
  }, [addSpiceModal.open, addSpiceModal.selectedSubCat, spicesScales, stockList]);

  // Helper to handle custom option addition
  const handleSaveCustomOption = () => {
    if (!customOptionModal.value.trim()) return;
    const newVal = customOptionModal.value.trim();
    setIsSettingsDirty(true);

    if (customOptionModal.targetField === 'main') {
      if (!mainFoodsList.includes(newVal)) {
        setMainFoodsList(prev => [newVal, ...prev.filter(x => x !== newVal)]);
      }
    } else if (customOptionModal.targetField === 'extra') {
      if (!extraFoodsList.includes(newVal)) {
        setExtraFoodsList(prev => [newVal, ...prev.filter(x => x !== newVal)]);
      }
    } else if (customOptionModal.targetField === 'drink') {
      if (!drinkFoodsList.includes(newVal)) {
        setDrinkFoodsList(prev => [newVal, ...prev.filter(x => x !== newVal)]);
      }
    }

    // Update in current day menu
    setMenuData(prev => ({
      ...prev,
      [adminMenuDay]: {
        ...prev[adminMenuDay],
        [adminMenuCat]: {
          ...prev[adminMenuDay]?.[adminMenuCat],
          [customOptionModal.targetMeal]: {
            ...prev[adminMenuDay]?.[adminMenuCat]?.[customOptionModal.targetMeal],
            [customOptionModal.targetField]: newVal
          }
        }
      }
    }));

    showToast(`'${newVal}' සාර්ථකව එකතු කර තෝරා ගන්නා ලදී!`, 'success');
    setCustomOptionModal(prev => ({ ...prev, open: false, value: '' }));
  };

  // Helper for Excel import
  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const importedItems: StockItem[] = [];
        let nextId = stockList.length + 1;

        workbook.SheetNames.forEach(sheetName => {
          const ws = workbook.Sheets[sheetName];
          const rawRows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });

          rawRows.forEach((row) => {
            if (!row || row.length < 3) return;
            const codeVal = String(row[0] || '').trim();
            const nameVal = String(row[1] || '').trim();
            const unitVal = String(row[2] || '').trim();

            if (!nameVal || nameVal.includes('ආහාර') || codeVal.includes('අනු') || nameVal.toLowerCase() === 'nan') {
              return;
            }

            const qtyVal = parseFloat(row[3]) || 0;
            const priceVal = parseFloat(row[4]) || 0;

            let subTypeVal = '-';
            if (sheetName.includes('එළවළු') || sheetName.includes('පළතුරු')) {
              const leafyKeywords = ['කොළ', 'මුකුණුවැන්න', 'කංකුං', 'ගෝවා', 'තම්පලා', 'නිවිති', 'සලාද', 'පලා'];
              const fruitKeywords = ['කෙසෙල්', 'අඹ', 'දොඩම්', 'පැපොල්', 'අන්නාසි', 'ඇපල්', 'පළතුරු'];
              if (leafyKeywords.some(k => nameVal.includes(k))) subTypeVal = 'කොළ එළවළු';
              else if (fruitKeywords.some(k => nameVal.includes(k))) subTypeVal = 'පළතුරු';
              else subTypeVal = 'ගෙඩි එළවළු';
            }

            importedItems.push({
              id: nextId++,
              category: sheetName.trim(),
              code: codeVal,
              name: nameVal,
              sub_type: subTypeVal,
              unit: unitVal,
              monthly_qty: qtyVal,
              unit_price: priceVal,
              issued_to_date: 0
            });
          });
        });

        if (importedItems.length > 0) {
          setStockList(importedItems);
          setIsSettingsDirty(true);
          showToast(`📁 Excel Sheets ${workbook.SheetNames.length} කින් අයිතම ${importedItems.length}ක් සාර්ථකව Import විය!`, 'success');
        } else {
          showToast('⚠️ Excel ගොනුවේ වලංගු දත්ත සොයාගත නොහැකි විය.', 'warning');
        }
      } catch (err: any) {
        showToast(`❌ Excel කියවීමේ දෝෂයකි: ${err?.message || ''}`, 'warning');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Drag and drop handlers (Requirement 6)
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    setIsSettingsDirty(true);
    setItemDisplayOrder(prev => {
      const copy = [...prev];
      const [removed] = copy.splice(draggedIndex, 1);
      copy.splice(targetIndex, 0, removed);
      return copy;
    });
    setDraggedIndex(null);
  };

  const moveItemInSequence = (index: number, direction: 'up' | 'down') => {
    setIsSettingsDirty(true);
    setItemDisplayOrder(prev => {
      const copy = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= copy.length) return prev;
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex justify-end">
      <div className="bg-slate-900 border-l border-slate-800 w-full max-w-5xl h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        
        {/* Admin Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>⚙️ Admin Control Panel (ආහාර හා පරිමාණයන් කළමනාකරණය)</span>
                {isSettingsDirty && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    වෙනස්කම් සුරැකී නැත
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                දෛනික මෙනු, පරිමාණයන්, වට්ටෝරු, කුළුබඩු, අමතර ද්‍රව්‍ය, පිළිවෙල සහ Stock Master
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadSourceZip}
              disabled={isExportingZip}
              className="px-3 py-1.5 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 disabled:opacity-50 text-sky-300 border border-sky-500/40 text-xs font-bold flex items-center gap-1.5 transition shadow"
              title="සම්පූර්ණ Source Code ගොනු .zip එකක් ලෙස බාගත කරන්න"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isExportingZip ? 'ZIP සකසමින්...' : 'Code ZIP බාගත කරන්න'}
              </span>
              <span className="sm:hidden">ZIP</span>
            </button>
            <button
              onClick={() => {
                setIsSettingsDirty(false);
                showToast('💾 Admin Settings හි සියලු වෙනස්කම් සාර්ථකව සුරකින ලදී!', 'success');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Settings Save කරන්න</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Admin Tabs - Exactly 7 Tabs in Requirement (5) Order */}
        <div className="bg-slate-950 px-4 sm:px-6 border-b border-slate-800 flex gap-1 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'menu', label: '1. 📅 දෛනික Menu සැකසීම' },
            { id: 'scales', label: '2. 👨‍🍳 ආහාර පරිමාණයන් (Scales)' },
            { id: 'recipes', label: '3. 🍲 අමතර කෑම වට්ටෝරු' },
            { id: 'spices', label: '4. 🌶️ කුළුබඩු 14 (Page 41)' },
            { id: 'common_extra', label: '5. 📋 පොදු අමතර ද්‍රව්‍ය (Extra)' },
            { id: 'item_order', label: '6. 🔀 ආහාර ද්‍රව්‍ය පිළිවෙල (Sequence)' },
            { id: 'stock', label: '7. 📦 Stock Master' },
            { id: 'form_layout', label: '8. 📄 730a පත්‍ර සැලැස්ම' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setAdminActiveTab(t.id as any)}
              className={`py-3 px-3 border-b-2 transition whitespace-nowrap ${
                adminActiveTab === t.id
                  ? 'border-emerald-500 text-emerald-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* =========================================================================
              1. 📅 දෛනික MENU සැකසීම TAB (Requirement 1)
          ========================================================================= */}
          {adminActiveTab === 'menu' && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">දිනය (Day):</label>
                  <select
                    value={adminMenuDay}
                    onChange={(e) => setAdminMenuDay(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  >
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">අංශය (Category):</label>
                  <select
                    value={adminMenuCat}
                    onChange={(e) => setAdminMenuCat(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  >
                    {availableMenuCategories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Diet Type:</label>
                  <select
                    value={menuData[adminMenuDay]?.[adminMenuCat]?.day_type || 'F'}
                    onChange={(e) => {
                      setIsSettingsDirty(true);
                      const val = e.target.value;
                      setMenuData(prev => ({
                        ...prev,
                        [adminMenuDay]: {
                          ...prev[adminMenuDay],
                          [adminMenuCat]: {
                            ...prev[adminMenuDay]?.[adminMenuCat],
                            day_type: val
                          }
                        }
                      }));
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-emerald-400 font-bold"
                  >
                    {['V (Vegetable)', 'D (Dhal)', 'E (Egg)', 'F (Fish)', 'M (Meat/Dry Fish)'].map(dt => (
                      <option key={dt[0]} value={dt[0]}>{dt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Meals Config: Breakfast, Lunch, Dinner with Dropdowns and '+' button */}
              {(() => {
                const currentMenu = menuData[adminMenuDay]?.[adminMenuCat] || {
                  day_type: 'F',
                  Breakfast: { main: 'බත්', extra: 'පරිප්පු හොද්ද', drink: 'තේ' },
                  Lunch: { main: 'බත්', veg_gedi: 'බෝංචි', veg_kola: 'මුකුණුවැන්න', extra: 'පොල් සම්බෝල' },
                  Dinner: { main: 'බත්', veg_gedi: 'වම්බටු', veg_kola: 'කංකුං', extra: 'නැත' }
                };

                const updateField = (meal: 'Breakfast' | 'Lunch' | 'Dinner', field: string, val: string) => {
                  setIsSettingsDirty(true);
                  setMenuData(prev => ({
                    ...prev,
                    [adminMenuDay]: {
                      ...prev[adminMenuDay],
                      [adminMenuCat]: {
                        ...prev[adminMenuDay]?.[adminMenuCat],
                        [meal]: {
                          ...prev[adminMenuDay]?.[adminMenuCat]?.[meal],
                          [field]: val
                        }
                      }
                    }
                  }));
                };

                const renderDropdownWithAdd = (
                  meal: 'Breakfast' | 'Lunch' | 'Dinner',
                  field: 'main' | 'extra' | 'drink' | 'veg_gedi' | 'veg_kola',
                  label: string,
                  currentVal: string,
                  optionsList: string[]
                ) => {
                  return (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] text-slate-400 font-medium">{label}:</label>
                        <button
                          type="button"
                          onClick={() => setCustomOptionModal({
                            open: true,
                            targetMeal: meal,
                            targetField: field,
                            label: `${meal} - ${label}`,
                            value: ''
                          })}
                          className="h-5 px-1.5 rounded bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white text-[10px] font-bold flex items-center gap-0.5 transition shadow"
                          title="අලුත් අයිතමයක් Dropdown එකට එකතු කරන්න"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                      </div>
                      <select
                        value={currentVal || 'නැත'}
                        onChange={(e) => updateField(meal, field, e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                      >
                        {optionsList.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  );
                };

                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Breakfast */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <Coffee className="h-4 w-4 text-emerald-400" />
                        <h4 className="text-xs font-bold text-emerald-400">🌅 උදෑසන (Breakfast)</h4>
                      </div>
                      {renderDropdownWithAdd('Breakfast', 'main', 'ප්‍රධාන ආහාරය', currentMenu.Breakfast?.main || '', mainFoodsList)}
                      {renderDropdownWithAdd('Breakfast', 'extra', 'අමතර (Extra)', currentMenu.Breakfast?.extra || '', extraFoodsList)}
                      {renderDropdownWithAdd('Breakfast', 'drink', 'පානය (Drink)', currentMenu.Breakfast?.drink || '', drinkFoodsList)}
                    </div>

                    {/* Lunch */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <Sun className="h-4 w-4 text-amber-400" />
                        <h4 className="text-xs font-bold text-amber-400">☀️ දිවා (Lunch)</h4>
                      </div>
                      {renderDropdownWithAdd('Lunch', 'main', 'ප්‍රධාන ආහාරය', currentMenu.Lunch?.main || '', mainFoodsList)}
                      {renderDropdownWithAdd('Lunch', 'veg_gedi', 'ගෙඩි එළවළු 01', currentMenu.Lunch?.veg_gedi || '', gediVegList)}
                      {renderDropdownWithAdd('Lunch', 'veg_kola', 'කොළ එළවළු 01', currentMenu.Lunch?.veg_kola || '', kolaVegList)}
                      {renderDropdownWithAdd('Lunch', 'extra', 'අමතර (Extra)', currentMenu.Lunch?.extra || '', extraFoodsList)}
                    </div>

                    {/* Dinner */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <Moon className="h-4 w-4 text-indigo-400" />
                        <h4 className="text-xs font-bold text-indigo-400">🌙 රාත්‍රී (Dinner)</h4>
                      </div>
                      {renderDropdownWithAdd('Dinner', 'main', 'ප්‍රධාන ආහාරය', currentMenu.Dinner?.main || '', mainFoodsList)}
                      {renderDropdownWithAdd('Dinner', 'veg_gedi', 'ගෙඩි එළවළු 01', currentMenu.Dinner?.veg_gedi || '', gediVegList)}
                      {renderDropdownWithAdd('Dinner', 'veg_kola', 'කොළ එළවළු 01', currentMenu.Dinner?.veg_kola || '', kolaVegList)}
                      {renderDropdownWithAdd('Dinner', 'extra', 'අමතර (Extra)', currentMenu.Dinner?.extra || '', extraFoodsList)}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* =========================================================================
              2. 👨‍🍳 ආහාර පරිමාණයන් (SCALES) TAB (Requirement 2)
              Sub tabs: සේවක, සාමාන්‍ය රෝගී, මානසික රෝගී, ළමා රෝගී (s1, s2, s3, s4) + New Category
          ========================================================================= */}
          {adminActiveTab === 'scales' && (
            <div className="space-y-4">
              {/* Sub-tabs header with + New Category */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2 overflow-x-auto max-w-full">
                  {[
                    { id: 'staff', label: '👨‍🍳 සේවක (Staff)' },
                    { id: 'normal', label: '🏥 No 04 (සාමාන්‍ය)' },
                    { id: 'no01', label: '🥣 No 01 (දියර ආහාර)' },
                    { id: 'no06', label: '🥗 No 06 (දියවැඩියා)' },
                    { id: 'no08', label: '🥩 No 08 (අධි ප්‍රෝටීන්)' },
                    { id: 'mental', label: '🧠 මානසික රෝගී (Mental)' },
                    { id: 'child', label: '👶 ළමා රෝගී (Paediatric)' },
                    ...Object.entries(categoryScales)
                      .filter(([k]) => !['staff', 'normal', 'mental', 'no01', 'no06', 'no08'].includes(k))
                      .map(([k, v]) => ({ id: k, label: v.name }))
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setScalesActiveSubTab(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                        scalesActiveSubTab === tab.id
                          ? 'bg-emerald-600 text-white shadow'
                          : 'bg-slate-950 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setAddCategoryModal(true)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ නව Category එකක්</span>
                </button>
              </div>

              {/* Sub-tab Content */}
              {scalesActiveSubTab === 'child' ? (
                /* Paediatric S1, S2, S3, S4 sections (Requirement 2.ii) */
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {[
                        { id: 's1', label: 'S1 (06 - 12 Yrs)' },
                        { id: 's2', label: 'S2 (02 - 06 Yrs)' },
                        { id: 's3', label: 'S3 (01 - 02 Yrs)' },
                        { id: 's4', label: 'S4 (06m - 01 Yr)' }
                      ].map(pill => (
                        <button
                          key={pill.id}
                          onClick={() => setChildActiveSubPill(pill.id as any)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                            childActiveSubPill === pill.id
                              ? 'bg-pink-600 text-white shadow'
                              : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                          }`}
                        >
                          {pill.label}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setAddScaleItemModal({
                        open: true,
                        catKey: 'child',
                        childKey: childActiveSubPill,
                        name: '',
                        weight: '',
                        unit: 'g',
                        selectedSubCat: 'සියල්ල (All)'
                      })}
                      className="px-3 py-1.5 bg-pink-600/20 hover:bg-pink-600 text-pink-300 hover:text-white border border-pink-500/40 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>+ ආහාර ද්‍රව්‍යයක් එකතු කරන්න</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                          <th className="px-4 py-2.5">ළමා ආහාර ද්‍රව්‍යය (Upalēkhana 04)</th>
                          <th className="px-4 py-2.5 text-right">නියමිත පරිමාණය</th>
                          <th className="px-4 py-2.5 text-center">ඒකකය</th>
                          <th className="px-4 py-2.5 text-center w-16">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {(childScalesData[`child_${childActiveSubPill}`] || []).map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/50">
                            <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                            <td className="px-4 py-2 text-slate-200">{item.name}</td>
                            <td className="px-4 py-2 text-right">
                              <input
                                type="number"
                                step="any"
                                value={item.weightGrams}
                                onChange={(e) => {
                                  setIsSettingsDirty(true);
                                  const w = parseFloat(e.target.value) || 0;
                                  setChildScalesData((prev: any) => ({
                                    ...prev,
                                    [`child_${childActiveSubPill}`]: prev[`child_${childActiveSubPill}`].map(
                                      (it: any, i: number) => i === idx ? { ...it, weightGrams: w } : it
                                    )
                                  }));
                                }}
                                className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-right font-mono font-bold text-pink-400 text-xs"
                              />
                            </td>
                            <td className="px-4 py-2 text-center text-slate-400">{item.unit || 'g'}</td>
                            <td className="px-4 py-2 text-center">
                              <button
                                onClick={() => {
                                  setIsSettingsDirty(true);
                                  setChildScalesData((prev: any) => ({
                                    ...prev,
                                    [`child_${childActiveSubPill}`]: prev[`child_${childActiveSubPill}`].filter((_: any, i: number) => i !== idx)
                                  }));
                                }}
                                className="p-1 rounded hover:bg-slate-800 text-rose-400"
                                title="ඉවත් කරන්න"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* Regular category scales: staff, normal, mental, custom */
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {categoryScales[scalesActiveSubTab]?.name} සඳහා එක් අයෙකුට නියමිත පරිමාණයන් (Portion in Grams)
                    </span>
                    <button
                      onClick={() => setAddScaleItemModal({
                        open: true,
                        catKey: scalesActiveSubTab,
                        name: '',
                        weight: '',
                        unit: 'g',
                        selectedSubCat: 'සියල්ල (All)'
                      })}
                      className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>+ ආහාර ද්‍රව්‍යයක් එකතු කරන්න</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="px-3.5 py-2.5 w-10 text-center">#</th>
                          <th className="px-4 py-2.5">ආහාර ද්‍රව්‍යය</th>
                          <th className="px-4 py-2.5 text-right">ප්‍රමාණය (Grams)</th>
                          <th className="px-4 py-2.5 text-center w-16">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-medium">
                        {(categoryScales[scalesActiveSubTab]?.items || []).map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/50">
                            <td className="px-3.5 py-2 text-center text-slate-500 font-mono">{idx + 1}</td>
                            <td className="px-4 py-2 text-slate-200">{item.name}</td>
                            <td className="px-4 py-2 text-right">
                              <input
                                type="number"
                                step="any"
                                value={item.weightGrams}
                                onChange={(e) => {
                                  setIsSettingsDirty(true);
                                  const w = parseFloat(e.target.value) || 0;
                                  setCategoryScales(prev => {
                                    const copy = { ...prev };
                                    copy[scalesActiveSubTab].items[idx].weightGrams = w;
                                    return copy;
                                  });
                                }}
                                className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-right font-mono font-bold text-emerald-400 text-xs"
                              />
                            </td>
                            <td className="px-4 py-2 text-center">
                              <button
                                onClick={() => {
                                  setIsSettingsDirty(true);
                                  setCategoryScales(prev => {
                                    const copy = { ...prev };
                                    copy[scalesActiveSubTab].items = copy[scalesActiveSubTab].items.filter((_, i) => i !== idx);
                                    return copy;
                                  });
                                }}
                                className="p-1 rounded hover:bg-slate-800 text-rose-400"
                                title="ඉවත් කරන්න"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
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
              3. 🍲 අමතර කෑම වට්ටෝරු TAB (Requirement 3)
              + New Dish/Portion, + New Ingredient inside each portion
          ========================================================================= */}
          {adminActiveTab === 'recipes' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    අමතර කෑම සඳහා වට්ටෝරු සහ අමුද්‍රව්‍ය (Grams per portion)
                  </h3>
                  <p className="text-xs text-slate-400">
                    පරිප්පු හොද්ද, සම්බෝල වැනි අමතර කෑම වලට අවශ්‍ය අමුද්‍රව්‍ය ප්‍රමාණ
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const allMenuExtras = new Set<string>();
                      Object.values(menuData).forEach(dayCat => {
                        Object.values(dayCat).forEach(meal => {
                          ['Breakfast', 'Lunch', 'Dinner'].forEach(m => {
                            const ex = (meal as any)[m]?.extra;
                            if (ex && ex !== 'නැත') allMenuExtras.add(ex);
                          });
                        });
                      });
                      DEFAULT_EXTRA_ITEMS_LIST.forEach((ex: string) => {
                        if (ex && ex !== 'නැත') allMenuExtras.add(ex);
                      });

                      const existingNames = new Set(recipes.map(r => r.name.toLowerCase()));
                      const toAdd: RecipeDish[] = [];

                      allMenuExtras.forEach(dishName => {
                        const isPresent = Array.from(existingNames).some(n => n.includes(dishName.toLowerCase()));
                        if (!isPresent) {
                          toAdd.push({
                            id: 'dish_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
                            name: `🍲 ${dishName}`,
                            ingredients: [
                              { name: 'රතු ළූණු', weightGrams: 5 },
                              { name: 'ලුණු', weightGrams: 1.5 }
                            ]
                          });
                        }
                      });

                      if (toAdd.length > 0) {
                        setIsSettingsDirty(true);
                        setRecipes(prev => [...prev, ...toAdd]);
                        showToast(`දෛනික මෙනුවේ ඇති අමතර කෑම ${toAdd.length}ක් වට්ටෝරු වලට එකතු කරන ලදී!`, 'success');
                      } else {
                        showToast('දෛනික මෙනුවේ ඇති සියලුම අමතර කෑම දැනටමත් වට්ටෝරු වල ඇත.', 'info');
                      }
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1"
                    title="දෛනික මෙනුවේ අමතර කෑම (Extra) වලින් තවමත් වට්ටෝරු නැති ඒවා ස්වයංක්‍රීයව එකතු කරන්න"
                  >
                    <span>🔄 මෙනුවේ අමතර කෑම Sync කරන්න</span>
                  </button>
                  <button
                    onClick={() => setAddRecipeModal(true)}
                    className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>+ අලුත් කෑම වර්ගයක් / Portion එකක්</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recipes.map(recipe => (
                  <div key={recipe.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <h4 className="text-xs font-bold text-amber-300">{recipe.name}</h4>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setAddIngredientModal({
                            open: true,
                            recipeId: recipe.id,
                            name: '',
                            weight: '',
                            selectedSubCat: 'සියල්ල (All)'
                          })}
                          className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-bold flex items-center gap-0.5"
                        >
                          <Plus className="h-3 w-3" />
                          <span>+ Ingredient</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`'${recipe.name}' වට්ටෝරුව ඉවත් කිරීමට අවශ්‍යද?`)) {
                              setIsSettingsDirty(true);
                              setRecipes(prev => prev.filter(r => r.id !== recipe.id));
                            }
                          }}
                          className="p-1 rounded hover:bg-slate-800 text-rose-400"
                          title="වට්ටෝරුව මකන්න"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {recipe.ingredients.map((ing, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-900">
                          <span className="text-slate-300">{ing.name}</span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="any"
                              value={ing.weightGrams}
                              onChange={(e) => {
                                setIsSettingsDirty(true);
                                const w = parseFloat(e.target.value) || 0;
                                setRecipes(prev => prev.map(r => r.id === recipe.id ? {
                                  ...r,
                                  ingredients: r.ingredients.map((item, i) => i === idx ? { ...item, weightGrams: w } : item)
                                } : r));
                              }}
                              className="w-16 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-right font-mono text-amber-400 text-xs"
                            />
                            <span className="text-slate-500 text-[10px]">g</span>
                            <button
                              onClick={() => {
                                setIsSettingsDirty(true);
                                setRecipes(prev => prev.map(r => r.id === recipe.id ? {
                                  ...r,
                                  ingredients: r.ingredients.filter((_, i) => i !== idx)
                                } : r));
                              }}
                              className="p-0.5 hover:text-rose-400 text-slate-500"
                              title="අමුද්‍රව්‍යය ඉවත් කරන්න"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================================================
              4. 🌶️ කුළුබඩු 14 (PAGE 41) TAB
          ========================================================================= */}
          {adminActiveTab === 'spices' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    පිටුව 41 හි සඳහන් කුළුබඩු 14 සහ අමතර කුළුබඩු (Base Portion - g)
                  </h3>
                  <p className="text-xs text-slate-400">
                    එක් වේලක් සඳහා එක් පුද්ගලයෙකුට නියමිත කුළුබඩු ප්‍රමාණය (Grams)
                  </p>
                </div>
                <button
                  onClick={() => setAddSpiceModal({
                    open: true,
                    code: '',
                    name: '',
                    weight: '',
                    selectedSubCat: 'සියල්ල (All)'
                  })}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ Add New (නව කුළුබඩුවක්)</span>
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5 w-24">අනු අංකය</th>
                      <th className="px-4 py-2.5">කුළුබඩු වර්ගය</th>
                      <th className="px-4 py-2.5 text-right">කොටසක ප්‍රමාණය (g)</th>
                      <th className="px-4 py-2.5 text-center w-16">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium">
                    {spicesScales.map((spice, idx) => (
                      <tr key={spice.code || idx} className="hover:bg-slate-900/50">
                        <td className="px-4 py-2 font-mono text-slate-400">{spice.code}</td>
                        <td className="px-4 py-2 text-slate-200">{spice.name}</td>
                        <td className="px-4 py-2 text-right">
                          <input
                            type="number"
                            step="any"
                            value={spice.weightGrams}
                            onChange={(e) => {
                              setIsSettingsDirty(true);
                              const w = parseFloat(e.target.value) || 0;
                              setSpicesScales(prev => prev.map((s, i) => i === idx ? { ...s, weightGrams: w } : s));
                            }}
                            className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-right font-mono font-bold text-emerald-400 text-xs"
                          />
                        </td>
                        <td className="px-4 py-2 text-center">
                          <button
                            onClick={() => {
                              if (confirm(`'${spice.name}' කුළුබඩු ලැයිස්තුවෙන් ඉවත් කිරීමට අවශ්‍යද?`)) {
                                setIsSettingsDirty(true);
                                setSpicesScales(prev => prev.filter((_, i) => i !== idx));
                                showToast(`'${spice.name}' ඉවත් කරන ලදී.`, 'info');
                              }
                            }}
                            className="p-1 rounded hover:bg-slate-800 text-rose-400"
                            title="ඉවත් කරන්න"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================================
              5. 📋 පොදු අමතර ද්‍රව්‍ය (EXTRA) TAB (Requirement 5)
          ========================================================================= */}
          {adminActiveTab === 'common_extra' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    පොදු අමතර ආහාර ලැයිස්තුව (Common Extra Items for Patient Popup)
                  </h3>
                  <p className="text-xs text-slate-400">
                    මෙම ද්‍රව්‍ය Patient Extra Sheet එක විවෘත කළ විට පෙරනිමියෙන් දිස්වේ.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {commonExtraItems.map((item, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <strong className="text-xs font-bold text-slate-200 block">{item.name}</strong>
                      <span className="text-[10px] text-slate-500">ඒකකය: {item.unit}</span>
                    </div>
                    <button
                      onClick={() => {
                        setIsSettingsDirty(true);
                        setCommonExtraItems(prev => prev.filter((_, i) => i !== idx));
                      }}
                      className="p-1 rounded bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300"
                      title="ඉවත් කරන්න"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Common Extra Item (Requirement: Dropdown from stock list & auto unit) */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <Plus className="h-4 w-4" />
                    <span>නව පොදු අමතර ආහාරයක් එක් කරන්න (Add Common Extra Item)</span>
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    * තොග ලැයිස්තුවේ ඇති ආහාර වලින් තෝරන්න (ඒකකය ඉබේ පැමිණේ)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Food Item Dropdown from Stock List */}
                  <div className="flex-1 min-w-[240px]">
                    <select
                      value={selectedCommonExtraStockId}
                      onChange={(e) => setSelectedCommonExtraStockId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">-- ආහාර ද්‍රව්‍යය තෝරන්න (Select from Stock) --</option>
                      {stockCategoriesForCommon.map(cat => {
                        const itemsInCat = stockList.filter(s => (s.category || 'වෙනත්') === cat);
                        if (itemsInCat.length === 0) return null;
                        return (
                          <optgroup key={cat} label={`📦 ${cat}`}>
                            {itemsInCat.map(s => {
                              const isAlreadyAdded = commonExtraItems.some(c => c.name === s.name);
                              return (
                                <option key={s.id} value={s.id} disabled={isAlreadyAdded}>
                                  {s.name} ({s.unit}){isAlreadyAdded ? ' ✓ [දැනටමත් ඇතුළත් කර ඇත]' : ''}
                                </option>
                              );
                            })}
                          </optgroup>
                        );
                      })}
                    </select>
                  </div>

                  {/* Auto-populated Unit Display */}
                  <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs">
                    <span className="text-[11px] text-slate-400">ඒකකය:</span>
                    <span className="font-bold font-mono text-emerald-400 min-w-[48px] text-center">
                      {selectedStockItemForCommon?.unit || '—'}
                    </span>
                  </div>

                  {/* Add Button */}
                  <button
                    onClick={() => {
                      if (!selectedStockItemForCommon) {
                        showToast("කරුණාකර තොග ලැයිස්තුවෙන් ආහාර ද්‍රව්‍යයක් තෝරන්න.", "warning");
                        return;
                      }
                      if (commonExtraItems.some(c => c.name === selectedStockItemForCommon.name)) {
                        showToast(`'${selectedStockItemForCommon.name}' දැනටමත් පොදු අමතර ලැයිස්තුවේ ඇත.`, 'info');
                        return;
                      }
                      setIsSettingsDirty(true);
                      setCommonExtraItems(prev => [
                        ...prev,
                        {
                          name: selectedStockItemForCommon.name,
                          unit: selectedStockItemForCommon.unit || 'ඒකක'
                        }
                      ]);
                      showToast(`'${selectedStockItemForCommon.name}' සාර්ථකව එකතු කරන ලදී!`, 'success');
                      setSelectedCommonExtraStockId('');
                    }}
                    disabled={!selectedStockItemForCommon}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow flex items-center gap-1.5 transition"
                  >
                    <Plus className="h-4 w-4" />
                    <span>එකතු කරන්න</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              6. 🔀 ආහාර ද්‍රව්‍ය පිළිවෙල (SEQUENCE) TAB (Requirement 5 & 6)
              Native HTML5 Drag & Drop + Up/Down arrows!
          ========================================================================= */}
          {adminActiveTab === 'item_order' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    ඇණවුම් පත්‍රිකාවේ ආහාර ද්‍රව්‍ය පෙළගැසෙන පිළිවෙල (Drag &amp; Drop Reordering)
                  </h3>
                  <p className="text-xs text-slate-400">
                    පත්‍රිකාවේ ඉහළ සිට පහළට ආහාර වර්ග තිබිය යුතු ස්ථානය Drag කර හෝ ඊතල මඟින් සකසන්න.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsSettingsDirty(true);
                    setItemDisplayOrder(DEFAULT_ITEM_DISPLAY_ORDER);
                  }}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>පෙරනිමි පිළිවෙලට ගන්න</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[500px] overflow-y-auto pr-2">
                {itemDisplayOrder.map((item, idx) => (
                  <div
                    key={item}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragOver={(e) => handleDragOver(e, idx)}
                    onDrop={() => handleDrop(idx)}
                    className={`bg-slate-950 p-2.5 rounded-xl border flex items-center justify-between transition cursor-grab active:cursor-grabbing ${
                      draggedIndex === idx
                        ? 'border-emerald-500 bg-emerald-950/20 opacity-50'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <GripVertical className="h-4 w-4 text-slate-500 hover:text-slate-300" />
                      <span className="w-6 h-6 rounded bg-slate-900 text-emerald-400 font-mono font-bold text-xs flex items-center justify-center border border-slate-800">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-slate-200">{item}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        disabled={idx === 0}
                        onClick={() => moveItemInSequence(idx, 'up')}
                        className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="ඉහළට ගෙනියන්න"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        disabled={idx === itemDisplayOrder.length - 1}
                        onClick={() => moveItemInSequence(idx, 'down')}
                        className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="පහළට ගෙනියන්න"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminActiveTab === 'form_layout' && (
            <FormLayoutEditor
              layout={formLayout}
              setLayout={setFormLayout}
              onDirty={() => setIsSettingsDirty(true)}
              itemNames={Array.from(new Set([
                ...Object.values(categoryScales).flatMap(c => c.items.map(i => i.name)),
                ...Object.values(childScalesData).flatMap((arr: any) => (arr || []).map((i: any) => i.name)),
                ...commonExtraItems.map(c => c.name)
              ]))}
            />
          )}

          {/* =========================================================================
              7. 📦 STOCK MASTER TAB (Requirement 4 & 5)
              Column: "වටිනාකම" added + Delete action added!
          ========================================================================= */}
          {adminActiveTab === 'stock' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow">
                    <Upload className="h-3.5 w-3.5" />
                    <span>📁 Import Excel (Sheets 5ම)</span>
                    <input type="file" accept=".xlsx,.xls" onChange={handleExcelImport} className="hidden" />
                  </label>
                  <button
                    onClick={() => setAddStockModal(true)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>+ අලුත් ද්‍රව්‍යයක්</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedStockCat}
                    onChange={(e) => setSelectedStockCat(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1 text-xs text-slate-200"
                  >
                    {['සියල්ල (All)', 'එළවළු සහ පළතුරු', 'මස් හා බිත්තර', 'වියලි ආහාර', 'බේකරි නිෂ්පාදන', 'ඇසුරුම් කළ ආහාර ද්‍රව්‍ය'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="සොයන්න..."
                    value={stockSearchQuery}
                    onChange={(e) => setStockSearchQuery(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1 text-xs text-slate-200"
                  />
                </div>
              </div>

              {/* Requirement 4: Table with 'වටිනාකම' column and Delete action button */}
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 max-h-96">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 w-10 text-center">ID</th>
                      <th className="px-3 py-2 w-16">කේතය</th>
                      <th className="px-4 py-2">ආහාර වර්ගය</th>
                      <th className="px-3 py-2">Sub-Type</th>
                      <th className="px-3 py-2 text-center">ඒකකය</th>
                      <th className="px-3 py-2 text-right">මාසික අවශ්‍යතාව</th>
                      <th className="px-3 py-2 text-right">ඒකකයක මිල (රු.)</th>
                      <th className="px-3 py-2 text-right text-emerald-400 font-bold">වටිනාකම (රු.)</th>
                      <th className="px-3 py-2 text-center w-20">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-medium">
                    {stockList
                      .filter(s => selectedStockCat === 'සියල්ල (All)' || s.category === selectedStockCat)
                      .filter(s => !stockSearchQuery || s.name.toLowerCase().includes(stockSearchQuery.toLowerCase()) || s.code.includes(stockSearchQuery))
                      .map(stock => {
                        const totalValue = stock.monthly_qty * stock.unit_price;
                        return (
                          <tr key={stock.id} className="hover:bg-slate-900/50 transition">
                            <td className="px-3 py-1.5 text-center text-slate-500 font-mono">{stock.id}</td>
                            <td className="px-3 py-1.5 font-mono text-slate-400">{stock.code}</td>
                            <td className="px-4 py-1.5 font-semibold text-slate-200">{stock.name}</td>
                            <td className="px-3 py-1.5 text-slate-400">{stock.sub_type}</td>
                            <td className="px-3 py-1.5 text-center text-slate-400 font-mono">{stock.unit}</td>
                            <td className="px-3 py-1.5 text-right font-mono text-slate-200">{stock.monthly_qty}</td>
                            <td className="px-3 py-1.5 text-right font-mono text-slate-300">
                              {stock.unit_price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                            {/* Requirement 4.ii: වටිනාකම column */}
                            <td className="px-3 py-1.5 text-right font-mono text-emerald-400 font-bold">
                              {totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                            {/* Requirement 4.i: Actions with Edit AND Delete */}
                            <td className="px-3 py-1.5 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => setEditingStockItem(stock)}
                                  className="p-1 rounded hover:bg-slate-800 text-amber-400"
                                  title="Edit කරන්න"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`'${stock.name}' තොග ලැයිස්තුවෙන් ඉවත් කිරීමට අවශ්‍යද?`)) {
                                      setIsSettingsDirty(true);
                                      setStockList(prev => prev.filter(s => s.id !== stock.id));
                                      showToast(`'${stock.name}' ඉවත් කරන ලදී.`, 'info');
                                    }
                                  }}
                                  className="p-1 rounded hover:bg-slate-800 text-rose-400"
                                  title="Delete කරන්න"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* =========================================================================
          MODAL 1: ADD CUSTOM OPTION TO MENU DROPDOWNS (Requirement 1.ii)
      ========================================================================= */}
      {customOptionModal.open && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-emerald-400" />
                <span>+ අලුත් අයිතමයක් එකතු කරන්න</span>
              </h3>
              <button onClick={() => setCustomOptionModal(prev => ({ ...prev, open: false }))}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">
                අලුත් අයිතමයේ නම ({customOptionModal.label}):
              </label>
              <input
                type="text"
                autoFocus
                placeholder="උදා: රතු කැකුළු බත් / සුප්..."
                value={customOptionModal.value}
                onChange={(e) => setCustomOptionModal(prev => ({ ...prev, value: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveCustomOption();
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setCustomOptionModal(prev => ({ ...prev, open: false }))}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCustomOption}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow"
              >
                එකතු කර තෝරන්න
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: ADD CATEGORY (Requirement 2.iii)
      ========================================================================= */}
      {addCategoryModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-emerald-400" />
                <span>+ අලුත් Category එකක් (Scale Category)</span>
              </h3>
              <button onClick={() => setAddCategoryModal(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">
                Category නම (උදා: දියවැඩියා රෝගී / Diabetic):
              </label>
              <input
                type="text"
                autoFocus
                placeholder="Category Name..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setAddCategoryModal(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newCatName.trim()) return;
                  const catKey = 'cat_' + Date.now();
                  setIsSettingsDirty(true);
                  setCategoryScales(prev => ({
                    ...prev,
                    [catKey]: {
                      name: newCatName.trim(),
                      items: [
                        { name: 'හාල් (Rice)', weightGrams: 100 },
                        { name: 'අළුත් මාළු (Fresh Fish)', weightGrams: 75 },
                        { name: 'ගෙඩි එළවළු (Gedi Veg)', weightGrams: 60 },
                        { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 40 },
                        { name: 'පොල් (Coconut)', weightGrams: 75 }
                      ]
                    }
                  }));
                  setScalesActiveSubTab(catKey);
                  setAddCategoryModal(false);
                  setNewCatName('');
                  showToast(`'${newCatName.trim()}' Category එක සාර්ථකව නිර්මාණය විය!`, 'success');
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow"
              >
                Create Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: ADD SCALE ITEM (Requirement 2.iv)
      ========================================================================= */}
      {addScaleItemModal.open && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-emerald-400" />
                <span>+ ආහාර ද්‍රව්‍යයක් ඇතුළත් කරන්න (Add Scale Item)</span>
              </h3>
              <button onClick={() => setAddScaleItemModal(prev => ({ ...prev, open: false }))}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Requirement 2.vi: Sub-Category filter from Stock Master */}
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-semibold">
                  1. තොග කාණ්ඩය / Sub-Category (Stock Master):
                </label>
                <select
                  value={addScaleItemModal.selectedSubCat || 'සියල්ල (All)'}
                  onChange={(e) => {
                    const sub = e.target.value;
                    setAddScaleItemModal(prev => ({ ...prev, selectedSubCat: sub, name: '' }));
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {stockSubCategories.map(sc => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
                </select>
              </div>

              {/* Requirement 2.iv: Dropdown of food items (only items not already in the scale) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-slate-400 font-semibold">
                    2. ආහාර ද්‍රව්‍යයේ නම (දැනට නැති ඒවා පමණි):
                  </label>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    {availableScaleStockItems.length} available
                  </span>
                </div>
                <select
                  value={addScaleItemModal.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    const matched = stockList.find(s => s.name === val);
                    setAddScaleItemModal(prev => ({
                      ...prev,
                      name: val,
                      unit: matched?.unit || prev.unit || 'g'
                    }));
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">-- ආහාර ද්‍රව්‍යයක් තෝරන්න (Select Item) --</option>
                  {availableScaleStockItems.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.unit}) {s.sub_type !== '-' ? `[${s.sub_type}]` : `[${s.category}]`}
                    </option>
                  ))}
                </select>
                {availableScaleStockItems.length === 0 && (
                  <span className="text-[10px] text-amber-400 block mt-1">
                    ⚠️ මෙම කාණ්ඩයේ සියලුම ආහාර දැනටමත් මෙම පරිමාණයට එකතු කර ඇත.
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">ප්‍රමාණය:</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="50"
                    value={addScaleItemModal.weight}
                    onChange={(e) => setAddScaleItemModal(prev => ({ ...prev, weight: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">ඒකකය (Auto/Editable):</label>
                  <input
                    type="text"
                    value={addScaleItemModal.unit}
                    onChange={(e) => setAddScaleItemModal(prev => ({ ...prev, unit: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setAddScaleItemModal(prev => ({ ...prev, open: false }))}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                disabled={!addScaleItemModal.name.trim()}
                onClick={() => {
                  if (!addScaleItemModal.name.trim()) return;
                  const w = typeof addScaleItemModal.weight === 'number' ? addScaleItemModal.weight : 0;
                  setIsSettingsDirty(true);

                  if (addScaleItemModal.catKey === 'child' && addScaleItemModal.childKey) {
                    setChildScalesData((prev: any) => ({
                      ...prev,
                      [`child_${addScaleItemModal.childKey}`]: [
                        ...(prev[`child_${addScaleItemModal.childKey}`] || []),
                        { name: addScaleItemModal.name.trim(), weightGrams: w, unit: addScaleItemModal.unit || 'g' }
                      ]
                    }));
                  } else {
                    setCategoryScales(prev => {
                      const copy = { ...prev };
                      if (copy[addScaleItemModal.catKey]) {
                        copy[addScaleItemModal.catKey].items.push({
                          name: addScaleItemModal.name.trim(),
                          weightGrams: w,
                          unit: addScaleItemModal.unit
                        });
                      }
                      return copy;
                    });
                  }

                  showToast(`'${addScaleItemModal.name.trim()}' සාර්ථකව එකතු විය!`, 'success');
                  setAddScaleItemModal(prev => ({ ...prev, open: false, name: '', weight: '' }));
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow"
              >
                Save Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: ADD RECIPE DISH (Requirement 3.i)
      ========================================================================= */}
      {addRecipeModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-amber-400" />
                <span>+ අලුත් කෑම වර්ගයක් / Portion එකක්</span>
              </h3>
              <button onClick={() => setAddRecipeModal(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">
                කෑම වර්ගයේ නම (උදා: 🍲 ලුණු මිරිස් / කැරට් සම්බෝල):
              </label>
              <input
                type="text"
                autoFocus
                placeholder="Dish Name..."
                value={newRecipeName}
                onChange={(e) => setNewRecipeName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setAddRecipeModal(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newRecipeName.trim()) return;
                  setIsSettingsDirty(true);
                  const newDish: RecipeDish = {
                    id: 'dish_' + Date.now(),
                    name: newRecipeName.trim().startsWith('🍲') ? newRecipeName.trim() : `🍲 ${newRecipeName.trim()}`,
                    ingredients: [
                      { name: 'අමුද්‍රව්‍ය 01', weightGrams: 10 }
                    ]
                  };
                  setRecipes(prev => [...prev, newDish]);
                  setNewRecipeName('');
                  setAddRecipeModal(false);
                  showToast(`'${newDish.name}' සාර්ථකව එකතු විය!`, 'success');
                }}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold shadow"
              >
                Create Dish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 5: ADD INGREDIENT TO RECIPE (Requirement 3.ii & 2.vi)
      ========================================================================= */}
      {addIngredientModal.open && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-amber-400" />
                <span>+ අමුද්‍රව්‍යයක් ඇතුළත් කරන්න (Add Ingredient)</span>
              </h3>
              <button onClick={() => setAddIngredientModal(prev => ({ ...prev, open: false }))}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Requirement 2.vi: Sub-Category filter */}
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-semibold">
                  1. තොග කාණ්ඩය / Sub-Category (Stock Master):
                </label>
                <select
                  value={addIngredientModal.selectedSubCat || 'සියල්ල (All)'}
                  onChange={(e) => {
                    const sub = e.target.value;
                    setAddIngredientModal(prev => ({ ...prev, selectedSubCat: sub, name: '' }));
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {stockSubCategories.map(sc => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
                </select>
              </div>

              {/* Requirement 2.vi: Ingredient name dropdown (only items not already in the recipe) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-slate-400 font-semibold">
                    2. අමුද්‍රව්‍යයේ නම (දැනට නැති ඒවා පමණි):
                  </label>
                  <span className="text-[10px] text-amber-400 font-mono">
                    {availableRecipeStockItems.length} available
                  </span>
                </div>
                <select
                  value={addIngredientModal.name}
                  onChange={(e) => setAddIngredientModal(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- අමුද්‍රව්‍යයක් තෝරන්න (Select Item) --</option>
                  {availableRecipeStockItems.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.unit}) {s.sub_type !== '-' ? `[${s.sub_type}]` : `[${s.category}]`}
                    </option>
                  ))}
                </select>
                {availableRecipeStockItems.length === 0 && (
                  <span className="text-[10px] text-amber-400 block mt-1">
                    ⚠️ මෙම කාණ්ඩයේ සියලුම අමුද්‍රව්‍ය දැනටමත් මෙම වට්ටෝරුවට ඇතුළත් කර ඇත.
                  </span>
                )}
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">ප්‍රමාණය (Grams per portion):</label>
                <input
                  type="number"
                  step="any"
                  placeholder="5"
                  value={addIngredientModal.weight}
                  onChange={(e) => setAddIngredientModal(prev => ({ ...prev, weight: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setAddIngredientModal(prev => ({ ...prev, open: false }))}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                disabled={!addIngredientModal.name.trim()}
                onClick={() => {
                  if (!addIngredientModal.name.trim()) return;
                  const w = typeof addIngredientModal.weight === 'number' ? addIngredientModal.weight : 0;
                  setIsSettingsDirty(true);
                  setRecipes(prev => prev.map(r => r.id === addIngredientModal.recipeId ? {
                    ...r,
                    ingredients: [...r.ingredients, { name: addIngredientModal.name.trim(), weightGrams: w }]
                  } : r));
                  showToast(`'${addIngredientModal.name.trim()}' සාර්ථකව එකතු විය!`, 'success');
                  setAddIngredientModal(prev => ({ ...prev, open: false, name: '', weight: '' }));
                }}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow"
              >
                Add Ingredient
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 5.b: ADD SPICE (Requirement 2.v & 2.vi)
      ========================================================================= */}
      {addSpiceModal.open && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-emerald-400" />
                <span>+ නව කුළුබඩුවක් එක් කරන්න (Add Spice)</span>
              </h3>
              <button onClick={() => setAddSpiceModal(prev => ({ ...prev, open: false }))}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Requirement 2.vi: Sub-Category filter */}
              <div>
                <label className="text-[10px] text-slate-400 block mb-1 font-semibold">
                  1. තොග කාණ්ඩය / Sub-Category (Stock Master):
                </label>
                <select
                  value={addSpiceModal.selectedSubCat || 'සියල්ල (All)'}
                  onChange={(e) => {
                    const sub = e.target.value;
                    setAddSpiceModal(prev => ({ ...prev, selectedSubCat: sub, name: '' }));
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {stockSubCategories.map(sc => (
                    <option key={sc} value={sc}>{sc}</option>
                  ))}
                </select>
              </div>

              {/* Requirement 2.vi: Spice name dropdown (only items not already in spicesScales) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] text-slate-400 font-semibold">
                    2. කුළුබඩු වර්ගයේ නම (දැනට නැති ඒවා පමණි):
                  </label>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    {availableSpiceStockItems.length} available
                  </span>
                </div>
                <select
                  value={addSpiceModal.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    const matched = stockList.find(s => s.name === val);
                    setAddSpiceModal(prev => ({
                      ...prev,
                      name: val,
                      code: matched?.code || String(Date.now()).slice(-4)
                    }));
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">-- කුළුබඩුවක් තෝරන්න (Select Item) --</option>
                  {availableSpiceStockItems.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} [{s.code}] {s.sub_type !== '-' ? `[${s.sub_type}]` : `[${s.category}]`}
                    </option>
                  ))}
                </select>
                {availableSpiceStockItems.length === 0 && (
                  <span className="text-[10px] text-amber-400 block mt-1">
                    ⚠️ මෙම කාණ්ඩයේ සියලුම අයිතම දැනටමත් කුළුබඩු ලැයිස්තුවට එකතු කර ඇත.
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">අනු අංකය (Code):</label>
                  <input
                    type="text"
                    value={addSpiceModal.code}
                    onChange={(e) => setAddSpiceModal(prev => ({ ...prev, code: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">කොටසක බර (g):</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="1.0"
                    value={addSpiceModal.weight}
                    onChange={(e) => setAddSpiceModal(prev => ({ ...prev, weight: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setAddSpiceModal(prev => ({ ...prev, open: false }))}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                disabled={!addSpiceModal.name.trim()}
                onClick={() => {
                  if (!addSpiceModal.name.trim()) return;
                  const w = typeof addSpiceModal.weight === 'number' ? addSpiceModal.weight : 0;
                  setIsSettingsDirty(true);
                  setSpicesScales(prev => [
                    ...prev,
                    {
                      code: addSpiceModal.code || String(Date.now()).slice(-4),
                      name: addSpiceModal.name.trim(),
                      weightGrams: w
                    }
                  ]);
                  showToast(`'${addSpiceModal.name.trim()}' කුළුබඩු ලැයිස්තුවට එක් කරන ලදී!`, 'success');
                  setAddSpiceModal(prev => ({ ...prev, open: false, name: '', code: '', weight: '' }));
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow"
              >
                Save Spice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 6: ADD STOCK ITEM
      ========================================================================= */}
      {addStockModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="h-4 w-4 text-emerald-400" />
                <span>+ අලුත් Stock Master අයිතමයක්</span>
              </h3>
              <button onClick={() => setAddStockModal(false)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">කාණ්ඩය (Category):</label>
                  <select
                    value={newStockItem.category}
                    onChange={(e) => setNewStockItem({ ...newStockItem, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  >
                    {['වියලි ආහාර', 'එළවළු සහ පළතුරු', 'මස් හා බිත්තර', 'බේකරි නිෂ්පාදන', 'ඇසුරුම් කළ ආහාර ද්‍රව්‍ය'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">කේතය (Code):</label>
                  <input
                    type="text"
                    value={newStockItem.code || ''}
                    onChange={(e) => setNewStockItem({ ...newStockItem, code: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">ආහාර වර්ගයේ නම:</label>
                <input
                  type="text"
                  value={newStockItem.name || ''}
                  onChange={(e) => setNewStockItem({ ...newStockItem, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Sub-Type:</label>
                  <select
                    value={newStockItem.sub_type}
                    onChange={(e) => setNewStockItem({ ...newStockItem, sub_type: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  >
                    <option value="ගෙඩි එළවළු">ගෙඩි එළවළු</option>
                    <option value="කොළ එළවළු">කොළ එළවළු</option>
                    <option value="පළතුරු">පළතුරු</option>
                    <option value="වෙනත්">වෙනත්</option>
                    <option value="-">-</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">ඒකකය (Unit):</label>
                  <input
                    type="text"
                    value={newStockItem.unit || ''}
                    onChange={(e) => setNewStockItem({ ...newStockItem, unit: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">මාසික අවශ්‍යතාව:</label>
                  <input
                    type="number"
                    value={newStockItem.monthly_qty || 0}
                    onChange={(e) => setNewStockItem({ ...newStockItem, monthly_qty: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">ඒකකයක මිල (රු.):</label>
                  <input
                    type="number"
                    value={newStockItem.unit_price || 0}
                    onChange={(e) => setNewStockItem({ ...newStockItem, unit_price: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setAddStockModal(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newStockItem.name?.trim()) return;
                  setIsSettingsDirty(true);
                  const itemToAdd: StockItem = {
                    id: Date.now(),
                    category: newStockItem.category || 'වියලි ආහාර',
                    code: newStockItem.code || String(Date.now()).slice(-4),
                    name: newStockItem.name.trim(),
                    sub_type: newStockItem.sub_type || '-',
                    unit: newStockItem.unit || 'kg',
                    monthly_qty: newStockItem.monthly_qty || 0,
                    unit_price: newStockItem.unit_price || 0,
                    issued_to_date: 0
                  };
                  setStockList(prev => [...prev, itemToAdd]);
                  setAddStockModal(false);
                  showToast(`'${itemToAdd.name}' Stock Master වෙත එකතු විය!`, 'success');
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow"
              >
                Save Stock Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 7: EDIT STOCK ITEM
      ========================================================================= */}
      {editingStockItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit className="h-4 w-4 text-amber-400" />
                <span>Edit Stock Item — {editingStockItem.name}</span>
              </h3>
              <button onClick={() => setEditingStockItem(null)}>
                <X className="h-4 w-4 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Sub-Type:</label>
                <select
                  value={editingStockItem.sub_type}
                  onChange={(e) => setEditingStockItem({ ...editingStockItem, sub_type: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                >
                  <option value="ගෙඩි එළවළු">ගෙඩි එළවළු</option>
                  <option value="කොළ එළවළු">කොළ එළවළු</option>
                  <option value="පළතුරු">පළතුරු</option>
                  <option value="වෙනත්">වෙනත්</option>
                  <option value="-">-</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">මාසික අවශ්‍යතාව (Monthly Qty):</label>
                <input
                  type="number"
                  value={editingStockItem.monthly_qty}
                  onChange={(e) => setEditingStockItem({ ...editingStockItem, monthly_qty: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono font-bold text-emerald-400"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">ඒකකයක මිල (රු.):</label>
                <input
                  type="number"
                  value={editingStockItem.unit_price}
                  onChange={(e) => setEditingStockItem({ ...editingStockItem, unit_price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                />
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                <span className="text-slate-400">ගණනය කළ වටිනාකම:</span>
                <span className="font-mono font-bold text-emerald-400">
                  රු. {(editingStockItem.monthly_qty * editingStockItem.unit_price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setEditingStockItem(null)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setIsSettingsDirty(true);
                  setStockList(prev => prev.map(s => s.id === editingStockItem.id ? editingStockItem : s));
                  setEditingStockItem(null);
                  showToast('Stock item updated!', 'success');
                }}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs shadow"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
