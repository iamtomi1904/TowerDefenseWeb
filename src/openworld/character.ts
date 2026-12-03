import {outfitFrame} from './paperdoll.ts';
import {heroHandSocket,heldWeaponPose,combatAnimation,HERO_ACTION_DURATION,HERO_CELL,HERO_PIVOT,type HeroAction} from './hero-poses.ts';
import * as THREE from 'three';
import {canTraverse} from './traversal.ts';
import {waterDepth,MAX_WADING_DEPTH} from './water.ts';
import {createLitSpriteMaterial, createSpriteShadowMaterial, projectSpriteShadow, SPRITE_LIGHT_LAYER} from './sprite-lighting.ts';
import type {CharacterPreset} from './presets.ts';
import type {Collider} from './props.ts';
import type {TerrainField} from './terrain.ts';
import {sharedAvatarFrame,weaponFrame, type AvatarId} from './sprite-assets.ts';

const SWIM_ROOT_DEPTH=1.05;
const SWIM_SPRITE_LIFT=SWIM_ROOT_DEPTH-.78;

export class ExplorerCharacter {
  readonly root = new THREE.Group();
  readonly preset: CharacterPreset;

  private sprite: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private hitTime = 0;
  usingTool=false;
  private actionTime = 0;
  private actionDuration = 0.28;
  private actionKind: HeroAction = 'attack';
  private impactPause = 0;
  private shadowMesh: THREE.Mesh;
  private castShadowMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private shadowSourceMatrix = new THREE.Matrix4();
  private groundY = 0;
  private swimRing = new THREE.Mesh(new THREE.RingGeometry(.32,.39,16),new THREE.MeshBasicMaterial({color:"#d4f3e6",transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));
  private weaponMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> | null = null;
  equippedWeapon: string | null = 'axe';
  movementFactor = 1;
  bodyArmor = false;armorVisual:Partial<Record<'head'|'body'|'legs'|'feet',string>>={};
  private readonly avatar: AvatarId;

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

  constructor(preset: CharacterPreset, avatar: AvatarId = 'lam') {
    this.preset = preset;
    this.avatar = avatar;
    this.root.name = 'pixel-explorer';
    this.swimRing.rotation.x=-Math.PI/2;this.swimRing.layers.set(SPRITE_LIGHT_LAYER);this.swimRing.visible=false;this.root.add(this.swimRing);
    const initial = sharedAvatarFrame(this.avatar,'walk',0,0)!;
    const geometry = new THREE.PlaneGeometry(3.0, 3.0);
    geometry.translate(0,3*(HERO_PIVOT[1]/HERO_CELL-.5),0);
    this.sprite = new THREE.Mesh(geometry, createLitSpriteMaterial(initial.map, initial.normalMap));
    this.sprite.layers.set(SPRITE_LIGHT_LAYER);
    this.sprite.receiveShadow = true;
    this.root.add(this.sprite);
    const weapon = weaponFrame('axe');
    if (weapon) {
      const geometry = new THREE.PlaneGeometry(1.4, 1.4);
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
    this.castShadowMesh = new THREE.Mesh(geometry, createSpriteShadowMaterial(initial.map));
    this.castShadowMesh.matrixAutoUpdate = false;
    this.root.add(this.castShadowMesh);
  }

  faceCamera(camera: THREE.Camera): void {
    camera.getWorldQuaternion(this.sprite.quaternion);
    const towardCamera = Math.atan2(camera.position.x - this.root.position.x, camera.position.z - this.root.position.z);
    const relative = this.facingAngle - towardCamera;
    const front = Math.cos(relative);
    const direction = front > 0.55 ? 0 : front < -0.55 ? 2 : 1;
    const stepping = (this.grounded || this.isSwimming) && this.speed > 0.4;
    const stride = [0, 1, 2, 3][Math.floor(this.animTime) % 4];
    const action:HeroAction=this.hitTime>0?'hit':this.isSwimming?'swim':this.actionTime>0?this.actionKind:this.usingTool?'fish':this.isSprinting?'run':'walk';
    const frame = action==='hit' ? Math.min(3, Math.floor((1 - this.hitTime / 0.32) * 4))
      : action==='swim'||action==='fish'&&this.actionTime<=0 ? stride
      : this.actionTime > 0 ? Math.min(3, Math.floor((1 - this.actionTime / this.actionDuration) * 4))
      : stepping ? stride : 0;
    const faceLeft = Math.sin(relative) < 0;
    const dir = direction === 1 && faceLeft ? 3 : direction;
    const textures = Object.values(this.armorVisual).some(Boolean)?outfitFrame(this.avatar,this.armorVisual,dir,frame,action):sharedAvatarFrame(this.avatar,action,dir,frame)!;
    this.sprite.material.map = textures.map;
    this.sprite.material.userData.spriteNormalMap = textures.normalMap;
    if (this.sprite.material.normalMap) this.sprite.material.normalMap = textures.normalMap;
    this.castShadowMesh.material.map = textures.map;
    this.sprite.scale.x = 1;
    if (this.weaponMesh) {
      const weapon=weaponFrame(this.equippedWeapon??'');
      const emptyHands=action==='pick'||action==='gather'&&!/shovel|sickle|knife/.test(this.equippedWeapon??'')||action==='cast'&&!/staff/.test(this.equippedWeapon??'');
      this.weaponMesh.visible = !!weapon && (this.actionTime > 0||this.usingTool) && this.hitTime <= 0 && !this.isSwimming && !emptyHands;
      if (this.weaponMesh.visible) {
        if (weapon) {this.weaponMesh.material.map = weapon.map; this.weaponMesh.material.normalMap = weapon.normalMap; this.weaponMesh.material.userData.spriteNormalMap = weapon.normalMap;}
        const [x,y]=heroHandSocket(dir,frame,action);
        const held=heldWeaponPose(this.equippedWeapon,action,frame),facing=dir===3||dir===2?-1:1,mirror=facing*held.flipX,angle=held.angle*facing;
        const ox=(.5-held.grip[0])*1.4*mirror,oy=(held.grip[1]-.5)*1.4;
        this.weaponMesh.position.set((x-HERO_PIVOT[0])/HERO_CELL*3+ox*Math.cos(angle)-oy*Math.sin(angle),(HERO_PIVOT[1]-y)/HERO_CELL*3+ox*Math.sin(angle)+oy*Math.cos(angle),dir===2?-.025:.025);
        this.weaponMesh.scale.x=mirror;
        this.weaponMesh.rotation.z=angle;
      }
    }
  }

  get isActing(): boolean {return this.actionTime > 0;}
  playHitAnimation(): void {this.hitTime = 0.32;} // Presentation hook; does not decide damage/HP.
  pauseOnImpact(): void {this.impactPause = 0.045;}
  beginAction(target: THREE.Vector3, kind: HeroAction = 'attack'): void {
    this.actionKind = kind==='attack'?combatAnimation(this.equippedWeapon):kind;
    this.actionDuration = HERO_ACTION_DURATION[this.actionKind];
    this.actionTime = this.actionDuration;
    this.faceToward(target);
  }

  faceToward(target:{x:number;z:number}):void {
    if(Math.hypot(target.x-this.root.position.x,target.z-this.root.position.z)<.001)return;
    this.facingAngle = Math.atan2(target.x - this.root.position.x, target.z - this.root.position.z);
  }

  heldToolTip():THREE.Vector3|null {
    if(!this.weaponMesh?.visible)return null;
    return this.weaponMesh.localToWorld(new THREE.Vector3(.4*1.4,.42*1.4,0));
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
    this.castShadowMesh.material.dispose();
    this.shadowMesh.geometry.dispose();
    (this.shadowMesh.material as THREE.Material).dispose();
  }

  placeAt(x: number, z: number, terrain: TerrainField): void {
    const ground = terrain.heightAt(x, z),waterLevel=terrain.waterLevelAt?.(x,z)??terrain.preset.waterLevel;
    this.isSwimming = !!terrain.preset.forestLandscape && waterDepth(ground,waterLevel)>MAX_WADING_DEPTH;
    const y = this.isSwimming ? waterLevel-SWIM_ROOT_DEPTH : ground;
    this.root.position.set(x, y, z);
    this.sprite.position.y=this.isSwimming?SWIM_SPRITE_LIFT:0;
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
      this.root.position.y=waterLevel-SWIM_ROOT_DEPTH;this.velocityY=0;this.grounded=false;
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
    for(const mesh of [this.sprite,this.weaponMesh])if(mesh){mesh.material.clippingPlanes=this.isSwimming?[this.swimPlane]:[];mesh.material.userData.surfaceClip?.set(waterLevel,this.isSwimming?1:0);}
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
    this.animTime += dt * (this.isSwimming?4.5:moving ? (this.isSprinting ? 14 : 9) : 2.4);
    this.sprite.position.y = this.isSwimming ? SWIM_SPRITE_LIFT+Math.sin(this.animTime*1.5)*0.035 : this.grounded && moving ? Math.abs(Math.sin(this.animTime * Math.PI / 2)) * 0.08 : 0;
  }
}
