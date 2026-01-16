import { useMemo, useState } from 'react';
import { CROPS, MONTHS } from '../../data/crops';
import type { Bed, Planting, SquareKey } from '../../types/garden';
import { parseDate } from '../../utils/dates';
import { styles } from './styles';

interface BedEditorProps {
  bed: Bed;
  onSquareClick: (bedId: number, x: number, y: number) => void;
  onRemove: () => void;
  onUpdateSize: (bedId: number, dimension: 'width' | 'height', value: string) => void;
  onUpdateName: (bedId: number, name: string) => void;
  canRemove: boolean;
}

/**
 * Get the "current" or "next upcoming" planting based on today's date.
 * Returns the planting that is currently active (today is between plant and harvest)
 * or the next upcoming planting if none are active.
 */
function getCurrentPlanting(plantings: Planting[], year: number): Planting | null {
  if (plantings.length === 0) return null;
  if (plantings.length === 1) return plantings[0];

  const today = new Date();
  const todayTime = today.getTime();

  // Sort plantings by plant date
  const sorted = [...plantings].sort((a, b) => {
    const dateA = parseDate(a.plantDate, year);
    const dateB = parseDate(b.plantDate, year);
    return dateA.getTime() - dateB.getTime();
  });

  // Find active planting (today is between plant date and harvest end)
  for (const planting of sorted) {
    const crop = CROPS[planting.crop];
    if (!crop) continue;

    const plantDate = parseDate(planting.plantDate, year);
    const harvestEnd = new Date(plantDate);
    harvestEnd.setDate(harvestEnd.getDate() + crop.daysToHarvest + (crop.harvestWindow || 14));

    // Handle year rollover for crops like garlic
    if (harvestEnd < plantDate) {
      harvestEnd.setFullYear(harvestEnd.getFullYear() + 1);
    }

    if (todayTime >= plantDate.getTime() && todayTime <= harvestEnd.getTime()) {
      return planting;
    }
  }

  // No active planting, find next upcoming
  for (const planting of sorted) {
    const plantDate = parseDate(planting.plantDate, year);
    if (plantDate.getTime() > todayTime) {
      return planting;
    }
  }

  // All plantings are in the past, return the last one
  return sorted[sorted.length - 1];
}

/**
 * Format plantings for tooltip display.
 */
function formatPlantingsTooltip(plantings: Planting[], year: number): string {
  return plantings
    .map((p) => {
      const crop = CROPS[p.crop];
      if (!crop) return null;
      const [month, day] = p.plantDate.split('-').map(Number);
      return `${crop.emoji} ${crop.name} (Plant: ${MONTHS[month - 1]} ${day})`;
    })
    .filter(Boolean)
    .join(' → ');
}

export function BedEditor({
  bed,
  onSquareClick,
  onRemove,
  onUpdateSize,
  onUpdateName,
  canRemove,
}: BedEditorProps) {
  const year = new Date().getFullYear();
  const [hoveredSquare, setHoveredSquare] = useState<SquareKey | null>(null);

  const totalSquares = bed.width * bed.height;
  const usedSquares = Object.keys(bed.squares).filter(
    (key) => bed.squares[key as SquareKey]?.length > 0
  ).length;

  // Compute total plantings count
  const totalPlantings = useMemo(() => {
    return Object.values(bed.squares).reduce((sum, plantings) => sum + (plantings?.length || 0), 0);
  }, [bed.squares]);

  return (
    <div style={styles.bedCard}>
      <div style={styles.bedHeader}>
        <input
          type="text"
          value={bed.name}
          onChange={(e) => onUpdateName(bed.id, e.target.value)}
          style={styles.bedNameInput}
        />
        <div style={styles.bedControls}>
          <div style={styles.sizeControl}>
            <label style={styles.sizeLabel}>W:</label>
            <input
              type="number"
              min={1}
              max={12}
              value={bed.width}
              onChange={(e) => onUpdateSize(bed.id, 'width', e.target.value)}
              style={styles.sizeInput}
            />
            <span style={styles.sizeUnit}>ft</span>
          </div>
          <span style={styles.sizeDivider}>×</span>
          <div style={styles.sizeControl}>
            <label style={styles.sizeLabel}>H:</label>
            <input
              type="number"
              min={1}
              max={12}
              value={bed.height}
              onChange={(e) => onUpdateSize(bed.id, 'height', e.target.value)}
              style={styles.sizeInput}
            />
            <span style={styles.sizeUnit}>ft</span>
          </div>
          {canRemove && (
            <button style={styles.removeBtn} onClick={onRemove} aria-label={`Remove ${bed.name}`}>
              ×
            </button>
          )}
        </div>
      </div>

      <div style={styles.bedStats}>
        <span>{totalSquares} sq ft total</span>
        <span>·</span>
        <span>{usedSquares} planted</span>
        <span>·</span>
        <span>{totalPlantings} plantings</span>
      </div>

      <div
        style={{
          ...styles.bedGrid,
          gridTemplateColumns: `repeat(${bed.width}, 1fr)`,
          aspectRatio: `${bed.width} / ${bed.height}`,
        }}
      >
        {Array.from({ length: bed.height }).map((_, y) =>
          Array.from({ length: bed.width }).map((_, x) => {
            const key = `${x}-${y}` as SquareKey;
            const plantings = bed.squares[key] || [];
            const currentPlanting = getCurrentPlanting(plantings, year);
            const crop = currentPlanting ? CROPS[currentPlanting.crop] : null;
            const isHovered = hoveredSquare === key;

            return (
              <div
                key={key}
                style={{
                  ...styles.square,
                  backgroundColor: crop ? `${crop.color}20` : '#fafafa',
                  borderColor: crop ? crop.color : '#ddd',
                  position: 'relative',
                }}
                onClick={() => onSquareClick(bed.id, x, y)}
                onMouseEnter={() => setHoveredSquare(key)}
                onMouseLeave={() => setHoveredSquare(null)}
                role="button"
                tabIndex={0}
                aria-label={`Square ${x + 1}, ${y + 1} in ${bed.name}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onSquareClick(bed.id, x, y);
                }}
              >
                {crop ? (
                  <div style={styles.squareContent}>
                    <span style={styles.squareEmoji}>{crop.emoji}</span>
                    <span style={styles.squareName}>{crop.name}</span>
                    {/* Planting count badge for multiple plantings */}
                    {plantings.length > 1 && (
                      <div style={styles.plantingBadge}>{plantings.length}</div>
                    )}
                  </div>
                ) : (
                  <span style={styles.emptySquare}>+</span>
                )}

                {/* Tooltip showing all plantings */}
                {isHovered && plantings.length > 0 && (
                  <div style={styles.squareTooltip}>
                    {formatPlantingsTooltip(plantings, year)}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
