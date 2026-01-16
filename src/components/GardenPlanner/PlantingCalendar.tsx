import { useMemo, useState } from 'react';
import { CROPS, MONTHS } from '../../data/crops';
import type { GardenFrostDates, Planting, SquareKey } from '../../types/garden';
import {
  calculateHarvestDates,
  dateRangesOverlap,
  dateToMMDD,
  getSeasonGuidance,
  parseDate,
} from '../../utils/dates';
import { styles } from './styles';

interface PlantingCalendarProps {
  bedName: string;
  squareKey: SquareKey;
  plantings: Planting[];
  frostDates: GardenFrostDates;
  onAddPlanting: (plantDate: string) => void;
  onUpdatePlanting: (plantingId: string, updates: Partial<Planting>) => void;
  onDeletePlanting: (plantingId: string) => void;
  onClose: () => void;
}

// Timeline spans March 1 to November 1
const TIMELINE_START_MONTH = 2; // March (0-indexed)
const TIMELINE_END_MONTH = 10; // November (0-indexed)
const TIMELINE_START_DAY = 1;
const TIMELINE_END_DAY = 1;

export function PlantingCalendar({
  bedName,
  squareKey,
  plantings,
  frostDates,
  onAddPlanting,
  onDeletePlanting,
  onClose,
}: PlantingCalendarProps) {
  const [selectedPlantingId, setSelectedPlantingId] = useState<string | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const [showOverlapWarning, setShowOverlapWarning] = useState<{
    date: string;
    overlappingCrop: string;
    overlappingEndDate: string;
  } | null>(null);

  const year = new Date().getFullYear();

  // Parse square coordinates from key
  const [x, y] = squareKey.split('-').map(Number);
  const squareLabel = `${x + 1}-${y + 1}`;

  // Calculate timeline boundaries
  const timelineStart = new Date(year, TIMELINE_START_MONTH, TIMELINE_START_DAY);
  const timelineEnd = new Date(year, TIMELINE_END_MONTH, TIMELINE_END_DAY);
  const timelineRange = timelineEnd.getTime() - timelineStart.getTime();

  // Parse frost dates (they use MM/DD format)
  const lastSpringFrost = parseDate(frostDates.lastSpring.replace('/', '-'), year);
  const firstFallFrost = parseDate(frostDates.firstFall.replace('/', '-'), year);

  // Compute planting bars with positions
  const plantingBars = useMemo(() => {
    return plantings.map((planting) => {
      const crop = CROPS[planting.crop];
      if (!crop) return null;

      const plantDate = parseDate(planting.plantDate, year);
      const { harvestEnd } = calculateHarvestDates(
        planting.plantDate,
        crop.daysToHarvest,
        crop.harvestWindow || 14,
        year
      );

      // Handle year rollover
      if (harvestEnd < plantDate) {
        harvestEnd.setFullYear(harvestEnd.getFullYear() + 1);
      }

      // Calculate positions as percentages
      const startPos = Math.max(
        0,
        ((plantDate.getTime() - timelineStart.getTime()) / timelineRange) * 100
      );
      const endPos = Math.min(
        100,
        ((harvestEnd.getTime() - timelineStart.getTime()) / timelineRange) * 100
      );

      return {
        id: planting.id,
        crop: planting.crop,
        cropData: crop,
        plantDate,
        harvestEnd,
        startPos,
        width: Math.max(2, endPos - startPos),
        plantDateMMDD: planting.plantDate,
        harvestEndMMDD: dateToMMDD(harvestEnd),
      };
    }).filter((bar): bar is NonNullable<typeof bar> => bar !== null);
  }, [plantings, year, timelineStart, timelineRange]);

  // Calculate frost date positions
  const springFrostPos = ((lastSpringFrost.getTime() - timelineStart.getTime()) / timelineRange) * 100;
  const fallFrostPos = ((firstFallFrost.getTime() - timelineStart.getTime()) / timelineRange) * 100;

  // Handle timeline click to add planting
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;

    // Convert percentage to date
    const clickTime = timelineStart.getTime() + percentage * timelineRange;
    const clickDate = new Date(clickTime);
    const clickDateMMDD = dateToMMDD(clickDate);

    // Check for overlaps with existing plantings
    for (const bar of plantingBars) {
      if (dateRangesOverlap(clickDateMMDD, clickDateMMDD, bar.plantDateMMDD, bar.harvestEndMMDD, year)) {
        const [month, day] = bar.harvestEndMMDD.split('-').map(Number);
        setShowOverlapWarning({
          date: clickDateMMDD,
          overlappingCrop: bar.cropData.name,
          overlappingEndDate: `${MONTHS[month - 1]} ${day}`,
        });
        return;
      }
    }

    onAddPlanting(clickDateMMDD);
  };

  // Handle mouse move for hover preview
  const handleTimelineMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;

    const hoverTime = timelineStart.getTime() + percentage * timelineRange;
    const hoverDateObj = new Date(hoverTime);
    setHoverDate(dateToMMDD(hoverDateObj));
  };

  const handleTimelineMouseLeave = () => {
    setHoverDate(null);
  };

  // Handle planting bar click
  const handleBarClick = (e: React.MouseEvent, plantingId: string) => {
    e.stopPropagation();
    setSelectedPlantingId(selectedPlantingId === plantingId ? null : plantingId);
  };

  // Handle delete
  const handleDelete = (plantingId: string) => {
    onDeletePlanting(plantingId);
    setSelectedPlantingId(null);
  };

  // Handle overlap warning confirmation
  const handleOverlapConfirm = () => {
    if (showOverlapWarning) {
      onAddPlanting(showOverlapWarning.date);
      setShowOverlapWarning(null);
    }
  };

  // Format hover date for display
  const formatHoverDate = (mmdd: string) => {
    const [month, day] = mmdd.split('-').map(Number);
    return `${MONTHS[month - 1]} ${day}`;
  };

  // Get season guidance for selected planting
  const selectedPlanting = plantingBars.find((b) => b.id === selectedPlantingId);
  const seasonGuidance = selectedPlanting
    ? getSeasonGuidance(
        selectedPlanting.cropData.type,
        selectedPlanting.cropData.name,
        selectedPlanting.plantDateMMDD,
        frostDates.lastSpring,
        frostDates.firstFall
      )
    : null;

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.calendarModal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>
            {bedName} • Square {squareLabel}
          </h2>
          <button style={styles.modalClose} onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div style={styles.calendarContent}>
          {/* Month labels */}
          <div style={styles.calendarMonthBar}>
            {MONTHS.slice(TIMELINE_START_MONTH, TIMELINE_END_MONTH + 1).map((month) => (
              <div key={month} style={styles.calendarMonthLabel}>
                {month}
              </div>
            ))}
          </div>

          {/* Timeline area */}
          <div
            style={styles.calendarTimeline}
            onClick={handleTimelineClick}
            onMouseMove={handleTimelineMouseMove}
            onMouseLeave={handleTimelineMouseLeave}
          >
            {/* Frost date markers */}
            {springFrostPos > 0 && springFrostPos < 100 && (
              <div
                style={{
                  ...styles.frostMarker,
                  left: `${springFrostPos}%`,
                }}
                title={`Last Spring Frost: ${frostDates.lastSpring}`}
              >
                <span style={styles.frostMarkerLabel}>Last Frost</span>
              </div>
            )}
            {fallFrostPos > 0 && fallFrostPos < 100 && (
              <div
                style={{
                  ...styles.frostMarker,
                  left: `${fallFrostPos}%`,
                }}
                title={`First Fall Frost: ${frostDates.firstFall}`}
              >
                <span style={styles.frostMarkerLabel}>First Frost</span>
              </div>
            )}

            {/* Hover date indicator */}
            {hoverDate && (
              <div
                style={{
                  ...styles.hoverDateIndicator,
                  left: `${((parseDate(hoverDate, year).getTime() - timelineStart.getTime()) / timelineRange) * 100}%`,
                }}
              >
                <span style={styles.hoverDateLabel}>{formatHoverDate(hoverDate)}</span>
              </div>
            )}

            {/* Planting bars */}
            {plantingBars.map((bar) => (
              <div
                key={bar.id}
                style={{
                  ...styles.calendarTimelineBar,
                  left: `${bar.startPos}%`,
                  width: `${bar.width}%`,
                  backgroundColor: `${bar.cropData.color}40`,
                  borderColor: bar.cropData.color,
                  borderWidth: selectedPlantingId === bar.id ? '2px' : '1px',
                  zIndex: selectedPlantingId === bar.id ? 10 : 1,
                }}
                onClick={(e) => handleBarClick(e, bar.id)}
                title={`${bar.cropData.name}: Plant ${formatHoverDate(bar.plantDateMMDD)} → Harvest ends ${formatHoverDate(bar.harvestEndMMDD)}`}
              >
                <span style={styles.calendarBarEmoji}>{bar.cropData.emoji}</span>
                <span style={styles.calendarBarName}>{bar.cropData.name}</span>
              </div>
            ))}

            {/* Empty state hint */}
            {plantingBars.length === 0 && (
              <div style={styles.calendarEmptyHint}>
                Click anywhere on the timeline to add a planting
              </div>
            )}
          </div>

          {/* Selected planting details */}
          {selectedPlanting && (
            <div style={styles.plantingDetails}>
              <div style={styles.plantingDetailsHeader}>
                <span style={styles.plantingDetailsEmoji}>{selectedPlanting.cropData.emoji}</span>
                <span style={styles.plantingDetailsName}>{selectedPlanting.cropData.name}</span>
              </div>
              <div style={styles.plantingDetailsInfo}>
                <span>Plant: {formatHoverDate(selectedPlanting.plantDateMMDD)}</span>
                <span>Harvest ends: {formatHoverDate(selectedPlanting.harvestEndMMDD)}</span>
              </div>
              {seasonGuidance && (
                <div
                  style={{
                    ...styles.seasonGuidance,
                    color: seasonGuidance.type === 'warning' ? '#f57c00' : '#4caf50',
                  }}
                >
                  {seasonGuidance.type === 'warning' ? '⚠️' : '✓'} {seasonGuidance.message}
                </div>
              )}
              <button
                style={styles.deletePlantingBtn}
                onClick={() => handleDelete(selectedPlanting.id)}
              >
                Delete Planting
              </button>
            </div>
          )}

          {/* Legend */}
          <div style={styles.calendarLegend}>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendSwatch, borderLeft: '2px dashed #64b5f6' }} />
              <span>Frost dates</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendSwatch, backgroundColor: '#81c78440' }} />
              <span>Planting → Harvest period</span>
            </div>
          </div>
        </div>

        {/* Overlap warning dialog */}
        {showOverlapWarning && (
          <div style={styles.overlapWarningOverlay}>
            <div style={styles.overlapWarning}>
              <p style={styles.overlapWarningText}>
                This overlaps with <strong>{showOverlapWarning.overlappingCrop}</strong> (harvest
                ends {showOverlapWarning.overlappingEndDate}). Plant anyway?
              </p>
              <div style={styles.overlapWarningButtons}>
                <button
                  style={styles.overlapWarningCancel}
                  onClick={() => setShowOverlapWarning(null)}
                >
                  Cancel
                </button>
                <button style={styles.overlapWarningConfirm} onClick={handleOverlapConfirm}>
                  Plant Anyway
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
