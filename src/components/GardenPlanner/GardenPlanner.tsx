import { useMemo, useState } from 'react';
import { CROPS, type CropKey } from '../../data/crops';
import type { Bed, SquareCoord, SquareKey } from '../../types/garden';
import { parseDate } from '../../utils/dates';
import { BedEditor } from './BedEditor';
import { CropGuide } from './CropGuide';
import { CropPicker } from './CropPicker';
import { styles } from './styles';
import { TimelineView, type PlantingRow } from './TimelineView';

const DEFAULT_BEDS: Bed[] = [
  { id: 1, name: 'Bed 1', width: 8, height: 2, squares: {} },
  { id: 2, name: 'Bed 2', width: 8, height: 2, squares: {} },
];

export function GardenPlanner() {
  const [beds, setBeds] = useState<Bed[]>(DEFAULT_BEDS);
  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(null);
  const [selectedBed, setSelectedBed] = useState<number | null>(null);
  const [showCropPicker, setShowCropPicker] = useState(false);
  const [activeTab, setActiveTab] = useState<'garden' | 'timeline' | 'crops'>('garden');
  const [timelineMonth, setTimelineMonth] = useState(new Date().getMonth());

  const year = new Date().getFullYear();

  const addBed = () => {
    const newId = Math.max(...beds.map((b) => b.id), 0) + 1;
    setBeds([
      ...beds,
      {
        id: newId,
        name: `Bed ${newId}`,
        width: 4,
        height: 4,
        squares: {},
      },
    ]);
  };

  const removeBed = (bedId: number) => {
    if (beds.length > 1) setBeds(beds.filter((b) => b.id !== bedId));
  };

  const updateBedSize = (bedId: number, dimension: 'width' | 'height', value: string) => {
    const numValue = Math.max(1, Math.min(12, parseInt(value) || 1));
    setBeds(beds.map((bed) => (bed.id === bedId ? { ...bed, [dimension]: numValue } : bed)));
  };

  const updateBedName = (bedId: number, name: string) => {
    setBeds(beds.map((bed) => (bed.id === bedId ? { ...bed, name } : bed)));
  };

  const handleSquareClick = (bedId: number, x: number, y: number) => {
    setSelectedBed(bedId);
    setSelectedSquare({ x, y });
    setShowCropPicker(true);
  };

  const assignCrop = (cropKey: CropKey | null) => {
    if (selectedBed === null || !selectedSquare) return;

    setBeds(
      beds.map((bed) => {
        if (bed.id !== selectedBed) return bed;
        const key = `${selectedSquare.x}-${selectedSquare.y}` as SquareKey;
        const newSquares = { ...bed.squares };
        if (cropKey) {
          newSquares[key] = { crop: cropKey, plantingType: 'spring' };
        } else {
          delete newSquares[key];
        }
        return { ...bed, squares: newSquares };
      })
    );

    setShowCropPicker(false);
    setSelectedSquare(null);
    setSelectedBed(null);
  };

  const togglePlantingType = (bedId: number, squareKey: SquareKey) => {
    setBeds(
      beds.map((bed) => {
        if (bed.id !== bedId) return bed;
        const square = bed.squares[squareKey];
        if (!square) return bed;
        const crop = CROPS[square.crop];
        if (!crop?.fallPlanting) return bed;

        return {
          ...bed,
          squares: {
            ...bed.squares,
            [squareKey]: {
              ...square,
              plantingType: square.plantingType === 'spring' ? 'fall' : 'spring',
            },
          },
        };
      })
    );
  };

  const allPlantings = useMemo<PlantingRow[]>(() => {
    const plantings: PlantingRow[] = [];
    beds.forEach((bed) => {
      Object.entries(bed.squares).forEach(([key, data]) => {
        const crop = CROPS[data.crop];
        if (!crop) return;

        let plantStart: Date | undefined;
        let plantEnd: Date | undefined;

        if (data.plantingType === 'fall' && crop.fallPlanting) {
          plantStart = parseDate(crop.fallPlanting.start, year);
          plantEnd = parseDate(crop.fallPlanting.end, year);
        } else if (crop.transplantDate) {
          plantStart = parseDate(crop.transplantDate.start, year);
          plantEnd = parseDate(crop.transplantDate.end, year);
        } else if (crop.plantOutdoors) {
          plantStart = parseDate(crop.plantOutdoors.start, year);
          plantEnd = parseDate(crop.plantOutdoors.end, year);
        }

        let harvestStart: Date | undefined;
        let harvestEnd: Date | undefined;
        if (plantStart) {
          harvestStart = new Date(plantStart);
          harvestStart.setDate(harvestStart.getDate() + crop.daysToHarvest);
          harvestEnd = new Date(harvestStart);
          harvestEnd.setDate(harvestEnd.getDate() + (crop.harvestWindow || 14));
        }

        plantings.push({
          bed: bed.name,
          square: key,
          crop: data.crop,
          cropData: crop,
          plantingType: data.plantingType,
          plantStart,
          plantEnd,
          harvestStart,
          harvestEnd,
        });
      });
    });
    return plantings.sort((a, b) => (a.plantStart || new Date()).getTime() - (b.plantStart || new Date()).getTime());
  }, [beds, year]);

  const frostDates = {
    lastSpring: new Date(year, 4, 15), // May 15
    firstFall: new Date(year, 9, 1), // Oct 1
  };

  const currentCrop: CropKey | null =
    selectedBed && selectedSquare
      ? (beds
          .find((b) => b.id === selectedBed)
          ?.squares[`${selectedSquare.x}-${selectedSquare.y}` as SquareKey]?.crop ?? null)
      : null;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.titleArea}>
            <h1 style={styles.title}>Square Foot Garden Planner</h1>
            <span style={styles.zone}>Zone 5b · Fort Collins, CO</span>
          </div>
          <div style={styles.frostInfo}>
            <span style={styles.frostDate}>
              <span style={styles.frostLabel}>Last Frost</span>
              <span style={styles.frostValue}>May 15</span>
            </span>
            <span style={styles.frostDivider}>|</span>
            <span style={styles.frostDate}>
              <span style={styles.frostLabel}>First Frost</span>
              <span style={styles.frostValue}>Oct 1</span>
            </span>
          </div>
        </div>
      </header>

      <nav style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(activeTab === 'garden' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('garden')}
        >
          Garden Beds
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === 'timeline' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('timeline')}
        >
          Timeline
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === 'crops' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('crops')}
        >
          Crop Guide
        </button>
      </nav>

      <main style={styles.main}>
        {activeTab === 'garden' && (
          <div style={styles.gardenTab}>
            {beds.map((bed) => (
              <BedEditor
                key={bed.id}
                bed={bed}
                onSquareClick={handleSquareClick}
                onRemove={() => removeBed(bed.id)}
                onUpdateSize={updateBedSize}
                onUpdateName={updateBedName}
                onTogglePlanting={togglePlantingType}
                canRemove={beds.length > 1}
              />
            ))}
            <button style={styles.addBedBtn} onClick={addBed}>
              + Add Another Bed
            </button>
          </div>
        )}

        {activeTab === 'timeline' && (
          <TimelineView
            plantings={allPlantings}
            frostDates={frostDates}
            currentMonth={timelineMonth}
            onMonthChange={setTimelineMonth}
          />
        )}

        {activeTab === 'crops' && <CropGuide />}
      </main>

      {showCropPicker && (
        <CropPicker
          onSelect={assignCrop}
          onClose={() => {
            setShowCropPicker(false);
            setSelectedSquare(null);
            setSelectedBed(null);
          }}
          currentCrop={currentCrop}
        />
      )}
    </div>
  );
}


