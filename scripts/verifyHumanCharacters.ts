import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  applyHospitalEvent,
  buildHospitalHumanCharacters,
  createInitialHospitalState,
} from '../src/services/simulationEngines/hospitalSimulationEngine';
import {
  applyUniversityEvent,
  buildUniversityHumanCharacters,
  createInitialUniversityState,
} from '../src/services/simulationEngines/universitySimulationEngine';
import {
  applySpaceEvent,
  buildSpaceHumanCharacters,
  createInitialSpaceState,
} from '../src/services/simulationEngines/spaceSimulationEngine';
import {
  applyDomainEvent,
  buildDomainHumanCharacters,
  createInitialDomainState,
  DOMAIN_CONFIGS,
  ManagedDomainEnvId,
} from '../src/services/simulationEngines/domainRegistry';

async function verifyGLBModel() {
  const glbPath = path.resolve(process.cwd(), 'public', 'models', 'human_rigged.glb');
  assert.ok(fs.existsSync(glbPath), 'public/models/human_rigged.glb must exist');

  const buf = fs.readFileSync(glbPath);
  const loader = new GLTFLoader();
  const gltf = await new Promise<any>((resolve, reject) => {
    loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', resolve, reject);
  });

  const expectedClips = ['Idle', 'Walk', 'Sit', 'Work', 'Interact', 'Bed'];
  const clipNames = gltf.animations.map((a: THREE.AnimationClip) => a.name);
  for (const clip of expectedClips) {
    assert.ok(clipNames.includes(clip), `Missing required human animation clip: ${clip}`);
  }

  let boneCount = 0;
  gltf.scene.traverse((obj: any) => {
    if (obj.isSkinnedMesh && obj.skeleton) {
      boneCount = Math.max(boneCount, obj.skeleton.bones.length);
    }
  });
  assert.ok(boneCount >= 11, `Expected >= 11 skeleton bones, got ${boneCount}`);

  const box = new THREE.Box3().setFromObject(gltf.scene);
  const size = box.getSize(new THREE.Vector3());
  assert.ok(size.y >= 1.65 && size.y <= 2.1, `Human GLB standing height out of range: ${size.y.toFixed(3)}m`);
  console.log(`GLB Model Verified: height=${size.y.toFixed(2)}m, bones=${boneCount}, clips=[${clipNames.join(',')}]`);
}

function verifyHospitalHumanChoreography() {
  const initial = createInitialHospitalState();
  const initialChars = buildHospitalHumanCharacters(initial);
  assert.ok(initialChars.length >= 8, 'Hospital should include patients, doctors, nurses, attendant, engineer, responder');

  const patient = initialChars.find((c) => c.id === 'hosp_icu_patient')!;
  const nurseInit = initialChars.find((c) => c.id === 'hosp_icu_nurse')!;
  const docInit = initialChars.find((c) => c.id === 'hosp_doctor')!;
  const engInit = initialChars.find((c) => c.id === 'hosp_engineer')!;

  assert.equal(patient.animationMode, 'bed', 'ICU patient must start lying in bed');
  assert.ok(patient.position[1] >= 4.1, `ICU patient Y (${patient.position[1]}) must sit cleanly ON TOP of bed mattress (4.13)`);
  assert.equal(nurseInit.status, 'normal');
  assert.equal(docInit.status, 'normal');

  // Trigger Main Electricity Failure -> Nurse must approach bedside, Doctor checks, Engineer approaches Switchgear
  const outage = applyHospitalEvent(initial, 'power_failure');
  const outageChars = buildHospitalHumanCharacters(outage);
  const nurseOutage = outageChars.find((c) => c.id === 'hosp_icu_nurse')!;
  const docOutage = outageChars.find((c) => c.id === 'hosp_doctor')!;
  const engOutage = outageChars.find((c) => c.id === 'hosp_engineer')!;

  assert.equal(nurseOutage.animationMode, 'assist', 'Nurse switches to assist/monitor check during outage');
  assert.ok(nurseOutage.targetPosition && nurseOutage.targetPosition[2] < nurseInit.position[2], 'Nurse visibly moves toward ICU patient bedside');
  assert.equal(docOutage.animationMode, 'assist', 'Doctor checks patient during outage');
  assert.equal(engOutage.animationMode, 'work', 'Maintenance engineer responds at switchgear');
  assert.ok(engOutage.targetPosition && engOutage.targetPosition[2] < engInit.position[2], 'Engineer visibly moves to switchgear rack');

  // Trigger Separate No-Backup Failure Stress Test -> Critical alerts without graphic harm text
  const backupFail = applyHospitalEvent(initial, 'backup_failure_stress');
  const backupChars = buildHospitalHumanCharacters(backupFail);
  const patientFail = backupChars.find((c) => c.id === 'hosp_icu_patient')!;
  assert.equal(patientFail.status, 'critical');
  assert.ok(!patientFail.situation.toLowerCase().includes('blood'), 'Must avoid graphic medical depictions');

  console.log(`Hospital Choreography Verified: ${initialChars.length} roles (Normal -> Power Failure -> No-Backup Risk).`);
}

function verifyUniversityAndSpaceHumans() {
  const uni = createInitialUniversityState();
  const uniChars = buildUniversityHumanCharacters(uni);
  assert.ok(uniChars.some((c) => c.roleType === 'student' && c.animationMode === 'walk'), 'University needs walking students');
  assert.ok(uniChars.some((c) => c.roleType === 'student' && c.animationMode === 'sit'), 'University needs seated students in lecture hall');
  assert.ok(uniChars.some((c) => c.roleType === 'teacher'), 'University needs teacher in classroom');
  assert.ok(uniChars.some((c) => c.roleType === 'technician'), 'University needs lab technician');
  assert.ok(uniChars.some((c) => c.roleType === 'engineer'), 'University needs maintenance engineer');

  const uniRain = applyUniversityEvent(uni, 'heavy_rain');
  const uniRainChars = buildUniversityHumanCharacters(uniRain);
  assert.ok(uniRainChars.some((c) => c.status === 'attention'), 'University humans react to heavy rain');

  const space = createInitialSpaceState();
  const spaceZone2 = buildSpaceHumanCharacters(space).filter((c) => c.floorIndex === 2);
  assert.ok(spaceZone2.length >= 3, 'Space Station must show visible astronauts inside & on truss');
  const spaceZone0 = buildSpaceHumanCharacters({ ...space, activeZone: 0 }).filter((c) => c.floorIndex === 0);
  assert.ok(spaceZone0.length >= 3, 'Mission Control must show personnel');
  const thermal = applySpaceEvent(space, 'thermal_failure');
  const thermalChars = buildSpaceHumanCharacters(thermal).filter((c) => c.floorIndex === 2);
  assert.ok(thermalChars.some((c) => c.status === 'critical'), 'Astronauts react to modeled thermal fault');

  console.log(`University (${uniChars.length}) & Space (${spaceZone2.length + spaceZone0.length}) Verified.`);
}

function verifyAllDomainHubsHumans() {
  const domainIds = Object.keys(DOMAIN_CONFIGS) as ManagedDomainEnvId[];
  assert.equal(domainIds.length, 13, 'All 13 remaining domain hubs must be covered');

  for (const id of domainIds) {
    const st = createInitialDomainState(id);
    const chars = buildDomainHumanCharacters(st);
    assert.ok(chars.length >= 2, `Domain ${id} must have >= 2 visible humans, found ${chars.length}`);
    for (const ch of chars) {
      assert.ok(ch.position[1] >= 0.1, `Domain ${id} char ${ch.id} Y=${ch.position[1]} must stand above ground`);
      assert.ok((ch.scale ?? 1) >= 0.7, `Domain ${id} char ${ch.id} scale must be realistic`);
    }
    const evId = DOMAIN_CONFIGS[id].events[0]?.id;
    if (evId) {
      const evState = applyDomainEvent(st, evId);
      const evChars = buildDomainHumanCharacters(evState);
      assert.ok(evChars.some((c) => c.status !== 'normal'), `Domain ${id} humans must respond to event ${evId}`);
    }
  }
  console.log(`All ${domainIds.length} Domain Hubs Human Characters & Event Responses Verified.`);
}

async function run() {
  await verifyGLBModel();
  verifyHospitalHumanChoreography();
  verifyUniversityAndSpaceHumans();
  verifyAllDomainHubsHumans();
  console.log('ALL 3D HUMAN CHARACTER VERIFICATIONS PASSED.');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
