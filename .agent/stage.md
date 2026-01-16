# Stage: PLAN (Complete)

## Summary
Planning phase complete. Analyzed the existing codebase and created a comprehensive implementation plan.

## Files Analyzed
- `src/types/garden.ts` - Current SquarePlanting interface, PlantingType type
- `src/utils/gardenStore.tsx` - V3 storage, garden CRUD, normalization
- `src/components/GardenPlanner/GardenPlanner.tsx` - Main component, allPlantings computation
- `src/components/GardenPlanner/BedEditor.tsx` - Square rendering, season toggle
- `src/components/GardenPlanner/TimelineView.tsx` - Crop-grouped timeline rows
- `src/components/GardenPlanner/CropPicker.tsx` - Modal crop selection
- `src/data/crops.ts` - Crop definitions with daysToHarvest, harvestWindow
- `src/utils/dates.ts` - Date parsing utilities
- `src/components/GardenPlanner/styles.ts` - All component styles

## Key Findings
1. Current model: `Bed.squares: Record<SquareKey, SquarePlanting>` where SquarePlanting has single crop
2. Storage uses versioned migrations (V1→V2→V3), will need V4 for new model
3. Timeline currently groups by crop, needs to change to group by square
4. Existing date utilities can be extended for harvest calculations
5. CropPicker can be reused within new PlantingCalendar workflow

## Ready for IMPLEMENT Stage
The plan in `.agent/progress.md` contains:
- 10 implementation phases with detailed tasks
- File modification list with descriptions
- Key implementation notes on data migration, date formats, and edge cases
- Testing considerations

## Next Steps for IMPLEMENT Agent
1. Start with Phase 1 (data model changes in types/garden.ts)
2. Progress through phases sequentially
3. Commit after each phase
4. The most complex work is in Phase 5 (PlantingCalendar) - new component creation
