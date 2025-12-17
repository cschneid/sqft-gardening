import { useEffect, useState } from 'react';
import { useGardenStore } from '../../utils/gardenStore';
import { styles } from './styles';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function normalizeMmDd(input: string, year: number): { ok: true; normalized: string } | { ok: false } {
  const trimmed = input.trim();
  const match = /^(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(trimmed);
  if (!match) return { ok: false };
  const m = Number(match[1]);
  const d = Number(match[2]);
  if (!Number.isFinite(m) || !Number.isFinite(d)) return { ok: false };
  if (m < 1 || m > 12) return { ok: false };
  // Validate the day using Date rollover behavior.
  const dt = new Date(year, m - 1, d);
  if (dt.getMonth() !== m - 1 || dt.getDate() !== d) return { ok: false };
  return { ok: true, normalized: `${pad2(m)}/${pad2(d)}` };
}

export function FrostDateSection() {
  const { activeGardenId, activeGarden, setActiveGardenFrostDates } = useGardenStore();
  const year = new Date().getFullYear();

  const [lastFrostDraft, setLastFrostDraft] = useState(activeGarden.frostDates.lastSpring);
  const [firstFrostDraft, setFirstFrostDraft] = useState(activeGarden.frostDates.firstFall);
  const [lastFrostInvalid, setLastFrostInvalid] = useState(false);
  const [firstFrostInvalid, setFirstFrostInvalid] = useState(false);

  useEffect(() => {
    // Sync frost date input drafts to the active garden when the active garden changes.
    setLastFrostDraft(activeGarden.frostDates.lastSpring);
    setFirstFrostDraft(activeGarden.frostDates.firstFall);
    setLastFrostInvalid(false);
    setFirstFrostInvalid(false);
  }, [activeGardenId, activeGarden.frostDates]);

  return (
    <div style={styles.frostInfo}>
      <span style={styles.frostDate}>
        <span style={styles.frostLabel}>Last Frost</span>
        <input
          aria-label="Last frost date"
          inputMode="numeric"
          placeholder="MM/DD"
          style={{ ...styles.frostInput, ...(lastFrostInvalid ? styles.frostInputInvalid : {}) }}
          value={lastFrostDraft}
          onChange={(e) => {
            setLastFrostDraft(e.target.value);
            setLastFrostInvalid(false);
          }}
          onBlur={() => {
            const res = normalizeMmDd(lastFrostDraft, year);
            if (!res.ok) {
              setLastFrostDraft(activeGarden.frostDates.lastSpring);
              setLastFrostInvalid(true);
              return;
            }
            setLastFrostDraft(res.normalized);
            setLastFrostInvalid(false);
            if (res.normalized !== activeGarden.frostDates.lastSpring) {
              setActiveGardenFrostDates({ ...activeGarden.frostDates, lastSpring: res.normalized });
            }
          }}
        />
      </span>
      <span style={styles.frostDivider}>|</span>
      <span style={styles.frostDate}>
        <span style={styles.frostLabel}>First Frost</span>
        <input
          aria-label="First frost date"
          inputMode="numeric"
          placeholder="MM/DD"
          style={{ ...styles.frostInput, ...(firstFrostInvalid ? styles.frostInputInvalid : {}) }}
          value={firstFrostDraft}
          onChange={(e) => {
            setFirstFrostDraft(e.target.value);
            setFirstFrostInvalid(false);
          }}
          onBlur={() => {
            const res = normalizeMmDd(firstFrostDraft, year);
            if (!res.ok) {
              setFirstFrostDraft(activeGarden.frostDates.firstFall);
              setFirstFrostInvalid(true);
              return;
            }
            setFirstFrostDraft(res.normalized);
            setFirstFrostInvalid(false);
            if (res.normalized !== activeGarden.frostDates.firstFall) {
              setActiveGardenFrostDates({ ...activeGarden.frostDates, firstFall: res.normalized });
            }
          }}
        />
      </span>
    </div>
  );
}
