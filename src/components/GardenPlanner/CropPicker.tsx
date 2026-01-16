import { useMemo, useState } from 'react';
import { CATEGORIES, CROPS, type CategoryKey, type CropKey, type CropSeason } from '../../data/crops';
import { styles } from './styles';

interface CropPickerProps {
  onSelect: (cropKey: CropKey | null) => void;
  onClose: () => void;
  currentCrop: CropKey | null;
  /** When true, hides the "Clear Square" option (used in PlantingCalendar context) */
  hideCurrentCrop?: boolean;
}

export function CropPicker({ onSelect, onClose, currentCrop, hideCurrentCrop }: CropPickerProps) {
  const [seasonFilter, setSeasonFilter] = useState<'all' | CropSeason>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCrops = useMemo(() => {
    return (Object.entries(CROPS) as Array<[CropKey, (typeof CROPS)[CropKey]]>).filter(([_, crop]) => {
      if (seasonFilter !== 'all' && crop.type !== seasonFilter) return false;
      if (categoryFilter !== 'all' && crop.category !== categoryFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return crop.name.toLowerCase().includes(query) || crop.notes.toLowerCase().includes(query);
      }
      return true;
    });
  }, [seasonFilter, categoryFilter, searchQuery]);

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Select a Crop</h2>
          <button style={styles.modalClose} onClick={onClose} aria-label="Close crop picker">
            ×
          </button>
        </div>

        <div style={styles.searchBar}>
          <input
            type="text"
            placeholder="Search crops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
            autoFocus
          />
          {searchQuery && (
            <button style={styles.searchClear} onClick={() => setSearchQuery('')} aria-label="Clear search">
              ×
            </button>
          )}
        </div>

        <div style={styles.filterBar}>
          {(['all', 'cool', 'warm'] as const).map((f) => (
            <button
              key={f}
              style={{
                ...styles.filterBtn,
                ...(seasonFilter === f ? styles.filterBtnActive : {}),
              }}
              onClick={() => setSeasonFilter(f)}
            >
              {f === 'all' ? 'All Seasons' : f === 'cool' ? '❄️ Cool' : '☀️ Warm'}
            </button>
          ))}
        </div>

        <div style={styles.categoryBar}>
          {(Object.entries(CATEGORIES) as Array<[CategoryKey, (typeof CATEGORIES)[CategoryKey]]>).map(([key, cat]) => (
            <button
              key={key}
              style={{
                ...styles.categoryBtn,
                ...(categoryFilter === key ? styles.categoryBtnActive : {}),
              }}
              onClick={() => setCategoryFilter(key)}
            >
              <span style={styles.categoryEmoji}>{cat.emoji}</span>
              <span style={styles.categoryName}>{cat.name}</span>
            </button>
          ))}
        </div>

        <div style={styles.cropGrid}>
          {currentCrop && !hideCurrentCrop && (
            <button style={{ ...styles.cropOption, ...styles.clearOption }} onClick={() => onSelect(null)}>
              <span style={styles.cropEmoji}>🚫</span>
              <span style={styles.cropName}>Clear Square</span>
            </button>
          )}
          {filteredCrops.map(([key, crop]) => (
            <button
              key={key}
              style={{
                ...styles.cropOption,
                borderColor: crop.color,
                backgroundColor: currentCrop === key ? `${crop.color}30` : 'white',
              }}
              onClick={() => onSelect(key)}
            >
              <span style={styles.cropEmoji}>{crop.emoji}</span>
              <span style={styles.cropName}>{crop.name}</span>
              <span style={styles.cropMeta}>
                {crop.perSquare}/sq · {crop.daysToHarvest}d
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}


