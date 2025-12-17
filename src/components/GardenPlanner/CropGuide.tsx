import { CROPS } from '../../data/crops';
import { formatDateRange } from '../../utils/dates';
import { styles } from './styles';

export function CropGuide() {
  const coolCrops = Object.entries(CROPS).filter(([_, c]) => c.type === 'cool');
  const warmCrops = Object.entries(CROPS).filter(([_, c]) => c.type === 'warm');

  return (
    <div style={styles.guideContainer}>
      <div style={styles.guideSection}>
        <h2 style={styles.guideSectionTitle}>
          <span style={styles.guideIcon}>❄️</span>
          Cool Season Crops
        </h2>
        <p style={styles.guideSectionDesc}>
          Plant these in early spring (April) or late summer for fall harvest. They can handle light frost.
        </p>
        <div style={styles.guideGrid}>
          {coolCrops.map(([key, crop]) => (
            <CropCard key={key} crop={crop} />
          ))}
        </div>
      </div>

      <div style={styles.guideSection}>
        <h2 style={styles.guideSectionTitle}>
          <span style={styles.guideIcon}>☀️</span>
          Warm Season Crops
        </h2>
        <p style={styles.guideSectionDesc}>
          Wait until after your last frost date to plant these. They need warm soil and air temperatures.
        </p>
        <div style={styles.guideGrid}>
          {warmCrops.map(([key, crop]) => (
            <CropCard key={key} crop={crop} />
          ))}
        </div>
      </div>
    </div>
  );
}

function CropCard({ crop }: { crop: (typeof CROPS)[keyof typeof CROPS] }) {
  const plantingInfo = crop.transplantDate || crop.plantOutdoors;

  return (
    <div style={{ ...styles.cropCard, borderLeftColor: crop.color }}>
      <div style={styles.cropCardHeader}>
        <span style={styles.cropCardEmoji}>{crop.emoji}</span>
        <div>
          <h3 style={styles.cropCardName}>{crop.name}</h3>
          <span style={styles.cropCardDensity}>{crop.perSquare} per square foot</span>
        </div>
      </div>
      <div style={styles.cropCardDetails}>
        <div style={styles.cropCardDetail}>
          <span style={styles.detailLabel}>Days to harvest</span>
          <span style={styles.detailValue}>{crop.daysToHarvest}</span>
        </div>
        <div style={styles.cropCardDetail}>
          <span style={styles.detailLabel}>Plant</span>
          <span style={styles.detailValue}>
            {plantingInfo ? `${formatDateRange(plantingInfo.start)} – ${formatDateRange(plantingInfo.end)}` : '—'}
          </span>
        </div>
        {crop.fallPlanting && (
          <div style={styles.cropCardDetail}>
            <span style={styles.detailLabel}>Fall planting</span>
            <span style={styles.detailValue}>
              {formatDateRange(crop.fallPlanting.start)} – {formatDateRange(crop.fallPlanting.end)}
            </span>
          </div>
        )}
      </div>
      <p style={styles.cropCardNotes}>{crop.notes}</p>
    </div>
  );
}


