import { MONTHS } from '../../data/crops';
import { getDayOfYear } from '../../utils/dates';
import { styles } from './styles';

export interface FrostDates {
  lastSpring: Date;
  firstFall: Date;
}

export interface PlantingRow {
  bed: string;
  square: string;
  crop: string;
  cropData: {
    name: string;
    emoji: string;
  };
  plantingType: 'spring' | 'fall';
  plantStart?: Date;
  plantEnd?: Date;
  harvestStart?: Date;
  harvestEnd?: Date;
}

interface TimelineViewProps {
  plantings: PlantingRow[];
  frostDates: FrostDates;
  currentMonth: number;
  onMonthChange: (month: number) => void;
}

export function TimelineView({ plantings, frostDates }: TimelineViewProps) {
  const today = new Date();
  const todayPosition = (getDayOfYear(today) / 365) * 100;

  const hasPlantings = plantings.length > 0;
  const labelOffset = hasPlantings ? 200 : 0;

  return (
    <div style={styles.timelineContainer}>
      <div style={styles.timelineHeader}>
        <h2 style={styles.timelineTitle}>Growing Season Timeline</h2>
        <p style={styles.timelineSubtitle}>
          {hasPlantings ? `${plantings.length} crops planned` : 'No crops planned'} · ~140 day growing season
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
          plantings.map((planting, i) => (
            <TimelineRow key={`${planting.bed}-${planting.square}-${i}`} planting={planting} />
          ))
        )}
      </div>

      <div style={styles.timelineLegend}>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendSwatch, backgroundColor: 'rgba(100, 181, 246, 0.15)' }} />
          <span>Frost risk period</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendSwatch, backgroundColor: '#81c784' }} />
          <span>Planting window</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendSwatch, backgroundColor: '#ffb74d' }} />
          <span>Growing</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendSwatch, backgroundColor: '#e57373' }} />
          <span>Harvest window</span>
        </div>
      </div>
    </div>
  );
}

function TimelineRow({ planting }: { planting: PlantingRow }) {
  const { cropData, plantStart, plantEnd, harvestStart, harvestEnd, bed, plantingType } = planting;
  if (!plantStart || !plantEnd || !harvestStart || !harvestEnd) return null;

  const plantStartPos = (getDayOfYear(plantStart) / 365) * 100;
  const plantEndPos = (getDayOfYear(plantEnd) / 365) * 100;
  const harvestStartPos = (getDayOfYear(harvestStart) / 365) * 100;
  const harvestEndPos = Math.min((getDayOfYear(harvestEnd) / 365) * 100, 100);

  return (
    <div style={styles.timelineRow}>
      <div style={styles.timelineLabel}>
        <span style={styles.timelineCropEmoji}>{cropData.emoji}</span>
        <span style={styles.timelineCropName}>{cropData.name}</span>
        <span style={styles.timelineBedLabel}>{bed}</span>
        {plantingType === 'fall' && <span style={styles.fallBadge}>Fall</span>}
      </div>
      <div style={styles.timelineTrack}>
        <div
          style={{
            ...styles.timelineBar,
            ...styles.plantingBar,
            left: `${plantStartPos}%`,
            width: `${plantEndPos - plantStartPos}%`,
          }}
        />
        <div
          style={{
            ...styles.timelineBar,
            ...styles.growingBar,
            left: `${plantEndPos}%`,
            width: `${harvestStartPos - plantEndPos}%`,
          }}
        />
        <div
          style={{
            ...styles.timelineBar,
            ...styles.harvestBar,
            left: `${harvestStartPos}%`,
            width: `${harvestEndPos - harvestStartPos}%`,
          }}
        />
      </div>
    </div>
  );
}


