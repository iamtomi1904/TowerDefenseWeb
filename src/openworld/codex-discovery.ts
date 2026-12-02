// codex-discovery.ts — trạng thái khám phá lưu localStorage

export type Discovery = 'unknown' | 'seen' | 'known';

export interface DiscoveryRecord {
  state: Discovery;
  first: number;
  count: number;
}

export interface DiscoverySave {
  version: 1;
  entries: Record<string, DiscoveryRecord>;
}

export const STORAGE_KEY = 'forest-codex.v1';

const RANK: Record<Discovery, number> = { unknown: 0, seen: 1, known: 2 };

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

export function emptySave(): DiscoverySave {
  return { version: 1, entries: {} };
}

export function load(store: StorageLike): DiscoverySave {
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return emptySave();
    const j = JSON.parse(raw) as Partial<DiscoverySave>;
    if (j.version !== 1 || typeof j.entries !== 'object' || j.entries === null) return emptySave();
    return { version: 1, entries: j.entries as Record<string, DiscoveryRecord> };
  } catch {
    return emptySave();
  }
}

export function save(store: StorageLike, s: DiscoverySave): void {
  store.setItem(STORAGE_KEY, JSON.stringify(s));
}

/** Chỉ tiến, không bao giờ lùi trạng thái; đếm số lần gặp. */
export function record(s: DiscoverySave, id: string, to: Discovery, now: number): DiscoverySave {
  const cur = s.entries[id];
  const state = cur && RANK[cur.state] >= RANK[to] ? cur.state : to;
  return {
    version: 1,
    entries: {
      ...s.entries,
      [id]: { state, first: cur?.first ?? now, count: (cur?.count ?? 0) + 1 },
    },
  };
}

export function stateOf(s: DiscoverySave, id: string): Discovery {
  return s.entries[id]?.state ?? 'unknown';
}

export interface Progress {
  total: number;
  seen: number;
  known: number;
  percent: number;
}

/** Phần trăm = (known + 0,5·seen) / total, làm tròn xuống. */
export function progress(s: DiscoverySave, ids: readonly string[]): Progress {
  let seen = 0;
  let known = 0;
  for (const id of ids) {
    const st = stateOf(s, id);
    if (st === 'seen') seen++;
    else if (st === 'known') known++;
  }
  const total = ids.length;
  return {
    total,
    seen,
    known,
    percent: total === 0 ? 0 : Math.floor(((known + seen * 0.5) / total) * 100),
  };
}

/** Chế độ Nhà thiết kế bỏ qua khoá. */
export function visibleState(s: DiscoverySave, id: string, designer: boolean): Discovery {
  return designer ? 'known' : stateOf(s, id);
}
