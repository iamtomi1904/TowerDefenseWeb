import type * as THREE from 'three';

function markSlot(attribute: THREE.InstancedBufferAttribute, slot: number) {
  const width = attribute.itemSize;
  const start = slot * width;
  const end = start + width;
  const ranges = attribute.updateRanges;
  const last = ranges[ranges.length - 1];

  // Chunk loading often fills neighboring slots before the next draw.
  if (last && start <= last.start + last.count && end >= last.start) {
    const mergedEnd = Math.max(end, last.start + last.count);
    last.start = Math.min(start, last.start);
    last.count = mergedEnd - last.start;
  } else {
    attribute.addUpdateRange(start, width);
  }
  attribute.needsUpdate = true;
}

export function changedInstance(mesh: THREE.InstancedMesh, slot: number, color = false) {
  markSlot(mesh.instanceMatrix, slot);
  if (color && mesh.instanceColor) markSlot(mesh.instanceColor, slot);
}
