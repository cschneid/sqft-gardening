import { CROPS } from '../../data/crops';
import type { Bed, SquareKey } from '../../types/garden';
import { styles } from './styles';

interface BedEditorProps {
  bed: Bed;
  onSquareClick: (bedId: number, x: number, y: number) => void;
  onRemove: () => void;
  onUpdateSize: (bedId: number, dimension: 'width' | 'height', value: string) => void;
  onUpdateName: (bedId: number, name: string) => void;
  onTogglePlanting: (bedId: number, squareKey: SquareKey) => void;
  canRemove: boolean;
}

export function BedEditor({
  bed,
  onSquareClick,
  onRemove,
  onUpdateSize,
  onUpdateName,
  onTogglePlanting,
  canRemove,
}: BedEditorProps) {
  const totalSquares = bed.width * bed.height;
  const usedSquares = Object.keys(bed.squares).length;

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
        <span>{totalSquares - usedSquares} available</span>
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
            const squareData = bed.squares[key];
            const crop = squareData ? CROPS[squareData.crop] : null;

            return (
              <div
                key={key}
                style={{
                  ...styles.square,
                  backgroundColor: crop ? `${crop.color}20` : '#fafafa',
                  borderColor: crop ? crop.color : '#ddd',
                }}
                onClick={() => onSquareClick(bed.id, x, y)}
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
                    {crop.fallPlanting && (
                      <button
                        style={{
                          ...styles.seasonToggle,
                          backgroundColor: squareData.plantingType === 'fall' ? '#ff9800' : '#4caf50',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePlanting(bed.id, key);
                        }}
                      >
                        {squareData.plantingType === 'fall' ? 'Fall' : 'Spring'}
                      </button>
                    )}
                  </div>
                ) : (
                  <span style={styles.emptySquare}>+</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}


