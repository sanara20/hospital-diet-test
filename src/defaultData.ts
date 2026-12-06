import { StockItem, DayCategoryMenu, ScaleItem, RecipeDish, SpiceScaleItem, CommonExtraItem } from './types';

export const DEFAULT_STOCK_ITEMS: StockItem[] = [
  { id: 1, category: 'වියලි ආහාර', code: '1001', name: 'සුදු කැකුළු හාල්', sub_type: '-', unit: 'kg', monthly_qty: 1200, unit_price: 220, issued_to_date: 240 },
  { id: 2, category: 'වියලි ආහාර', code: '1002', name: 'රතු කැකුළු හාල්', sub_type: '-', unit: 'kg', monthly_qty: 800, unit_price: 215, issued_to_date: 160 },
  { id: 3, category: 'වියලි ආහාර', code: '1005', name: 'පරිප්පු (Dhal)', sub_type: '-', unit: 'kg', monthly_qty: 350, unit_price: 320, issued_to_date: 72 },
  { id: 4, category: 'වියලි ආහාර', code: '1010', name: 'සීනි (Sugar)', sub_type: '-', unit: 'kg', monthly_qty: 150, unit_price: 275, issued_to_date: 31 },
  { id: 5, category: 'වියලි ආහාර', code: '1015', name: 'තේ කොළ (Tea Leaves)', sub_type: '-', unit: 'kg', monthly_qty: 40, unit_price: 1400, issued_to_date: 8.5 },
  { id: 6, category: 'වියලි ආහාර', code: '1020', name: 'කැකුළු පොල් (Coconuts)', sub_type: '-', unit: 'ගෙඩි', monthly_qty: 1500, unit_price: 110, issued_to_date: 320 },
  { id: 7, category: 'මස් හා බිත්තර', code: '2001', name: 'අළුත් මාළු (Fresh Fish)', sub_type: '-', unit: 'kg', monthly_qty: 450, unit_price: 950, issued_to_date: 92 },
  { id: 8, category: 'මස් හා බිත්තර', code: '2002', name: 'කුකුළු මස් (Chicken)', sub_type: '-', unit: 'kg', monthly_qty: 300, unit_price: 1150, issued_to_date: 60 },
  { id: 9, category: 'මස් හා බිත්තර', code: '2003', name: 'බිත්තර (Eggs)', sub_type: '-', unit: 'ගෙඩි', monthly_qty: 1200, unit_price: 35, issued_to_date: 240 },
  { id: 10, category: 'මස් හා බිත්තර', code: '2005', name: 'කරවල (Dry Fish)', sub_type: '-', unit: 'kg', monthly_qty: 80, unit_price: 1800, issued_to_date: 14 },
  { id: 11, category: 'එළවළු සහ පළතුරු', code: '3001', name: 'බෝංචි (Beans)', sub_type: 'ගෙඩි එළවළු', unit: 'kg', monthly_qty: 250, unit_price: 380, issued_to_date: 52 },
  { id: 12, category: 'එළවළු සහ පළතුරු', code: '3002', name: 'වම්බටු (Brinjal)', sub_type: 'ගෙඩි එළවළු', unit: 'kg', monthly_qty: 200, unit_price: 280, issued_to_date: 40 },
  { id: 13, category: 'එළවළු සහ පළතුරු', code: '3003', name: 'අල (Potatoes)', sub_type: 'ගෙඩි එළවළු', unit: 'kg', monthly_qty: 400, unit_price: 290, issued_to_date: 85 },
  { id: 14, category: 'එළවළු සහ පළතුරු', code: '3004', name: 'කැරට් (Carrot)', sub_type: 'ගෙඩි එළවළු', unit: 'kg', monthly_qty: 250, unit_price: 340, issued_to_date: 48 },
  { id: 15, category: 'එළවළු සහ පළතුරු', code: '3020', name: 'මුකුණුවැන්න (Mukunuwenna)', sub_type: 'කොළ එළවළු', unit: 'මිටි', monthly_qty: 400, unit_price: 50, issued_to_date: 80 },
  { id: 16, category: 'එළවළු සහ පළතුරු', code: '3021', name: 'කංකුං (Kankun)', sub_type: 'කොළ එළවළු', unit: 'මිටි', monthly_qty: 350, unit_price: 60, issued_to_date: 70 },
  { id: 17, category: 'එළවළු සහ පළතුරු', code: '3022', name: 'ගෝවා (Cabbage)', sub_type: 'කොළ එළවළු', unit: 'kg', monthly_qty: 220, unit_price: 260, issued_to_date: 45 },
  { id: 18, category: 'බේකරි නිෂ්පාදන', code: '5001', name: 'පාන් හුලං විස්කෝතු (Biscuits)', sub_type: '-', unit: 'kg', monthly_qty: 200, unit_price: 450, issued_to_date: 45 },
  { id: 19, category: 'ඇසුරුම් කළ ආහාර ද්‍රව්‍ය', code: '6001', name: 'කිරි (Formula)', sub_type: '-', unit: 'Litre', monthly_qty: 180, unit_price: 600, issued_to_date: 38 },
  { id: 20, category: 'වියලි ආහාර', code: '4008', name: 'වියළි මිරිස් (Chilli)', sub_type: '-', unit: 'kg', monthly_qty: 35, unit_price: 1200, issued_to_date: 7 },
  { id: 21, category: 'වියලි ආහාර', code: '4020', name: 'රතු ළූණු (Red Onion)', sub_type: '-', unit: 'kg', monthly_qty: 80, unit_price: 450, issued_to_date: 18 },
  { id: 22, category: 'වියලි ආහාර', code: '1004', name: 'පාන් (Bread)', sub_type: '-', unit: 'ගෙඩි', monthly_qty: 600, unit_price: 150, issued_to_date: 120 },
  { id: 23, category: 'වියලි ආහාර', code: '1006', name: 'ඉඳිආප්ප (String Hoppers)', sub_type: '-', unit: 'ගෙඩි', monthly_qty: 1000, unit_price: 12, issued_to_date: 200 }
];

export const DEFAULT_EXTRA_ITEMS_LIST = [
  'පරිප්පු හොද්ද',
  'පොල් සම්බෝල',
  'ලුණු මිරිස්',
  'කැරට් සම්බෝල',
  'අල හොද්ද',
  'නැත'
];

export const DEFAULT_COMMON_EXTRA_ITEMS: CommonExtraItem[] = [
  { name: 'බිත්තර (Eggs)', unit: 'ගෙඩි' },
  { name: 'නැවුම් කිරි (Fresh Milk)', unit: 'Litre' },
  { name: 'පාන් පෙති (Bread Slices)', unit: 'පෙති' },
  { name: 'සව් කැඳ (Sago Porridge)', unit: 'Litre' },
  { name: 'බාර්ලි (Barley)', unit: 'Litre' },
  { name: 'සුප් කැට / සුප් (Soup)', unit: 'Litre' },
  { name: 'විස්කෝතු (Biscuits)', unit: 'පැකට්' },
  { name: 'දොඩම් යුෂ (Orange Juice)', unit: 'Litre' },
  { name: 'කෙසෙල් ගෙඩි (Bananas)', unit: 'ගෙඩි' }
];

// Official Spices from Page 41 (14 items)
export const DEFAULT_SPICES: SpiceScaleItem[] = [
  { code: '1035', name: 'රම්පේ', weightGrams: 0.4 },
  { code: '1036', name: 'කරපිංචා', weightGrams: 0.4 },
  { code: '1038', name: 'ඉඟුරු', weightGrams: 0.2 },
  { code: '4006', name: 'ගම්මිරිස්', weightGrams: 0.4 },
  { code: '4007', name: 'කහ', weightGrams: 0.8 },
  { code: '4008', name: 'වියළි මිරිස්', weightGrams: 4.0 },
  { code: '4009', name: 'සියඹලා', weightGrams: 2.0 },
  { code: '4010', name: 'උළු හාල්', weightGrams: 0.2 },
  { code: '4011', name: 'කුරුඳු පොතු', weightGrams: 0.2 },
  { code: '4012', name: 'කොත්තමල්ලි', weightGrams: 2.0 },
  { code: '4013', name: 'සුදුරු', weightGrams: 2.0 },
  { code: '4017', name: 'ගොරකා', weightGrams: 1.5 },
  { code: '4018', name: 'සුදු ළූණු', weightGrams: 2.0 },
  { code: '4020', name: 'රතු ළූණු', weightGrams: 8.0 }
];

// Page 67 Scales
export const DEFAULT_STAFF_SCALES: ScaleItem[] = [
  { name: 'හාල් (Rice)', weightGrams: 130 },
  { name: 'අළුත් මාළු (Fresh Fish)', weightGrams: 90 },
  { name: 'කරවල (Dry Fish)', weightGrams: 60 },
  { name: 'මස් (Meat)', weightGrams: 90 },
  { name: 'ගෙඩි එළවළු (Gedi Veg)', weightGrams: 60 },
  { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 45 },
  { name: 'පොල් (Coconut)', weightGrams: 90 },
  { name: 'ලුණු (Salt)', weightGrams: 4 },
  { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 2 },
  { name: 'සීනි (Sugar)', weightGrams: 30 },
  { name: 'තේ කොළ (Tea Leaves)', weightGrams: 1.9 }
];

export const DEFAULT_NORMAL_PATIENT_SCALES: ScaleItem[] = [
  { name: 'හාල් (Rice)', weightGrams: 110 },
  { name: 'අළුත් මාළු (Fresh Fish)', weightGrams: 75 },
  { name: 'කරවල (Dry Fish)', weightGrams: 45 },
  { name: 'මස් (Meat)', weightGrams: 75 },
  { name: 'ගෙඩි එළවළු (Gedi Veg)', weightGrams: 60 },
  { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 40 },
  { name: 'පොල් (Coconut)', weightGrams: 75 },
  { name: 'ලුණු (Salt)', weightGrams: 3 },
  { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 1 },
  { name: 'සීනි (Sugar)', weightGrams: 20 },
  { name: 'තේ කොළ (Tea Leaves)', weightGrams: 1.5 }
];

// No 01 (දියර ආහාර / Liquid Diets)
export const DEFAULT_NO01_SCALES: ScaleItem[] = [
  { name: 'කිරි (Formula)', weightGrams: 400, unit: 'Litre' },
  { name: 'සව් කැඳ (Sago Porridge)', weightGrams: 150, unit: 'g' },
  { name: 'බාර්ලි (Barley)', weightGrams: 100, unit: 'g' },
  { name: 'සුප් කැට / සුප් (Soup)', weightGrams: 200, unit: 'Litre' },
  { name: 'සීනි (Sugar)', weightGrams: 30, unit: 'g' },
  { name: 'තේ කොළ (Tea Leaves)', weightGrams: 2, unit: 'g' },
  { name: 'ලුණු (Salt)', weightGrams: 2, unit: 'g' }
];

// No 06 (දියවැඩියා රෝගීන් / Diabetic Diets)
export const DEFAULT_NO06_SCALES: ScaleItem[] = [
  { name: 'හාල් (Rice)', weightGrams: 90 },
  { name: 'අළුත් මාළු (Fresh Fish)', weightGrams: 85 },
  { name: 'කරවල (Dry Fish)', weightGrams: 45 },
  { name: 'මස් (Meat)', weightGrams: 80 },
  { name: 'ගෙඩි එළවළු (Gedi Veg)', weightGrams: 80 },
  { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 60 },
  { name: 'පොල් (Coconut)', weightGrams: 50 },
  { name: 'ලුණු (Salt)', weightGrams: 2 },
  { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 1 },
  { name: 'සීනි (Sugar)', weightGrams: 0 },
  { name: 'තේ කොළ (Tea Leaves)', weightGrams: 1.5 }
];

// No 08 (අධි ප්‍රෝටීන් / High Protein Diets)
export const DEFAULT_NO08_SCALES: ScaleItem[] = [
  { name: 'හාල් (Rice)', weightGrams: 110 },
  { name: 'අළුත් මාළු (Fresh Fish)', weightGrams: 120 },
  { name: 'මස් (Meat)', weightGrams: 120 },
  { name: 'කරවල (Dry Fish)', weightGrams: 60 },
  { name: 'බිත්තර (Eggs)', weightGrams: 45 },
  { name: 'ගෙඩි එළවළු (Gedi Veg)', weightGrams: 60 },
  { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 50 },
  { name: 'පොල් (Coconut)', weightGrams: 75 },
  { name: 'ලුණු (Salt)', weightGrams: 3 },
  { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 1 },
  { name: 'සීනි (Sugar)', weightGrams: 20 },
  { name: 'තේ කොළ (Tea Leaves)', weightGrams: 1.5 }
];

export const DEFAULT_MENTAL_PATIENT_SCALES: ScaleItem[] = [
  { name: 'හාල් (Rice)', weightGrams: 140 },
  { name: 'අළුත් මාළු (Fresh Fish)', weightGrams: 90 },
  { name: 'කරවල (Dry Fish)', weightGrams: 60 },
  { name: 'මස් (Meat)', weightGrams: 90 },
  { name: 'ගෙඩි එළවළු (Gedi Veg)', weightGrams: 70 },
  { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 50 },
  { name: 'පොල් (Coconut)', weightGrams: 90 },
  { name: 'ලුණු (Salt)', weightGrams: 4 },
  { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 2 },
  { name: 'සීනි (Sugar)', weightGrams: 30 },
  { name: 'තේ කොළ (Tea Leaves)', weightGrams: 2.0 }
];

// Paediatric S1-S4 Upalēkhana 04 official scales
export const DEFAULT_CHILD_SCALES = {
  child_s1: [
    { name: 'හාල් (Rice)', weightGrams: 180, unit: 'g' },
    { name: 'පාන් හුලං විස්කෝතු (Biscuits)', weightGrams: 120, unit: 'g' },
    { name: 'කිරි (Formula 1 or 2)', weightGrams: 336, unit: 'මි.ලී.' },
    { name: 'බිත්තර (Eggs 45g)', weightGrams: 1, unit: 'ගෙඩි' },
    { name: 'හරක් මස් / අළුත් මාළු (Meat/Fish)', weightGrams: 45, unit: 'g' },
    { name: 'කරවල (Dry Fish)', weightGrams: 30, unit: 'g' },
    { name: 'දෙහි ගෙඩි (Lime)', weightGrams: 0.125, unit: 'ගෙඩි' },
    { name: 'ධාන්‍ය පිෂ්ඨ (Cereal/Starch)', weightGrams: 30, unit: 'g' },
    { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 45, unit: 'g' },
    { name: 'එළවළු පිටි සහිත (Starchy Veg)', weightGrams: 45, unit: 'g' },
    { name: 'එළවළු ගෙඩි සහිත (Gedi Veg)', weightGrams: 45, unit: 'g' },
    { name: 'තේ (Tea Leaves)', weightGrams: 2.5, unit: 'g' },
    { name: 'සීනි (Sugar)', weightGrams: 30, unit: 'g' },
    { name: 'ඉදුණු කෙසෙල් / පළතුරු (Fruits)', weightGrams: 2, unit: 'ගෙඩි' },
    { name: 'ලුණු (Salt)', weightGrams: 5, unit: 'g' },
    { name: 'පොල් ගෙඩි (850g Coconuts)', weightGrams: 0.166, unit: 'ගෙඩි' },
    { name: 'පොල් තෙල් (Coconut Oil)', weightGrams: 7, unit: 'මි.ලී.' },
    { name: 'මාගරින් (Margarine)', weightGrams: 15, unit: 'g' },
    { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 1, unit: 'කරල්' },
    { name: 'කුළු බඩු කොටස් (Spices portion)', weightGrams: 0.25, unit: 'කොටස්' }
  ],
  child_s2: [
    { name: 'හාල් (Rice)', weightGrams: 180, unit: 'g' },
    { name: 'පාන් හුලං විස්කෝතු (Biscuits)', weightGrams: 120, unit: 'g' },
    { name: 'කිරි (Formula 1 or 2)', weightGrams: 336, unit: 'මි.ලී.' },
    { name: 'බිත්තර (Eggs 45g)', weightGrams: 1, unit: 'ගෙඩි' },
    { name: 'හරක් මස් / අළුත් මාළු (Meat/Fish)', weightGrams: 30, unit: 'g' },
    { name: 'කරවල (Dry Fish)', weightGrams: 15, unit: 'g' },
    { name: 'දෙහි ගෙඩි (Lime)', weightGrams: 0.125, unit: 'ගෙඩි' },
    { name: 'ධාන්‍ය පිෂ්ඨ (Cereal/Starch)', weightGrams: 30, unit: 'g' },
    { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 30, unit: 'g' },
    { name: 'එළවළු පිටි සහිත (Starchy Veg)', weightGrams: 30, unit: 'g' },
    { name: 'එළවළු ගෙඩි සහිත (Gedi Veg)', weightGrams: 30, unit: 'g' },
    { name: 'තේ (Tea Leaves)', weightGrams: 2.5, unit: 'g' },
    { name: 'සීනි (Sugar)', weightGrams: 30, unit: 'g' },
    { name: 'ඉදුණු කෙසෙල් / පළතුරු (Fruits)', weightGrams: 2, unit: 'ගෙඩි' },
    { name: 'ලුණු (Salt)', weightGrams: 3, unit: 'g' },
    { name: 'පොල් ගෙඩි (850g Coconuts)', weightGrams: 0.166, unit: 'ගෙඩි' },
    { name: 'පොල් තෙල් (Coconut Oil)', weightGrams: 7, unit: 'මි.ලී.' },
    { name: 'මාගරින් (Margarine)', weightGrams: 7, unit: 'g' },
    { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 1, unit: 'කරල්' },
    { name: 'කුළු බඩු කොටස් (Spices portion)', weightGrams: 0.25, unit: 'කොටස්' }
  ],
  child_s3: [
    { name: 'හාල් (Rice)', weightGrams: 120, unit: 'g' },
    { name: 'පාන් හුලං විස්කෝතු (Biscuits)', weightGrams: 60, unit: 'g' },
    { name: 'කිරි (Formula 1 or 2)', weightGrams: 560, unit: 'මි.ලී.' },
    { name: 'බිත්තර (Eggs 45g)', weightGrams: 0.5, unit: 'ගෙඩි' },
    { name: 'හරක් මස් / අළුත් මාළු (Meat/Fish)', weightGrams: 30, unit: 'g' },
    { name: 'කරවල (Dry Fish)', weightGrams: 15, unit: 'g' },
    { name: 'දෙහි ගෙඩි (Lime)', weightGrams: 0.125, unit: 'ගෙඩි' },
    { name: 'ධාන්‍ය පිෂ්ඨ (Cereal/Starch)', weightGrams: 15, unit: 'g' },
    { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 30, unit: 'g' },
    { name: 'එළවළු පිටි සහිත (Starchy Veg)', weightGrams: 30, unit: 'g' },
    { name: 'එළවළු ගෙඩි සහිත (Gedi Veg)', weightGrams: 30, unit: 'g' },
    { name: 'තේ (Tea Leaves)', weightGrams: 2.5, unit: 'g' },
    { name: 'සීනි (Sugar)', weightGrams: 30, unit: 'g' },
    { name: 'ඉදුණු කෙසෙල් / පළතුරු (Fruits)', weightGrams: 2, unit: 'ගෙඩි' },
    { name: 'ලුණු (Salt)', weightGrams: 3, unit: 'g' },
    { name: 'පොල් ගෙඩි (850g Coconuts)', weightGrams: 0.166, unit: 'ගෙඩි' },
    { name: 'පොල් තෙල් (Coconut Oil)', weightGrams: 3.5, unit: 'මි.ලී.' },
    { name: 'මාගරින් (Margarine)', weightGrams: 7, unit: 'g' },
    { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 1, unit: 'කරල්' },
    { name: 'කුළු බඩු කොටස් (Spices portion)', weightGrams: 0.25, unit: 'කොටස්' }
  ],
  child_s4: [
    { name: 'හාල් (Rice)', weightGrams: 30, unit: 'g' },
    { name: 'පාන් හුලං විස්කෝතු (Biscuits)', weightGrams: 120, unit: 'g' },
    { name: 'කිරි (Formula 1 or 2)', weightGrams: 600, unit: 'මි.ලී.' },
    { name: 'බිත්තර (Eggs 45g)', weightGrams: 0, unit: 'ගෙඩි' },
    { name: 'හරක් මස් / අළුත් මාළු (Meat/Fish)', weightGrams: 15, unit: 'g' },
    { name: 'කරවල (Dry Fish)', weightGrams: 7.5, unit: 'g' },
    { name: 'දෙහි ගෙඩි (Lime)', weightGrams: 0.0625, unit: 'ගෙඩි' },
    { name: 'ධාන්‍ය පිෂ්ඨ (Cereal/Starch)', weightGrams: 7.5, unit: 'g' },
    { name: 'කොළ එළවළු (Leafy Veg)', weightGrams: 15, unit: 'g' },
    { name: 'එළවළු පිටි සහිත (Starchy Veg)', weightGrams: 15, unit: 'g' },
    { name: 'එළවළු ගෙඩි සහිත (Gedi Veg)', weightGrams: 15, unit: 'g' },
    { name: 'තේ (Tea Leaves)', weightGrams: 1.25, unit: 'g' },
    { name: 'සීනි (Sugar)', weightGrams: 0, unit: 'g' },
    { name: 'ඉදුණු කෙසෙල් / පළතුරු (Fruits)', weightGrams: 1, unit: 'ගෙඩි' },
    { name: 'ලුණු (Salt)', weightGrams: 0, unit: 'g' },
    { name: 'පොල් ගෙඩි (850g Coconuts)', weightGrams: 0.083, unit: 'ගෙඩි' },
    { name: 'පොල් තෙල් (Coconut Oil)', weightGrams: 1.75, unit: 'මි.ලී.' },
    { name: 'මාගරින් (Margarine)', weightGrams: 3.5, unit: 'g' },
    { name: 'අමු මිරිස් (Green Chilli)', weightGrams: 0.5, unit: 'කරල්' },
    { name: 'කුළු බඩු කොටස් (Spices portion)', weightGrams: 0.125, unit: 'කොටස්' }
  ]
};

export const DEFAULT_RECIPES: RecipeDish[] = [
  {
    id: 'dhal_curry',
    name: '🍲 පරිප්පු හොද්ද (Dhal Curry)',
    ingredients: [
      { name: 'පරිප්පු', weightGrams: 22 },
      { name: 'පොල් කිරි (පොල්)', weightGrams: 15 },
      { name: 'රතු ළූණු', weightGrams: 2 },
      { name: 'කරපිංචා/රම්පේ', weightGrams: 0.4 },
      { name: 'කහ කුඩු', weightGrams: 0.8 },
      { name: 'ලුණු', weightGrams: 1 }
    ]
  },
  {
    id: 'coconut_sambol',
    name: '🥥 පොල් සම්බෝල (Coconut Sambol)',
    ingredients: [
      { name: 'ගෑව පොල්', weightGrams: 20 },
      { name: 'මිරිස් කුඩු / කැබලි', weightGrams: 3 },
      { name: 'රතු ළූණු', weightGrams: 2 },
      { name: 'දෙහි යුෂ', weightGrams: 1 },
      { name: 'ලුණු', weightGrams: 1 }
    ]
  },
  {
    id: 'lunu_miris',
    name: '🌶️ ලුණු මිරිස් (Lunu Miris)',
    ingredients: [
      { name: 'රතු ළූණු', weightGrams: 10 },
      { name: 'වියළි මිරිස් / කැබලි', weightGrams: 5 },
      { name: 'දෙහි යුෂ', weightGrams: 2 },
      { name: 'ලුණු', weightGrams: 1.5 }
    ]
  },
  {
    id: 'carrot_sambol',
    name: '🥕 කැරට් සම්බෝල (Carrot Sambol)',
    ingredients: [
      { name: 'කැරට්', weightGrams: 25 },
      { name: 'ගෑව පොල්', weightGrams: 10 },
      { name: 'රතු ළූණු', weightGrams: 3 },
      { name: 'අමු මිරිස් / දෙහි', weightGrams: 1 },
      { name: 'ලුණු', weightGrams: 1 }
    ]
  },
  {
    id: 'potato_curry',
    name: '🥔 අල හොද්ද (Potato Curry)',
    ingredients: [
      { name: 'අල', weightGrams: 40 },
      { name: 'පොල් කිරි (පොල්)', weightGrams: 15 },
      { name: 'රතු ළූණු', weightGrams: 3 },
      { name: 'තුනපහ / කහ කුඩු', weightGrams: 1.5 },
      { name: 'කරපිංචා/රම්පේ', weightGrams: 0.5 },
      { name: 'ලුණු', weightGrams: 1.5 }
    ]
  }
];

// Initial Order Items Display Sequence (User Requirement 12.b: Custom ordering in Admin Settings)
export const DEFAULT_ITEM_DISPLAY_ORDER: string[] = [
  'හාල් (Rice)',
  'සුදු කැකුළු හාල්',
  'රතු කැකුළු හාල්',
  'අළුත් මාළු (Fresh Fish)',
  'කුකුළු මස් (Chicken)',
  'මස් (Meat)',
  'හරක් මස් / අළුත් මාළු (Meat/Fish)',
  'කරවල (Dry Fish)',
  'බිත්තර (Eggs)',
  'බිත්තර (Eggs 45g)',
  'ගෙඩි එළවළු (Gedi Veg)',
  'එළවළු ගෙඩි සහිත (Gedi Veg)',
  'කොළ එළවළු (Leafy Veg)',
  'එළවළු පිටි සහිත (Starchy Veg)',
  'පොල් (Coconut)',
  'කැකුළු පොල් (Coconuts)',
  'පොල් ගෙඩි (850g Coconuts)',
  'පොල් තෙල් (Coconut Oil)',
  'මාගරින් (Margarine)',
  'ලුණු (Salt)',
  'අමු මිරිස් (Green Chilli)',
  'සීනි (Sugar)',
  'තේ කොළ (Tea Leaves)',
  'තේ (Tea Leaves)',
  'ධාන්‍ය පිෂ්ඨ (Cereal/Starch)',
  'පාන් හුලං විස්කෝතු (Biscuits)',
  'කිරි (Formula 1 or 2)',
  'කිරි (Formula)',
  'දෙහි ගෙඩි (Lime)',
  'ඉදුණු කෙසෙල් / පළතුරු (Fruits)',
  'කුළු බඩු කොටස් (Spices portion)'
];

export const buildInitialMenuData = (): Record<string, Record<string, DayCategoryMenu>> => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const cats = ['සේවක (Staff)', 'සාමාන්‍ය රෝගී (Normal Patient)', 'මානසික රෝගී (Mental Patient)'];
  const init: Record<string, Record<string, DayCategoryMenu>> = {};

  days.forEach(d => {
    init[d] = {};
    cats.forEach(c => {
      const defaultDietType = c.includes('Staff') ? 'V' : c.includes('Mental') ? 'E' : 'F';
      init[d][c] = {
        day_type: defaultDietType,
        Breakfast: { main: 'බත්', extra: 'පරිප්පු හොද්ද', drink: 'තේ' },
        Lunch: { main: 'බත්', veg_gedi: 'බෝංචි (Beans)', veg_kola: 'මුකුණුවැන්න (Mukunuwenna)', extra: 'පොල් සම්බෝල' },
        Dinner: { main: 'බත්', veg_gedi: 'වම්බටු (Brinjal)', veg_kola: 'කංකුං (Kankun)', extra: 'නැත' }
      };
    });
  });
  return init;
};
