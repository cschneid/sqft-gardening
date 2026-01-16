# Decisions Log

## 2026-01-16: Data Migration Strategy

**Decision**: Use storage version V4 with no migration from V3 (fresh start)

**Rationale**:
- The spec explicitly states "No migration (fresh start)"
- The data model change is fundamental (single object → array)
- Clean slate approach simplifies implementation
- Users' existing gardens will be reset to empty beds

---

## 2026-01-16: Planting ID Generation

**Decision**: Use `crypto.randomUUID()` for planting IDs, with fallback to timestamp-based ID

**Rationale**:
- The codebase already uses this pattern in `createId()` for garden IDs
- UUIDs are collision-resistant and suitable for local storage
- Consistent with existing code style

---

## 2026-01-16: Date Format

**Decision**: Keep 'MM-DD' format for plantDate (string), derive year at runtime

**Rationale**:
- Consistent with existing `DateRangeMMDD` interface in crops.ts
- Frost dates already use 'MM/DD' format
- Allows reuse of existing date parsing utilities
- Year rollover (garlic case) can be handled by checking if harvestStart < plantDate

---

## 2026-01-16: Timeline View Redesign

**Decision**: Change from crop-grouped rows to square-grouped rows

**Rationale**:
- Spec explicitly requires: "One row per square, showing all plantings in that square"
- Row format: "Bed Name • X-Y" with multiple colored segments
- Better represents succession planting visually
- Groups naturally by bed

---

## 2026-01-16: PlantingCalendar as New Component

**Decision**: Create separate PlantingCalendar.tsx component rather than extending CropPicker

**Rationale**:
- Very different UI pattern (horizontal timeline vs grid picker)
- CropPicker is for selecting a crop; PlantingCalendar is for managing a square's timeline
- Separation of concerns: PlantingCalendar orchestrates the workflow, calls CropPicker as needed
- Keeps CropPicker simple and reusable

---

## 2026-01-16: Overlap Handling

**Decision**: Warn on overlap but allow user to proceed

**Rationale**:
- Spec states: "If user tries to add a planting that overlaps... show warning... Allow override if user confirms"
- Interplanting is a valid gardening technique
- User has final say on their garden layout

---

## 2026-01-16: Square Data Type Change

**Decision**: Change `squares: Record<SquareKey, SquarePlanting>` to `squares: Record<SquareKey, Planting[]>`

**Rationale**:
- Each square now holds an array of plantings instead of a single planting
- Empty squares have `[]` or are absent from the record
- Allows unlimited succession plantings per square
- Simpler than nested structures

---

## 2026-01-16: Current Crop Display Logic

**Decision**: Show "current" or "next upcoming" crop in bed square view

**Rationale**:
- Spec states: "Show the 'current' or 'next upcoming' crop's emoji/color as primary"
- Implementation: Compare plantings' date ranges to today's date
- If a planting is "active" (plantDate <= today < harvestEnd), show that one
- Otherwise show the next planting by plantDate
- If all past, show the most recent one
