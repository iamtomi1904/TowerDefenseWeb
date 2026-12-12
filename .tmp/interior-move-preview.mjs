import fs from 'node:fs/promises';
const file='src/openworld/adventure-controller.ts';let s=await fs.readFile(file,'utf8');
s=s.replace("updateBuildPreview(point:Point|null){if(!point||!this.building||this.paused)","updateBuildPreview(point:Point|null){if(point&&this.arrangingInterior&&!this.paused){const preview=this.session.interiorMovePreview(this.selectedFurniture!,point,this.context.player().root.position);if(preview){Object.assign(point,preview.point);this.constructionView.showPreview(preview.kind,preview.point,preview.rotation,preview.valid,true);return preview.valid;}}if(!point||!this.building||this.paused)");
s=s.replace('this.constructionView.showPreview(this.buildKind,p,this.buildRotation,valid,this.indoors);return valid;','Object.assign(point,p);this.constructionView.showPreview(this.buildKind,p,this.buildRotation,valid,this.indoors);return valid;');
s=s.replace('if(this.paused||!this.building)this.updateBuildPreview(null);','if(this.paused||!this.building&&!this.arrangingInterior)this.updateBuildPreview(null);');
s=s.replace('this.session.furnitureNear(player.root.position).find(o=>Math.hypot(o.x-point.x,o.z-point.z)<1.8)','this.session.furnitureNear(player.root.position).filter(o=>Math.hypot(o.x-point.x,o.z-point.z)<1.8).sort((a,b)=>Math.hypot(a.x-point.x,a.z-point.z)-Math.hypot(b.x-point.x,b.z-point.z))[0]');
await fs.writeFile(file,s);
