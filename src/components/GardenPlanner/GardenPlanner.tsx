import { useEffect, useMemo, useState } from 'react';
import { CROPS, type CropKey } from '../../data/crops';
import type { Bed, Planting, SquareCoord, SquareKey } from '../../types/garden';
import { calculateHarvestDates, parseDate } from '../../utils/dates';
import { createPlantingId, useGardenStore } from '../../utils/gardenStore';
import { BedEditor } from './BedEditor';
import { CropGuide } from './CropGuide';
import { CropPicker } from './CropPicker';
import { FrostDateSection } from './FrostDateSection';
import { GardenSelector } from './GardenSelector';
import { PlantingCalendar } from './PlantingCalendar';
import { styles } from './styles';
import { TimelineView, type SquareTimelineRow } from './TimelineView';

export function GardenPlanner() {
  const {
    activeGardenId,
    activeGarden,
    setActiveGardenBeds,
  } = useGardenStore();

  const beds = activeGarden.beds;
  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(null);
  const [selectedBed, setSelectedBed] = useState<number | null>(null);
  const [showPlantingCalendar, setShowPlantingCalendar] = useState(false);
  const [showCropPicker, setShowCropPicker] = useState(false);
  const [selectedPlantDate, setSelectedPlantDate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'garden' | 'timeline' | 'crops'>('garden');
  const [timelineMonth, setTimelineMonth] = useState(new Date().getMonth());

  const year = new Date().getFullYear();

  useEffect(() => {
    // Switching gardens should close any in-flight square selection.
    setShowPlantingCalendar(false);
    setShowCropPicker(false);
    setSelectedSquare(null);
    setSelectedBed(null);
    setSelectedPlantDate(null);
  }, [activeGardenId]);

  const addBed = () => {
    const newId = Math.max(...beds.map((b) => b.id), 0) + 1;
    setActiveGardenBeds([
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
    if (beds.length > 1) setActiveGardenBeds(beds.filter((b) => b.id !== bedId));
  };

  const updateBedSize = (bedId: number, dimension: 'width' | 'height', value: string) => {
    const numValue = Math.max(1, Math.min(12, parseInt(value) || 1));
    setActiveGardenBeds(beds.map((bed) => (bed.id === bedId ? { ...bed, [dimension]: numValue } : bed)));
  };

  const updateBedName = (bedId: number, name: string) => {
    setActiveGardenBeds(beds.map((bed) => (bed.id === bedId ? { ...bed, name } : bed)));
  };

  const handleSquareClick = (bedId: number, x: number, y: number) => {
    setSelectedBed(bedId);
    setSelectedSquare({ x, y });
    setShowPlantingCalendar(true);
  };

  // Add a new planting to a square
  const addPlanting = (bedId: number, squareKey: SquareKey, crop: CropKey, plantDate: string) => {
    setActiveGardenBeds(
      beds.map((bed) => {
        if (bed.id !== bedId) return bed;
        const existing = bed.squares[squareKey] || [];
        const newPlanting: Planting = {
          id: createPlantingId(),
          crop,
          plantDate,
        };
        return {
          ...bed,
          squares: {
            ...bed.squares,
            [squareKey]: [...existing, newPlanting],
          },
        };
      })
    );
  };

  // Update an existing planting
  const updatePlanting = (bedId: number, squareKey: SquareKey, plantingId: string, updates: Partial<Planting>) => {
    setActiveGardenBeds(
      beds.map((bed) => {
        if (bed.id !== bedId) return bed;
        const existing = bed.squares[squareKey] || [];
        return {
          ...bed,
          squares: {
            ...bed.squares,
            [squareKey]: existing.map((p) =>
              p.id === plantingId ? { ...p, ...updates } : p
            ),
          },
        };
      })
    );
  };

  // Remove a planting from a square
  const removePlanting = (bedId: number, squareKey: SquareKey, plantingId: string) => {
    setActiveGardenBeds(
      beds.map((bed) => {
        if (bed.id !== bedId) return bed;
        const existing = bed.squares[squareKey] || [];
        const filtered = existing.filter((p) => p.id !== plantingId);
        // If no plantings left, remove the square entry entirely
        if (filtered.length === 0) {
          const { [squareKey]: _, ...rest } = bed.squares;
          return { ...bed, squares: rest };
        }
        return {
          ...bed,
          squares: {
            ...bed.squares,
            [squareKey]: filtered,
          },
        };
      })
    );
  };

  // Handle crop selection from CropPicker (called from PlantingCalendar)
  const handleCropSelect = (cropKey: CropKey | null) => {
    if (selectedBed === null || !selectedSquare || !selectedPlantDate || !cropKey) {
      setShowCropPicker(false);
      return;
    }

    const squareKey = `${selectedSquare.x}-${selectedSquare.y}` as SquareKey;
    addPlanting(selectedBed, squareKey, cropKey, selectedPlantDate);
    setShowCropPicker(false);
    setSelectedPlantDate(null);
  };

  // Called from PlantingCalendar when user wants to add a planting at a date
  const handleRequestAddPlanting = (plantDate: string) => {
    setSelectedPlantDate(plantDate);
    setShowCropPicker(true);
  };

  // Compute all plantings for the timeline view
  const allPlantings = useMemo<SquareTimelineRow[]>(() => {
    const rows: SquareTimelineRow[] = [];

    beds.forEach((bed) => {
      Object.entries(bed.squares).forEach(([squareKey, plantings]) => {
        if (!plantings || plantings.length === 0) return;

        const plantingData = plantings.map((planting) => {
          const crop = CROPS[planting.crop];
          if (!crop) return null;

          const plantDate = parseDate(planting.plantDate, year);
          const { harvestStart, harvestEnd } = calculateHarvestDates(
            planting.plantDate,
            crop.daysToHarvest,
            crop.harvestWindow || 14,
            year
          );

          // Handle year rollover for crops like garlic (planted Oct, harvested July)
          // If harvestEnd is before plantDate in same year, it rolled over to next year
          if (harvestEnd < plantDate) {
            harvestEnd.setFullYear(harvestEnd.getFullYear() + 1);
          }

          return {
            id: planting.id,
            crop: planting.crop,
            cropData: crop,
            plantDate,
            harvestEnd,
          };
        }).filter((p): p is NonNullable<typeof p> => p !== null);

        if (plantingData.length > 0) {
          rows.push({
            bedId: bed.id,
            bedName: bed.name,
            squareKey,
            plantings: plantingData,
          });
        }
      });
    });

    // Sort by first planting date in each row
    return rows.sort((a, b) => {
      const aFirst = a.plantings[0]?.plantDate || new Date();
      const bFirst = b.plantings[0]?.plantDate || new Date();
      return aFirst.getTime() - bFirst.getTime();
    });
  }, [beds, year]);

  const frostDates = {
    lastSpring: parseDate(activeGarden.frostDates.lastSpring, year),
    firstFall: parseDate(activeGarden.frostDates.firstFall, year),
  };

  // Get current square's plantings for the PlantingCalendar
  const currentSquarePlantings: Planting[] = useMemo(() => {
    if (selectedBed === null || !selectedSquare) return [];
    const bed = beds.find((b) => b.id === selectedBed);
    if (!bed) return [];
    const squareKey = `${selectedSquare.x}-${selectedSquare.y}` as SquareKey;
    return bed.squares[squareKey] || [];
  }, [selectedBed, selectedSquare, beds]);

  const selectedBedData = beds.find((b) => b.id === selectedBed);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.titleArea}>
            <h1 style={styles.title}>Square Foot Garden Planner</h1>
          </div>
          <GardenSelector />
          <FrostDateSection />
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
            rows={allPlantings}
            frostDates={frostDates}
            currentMonth={timelineMonth}
            onMonthChange={setTimelineMonth}
          />
        )}

        {activeTab === 'crops' && <CropGuide />}
      </main>

      {showPlantingCalendar && selectedBedData && selectedSquare && (
        <PlantingCalendar
          bedName={selectedBedData.name}
          squareKey={`${selectedSquare.x}-${selectedSquare.y}` as SquareKey}
          plantings={currentSquarePlantings}
          frostDates={activeGarden.frostDates}
          onAddPlanting={(plantDate) => handleRequestAddPlanting(plantDate)}
          onUpdatePlanting={(plantingId, updates) => {
            const squareKey = `${selectedSquare.x}-${selectedSquare.y}` as SquareKey;
            updatePlanting(selectedBedData.id, squareKey, plantingId, updates);
          }}
          onDeletePlanting={(plantingId) => {
            const squareKey = `${selectedSquare.x}-${selectedSquare.y}` as SquareKey;
            removePlanting(selectedBedData.id, squareKey, plantingId);
          }}
          onClose={() => {
            setShowPlantingCalendar(false);
            setSelectedSquare(null);
            setSelectedBed(null);
          }}
        />
      )}

      {showCropPicker && (
        <CropPicker
          onSelect={handleCropSelect}
          onClose={() => {
            setShowCropPicker(false);
            setSelectedPlantDate(null);
          }}
          currentCrop={null}
          hideCurrentCrop
        />
      )}
    </div>
  );
}
