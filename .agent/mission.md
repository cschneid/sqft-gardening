# Mission: feature-spec-succession-planting-ov

 

## Feature Spec: Succession Planting

 

### Overview

 

Replace the current single-planting-per-square model with a multi-planting model that supports succession planting and seasonal crop rotation. Users can plant multiple crops in the same square throughout the growing season (e.g., radish → lettuce → tomato → kale).

 

---

 

### Data Model Changes

 

**Current `SquarePlanting`:**

 

interface SquarePlanting {
  crop: CropKey | string;
  plantingType: 'spring' | 'fall';
  varietyId?: string;
}
 

 

**New `SquarePlanting`:**

 

interface Planting {
  id: string;                    // unique ID for this planting
  crop: CropKey | string;        // crop key or custom crop ID
  plantDate: string;             // 'MM-DD' format
  varietyId?: string;            // optional custom variety
}

// Square now holds an array
type SquareData = Planting[];
 

 

**`Bed.squares` changes from:**

 

squares: Record<SquareKey, SquarePlanting>
 

 

**To:**

 

squares: Record<SquareKey, SquareData>
 

 

Remove `PlantingType` type (no longer needed).

 

---

 

### Calculated Fields (derived, not stored)

 

For each `Planting`, calculate:

- **`harvestStart`**: `plantDate` + `crop.daysToHarvest`

- **`harvestEnd`**: `harvestStart` + `crop.harvestWindow` (default 14 days if not specified)

 

---

 

### UI: Square Planting Calendar Modal

 

When user clicks a square, show a **calendar-style modal** for the growing season:

 

**Layout:**

- Horizontal timeline spanning the growing season (early March → late October, adjusted by frost dates)

- **Frost date markers**: vertical lines for last spring frost and first fall frost

- **Existing plantings** shown as colored horizontal bars:

- Bar starts at `plantDate`, ends at `harvestEnd`

- Color from crop's `color` field

- Label with crop emoji + name

- **Open gaps** clearly visible between plantings

- Click on an open date range to add a new planting → opens crop picker → then confirms date

 

**Interactions:**

- Click existing planting bar to edit (change crop, date) or delete

- Click empty area to add new planting at that date

- Drag edges of bars to adjust dates (stretch goal - optional)

 

**Overlap Warning:**

- If user tries to add a planting that overlaps with an existing one, show a warning: "This overlaps with [Crop] (harvest ends MM/DD). Plant anyway?"

- Allow override if user confirms

 

**Season Guidance:**

- When adding a planting, show indicator if date is appropriate:

- ⚠️ "Tomato is a warm-season crop - planting before last frost (MM/DD) may damage plants"

- ⚠️ "Lettuce may bolt if planted in summer heat"

- ✓ "Good planting window for radish"

- Logic: compare `plantDate` against crop's `type` ('cool' vs 'warm') and frost dates

 

---

 

### UI: Timeline View Changes

 

**Current:** One row per crop across all beds

 

**New:** One row per square, showing all plantings in that square

 

**Row format:**

- Label: "Bed Name • X-Y" (e.g., "Raised Bed 1 • 2-3")

- Multiple colored segments in the row, one per planting

- Each segment shows: crop emoji, plant → harvest period

- Segments in sequence: radish bar → gap → tomato bar → kale bar

 

**Grouping:**

- Group rows by bed (collapsible sections optional)

- Empty squares (no plantings) can be hidden or shown dimmed

 

---

 

### UI: Garden Bed View Updates

 

**Square display with multiple plantings:**

- Show the "current" or "next upcoming" crop's emoji/color as primary

- Small indicator showing total plantings count if >1 (e.g., badge "3" in corner)

- Tooltip on hover: list all plantings with dates

 

**Clicking square:** Opens the calendar modal (described above)

 

---

 

### Files to Modify

 

1. **`src/types/garden.ts`**

- Add `Planting` interface

- Change `SquareData` type

- Remove `PlantingType`

 

2. **`src/utils/gardenStore.tsx`**

- Update store to handle new data structure

- No migration (fresh start)

 

3. **`src/components/GardenPlanner/GardenPlanner.tsx`**

- Update `allPlantings` computation for timeline

- Update `assignCrop` → new planting management functions

- Remove `togglePlantingType`

 

4. **`src/components/GardenPlanner/BedEditor.tsx`**

- Update square rendering for multiple plantings

- Show planting count badge

 

5. **`src/components/GardenPlanner/TimelineView.tsx`**

- Change from crop-grouped rows to square-grouped rows

- Handle multiple plantings per row

 

6. **New: `src/components/GardenPlanner/PlantingCalendar.tsx`**

- New calendar modal component for managing square plantings

- Frost date markers

- Planting bars visualization

- Add/edit/delete plantings

- Overlap detection and warnings

- Season guidance indicators

 

7. **`src/components/GardenPlanner/CropPicker.tsx`**

- May need minor updates to integrate with calendar flow

 

---

 

### Edge Cases

 

- **Empty squares**: Valid state, shown as empty in calendar

- **Overlapping plantings**: Warn but allow (interplanting is valid)

- **Plantings spanning year boundary**: Handle garlic (planted Oct, harvested July) - may need year context

- **Date validation**: Ensure `plantDate` is valid MM-DD format

 

---

---
Mission ID: c51b7458-d8ce-4455-8b2e-ab06498441fe
Created: 2026-01-16 21:31:32 UTC
