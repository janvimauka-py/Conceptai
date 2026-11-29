import React, { useEffect, useRef, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Bug, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

export interface HumanCharacterDebugEntry {
  id: string;
  label: string;
  modelKind: 'glb_rigged' | 'procedural_fallback';
  activeClip: string;
  animationsCount: number;
  worldPos: [number, number, number];
  heightM: number;
  inBounds: boolean;
  notUnderground: boolean;
  appropriateScale: boolean;
  notInsideOpaqueWall: boolean;
  inCameraView: boolean;
  selectable: boolean;
  passed: boolean;
  issues: string[];
}

export interface HumanDebugSummary {
  environmentName: string;
  totalHumans: number;
  passedHumans: number;
  glbLoadedCount: number;
  inCameraCount: number;
  entries: HumanCharacterDebugEntry[];
  checkedAt: string;
}

// Runs inside <Canvas> strictly in DEV mode to verify live Three.js human visibility & geometry
export const HumanDebugSceneProbe: React.FC<{
  environmentName: string;
  onReport: (summary: HumanDebugSummary) => void;
}> = ({ environmentName, onReport }) => {
  const { scene, camera } = useThree();
  const lastCheckRef = useRef<number>(0);

  useFrame(({ clock }) => {
    if (!import.meta.env.DEV) return;
    if (clock.elapsedTime - lastCheckRef.current < 1.2) return;
    lastCheckRef.current = clock.elapsedTime;

    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld();

    const frustum = new THREE.Frustum();
    const projScreenMatrix = new THREE.Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse
    );
    frustum.setFromProjectionMatrix(projScreenMatrix);

    // Collect potential opaque enclosing building boxes (to confirm no human is trapped inside opaque walls)
    const opaqueBoxes: THREE.Box3[] = [];
    scene.traverse((obj) => {
      if (obj.name.startsWith('human_') || obj.name === 'HumanCharacterSystemRoot') return;
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (!mat) return;
      const isOpaque = !mat.transparent || mat.opacity >= 0.85;
      if (!isOpaque) return;

      const box = new THREE.Box3().setFromObject(mesh);
      const size = box.getSize(new THREE.Vector3());
      // Consider building/block hulls >= 1.8m wide, >= 1.8m tall, >= 1.8m deep (excluding terrain/ground slabs)
      if (size.x >= 1.8 && size.y >= 1.8 && size.z >= 1.8 && size.x < 30 && size.z < 26) {
        opaqueBoxes.push(box);
      }
    });

    const entries: HumanCharacterDebugEntry[] = [];
    scene.traverse((obj) => {
      if (!obj.name.startsWith('human_')) return;
      const meta = obj.userData.humanDebug || {};
      const box = new THREE.Box3().setFromObject(obj);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const worldPos = new THREE.Vector3();
      obj.getWorldPosition(worldPos);

      const maxDim = Math.max(size.x, size.y, size.z);
      const inBounds = Math.abs(worldPos.x) <= 28 && Math.abs(worldPos.z) <= 28;
      const notUnderground = worldPos.y >= -0.05;
      const appropriateScale = maxDim >= 1.1 && maxDim <= 3.4;
      const inCameraView = frustum.containsPoint(center);

      // Check if upper torso/head point is completely swallowed inside an opaque building hull
      const chestPoint = new THREE.Vector3(worldPos.x, worldPos.y + 0.9, worldPos.z);
      const trappedInWall = opaqueBoxes.some((b) => {
        const shrunk = b.clone().expandByScalar(-0.22);
        return shrunk.containsPoint(chestPoint);
      });

      const issues: string[] = [];
      if (!inBounds) issues.push('Outside scene bounds');
      if (!notUnderground) issues.push('Underground Y < 0');
      if (!appropriateScale) issues.push(`Scale out of range (${maxDim.toFixed(2)}m)`);
      if (trappedInWall) issues.push('Inside opaque enclosure');
      if (!inCameraView) issues.push('Outside current camera frustum');
      if (!meta.selectable) issues.push('Missing click selection');

      const passed = inBounds && notUnderground && appropriateScale && !trappedInWall && Boolean(meta.selectable);

      entries.push({
        id: meta.id || obj.name,
        label: meta.label || obj.name,
        modelKind: meta.modelKind || 'procedural_fallback',
        activeClip: meta.activeClip || meta.animationMode || 'Idle',
        animationsCount: meta.animationsCount || 0,
        worldPos: [
          Number(worldPos.x.toFixed(2)),
          Number(worldPos.y.toFixed(2)),
          Number(worldPos.z.toFixed(2)),
        ],
        heightM: Number(maxDim.toFixed(2)),
        inBounds,
        notUnderground,
        appropriateScale,
        notInsideOpaqueWall: !trappedInWall,
        inCameraView,
        selectable: Boolean(meta.selectable),
        passed,
        issues,
      });
    });

    onReport({
      environmentName,
      totalHumans: entries.length,
      passedHumans: entries.filter((e) => e.passed).length,
      glbLoadedCount: entries.filter((e) => e.modelKind === 'glb_rigged').length,
      inCameraCount: entries.filter((e) => e.inCameraView).length,
      entries,
      checkedAt: new Date().toLocaleTimeString(),
    });
  });

  return null;
};

// Compact DEV-only badge & expandable diagnostic drawer shown only during development (`import.meta.env.DEV`)
export const HumanDebugOverlayBadge: React.FC<{
  summary: HumanDebugSummary | null;
}> = ({ summary }) => {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (import.meta.env.DEV && summary) {
      (window as any).__CONCEPTAI_HUMAN_DEBUG__ = summary;
    }
  }, [summary]);

  if (!import.meta.env.DEV || !summary) return null;

  const allPassed =
    summary.totalHumans > 0 &&
    summary.passedHumans === summary.totalHumans &&
    summary.inCameraCount > 0;

  return (
    <div className="absolute bottom-14 left-3 z-20 pointer-events-auto">
      <button
        onClick={() => setExpanded((e) => !e)}
        className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border shadow-md flex items-center gap-1.5 backdrop-blur-md ${
          allPassed
            ? 'bg-emerald-950/85 text-emerald-200 border-emerald-400/40'
            : 'bg-amber-950/90 text-amber-200 border-amber-400/40'
        }`}
      >
        <Bug className="w-3 h-3" />
        <span>
          DEV Human Check: {summary.passedHumans}/{summary.totalHumans} OK • GLB:{' '}
          {summary.glbLoadedCount}/{summary.totalHumans} • Cam: {summary.inCameraCount}
        </span>
        {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
      </button>

      {expanded && (
        <div className="mt-1.5 w-80 max-h-56 overflow-y-auto rounded-xl bg-slate-950/95 text-slate-200 border border-slate-700 p-2.5 text-[10px] font-mono space-y-1.5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-1">
            <span>{summary.environmentName}</span>
            <span>{summary.checkedAt}</span>
          </div>
          {summary.entries.map((entry) => (
            <div
              key={entry.id}
              className="p-1.5 rounded bg-slate-900/90 border border-slate-800 space-y-0.5"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-bold text-white truncate">{entry.label}</span>
                {entry.passed ? (
                  <span className="text-emerald-400 flex items-center gap-0.5 flex-shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> PASS
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-0.5 flex-shrink-0">
                    <AlertTriangle className="w-3 h-3" /> WARN
                  </span>
                )}
              </div>
              <div className="text-slate-400">
                {entry.modelKind === 'glb_rigged' ? 'GLB' : 'Fallback'} • Clip: {entry.activeClip} •
                Size: {entry.heightM}m • Cam: {entry.inCameraView ? 'YES' : 'NO'}
              </div>
              {entry.issues.length > 0 && (
                <div className="text-amber-300">Note: {entry.issues.join(', ')}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
