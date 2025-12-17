import { useGardenStore } from '../../utils/gardenStore';
import { styles } from './styles';

export function GardenSelector() {
  const { gardens, activeGardenId, activeGarden, setActiveGardenId, renameActiveGarden, createGarden, deleteGarden } =
    useGardenStore();

  return (
    <div style={styles.gardenBar}>
      <label style={styles.gardenLabel} htmlFor="garden-select">
        Garden
      </label>
      <select
        id="garden-select"
        style={styles.gardenSelect}
        value={activeGardenId}
        onChange={(e) => setActiveGardenId(e.target.value)}
      >
        {gardens.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>
      <input
        aria-label="Garden name"
        style={styles.gardenNameInput}
        value={activeGarden.name}
        onChange={(e) => renameActiveGarden(e.target.value)}
      />
      <button style={styles.gardenBtn} onClick={createGarden}>
        + New
      </button>
      <button
        style={{ ...styles.gardenBtn, ...styles.gardenBtnDanger }}
        onClick={() => deleteGarden(activeGardenId)}
        disabled={gardens.length <= 1}
        title={gardens.length <= 1 ? 'Keep at least one garden' : 'Delete this garden'}
      >
        Delete
      </button>
    </div>
  );
}
