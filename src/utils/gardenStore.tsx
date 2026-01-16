import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import type { Bed, Garden, GardenFrostDates } from '../types/garden';

type GardenStoreV1 = {
  version: 1;
  activeGardenId: string;
  gardens: Garden[];
};

type GardenStoreV2 = {
  version: 2;
  activeGardenId: string;
  gardens: Garden[];
};

type GardenStoreV3 = {
  version: 3;
  activeGardenId: string;
  gardens: Garden[];
};

type GardenStoreV4 = {
  version: 4;
  activeGardenId: string;
  gardens: Garden[];
};

const STORAGE_KEY_V1 = 'sqftgarden:gardenStore:v1';
const STORAGE_KEY_V2 = 'sqftgarden:gardenStore:v2';
const STORAGE_KEY_V3 = 'sqftgarden:gardenStore:v3';
const STORAGE_KEY_V4 = 'sqftgarden:gardenStore:v4';

const DEFAULT_FROST_DATES: GardenFrostDates = {
  lastSpring: '05/15',
  firstFall: '10/01',
};

function createId(): string {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createPlantingId(): string {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function createDefaultBeds(): Bed[] {
  return [
    { id: 1, name: 'Bed 1', width: 8, height: 2, squares: {} },
    { id: 2, name: 'Bed 2', width: 8, height: 2, squares: {} },
  ];
}

function createDefaultGarden(id: string): Garden {
  return { id, name: 'My Garden', frostDates: DEFAULT_FROST_DATES, beds: createDefaultBeds() };
}

function createDefaultStore(): GardenStoreV4 {
  const id = createId();
  return {
    version: 4,
    activeGardenId: id,
    gardens: [createDefaultGarden(id)],
  };
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function normalizeFrostDate(mmdd: unknown, fallback: string): string {
  if (typeof mmdd !== 'string') return fallback;
  const trimmed = mmdd.trim();
  // Accept "MM/DD" or "M/D". We'll normalize later in UI on blur.
  const match = /^(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(trimmed);
  if (!match) return fallback;
  const m = Number(match[1]);
  const d = Number(match[2]);
  if (!Number.isFinite(m) || !Number.isFinite(d)) return fallback;
  if (m < 1 || m > 12) return fallback;
  if (d < 1 || d > 31) return fallback;
  return `${pad2(m)}/${pad2(d)}`;
}

function normalizeGardens(gardens: unknown[]): Garden[] {
  return gardens
    .filter((g) => g && typeof g === 'object')
    .map((g) => {
      const anyGarden = g as Record<string, unknown>;
      const frost = (anyGarden.frostDates ?? {}) as Record<string, unknown>;
      const lastSpring = normalizeFrostDate(frost.lastSpring, DEFAULT_FROST_DATES.lastSpring);
      const firstFall = normalizeFrostDate(frost.firstFall, DEFAULT_FROST_DATES.firstFall);

      return {
        id: String(anyGarden.id ?? createId()),
        name: String(anyGarden.name ?? 'My Garden'),
        beds: (anyGarden.beds as Bed[]) ?? createDefaultBeds(),
        frostDates: { lastSpring, firstFall },
      } satisfies Garden;
    });
}

function readStoreFromLocalStorageV4(): GardenStoreV4 | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V4);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const store = parsed as Partial<GardenStoreV4>;
    if (store.version !== 4) return null;
    if (!Array.isArray(store.gardens) || typeof store.activeGardenId !== 'string') return null;
    if (store.gardens.length === 0) return null;
    const gardens = normalizeGardens(store.gardens as unknown[]);
    if (gardens.length === 0) return null;
    return { version: 4, activeGardenId: store.activeGardenId, gardens };
  } catch {
    return null;
  }
}

function readStoreFromLocalStorageV3(): GardenStoreV3 | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V3);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const store = parsed as Partial<GardenStoreV3>;
    if (store.version !== 3) return null;
    if (!Array.isArray(store.gardens) || typeof store.activeGardenId !== 'string') return null;
    if (store.gardens.length === 0) return null;
    const gardens = normalizeGardens(store.gardens as unknown[]);
    if (gardens.length === 0) return null;
    return { version: 3, activeGardenId: store.activeGardenId, gardens };
  } catch {
    return null;
  }
}

function readStoreFromLocalStorageV1AndMigrate(): GardenStoreV2 | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V1);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const store = parsed as Partial<GardenStoreV1>;
    if (store.version !== 1) return null;
    if (!Array.isArray(store.gardens) || typeof store.activeGardenId !== 'string') return null;
    if (store.gardens.length === 0) return null;

    const migrated: GardenStoreV2 = {
      version: 2,
      activeGardenId: store.activeGardenId,
      gardens: normalizeGardens(store.gardens as Garden[]),
    };

    try {
      localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(migrated));
      localStorage.removeItem(STORAGE_KEY_V1);
    } catch {
      // ignore
    }

    return migrated;
  } catch {
    return null;
  }
}

function readStoreFromLocalStorageV2AndMigrate(): GardenStoreV3 | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V2);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return null;
    const store = parsed as Partial<GardenStoreV2>;
    if (store.version !== 2) return null;
    if (!Array.isArray(store.gardens) || typeof store.activeGardenId !== 'string') return null;
    if (store.gardens.length === 0) return null;

    const migrated: GardenStoreV3 = {
      version: 3,
      activeGardenId: store.activeGardenId,
      gardens: normalizeGardens(store.gardens as unknown[]),
    };

    try {
      localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(migrated));
      localStorage.removeItem(STORAGE_KEY_V2);
    } catch {
      // ignore
    }

    return migrated;
  } catch {
    return null;
  }
}

function readStoreFromLocalStorageV1AndMigrateToV3(): GardenStoreV3 | null {
  const v2 = readStoreFromLocalStorageV1AndMigrate();
  if (!v2) return null;
  const migrated: GardenStoreV3 = {
    version: 3,
    activeGardenId: v2.activeGardenId,
    gardens: normalizeGardens(v2.gardens as unknown[]),
  };
  try {
    localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(migrated));
    localStorage.removeItem(STORAGE_KEY_V2);
  } catch {
    // ignore
  }
  return migrated;
}

function readStoreFromLocalStorage(): GardenStoreV4 | null {
  // V4 uses a fresh start - no migration from V3 or earlier
  // Old data structure (single planting per square) is incompatible with V4 (array of plantings)
  return readStoreFromLocalStorageV4();
}

function writeStoreToLocalStorage(store: GardenStoreV4) {
  try {
    localStorage.setItem(STORAGE_KEY_V4, JSON.stringify(store));
  } catch {
    // Ignore quota / privacy mode errors; app still works in-memory.
  }
}

type GardenContextType = ReturnType<typeof useGardenStoreInternal>;

const GardenContext = createContext<GardenContextType | null>(null);

function useGardenStoreInternal() {
  const [store, setStore] = useState<GardenStoreV4>(() => readStoreFromLocalStorage() ?? createDefaultStore());

  useEffect(() => {
    writeStoreToLocalStorage(store);
  }, [store]);

  useEffect(() => {
    if (store.gardens.length === 0) {
      setStore(createDefaultStore());
      return;
    }
    const exists = store.gardens.some((g) => g.id === store.activeGardenId);
    if (!exists) {
      setStore((prev) => ({ ...prev, activeGardenId: prev.gardens[0]!.id }));
    }
  }, [store.activeGardenId, store.gardens]);

  const activeGarden = useMemo(() => {
    const garden = store.gardens.find((g) => g.id === store.activeGardenId) ?? store.gardens[0]!;
    if (garden.frostDates) return garden;
    return { ...garden, frostDates: DEFAULT_FROST_DATES };
  }, [store.activeGardenId, store.gardens]);

  const setActiveGardenId = (id: string) => {
    setStore((prev) => ({ ...prev, activeGardenId: id }));
  };

  const renameActiveGarden = (name: string) => {
    setStore((prev) => ({
      ...prev,
      gardens: prev.gardens.map((g) => (g.id === prev.activeGardenId ? { ...g, name } : g)),
    }));
  };

  const setActiveGardenBeds = (beds: Bed[]) => {
    setStore((prev) => ({
      ...prev,
      gardens: prev.gardens.map((g) => (g.id === prev.activeGardenId ? { ...g, beds } : g)),
    }));
  };

  const setActiveGardenFrostDates = (frostDates: GardenFrostDates) => {
    setStore((prev) => ({
      ...prev,
      gardens: prev.gardens.map((g) => (g.id === prev.activeGardenId ? { ...g, frostDates } : g)),
    }));
  };

  const createGarden = () => {
    const id = createId();
    setStore((prev) => ({
      ...prev,
      activeGardenId: id,
      gardens: [
        ...prev.gardens,
        { id, name: `Garden ${prev.gardens.length + 1}`, frostDates: DEFAULT_FROST_DATES, beds: createDefaultBeds() },
      ],
    }));
  };

  const deleteGarden = (id: string) => {
    setStore((prev) => {
      const remaining = prev.gardens.filter((g) => g.id !== id);
      if (remaining.length === 0) return createDefaultStore();
      const nextActive = prev.activeGardenId === id ? remaining[0]!.id : prev.activeGardenId;
      return { ...prev, gardens: remaining, activeGardenId: nextActive };
    });
  };

  return {
    gardens: store.gardens,
    activeGardenId: store.activeGardenId,
    activeGarden,
    setActiveGardenId,
    renameActiveGarden,
    setActiveGardenBeds,
    setActiveGardenFrostDates,
    createGarden,
    deleteGarden,
  };
}

export function GardenProvider({ children }: { children: ReactNode }) {
  const store = useGardenStoreInternal();
  return <GardenContext.Provider value={store}> {children} </GardenContext.Provider>;
}

export function useGardenStore() {
  const context = useContext(GardenContext);
  if (!context) {
    throw new Error('useGardenStore must be used within a GardenProvider');
  }
  return context;
}
