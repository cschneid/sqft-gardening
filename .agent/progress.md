# Plan: Succession Planting Feature

## Summary
Replace the single-planting-per-square model with a multi-planting model that supports succession planting. Users can plant multiple crops in the same square throughout the growing season.

## Tasks for Implementation

### Phase 1: Data Model Changes
- [ ] Update `src/types/garden.ts`:
  - Add new `Planting` interface with `id`, `crop`, `plantDate`, `varietyId`
  - Change `SquareData` type to be `Planting[]` (array)
  - Remove `PlantingType` type (no longer needed)
  - Update `Bed.squares` type to `Record<SquareKey, SquareData>`

### Phase 2: Store Updates
- [ ] Update `src/utils/gardenStore.tsx`:
  - Bump storage version to V4 for clean migration
  - Update `createDefaultBeds()` to use new structure (empty arrays)
  - Update `normalizeGardens()` to handle new data format
  - Add helper function `createPlantingId()` for generating unique planting IDs

### Phase 3: GardenPlanner Core Logic
- [ ] Update `src/components/GardenPlanner/GardenPlanner.tsx`:
  - Remove `togglePlantingType` function (no longer needed)
  - Replace `assignCrop` with new planting management functions:
    - `addPlanting(bedId, squareKey, crop, plantDate)`
    - `updatePlanting(bedId, squareKey, plantingId, updates)`
    - `removePlanting(bedId, squareKey, plantingId)`
  - Update `allPlantings` computation to iterate over planting arrays
  - Add state for selected planting (for edit mode in calendar)
  - Update click handling to open PlantingCalendar instead of CropPicker

### Phase 4: Utility Functions
- [ ] Add date calculation helpers to `src/utils/dates.ts`:
  - `calculateHarvestStart(plantDate, daysToHarvest)` - returns MM-DD
  - `calculateHarvestEnd(harvestStart, harvestWindow)` - returns MM-DD
  - `dateRangesOverlap(range1, range2)` - for overlap detection
  - `isDateInRange(date, start, end)` - for season guidance
  - `getSeasonGuidance(cropType, plantDate, frostDates)` - returns warning/success message

### Phase 5: New PlantingCalendar Component
- [ ] Create `src/components/GardenPlanner/PlantingCalendar.tsx`:
  - Modal component with horizontal timeline layout
  - Props: `bedName`, `squareKey`, `plantings`, `frostDates`, `onAddPlanting`, `onUpdatePlanting`, `onDeletePlanting`, `onClose`
  - Render growing season timeline (March → October, adjusted by frost dates)
  - Render frost date markers as vertical lines
  - Render existing plantings as colored horizontal bars
  - Calculate and display plantDate → harvestEnd for each bar
  - Click empty area → open date selection + crop picker flow
  - Click existing bar → show edit/delete options
  - Overlap detection with warning dialog
  - Season guidance indicators (cool/warm crop warnings)

### Phase 6: Update BedEditor
- [ ] Update `src/components/GardenPlanner/BedEditor.tsx`:
  - Update square rendering to handle `Planting[]` instead of single `SquarePlanting`
  - Show "current" or "next upcoming" crop's emoji/color as primary
  - Add planting count badge when >1 plantings
  - Add tooltip on hover showing all plantings with dates
  - Remove `onTogglePlanting` prop (no longer needed)
  - Update click handler to open PlantingCalendar

### Phase 7: Update TimelineView
- [ ] Update `src/components/GardenPlanner/TimelineView.tsx`:
  - Change from crop-grouped rows to square-grouped rows
  - Update `PlantingRow` interface to support multiple plantings per row
  - Row label format: "Bed Name • X-Y"
  - Render multiple colored segments per row (one per planting)
  - Group rows by bed
  - Hide or dim empty squares

### Phase 8: Update CropPicker (Minor)
- [ ] Update `src/components/GardenPlanner/CropPicker.tsx`:
  - Add optional `onSelectWithDate` prop for calendar integration
  - Return crop key to calendar, which handles the date
  - No "Clear Square" option when used from calendar (calendar handles deletion)

### Phase 9: Add Styles
- [ ] Add new styles to `src/components/GardenPlanner/styles.ts`:
  - PlantingCalendar modal styles (wider modal for timeline)
  - Timeline bar styles with crop colors
  - Frost date marker styles
  - Overlap warning dialog styles
  - Season guidance indicator styles
  - Planting count badge styles
  - Tooltip styles for hover

### Phase 10: Edge Cases & Polish
- [ ] Handle empty squares (valid state, shown as empty in calendar)
- [ ] Handle overlapping plantings (warn but allow)
- [ ] Handle garlic-style plantings (planted Oct, harvested July) - year boundary handling
- [ ] Validate MM-DD format for plantDate
- [ ] Test with existing localStorage data (should start fresh with V4)

## Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `src/types/garden.ts` | Modify | Add Planting interface, change SquareData type, remove PlantingType |
| `src/utils/gardenStore.tsx` | Modify | Bump to V4, update normalization, add ID helper |
| `src/utils/dates.ts` | Modify | Add harvest calculation and overlap detection utilities |
| `src/components/GardenPlanner/GardenPlanner.tsx` | Modify | New planting CRUD functions, update allPlantings computation |
| `src/components/GardenPlanner/BedEditor.tsx` | Modify | Multi-planting display, count badge, tooltip |
| `src/components/GardenPlanner/TimelineView.tsx` | Modify | Square-grouped rows with multiple segments |
| `src/components/GardenPlanner/CropPicker.tsx` | Modify | Minor integration updates for calendar flow |
| `src/components/GardenPlanner/PlantingCalendar.tsx` | **Create** | New calendar modal component |
| `src/components/GardenPlanner/styles.ts` | Modify | Add calendar, badge, tooltip styles |

## Key Implementation Notes

### Data Migration Strategy
- Use storage version V4 with no migration from V3
- Existing users get fresh start (squares become empty arrays)
- This is acceptable per spec: "No migration (fresh start)"

### Date Format
- All dates use 'MM-DD' format (string)
- Year context comes from current year at runtime
- Garlic edge case: planted Oct, harvested July - needs special handling for year rollover

### Timeline Calculation
```typescript
// For each Planting:
harvestStart = plantDate + crop.daysToHarvest
harvestEnd = harvestStart + (crop.harvestWindow || 14)
```

### Season Guidance Logic
```typescript
// Warm crops planted before last spring frost → warning
// Cool crops planted in summer heat (June-August) → may bolt warning
// Otherwise → good planting window
```

### Overlap Detection
- Compare date ranges: if plantingA.harvestEnd > plantingB.plantDate AND plantingA.plantDate < plantingB.plantDate, they overlap
- Show warning but allow user to proceed (interplanting is valid)

## Testing Considerations
- Test adding multiple plantings to same square
- Test overlap warning dialog
- Test season guidance for cool/warm crops
- Test timeline view with multiple plantings per row
- Test bed view with planting count badges
- Test garlic/long-season crops that span year boundary
