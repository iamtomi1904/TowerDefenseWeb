// codex-schema.ts — sơ đồ dữ liệu mục Bách khoa (tương thích forest-catalog.json)

export type CodexKind =
  | 'creature' | 'boss' | 'npc' | 'nature' | 'material' | 'item' | 'gear'
  | 'structure' | 'landmark' | 'spell' | 'effect' | 'quest' | 'guide';

export type ImplStatus = 'idea' | 'asset' | 'design' | 'runtime' | 'tested';

export interface AssetRef {
  readonly id: string;                      // trùng tên file, vd animal_wolf
  readonly icon: string;                    // /openworld-art/v11/animal_wolf.png
  readonly world?: string;
  readonly normal?: boolean;
  readonly glow?: boolean;
  readonly size: string;                    // '320x320'
  readonly sheet?: {
    cols: number;
    rows: number;
    cell: number;
    directions: readonly string[];
    actions: readonly string[];
  };
}

export interface DropRef {
  readonly id: string;
  readonly min: number;
  readonly max: number;
  readonly chance?: number;
}

export interface CodexEntry {
  readonly id: string;
  readonly name: string;
  readonly kind: CodexKind;
  readonly group: string;                   // nhóm hiển thị
  readonly summary: string;                 // 1 câu, ≤ 140 ký tự
  readonly description: string;
  readonly status: ImplStatus;
  readonly asset: AssetRef;
  readonly stats?: Readonly<Record<string, number | string>>;
  readonly habitat?: readonly string[];
  readonly drops?: readonly DropRef[];
  readonly related?: readonly string[];     // id mục khác
  readonly unlock: UnlockRule;
  readonly hint?: string;                   // hiện khi chưa khám phá
}

export type UnlockRule =
  | { readonly type: 'always' }
  | { readonly type: 'seen' | 'kill' | 'collect' | 'craft' | 'visit'; readonly target: string; readonly count?: number };

export interface Problem {
  readonly id: string;
  readonly message: string;
}

const ID = /^[a-z0-9][a-z0-9_-]*$/;

export function validateEntry(e: CodexEntry, known: ReadonlySet<string>): Problem[] {
  const p: Problem[] = [];
  const add = (m: string) => p.push({ id: e.id, message: m });
  if (!ID.test(e.id)) add('id không hợp lệ');
  if (!e.name.trim()) add('thiếu tên');
  if (e.summary.length === 0 || e.summary.length > 140) add('summary phải 1–140 ký tự');
  if (e.status !== 'idea' && !e.asset.icon) add('trạng thái ≥ asset cần có icon');
  if (e.asset.icon && !e.asset.icon.startsWith('/openworld-art/')) {
    add('đường dẫn icon phải bắt đầu bằng /openworld-art/');
  }
  for (const d of e.drops ?? []) {
    if (!known.has(d.id)) add(`drop trỏ tới id không tồn tại: ${d.id}`);
    if (d.min < 0 || d.max < d.min) add(`khoảng drop sai: ${d.id}`);
  }
  for (const r of e.related ?? []) {
    if (!known.has(r)) add(`related trỏ tới id không tồn tại: ${r}`);
  }
  return p;
}
