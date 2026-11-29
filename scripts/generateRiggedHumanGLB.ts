import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Minimal FileReader polyfill for Three.js GLTFExporter binary ArrayBuffer output in Node.js
class NodeFileReader {
  result: ArrayBuffer | string | null = null;
  onloadend: (() => void) | null = null;
  onerror: ((err: unknown) => void) | null = null;

  async readAsArrayBuffer(blob: Blob) {
    try {
      this.result = await blob.arrayBuffer();
      this.onloadend?.();
    } catch (e) {
      this.onerror?.(e);
    }
  }

  async readAsDataURL(blob: Blob) {
    try {
      const ab = await blob.arrayBuffer();
      const b64 = Buffer.from(ab).toString('base64');
      this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
      this.onloadend?.();
    } catch (e) {
      this.onerror?.(e);
    }
  }
}

(globalThis as any).FileReader = NodeFileReader;

interface RigidPartSpec {
  geometry: THREE.BufferGeometry;
  boneIndex: number;
  materialSlot: 0 | 1 | 2 | 3; // 0=Shirt/Coat, 1=Pants/Legs, 2=Skin/Head, 3=Shoes/DarkTrim
  translate?: [number, number, number];
  rotate?: [number, number, number];
}

function buildSkinnedHumanMesh(bones: THREE.Bone[]): THREE.SkinnedMesh {
  // Skeleton bone indices:
  // 0: Hips, 1: Spine, 2: Head, 3: LeftArm, 4: LeftForeArm,
  // 5: RightArm, 6: RightForeArm, 7: LeftUpLeg, 8: LeftLeg, 9: RightUpLeg, 10: RightLeg

  const parts: RigidPartSpec[] = [
    // Pelvis / Hips (material 1 - pants)
    { geometry: new THREE.BoxGeometry(0.32, 0.18, 0.2), boneIndex: 0, materialSlot: 1, translate: [0, 0.02, 0] },

    // Torso / Jacket / Gown (material 0 - shirt/uniform)
    { geometry: new THREE.CapsuleGeometry(0.165, 0.34, 6, 12), boneIndex: 1, materialSlot: 0, translate: [0, 0.28, 0] },
    // Collar / Chest trim (material 0)
    { geometry: new THREE.CylinderGeometry(0.11, 0.14, 0.12, 10), boneIndex: 1, materialSlot: 0, translate: [0, 0.49, 0] },

    // Neck & Head (material 2 - skin)
    { geometry: new THREE.CylinderGeometry(0.055, 0.065, 0.1, 10), boneIndex: 2, materialSlot: 2, translate: [0, 0.04, 0] },
    { geometry: new THREE.SphereGeometry(0.125, 16, 14), boneIndex: 2, materialSlot: 2, translate: [0, 0.18, 0] },
    // Hair cap & Facial brow marker (material 3 - dark trim)
    {
      geometry: new THREE.SphereGeometry(0.132, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      boneIndex: 2,
      materialSlot: 3,
      translate: [0, 0.205, -0.015],
      rotate: [-0.25, 0, 0],
    },
    // Left & Right Eyes (material 3 - dark trim)
    { geometry: new THREE.SphereGeometry(0.017, 6, 6), boneIndex: 2, materialSlot: 3, translate: [-0.045, 0.19, 0.115] },
    { geometry: new THREE.SphereGeometry(0.017, 6, 6), boneIndex: 2, materialSlot: 3, translate: [0.045, 0.19, 0.115] },

    // Left Upper Arm & Forearm (material 0 / 2 hand)
    { geometry: new THREE.CapsuleGeometry(0.055, 0.2, 4, 10), boneIndex: 3, materialSlot: 0, translate: [0, -0.14, 0] },
    { geometry: new THREE.CapsuleGeometry(0.046, 0.2, 4, 10), boneIndex: 4, materialSlot: 2, translate: [0, -0.13, 0] },
    { geometry: new THREE.SphereGeometry(0.048, 8, 8), boneIndex: 4, materialSlot: 2, translate: [0, -0.27, 0] },

    // Right Upper Arm & Forearm (material 0 / 2 hand)
    { geometry: new THREE.CapsuleGeometry(0.055, 0.2, 4, 10), boneIndex: 5, materialSlot: 0, translate: [0, -0.14, 0] },
    { geometry: new THREE.CapsuleGeometry(0.046, 0.2, 4, 10), boneIndex: 6, materialSlot: 2, translate: [0, -0.13, 0] },
    { geometry: new THREE.SphereGeometry(0.048, 8, 8), boneIndex: 6, materialSlot: 2, translate: [0, -0.27, 0] },

    // Left Thigh, Shin & Shoe (material 1 pants, 3 shoes)
    { geometry: new THREE.CapsuleGeometry(0.075, 0.3, 4, 10), boneIndex: 7, materialSlot: 1, translate: [0, -0.21, 0] },
    { geometry: new THREE.CapsuleGeometry(0.062, 0.32, 4, 10), boneIndex: 8, materialSlot: 1, translate: [0, -0.22, 0] },
    { geometry: new THREE.BoxGeometry(0.11, 0.08, 0.22), boneIndex: 8, materialSlot: 3, translate: [0, -0.44, 0.04] },

    // Right Thigh, Shin & Shoe (material 1 pants, 3 shoes)
    { geometry: new THREE.CapsuleGeometry(0.075, 0.3, 4, 10), boneIndex: 9, materialSlot: 1, translate: [0, -0.21, 0] },
    { geometry: new THREE.CapsuleGeometry(0.062, 0.32, 4, 10), boneIndex: 10, materialSlot: 1, translate: [0, -0.22, 0] },
    { geometry: new THREE.BoxGeometry(0.11, 0.08, 0.22), boneIndex: 10, materialSlot: 3, translate: [0, -0.44, 0.04] },
  ];

  // Ensure skeleton world matrices match rest pose before baking world-space vertices into bind pose
  bones[0].updateMatrixWorld(true);

  const bySlot: Record<0 | 1 | 2 | 3, THREE.BufferGeometry[]> = { 0: [], 1: [], 2: [], 3: [] };

  for (const part of parts) {
    let geo = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
    geo.deleteAttribute('uv'); // Ensure uniform attributes for mergeGeometries

    if (part.rotate) {
      geo.rotateX(part.rotate[0]);
      geo.rotateY(part.rotate[1]);
      geo.rotateZ(part.rotate[2]);
    }
    if (part.translate) {
      geo.translate(part.translate[0], part.translate[1], part.translate[2]);
    }
    // Transform geometry into root-space rest pose using its parent bone's world matrix
    geo.applyMatrix4(bones[part.boneIndex].matrixWorld);

    const vCount = geo.attributes.position.count;
    const skinIndices = new Uint16Array(vCount * 4);
    const skinWeights = new Float32Array(vCount * 4);
    for (let i = 0; i < vCount; i++) {
      skinIndices[i * 4] = part.boneIndex;
      skinWeights[i * 4] = 1.0;
    }
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndices, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeights, 4));
    bySlot[part.materialSlot].push(geo);
  }

  const slotGeos = ([0, 1, 2, 3] as const).map((slot) => BufferGeometryUtils.mergeGeometries(bySlot[slot], false)!);
  const merged = BufferGeometryUtils.mergeGeometries(slotGeos, true)!;
  merged.computeBoundingBox();
  merged.computeBoundingSphere();

  const materials = [
    new THREE.MeshStandardMaterial({ name: 'ShirtMat', color: '#526FC4', roughness: 0.65 }),
    new THREE.MeshStandardMaterial({ name: 'PantsMat', color: '#334155', roughness: 0.78 }),
    new THREE.MeshStandardMaterial({ name: 'SkinMat', color: '#E0AC69', roughness: 0.58 }),
    new THREE.MeshStandardMaterial({ name: 'TrimMat', color: '#1E293B', roughness: 0.5 }),
  ];

  const skinned = new THREE.SkinnedMesh(merged, materials);
  skinned.name = 'RiggedHumanMesh';
  skinned.castShadow = true;
  skinned.receiveShadow = true;

  const skeleton = new THREE.Skeleton(bones);
  skinned.add(bones[0]);
  skinned.bind(skeleton);
  return skinned;
}

function buildSkeleton(): THREE.Bone[] {
  // Natural ~1.78m tall human proportions standing cleanly on Y = 0
  const hips = new THREE.Bone();
  hips.name = 'Hips';
  hips.position.set(0, 0.92, 0);

  const spine = new THREE.Bone();
  spine.name = 'Spine';
  spine.position.set(0, 0.08, 0);
  hips.add(spine);

  const head = new THREE.Bone();
  head.name = 'Head';
  head.position.set(0, 0.54, 0);
  spine.add(head);

  const leftArm = new THREE.Bone();
  leftArm.name = 'LeftArm';
  leftArm.position.set(-0.23, 0.45, 0);
  spine.add(leftArm);

  const leftForeArm = new THREE.Bone();
  leftForeArm.name = 'LeftForeArm';
  leftForeArm.position.set(0, -0.26, 0);
  leftArm.add(leftForeArm);

  const rightArm = new THREE.Bone();
  rightArm.name = 'RightArm';
  rightArm.position.set(0.23, 0.45, 0);
  spine.add(rightArm);

  const rightForeArm = new THREE.Bone();
  rightForeArm.name = 'RightForeArm';
  rightForeArm.position.set(0, -0.26, 0);
  rightArm.add(rightForeArm);

  const leftUpLeg = new THREE.Bone();
  leftUpLeg.name = 'LeftUpLeg';
  leftUpLeg.position.set(-0.1, -0.02, 0);
  hips.add(leftUpLeg);

  const leftLeg = new THREE.Bone();
  leftLeg.name = 'LeftLeg';
  leftLeg.position.set(0, -0.44, 0);
  leftUpLeg.add(leftLeg);

  const rightUpLeg = new THREE.Bone();
  rightUpLeg.name = 'RightUpLeg';
  rightUpLeg.position.set(0.1, -0.02, 0);
  hips.add(rightUpLeg);

  const rightLeg = new THREE.Bone();
  rightLeg.name = 'RightLeg';
  rightLeg.position.set(0, -0.44, 0);
  rightUpLeg.add(rightLeg);

  return [
    hips,
    spine,
    head,
    leftArm,
    leftForeArm,
    rightArm,
    rightForeArm,
    leftUpLeg,
    leftLeg,
    rightUpLeg,
    rightLeg,
  ];
}

function quatTrack(boneName: string, times: number[], eulerAngles: Array<[number, number, number]>) {
  const values: number[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulerAngles) {
    e.set(rx, ry, rz, 'XYZ');
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values);
}

function posTrack(boneName: string, times: number[], positions: Array<[number, number, number]>) {
  const values: number[] = [];
  for (const p of positions) values.push(p[0], p[1], p[2]);
  return new THREE.VectorKeyframeTrack(`${boneName}.position`, times, values);
}

function buildAnimationClips(): THREE.AnimationClip[] {
  // 1. Idle (gentle chest/arm breathing over 2s loop)
  const idle = new THREE.AnimationClip('Idle', 2.0, [
    posTrack('Hips', [0, 1.0, 2.0], [[0, 0.92, 0], [0, 0.935, 0], [0, 0.92, 0]]),
    quatTrack('Spine', [0, 1.0, 2.0], [[0, 0, 0], [0.03, 0, 0], [0, 0, 0]]),
    quatTrack('LeftArm', [0, 1.0, 2.0], [[0.04, 0, 0.08], [-0.04, 0, 0.08], [0.04, 0, 0.08]]),
    quatTrack('RightArm', [0, 1.0, 2.0], [[-0.04, 0, -0.08], [0.04, 0, -0.08], [-0.04, 0, -0.08]]),
  ]);

  // 2. Walk (full 1.0s stride cycle)
  const walk = new THREE.AnimationClip('Walk', 1.0, [
    posTrack('Hips', [0, 0.25, 0.5, 0.75, 1.0], [
      [0, 0.91, 0],
      [0, 0.95, 0],
      [0, 0.91, 0],
      [0, 0.95, 0],
      [0, 0.91, 0],
    ]),
    quatTrack('LeftUpLeg', [0, 0.25, 0.5, 0.75, 1.0], [
      [-0.48, 0, 0],
      [0, 0, 0],
      [0.45, 0, 0],
      [0, 0, 0],
      [-0.48, 0, 0],
    ]),
    quatTrack('RightUpLeg', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.45, 0, 0],
      [0, 0, 0],
      [-0.48, 0, 0],
      [0, 0, 0],
      [0.45, 0, 0],
    ]),
    quatTrack('LeftLeg', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.12, 0, 0],
      [0.55, 0, 0],
      [0.18, 0, 0],
      [0.08, 0, 0],
      [0.12, 0, 0],
    ]),
    quatTrack('RightLeg', [0, 0.25, 0.5, 0.75, 1.0], [
      [0.18, 0, 0],
      [0.08, 0, 0],
      [0.12, 0, 0],
      [0.55, 0, 0],
      [0.18, 0, 0],
    ]),
    quatTrack('LeftArm', [0, 0.5, 1.0], [[0.42, 0, 0.08], [-0.38, 0, 0.08], [0.42, 0, 0.08]]),
    quatTrack('RightArm', [0, 0.5, 1.0], [[-0.38, 0, -0.08], [0.42, 0, -0.08], [-0.38, 0, -0.08]]),
  ]);

  // 3. Sit (lecture seats / console chairs)
  const sit = new THREE.AnimationClip('Sit', 2.0, [
    posTrack('Hips', [0, 1.0, 2.0], [[0, 0.5, 0], [0, 0.508, 0], [0, 0.5, 0]]),
    quatTrack('LeftUpLeg', [0, 2.0], [[-Math.PI / 2.05, 0, 0.05], [-Math.PI / 2.05, 0, 0.05]]),
    quatTrack('RightUpLeg', [0, 2.0], [[-Math.PI / 2.05, 0, -0.05], [-Math.PI / 2.05, 0, -0.05]]),
    quatTrack('LeftLeg', [0, 2.0], [[Math.PI / 2.05, 0, 0], [Math.PI / 2.05, 0, 0]]),
    quatTrack('RightLeg', [0, 2.0], [[Math.PI / 2.05, 0, 0], [Math.PI / 2.05, 0, 0]]),
    quatTrack('LeftArm', [0, 1.0, 2.0], [[-0.55, 0, 0.08], [-0.62, 0, 0.08], [-0.55, 0, 0.08]]),
    quatTrack('RightArm', [0, 1.0, 2.0], [[-0.55, 0, -0.08], [-0.68, 0, -0.08], [-0.55, 0, -0.08]]),
    quatTrack('LeftForeArm', [0, 2.0], [[-0.45, 0, 0], [-0.45, 0, 0]]),
    quatTrack('RightForeArm', [0, 2.0], [[-0.45, 0, 0], [-0.45, 0, 0]]),
  ]);

  // 4. Work (operating equipment / console / instruments)
  const work = new THREE.AnimationClip('Work', 1.6, [
    posTrack('Hips', [0, 0.8, 1.6], [[0, 0.92, 0], [0, 0.91, 0], [0, 0.92, 0]]),
    quatTrack('Spine', [0, 0.8, 1.6], [[0.1, 0, 0], [0.16, 0, 0], [0.1, 0, 0]]),
    quatTrack('LeftArm', [0, 0.8, 1.6], [[-0.65, 0, 0.1], [-0.5, 0, 0.1], [-0.65, 0, 0.1]]),
    quatTrack('RightArm', [0, 0.8, 1.6], [[-0.75, 0, -0.1], [-0.98, 0, -0.1], [-0.75, 0, -0.1]]),
    quatTrack('LeftForeArm', [0, 0.8, 1.6], [[-0.55, 0, 0], [-0.4, 0, 0], [-0.55, 0, 0]]),
    quatTrack('RightForeArm', [0, 0.8, 1.6], [[-0.6, 0, 0], [-0.85, 0, 0], [-0.6, 0, 0]]),
  ]);

  // 5. Interact (checking bedside patient/monitor, inspecting switchboard, assisting evacuees)
  const interact = new THREE.AnimationClip('Interact', 1.4, [
    posTrack('Hips', [0, 0.7, 1.4], [[0, 0.92, 0], [0, 0.93, 0], [0, 0.92, 0]]),
    quatTrack('Spine', [0, 0.7, 1.4], [[0.14, -0.06, 0], [0.22, 0.06, 0], [0.14, -0.06, 0]]),
    quatTrack('Head', [0, 0.7, 1.4], [[0.12, -0.08, 0], [0.18, 0.08, 0], [0.12, -0.08, 0]]),
    quatTrack('RightArm', [0, 0.7, 1.4], [[-1.1, 0.1, -0.08], [-1.35, -0.1, -0.08], [-1.1, 0.1, -0.08]]),
    quatTrack('RightForeArm', [0, 0.7, 1.4], [[-0.35, 0, 0], [-0.5, 0, 0], [-0.35, 0, 0]]),
    quatTrack('LeftArm', [0, 0.7, 1.4], [[-0.55, 0, 0.1], [-0.45, 0, 0.1], [-0.55, 0, 0.1]]),
  ]);

  // 6. Bed (lying supine face-up along Z, Hips flat just above mattress surface!)
  const bed = new THREE.AnimationClip('Bed', 2.4, [
    posTrack('Hips', [0, 1.2, 2.4], [[0, 0.16, -0.08], [0, 0.175, -0.08], [0, 0.16, -0.08]]),
    quatTrack('Hips', [0, 2.4], [[-Math.PI / 2, 0, 0], [-Math.PI / 2, 0, 0]]),
    quatTrack('Spine', [0, 1.2, 2.4], [[0.06, 0, 0], [0.09, 0, 0], [0.06, 0, 0]]),
    quatTrack('Head', [0, 2.4], [[0.14, 0, 0], [0.14, 0, 0]]),
    quatTrack('LeftArm', [0, 2.4], [[0.05, 0, 0.18], [0.05, 0, 0.18]]),
    quatTrack('RightArm', [0, 2.4], [[0.05, 0, -0.18], [0.05, 0, -0.18]]),
    quatTrack('LeftUpLeg', [0, 2.4], [[0.04, 0, 0.04], [0.04, 0, 0.04]]),
    quatTrack('RightUpLeg', [0, 2.4], [[0.04, 0, -0.04], [0.04, 0, -0.04]]),
  ]);

  return [idle, walk, sit, work, interact, bed];
}

async function main() {
  const root = new THREE.Group();
  root.name = 'ConceptAIRiggedHumanRoot';

  const bones = buildSkeleton();
  const skinned = buildSkinnedHumanMesh(bones);
  root.add(skinned);

  const clips = buildAnimationClips();

  const exporter = new GLTFExporter();
  const arrayBuffer = await exporter.parseAsync(root, {
    binary: true,
    animations: clips,
  });

  if (!(arrayBuffer instanceof ArrayBuffer)) {
    throw new Error('Expected GLTFExporter to return an ArrayBuffer in binary mode.');
  }

  const outPath = path.resolve(process.cwd(), 'public', 'models', 'human_rigged.glb');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
  console.log(`Generated ${outPath} (${arrayBuffer.byteLength} bytes, ${clips.length} animations, ${bones.length} bones).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
