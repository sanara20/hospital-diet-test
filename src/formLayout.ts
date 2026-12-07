// Health 730a "Order for Raw Provisions" layout: sections of the printed form
// and the order in which items appear inside each section.

export interface FormSection {
  id: string;
  label: string;
  side: 'left' | 'right';
}

export const FORM_SECTIONS: FormSection[] = [
  { id: 'beef', label: 'ගව මස් (Beef) / මස්', side: 'left' },
  { id: 'mutton', label: 'එළු මස් (Mutton)', side: 'left' },
  { id: 'chicken', label: 'කුකුළු මස් සහ බිත්තර (Chicken / Eggs)', side: 'left' },
  { id: 'fish', label: 'මාළු (Fresh Fish)', side: 'left' },
  { id: 'dryfish', label: 'කරවල (Dry Fish)', side: 'left' },
  { id: 'milk', label: 'කිරි (Milk)', side: 'left' },
  { id: 'veg1', label: 'එළවළු I වර්ගය – කොළ (Leaves)', side: 'left' },
  { id: 'veg2', label: 'එළවළු II වර්ගය – ගෙඩි වර්ග (Vegetable Fruits)', side: 'left' },
  { id: 'veg3', label: 'එළවළු III වර්ගය – පිෂ්ඨමය (Starchy)', side: 'left' },
  { id: 'veg4', label: 'IV වර්ගය (Category IV)', side: 'left' },
  { id: 'fruits', label: 'පළතුරු (Fruits)', side: 'left' },
  { id: 'spices', label: 'ව්‍යංජන අවශ්‍ය ද්‍රව්‍ය සහ කුළුබඩු (Curry stuffs & Condiments)', side: 'right' },
  { id: 'misc', label: 'විවිධ (Miscellaneous – සීනි, තේ, පාන්, ආප්ප ...)', side: 'right' },
  { id: 'rice', label: 'හාල් (Rice)', side: 'right' },
  { id: 'other', label: 'වෙනත් / දර / අනපේක්ෂිත (Other)', side: 'right' }
];

export type FormLayout = Record<string, string[]>;

const has = (n: string, words: string[]) => words.some(w => n.includes(w));

export function defaultSectionFor(name: string): string {
  const n = name.toLowerCase();
  if (has(n, ['හාල්', 'rice'])) return 'rice';
  if (has(n, ['කරවල', 'dry fish'])) return 'dryfish';
  if (has(n, ['හරක්', 'beef'])) return 'beef';
  if (has(n, ['බැටළු', 'එළු', 'mutton'])) return 'mutton';
  if (has(n, ['කුකුළු', 'chicken', 'fowl', 'බිත්තර', 'egg'])) return 'chicken';
  if (has(n, ['මස්', 'meat'])) return 'beef';
  if (has(n, ['මාළු', 'fish'])) return 'fish';
  if (has(n, ['පොල්', 'coconut'])) return 'misc';
  if (has(n, ['කිරි', 'milk', 'formula'])) return 'milk';
  if (has(n, ['පළතුරු', 'fruit', 'කෙසෙල්'])) return 'fruits';
  if (has(n, ['කොළ', 'leafy'])) return 'veg1';
  if (has(n, ['පිටි', 'starchy', 'අල', 'potato'])) return 'veg3';
  if (has(n, ['එළවළු', 'veg', 'gedi'])) return 'veg2';
  if (has(n, ['ලුණු', 'salt', 'මිරිස්', 'chilli', 'ළූණු', 'onion', 'කහ', 'turmeric', 'spice', 'කුළු බඩු', 'කරපිංචා', 'රම්පේ', 'කොත්තමල්ලි', 'ගම්මිරිස්', 'දෙහි', 'lime', 'සියඹලා', 'ඉඟුරු'])) return 'spices';
  if (has(n, ['සීනි', 'sugar', 'තේ', 'tea', 'පාන්', 'bread', 'විස්කෝතු', 'biscuit', 'ආප්ප', 'තෙල්', 'oil', 'මාගරින්', 'margarine', 'ධාන්‍ය', 'cereal', 'කෝපි', 'coffee', 'සව්', 'බාර්ලි', 'සුප්'])) return 'misc';
  return 'other';
}

/**
 * Returns the effective placement: explicit admin placement first (in admin's order),
 * then any remaining names placed by keyword defaults. Only names in `names` are kept.
 */
export function resolveLayout(layout: FormLayout, names: string[]): Record<string, string[]> {
  const known = new Set(names);
  const seen = new Set<string>();
  const out: Record<string, string[]> = {};
  FORM_SECTIONS.forEach(s => {
    out[s.id] = [];
    (layout[s.id] || []).forEach(n => {
      if (known.has(n) && !seen.has(n)) {
        out[s.id].push(n);
        seen.add(n);
      }
    });
  });
  names.forEach(n => {
    if (!seen.has(n)) {
      out[defaultSectionFor(n)].push(n);
      seen.add(n);
    }
  });
  return out;
}
