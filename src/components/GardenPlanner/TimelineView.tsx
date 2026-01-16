import { MONTHS, type Crop } from '../../data/crops';
import { getDayOfYear } from '../../utils/dates';
import { styles } from './styles';

export interface FrostDates {
  lastSpring: Date;
  firstFall: Date;
}

export interface SquareTimelineRow {
  bedId: number;
  bedName: string;
  squareKey: string;
  plantings: Array<{
    id: string;
    crop: string;
    cropData: Crop;
    plantDate: Date;
    harvestEnd: Date;
  }>;
}

interface TimelineViewProps {
  rows: SquareTimelineRow[];
  frostDates: FrostDates;
  currentMonth: number;
  onMonthChange: (month: number) => void;
}

export function TimelineView({ rows, frostDates }: TimelineViewProps) {
  const today = new Date();
  const todayPosition = (getDayOfYear(today) / 365) * 100;

  const hasPlantings = rows.length > 0;
  const labelOffset = hasPlantings ? 180 : 0;

  // Count total plantings across all rows
  const totalPlantings = rows.reduce((sum, row) => sum + row.plantings.length, 0);

  return (
    <div style={styles.timelineContainer}>
      <div style={styles.timelineHeader}>
        <h2 style={styles.timelineTitle}>Growing Season Timeline</h2>
        <p style={styles.timelineSubtitle}>
          {hasPlantings
            ? `${rows.length} squares with ${totalPlantings} plantings`
            : 'No crops planned'}{' '}
          · ~140 day growing season
        </p>
      </div>

      <div style={{ ...styles.monthBar, paddingLeft: `${labelOffset}px` }}>
        {MONTHS.map((month) => (
          <div key={month} style={styles.monthLabel}>
            {month}
          </div>
        ))}
      </div>

      <div style={styles.timelineChart}>
        {/* Background Grid */}
        <div style={{ ...styles.timelineGrid, marginLeft: `${labelOffset}px` }}>
          {MONTHS.map((m) => (
            <div key={m} style={styles.gridLine} />
          ))}
        </div>

        {/* Global Overlays (Aligned to tracks) */}
        <div style={{ ...styles.trackArea, left: `${labelOffset}px` }}>
          <div
            style={{
              ...styles.frostOverlay,
              left: 0,
              width: `${(getDayOfYear(frostDates.lastSpring) / 365) * 100}%`,
            }}
          />
          <div
            style={{
              ...styles.frostOverlay,
              left: `${(getDayOfYear(frostDates.firstFall) / 365) * 100}%`,
              width: `${100 - (getDayOfYear(frostDates.firstFall) / 365) * 100}%`,
            }}
          />

          <div
            style={{
              ...styles.todayLine,
              left: `${todayPosition}%`,
            }}
          >
            <span style={styles.todayLabel}>Today</span>
          </div>
        </div>

        {!hasPlantings ? (
          <div style={styles.emptyTimeline}>
            <p>No crops planted yet!</p>
            <p style={styles.emptyTimelineHint}>Add crops to your beds to see the timeline.</p>
          </div>
        ) : (
          rows.map((row) => <TimelineRow key={`${row.bedId}-${row.squareKey}`} row={row} />)
        )}
      </div>

      <div style={styles.timelineLegend}>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendSwatch, backgroundColor: 'rgba(100, 181, 246, 0.15)' }} />
          <span>Frost risk period</span>
        </div>
        <div style={styles.legendItem}>
          <div
            style={{
              ...styles.legendSwatch,
              background:
                'linear-gradient(90deg, #81c784 0%, #81c784 33%, #ffb74d 33%, #ffb74d 66%, #e57373 66%, #e57373 100%)',
            }}
          />
          <span>Plant → Grow → Harvest</span>
        </div>
      </div>
    </div>
  );
}

function TimelineRow({ row }: { row: SquareTimelineRow }) {
  const { bedName, squareKey, plantings } = row;

  // Parse square coordinates for display
  const [x, y] = squareKey.split('-').map(Number);
  const squareLabel = `${x + 1}-${y + 1}`;

  return (
    <div style={styles.timelineRow}>
      <div style={styles.timelineLabel}>
        <span style={styles.timelineBedLabel}>{bedName}</span>
        <span style={styles.timelineSquareLabel}>• {squareLabel}</span>
      </div>
      <div style={styles.timelineTrack}>
        {plantings.map((planting) => {
          const plantDatePos = (getDayOfYear(planting.plantDate) / 365) * 100;
          const harvestEndPos = Math.min((getDayOfYear(planting.harvestEnd) / 365) * 100, 100);

          // Handle year rollover (e.g., garlic planted in Oct, harvested in July)
          // If harvestEnd appears before plantDate, it means it rolled into next year
          const width =
            harvestEndPos >= plantDatePos
              ? harvestEndPos - plantDatePos
              : 100 - plantDatePos + harvestEndPos;

          return (
            <div
              key={planting.id}
              style={{
                ...styles.timelineBar,
                left: `${plantDatePos}%`,
                width: `${Math.max(2, width)}%`,
                backgroundColor: `${planting.cropData.color}60`,
                borderLeft: `3px solid ${planting.cropData.color}`,
              }}
              title={`${planting.cropData.name}: ${planting.plantDate.toLocaleDateString()} → ${planting.harvestEnd.toLocaleDateString()}`}
            >
              <span style={styles.timelineBarEmoji}>{planting.cropData.emoji}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
