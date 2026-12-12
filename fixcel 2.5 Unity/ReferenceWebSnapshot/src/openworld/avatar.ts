/** Playable appearances. Clothes are layers on top of a body that is never repainted. */
export const AVATAR_IDS = ['lam', 'phong'] as const;
export type AvatarId = typeof AVATAR_IDS[number];
export type ClothSlot = 'head' | 'body' | 'legs' | 'feet';

export function avatarId(value: unknown): AvatarId {
  return value === 'phong' || value === 'human' ? 'phong' : 'lam';
}

/** Plain starter clothes are visual defaults, not free inventory items or armor stats. */
export function defaultOutfit(id: AvatarId): Partial<Record<ClothSlot, string>> {
  return {body:'basic_shirt',legs:'basic_trousers',feet:'basic_boots'};
}

export function wornLayer(id: AvatarId, slot: ClothSlot, equipped?: string): string | null {
  return equipped || defaultOutfit(id)[slot] || null;
}
