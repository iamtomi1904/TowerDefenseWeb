import {garmentFrame} from './paperdoll.ts';
import * as THREE from 'three';
import {canTraverse} from './traversal.ts';
import {waterDepth,MAX_WADING_DEPTH} from './water.ts';
import {createExplorerFrames, type PixelSpriteFrame} from './pixel-sprites.ts';
import {createLitSpriteMaterial, createSpriteShadowMaterial, projectSpriteShadow, SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
import type {CharacterPreset} from './presets.ts';
import type {Collider} from './props.ts';
import type {TerrainField} from './terrain.ts';
import {weaponFrame, armorFrame, type AvatarId} from './sprite-assets.ts';

export class ExplorerCharacter {
  readonly root = new THREE.Group();
  readonly preset: CharacterPreset;

  private sprite: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private frames: PixelSpriteFrame[][];
  private attackFrames: PixelSpriteFrame[][];
  private runFrames: PixelSpriteFrame[][];
  private hitFrames: PixelSpriteFrame[][];
  private hitTime = 0;
  usingTool=false;
  private actionTime = 0;
  private impactPause = 0;
  private shadowMesh: THREE.Mesh;
  private castShadowMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private shadowSourceMatrix = new THREE.Matrix4();
  private groundY = 0;
  private swimRing = new THREE.Mesh(new THREE.RingGeometry(.32,.39,16),new THREE.MeshBasicMaterial({color:"#d4f3e6",transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));
  private weaponMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> | null = null;
  equippedWeapon: string | null = 'axe';
  movementFactor = 1;
  bodyArmor = false;armorVisual:Partial<Record<'head'|'body'|'legs'|'feet',string>>={};private armorParts=new Map<string,THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>>();
  private armorMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> | null = null;

  velocityY = 0;
  grounded = true;
  isSprinting = false;
  isWading = false;
  isSwimming = false;
  swimExhausted = false;
  private swimPlane = new THREE.Plane(new THREE.Vector3(0,1,0),0);
  blockedByDeepWater = false;
  speed = 0;
  private animTime = 0;
  private facingAngle = 0;

  constructor(preset: CharacterPreset, avatar: AvatarId = 'hooded') {
    this.preset = preset;
    this.root.name = 'pixel-explorer';
    this.swimRing.rotation.x=-Math.PI/2;this.swimRing.layers.set(SPRITE_LIGHT_LAYER);this.swimRing.visible=false;this.root.add(this.swimRing);
    this.frames = createExplorerFrames(preset.colors, 'walk', avatar);
    this.attackFrames = createExplorerFrames(preset.colors, 'attack', avatar);
    this.runFrames = createExplorerFrames(preset.colors, 'run', avatar);
    this.hitFrames = createExplorerFrames(preset.colors, 'hit', avatar);
    const geometry = new THREE.PlaneGeometry(3.0, 3.0);
    geometry.translate(0, 1.5 - 10 / 64 * 3.0, 0); // 64px frame, common foot pivot at row 54.
    this.sprite = new THREE.Mesh(geometry, createLitSpriteMaterial(this.frames[0][0].map, this.frames[0][0].normalMap));
    this.sprite.layers.set(SPRITE_LIGHT_LAYER);
    this.sprite.receiveShadow = true;
    this.root.add(this.sprite);
    const armor = armorFrame(0);
    if (armor) {
      this.armorMesh = new THREE.Mesh(geometry.clone(), createLitSpriteMaterial(armor.map, armor.normalMap));
      this.armorMesh.layers.set(SPRITE_LIGHT_LAYER); this.armorMesh.visible = false; this.armorMesh.position.z = 0.015; this.sprite.add(this.armorMesh);
    }
    const weapon = weaponFrame('axe');
    if (weapon) {
      const geometry = new THREE.PlaneGeometry(1.4, 1.4); geometry.translate(0, 22 / 64 * 1.4, 0);
      this.weaponMesh = new THREE.Mesh(geometry, createLitSpriteMaterial(weapon.map, weapon.normalMap));
      this.weaponMesh.layers.set(SPRITE_LIGHT_LAYER); this.weaponMesh.visible = false;
      this.sprite.add(this.weaponMesh);
    }
    this.shadowMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.48, 16),
      new THREE.MeshBasicMaterial({color: '#0e1a12', transparent: true, opacity: 0.36, depthWrite: false})
    );
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = 0.03;
    this.root.add(this.shadowMesh);
    this.castShadowMesh = new THREE.Mesh(geometry, createSpriteShadowMaterial(this.frames[0][0].map));
    this.castShadowMesh.matrixAutoUpdate = false;
    this.root.add(this.castShadowMesh);
  }

  faceCamera(camera: THREE.Camera): void {
    camera.getWorldQuaternion(this.sprite.quaternion);
    const towardCamera = Math.atan2(camera.position.x - this.root.position.x, camera.position.z - this.root.position.z);
    const relative = this.facingAngle - towardCamera;
    const front = Math.cos(relative);
    const direction = front > 0.55 ? 0 : front < -0.55 ? 2 : 1;
    const frame = this.hitTime > 0 ? Math.min(3, Math.floor((1 - this.hitTime / 0.32) * 4))
      : this.actionTime > 0 ? Math.min(3, Math.floor((1 - this.actionTime / 0.28) * 4))
      : (this.grounded || this.isSwimming) && this.speed > 0.4 ? Math.floor(this.animTime) % 4 : 0;
    const textures = (this.hitTime > 0 ? this.hitFrames : this.actionTime > 0 ? this.attackFrames : this.isSprinting ? this.runFrames : this.frames)[direction][frame];
    this.sprite.material.map = textures.map;
    this.sprite.material.userData.spriteNormalMap = textures.normalMap;
    if (this.sprite.material.normalMap) this.sprite.material.normalMap = textures.normalMap;
    this.castShadowMesh.material.map = textures.map;
    this.sprite.scale.x = direction === 1 && Math.sin(relative) < 0 ? -1 : 1;
    const action=this.hitTime>0?'hit':this.actionTime>0?'attack':this.isSprinting?'run':'walk';
    if(this.armorMesh)this.armorMesh.visible=false;
    for(const slot of ['head','body','legs','feet'] as const){const id=this.armorVisual[slot],art=id?garmentFrame(id,slot,direction,frame,action):null;let part=this.armorParts.get(slot);if(!part&&art){const g=new THREE.PlaneGeometry(3,3);g.translate(0,1.5-10/64*3,0);part=new THREE.Mesh(g,createLitSpriteMaterial(art.map,art.normalMap));part.layers.set(SPRITE_LIGHT_LAYER);part.position.z=.04;this.sprite.add(part);this.armorParts.set(slot,part);}if(part){part.visible=!!art;if(art){part.material.map=art.map;part.material.normalMap=art.normalMap;part.material.userData.spriteNormalMap=art.normalMap;}}}
    if (this.weaponMesh) {
      this.weaponMesh.visible = (this.actionTime > 0||this.usingTool) && this.hitTime <= 0 && this.equippedWeapon !== null;
      if (this.weaponMesh.visible) {
        const weapon = weaponFrame(this.equippedWeapon!);
        if (weapon) {this.weaponMesh.material.map = weapon.map; this.weaponMesh.material.normalMap = weapon.normalMap; this.weaponMesh.material.userData.spriteNormalMap = weapon.normalMap;}
        // Logical 64px hand sockets by view/action frame. The body remains independent.
        const sockets = direction === 0 ? [[24, 35], [23, 27], [38, 40], [24, 35]] : direction === 1 ? [[36, 37], [28, 25], [43, 39], [36, 37]] : [[40, 36], [41, 24], [43, 39], [40, 36]];
        const [x, y] = sockets[frame];
        this.weaponMesh.position.set((x - 32) / 64 * 3, (54 - y) / 64 * 3, direction === 2 ? -0.025 : 0.025);
        this.weaponMesh.rotation.z = this.usingTool?-.3:['wood_bow','hunter_bow_good'].includes(this.equippedWeapon??'')?-.15:[0.1, 0.8, -1.2, -0.15][frame];
      }
    }
  }

  get isActing(): boolean {return this.actionTime > 0;}
  playHitAnimation(): void {this.hitTime = 0.32;} // Presentation hook; does not decide damage/HP.
  pauseOnImpact(): void {this.impactPause = 0.045;}
  beginAction(target: THREE.Vector3): void {
    this.actionTime = 0.28;
    this.facingAngle = Math.atan2(target.x - this.root.position.x, target.z - this.root.position.z);
  }

  updateSpriteShadow(toLight: THREE.Vector3, opacity: number): void {
    this.sprite.updateMatrix();
    this.shadowSourceMatrix.copy(this.sprite.matrix);
    const heightAboveGround = this.root.position.y - this.groundY;
    const e = this.shadowSourceMatrix.elements;
    e[12] -= toLight.x / Math.max(0.25, toLight.y) * heightAboveGround;
    e[14] -= toLight.z / Math.max(0.25, toLight.y) * heightAboveGround;
    projectSpriteShadow(this.shadowSourceMatrix, toLight, this.castShadowMesh.matrix, -heightAboveGround);
    this.castShadowMesh.matrixWorldNeedsUpdate = true;
    this.castShadowMesh.material.opacity = opacity;
    this.castShadowMesh.visible = !this.isSwimming && opacity > 0.005;
  }

  dispose(): void {
    this.swimRing.geometry.dispose();this.swimRing.material.dispose();
    this.sprite.geometry.dispose();
    this.sprite.material.dispose();
    this.weaponMesh?.geometry.dispose(); this.weaponMesh?.material.dispose();
    for(const part of this.armorParts.values()){part.geometry.dispose();part.material.dispose();}this.armorParts.clear();
    this.armorMesh?.geometry.dispose(); this.armorMesh?.material.dispose();
    this.castShadowMesh.material.dispose();
    this.shadowMesh.geometry.dispose();
    (this.shadowMesh.material as THREE.Material).dispose();
    for (const frames of [this.frames, this.attackFrames, this.runFrames, this.hitFrames]) for (const direction of frames) for (const frame of direction) {frame.map.dispose(); frame.normalMap.dispose();}
  }

  placeAt(x: number, z: number, terrain: TerrainField): void {
    const ground = terrain.heightAt(x, z),waterLevel=terrain.waterLevelAt?.(x,z)??terrain.preset.waterLevel;
    this.isSwimming = !!terrain.preset.forestLandscape && waterDepth(ground,waterLevel)>MAX_WADING_DEPTH;
    const y = this.isSwimming ? waterLevel-1.05 : ground;
    this.root.position.set(x, y, z);
    this.groundY = ground;
    this.velocityY = 0;
    this.grounded = true;
  }

  update(
    dt: number,
    moveInput: THREE.Vector2,
    cameraYaw: number,
    sprint: boolean,
    jumpPressed: boolean,
    terrain: TerrainField,
    colliders: Collider[],
    jumpHeightScale = 1
  ): void {
    const p = this.preset;let waterLevel=terrain.waterLevelAt?.(this.root.position.x,this.root.position.z)??terrain.preset.waterLevel;
    const animationDt = Math.max(0, dt - this.impactPause);
    this.impactPause = Math.max(0, this.impactPause - dt);
    this.actionTime = Math.max(0, this.actionTime - animationDt);
    this.hitTime = Math.max(0, this.hitTime - dt);
    const hasMove = moveInput.lengthSq() > 0.001;
    const depth=waterDepth(terrain.heightAt(this.root.position.x,this.root.position.z),waterLevel);
    const wading=terrain.preset.forestLandscape&&depth>0.05;
    this.isSprinting = sprint && hasMove && !wading;
    this.blockedByDeepWater=false;
    const targetSpeed = hasMove ? (this.isSprinting ? p.sprintSpeed : p.walkSpeed) * (depth>MAX_WADING_DEPTH?(this.swimExhausted?0.3:0.55):wading?0.65:1) * this.movementFactor * (this.isActing ? 0.35 : 1) : 0;

    this.speed = THREE.MathUtils.lerp(this.speed, targetSpeed, Math.min(1, dt * 12));

    let nextX = this.root.position.x;
    let nextZ = this.root.position.z;

    if (hasMove) {
      const inputAngle = Math.atan2(moveInput.x, moveInput.y);
      const worldAngle = cameraYaw + inputAngle;

      let diff = worldAngle - this.facingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingAngle += diff * Math.min(1, dt * p.turnSpeed);


      nextX += Math.sin(worldAngle) * this.speed * dt;
      nextZ += Math.cos(worldAngle) * this.speed * dt;
    }

    // Stepped cliff guard: allow stairs/gentle steps or jumping, block tall cliffs

    this.blockedByDeepWater=false;
    if (!canTraverse(terrain,this.root.position,{x:nextX,z:nextZ},this.root.position.y,0.48,!!terrain.preset.forestLandscape)) {
      const tryX = canTraverse(terrain,this.root.position,{x:nextX,z:this.root.position.z},this.root.position.y,0.48,!!terrain.preset.forestLandscape);
      const tryZ = canTraverse(terrain,this.root.position,{x:this.root.position.x,z:nextZ},this.root.position.y,0.48,!!terrain.preset.forestLandscape);
      if (tryX) nextZ = this.root.position.z;
      else if (tryZ) nextX = this.root.position.x;
      else {
        nextX = this.root.position.x;
        nextZ = this.root.position.z;
      }
    }

    // Prop circle colliders
    for (const c of colliders) {
      const dx = nextX - c.x;
      const dz = nextZ - c.z;
      const minDist = p.colliderRadius + c.radius;
      const d2 = dx * dx + dz * dz;
      if (d2 < minDist * minDist && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const push = (minDist - d) / d;
        nextX += dx * push;
        nextZ += dz * push;
      }
    }

    if(!canTraverse(terrain,this.root.position,{x:nextX,z:nextZ},this.root.position.y,0.48,!!terrain.preset.forestLandscape)){nextX=this.root.position.x;nextZ=this.root.position.z;}
    this.root.position.x = nextX;
    this.root.position.z = nextZ;

    const groundY = terrain.heightAt(nextX, nextZ);waterLevel=terrain.waterLevelAt?.(nextX,nextZ)??terrain.preset.waterLevel;
    this.groundY = groundY;
    this.isSwimming=!!terrain.preset.forestLandscape&&waterDepth(groundY,waterLevel)>MAX_WADING_DEPTH;
    if(this.isSwimming){
      this.root.position.y=waterLevel-1.05;this.velocityY=0;this.grounded=false;
    } else {
    if(this.grounded&&groundY<this.root.position.y-0.08){this.grounded=false;this.velocityY=0;}
    if (jumpPressed && this.grounded) {
      this.velocityY = p.jumpVelocity * Math.sqrt(jumpHeightScale);
      this.grounded = false;
    }

    if (!this.grounded) {
      this.velocityY -= p.gravity * dt;
      this.root.position.y += this.velocityY * dt;
      if (this.root.position.y <= groundY) {
        this.root.position.y = groundY;
        this.velocityY = 0;
        this.grounded = true;
      }
    } else {
      this.root.position.y = groundY;
    }

    }
    this.swimPlane.constant=-waterLevel;
    for(const mesh of [this.sprite,this.weaponMesh,this.armorMesh,...this.armorParts.values()])if(mesh){mesh.material.clippingPlanes=this.isSwimming?[this.swimPlane]:[];mesh.material.userData.surfaceClip?.set(waterLevel,this.isSwimming?1:0);}
    this.shadowMesh.visible=!this.isSwimming;
    this.swimRing.visible=this.isSwimming;this.swimRing.position.y=waterLevel-this.root.position.y+.04;
    this.isWading = this.root.position.y < waterLevel + 0.05;

    const heightAboveGround = Math.max(0, this.root.position.y - groundY);
    this.shadowMesh.position.y = groundY - this.root.position.y + 0.03;
    this.shadowMesh.scale.setScalar(Math.max(0.45, 1 - heightAboveGround * 0.14));

    this.animate(animationDt);
  }

  private animate(dt: number): void {
    const moving = this.speed > 0.4;
    this.animTime += dt * (moving ? (this.isSprinting ? 14 : 9) : 2.4);
    this.sprite.position.y = this.isSwimming ? Math.sin(this.animTime*1.5)*0.035 : this.grounded && moving ? Math.abs(Math.sin(this.animTime * Math.PI / 2)) * 0.08 : 0;
  }
}
