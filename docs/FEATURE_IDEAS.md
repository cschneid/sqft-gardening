# SqFtGarden Feature Ideas

## Priority 1: Custom Crops & Varieties

### Custom Varieties (of existing crops)

Use case: "Bloomsdale Spinach - 30 days" vs generic spinach

**Data model:**
```ts
interface CustomVariety {
  id: string;
  baseCrop: CropKey;        // e.g., 'spinach'
  name: string;             // e.g., 'Bloomsdale Long Standing'
  overrides: Partial<Pick<Crop,
    'daysToHarvest' |
    'perSquare' |
    'notes' |
    'harvestWindow' |
    'plantOutdoors' |
    'transplantDate' |
    'fallPlanting'
  >>;
}
```

**SquarePlanting extension:**
```ts
interface SquarePlanting {
  crop: CropKey;
  plantingType: PlantingType;
  varietyId?: string;  // optional reference to CustomVariety
}
```

**UI:**
- CropPicker: show "Add Variety" button next to each crop
- Modal: inherit defaults from base crop, edit what you want
- In grid: show variety name in tooltip, maybe smaller text under emoji
- "My Varieties" section in Crop Guide tab

---

### Custom Crops (completely new)

Use case: crops not in database (exotic, regional, etc.)

**Data model:**
```ts
interface CustomCrop extends Crop {
  id: string;           // user-generated unique key
  isCustom: true;
}
```

Store in localStorage alongside `gardens`:
```ts
interface StoredData {
  gardens: Garden[];
  customCrops: CustomCrop[];
  customVarieties: CustomVariety[];
}
```

**UI:**
- "Create Custom Crop" button in CropPicker
- Full form: name, emoji picker, color picker, category, all date fields
- Custom crops appear in Crop Guide with badge/indicator

---

## Priority 2: Seed Starting Calendar

Currently: only track outdoor planting & transplant dates

**Add to Crop interface:**
```ts
interface Crop {
  // ... existing fields
  indoorStart?: 'required' | 'optional' | 'not-recommended';
  weeksBeforeTransplant?: number;  // e.g., 6-8 weeks (only if indoorStart !== 'not-recommended')
}
```

**Three cases:**
1. `required` - Must start indoors (tomato, pepper, eggplant)
2. `optional` - Can start indoors for head start (broccoli, lettuce, herbs)
3. `not-recommended` - Direct sow only (carrot, radish, bean, pea, corn)
   - Show note: "Direct sow only - does not transplant well"

**Default behavior:**
- If crop has `transplantDate` → assume `optional` unless specified
- If crop only has `plantOutdoors` → assume `not-recommended`

**Timeline view additions:**
- New row/section: "Start Indoors"
- Shows seed starting windows calculated from transplant date
- Color coded differently (maybe purple bar)

**Optional: separate "Indoor Seeds" tab**
- List view of what to start when
- Week-by-week checklist format

---

## Priority 3: Companion Planting

**Add to Crop interface:**
```ts
interface Crop {
  // ... existing fields
  companions?: CropKey[];   // grows well with
  antagonists?: CropKey[];  // avoid planting near
}
```

**UI:**
- When placing crop: highlight good/bad neighbors in adjacent squares
- Tooltip on hover: "Tomato + Basil = good, Tomato + Cabbage = bad"
- Crop Guide: show companion info per crop

**Data needed:**
- Research ~20-30 common pairings
- Can start simple, expand over time

---

## Priority 4: Print / Export

### Print garden layout
- CSS print stylesheet for BedEditor
- One bed per page or fit multiple
- Include legend: emoji → crop name
- Black & white friendly option

### Export options
- PNG/PDF of garden layout
- JSON export (backup/share)
- JSON import (restore/share)
- CSV of planting schedule (for spreadsheet people)

---

## Priority 5: Succession Planting

Two types of succession:

### A. Same-crop repeats
For quick crops (radish, lettuce, spinach):
- "Repeat every X weeks" toggle
- Auto-generate multiple timeline entries
- Timeline shows: "Lettuce #1, #2, #3"

### B. Seasonal crop rotation (more interesting)
Fill gaps between spring and fall plantings:

```
Spring radish (Mar-May) → Bush beans (Jun-Aug) → Fall radish (Sep-Oct)
Spring peas (Mar-Jun) → Cucumber (Jun-Sep) → Garlic (Oct-?)
Spring lettuce → Tomato → Fall spinach
```

**Data model:**
```ts
interface SquarePlanting {
  crop: CropKey;
  plantingType: PlantingType;
  varietyId?: string;
  sequence?: number;  // 1, 2, 3 for multiple crops in same square
}

// A square can have multiple plantings per year
// squares: Record<SquareKey, SquarePlanting[]>  // array instead of single
```

**UI ideas:**
- "What fits next?" button after harvest window ends
- Suggest crops based on:
  - Days remaining in season
  - Cool vs warm season timing
  - Different plant family (rotation benefit)
- Timeline shows stacked/sequential bars per square
- Bed editor: small indicator "2 crops planned" or carousel through seasons

**Smart suggestions:**
- After spring cool crop → suggest warm crop
- After warm crop → suggest fall cool crop
- "You have 60 days until frost - here's what fits"

---

## Priority 6: Harvest Tracking

Post-season reflection feature:

**Data model:**
```ts
interface HarvestLog {
  squareKey: SquareKey;
  bedId: number;
  year: number;
  actualHarvestDate?: string;
  yield?: string;         // "3 lbs", "lots", etc
  notes?: string;         // "Bolted early", "Best ever!"
  rating?: 1 | 2 | 3 | 4 | 5;
}
```

**UI:**
- "Log Harvest" button per square
- Year-over-year comparison view
- "What worked well" summary

---

## Priority 7: Bed Rotation / History

Track what was planted where across years:

**Data:**
- Store historical plantings per bed per year
- Flag: "nightshades were here last year"

**UI:**
- "Last Year" ghost overlay on bed editor
- Warnings: "Don't plant tomatoes here again"
- Rotation suggestions

---

## Lower Priority Ideas

### Frost date lookup by zip
- API call to get avg last spring / first fall frost
- Pre-fill GardenFrostDates on new garden

### Mobile improvements
- Touch-friendly square selection
- Swipe between beds
- Larger tap targets

### Weather widget
- Current local weather display
- Frost warning alerts

### Soil tracking per bed
- Amendments added (compost, fertilizer)
- pH notes
- Last soil test date

### Task reminders
- "Water every X days" per crop
- "Check for pests" weekly
- Export to calendar app (ical)

### Multi-year planning
- Copy garden to next year
- Season selector (2024, 2025, etc)
- Compare layouts across years

---

## Implementation Notes

### Storage migration
Adding customCrops/customVarieties needs storage schema v4:
- Add `customCrops: []`
- Add `customVarieties: []`
- Migration: add empty arrays to existing data

### CropKey evolution
Currently: `CropKey = keyof typeof CROPS`

With custom crops: need union type or string literal with validation

Option A: Keep CropKey for built-ins, add `customCropId` field
Option B: Change to `cropId: string` and validate against both

Recommend Option A for type safety on built-ins.
