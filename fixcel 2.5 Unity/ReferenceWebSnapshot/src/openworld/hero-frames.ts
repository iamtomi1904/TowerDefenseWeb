import {avatarFrames,type AvatarId,type SpriteAction} from './sprite-assets.ts';
import type {PixelSpriteFrame} from './pixel-sprites.ts';

/** Player-owned texture objects; the identity/pose library remains shared between avatars. */
export function createExplorerFrames(_colors:{cloak:string;skin:string;tunic:string;boots:string},action:SpriteAction='walk',avatar:AvatarId='lam'):PixelSpriteFrame[][] {
 return avatarFrames(avatar,action)!;
}
