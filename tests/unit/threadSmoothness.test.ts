import { describe, expect, it } from "vitest";
import { editorHistoryEntry } from "@/lib/editorHistory";
import { exportLylProject, importLylProject } from "@/lib/lylProject";
import { ROUND_DEVIATION_TOLERANCE } from "@/lib/roundness";
import { automaticSideCount } from "@/lib/roundSideCount";
import { makeShapeFromAsset, toolbarShapeAssets } from "@/lib/shapeCatalog";
import {
  automaticThreadQuality,
  createThreadGeometry,
  DEFAULT_THREAD_QUALITY,
  MAX_THREAD_QUALITY,
  normalizeThreadQuality,
  threadFootprintPatch,
  threadNaturalFootprint,
  threadSettings,
  type ThreadShapeFields,
} from "@/lib/threadGeometry";
import { canonicalizeShape } from "@/lib/workplaneShapes";
import { DEFAULT_SNAP_GRID, DEFAULT_WORKPLANE_WORKSPACE } from "@/lib/workplaneSettings";
import type { ThreadRole, WorkplaneShape } from "@/types/layerling";

/*
 * A thread's Quality is its number of columns round the circle. It was 48 whatever the diameter: fine for an M6, but a
 * 156.5 mm lamp-shade thread came out with flats of 10 mm, 0.17 mm inside the circle, which printed as flat spots.
 * Left unset it now follows the diameter as the side count of a round shape does; a Quality that was set stays.
 */

const sagitta = (radius: number, columns: number) => radius * (1 - Math.cos(Math.PI / columns));

function thread(role: ThreadRole, diameter: number, pitch: number, height: number, extra: ThreadShapeFields = {}) {
  const fields: ThreadShapeFields = { threadRole: role, threadDiameter: diameter, threadPitch: pitch, threadChamfer: 0, threadChamferBottom: 0, ...extra };
  const footprint = threadNaturalFootprint(threadSettings(fields));
  return createThreadGeometry({ ...fields, width: footprint.width, depth: footprint.depth, height });
}

/** The columns of a thread mesh: the distinct angles of the points on its crest ring. */
function crestColumns(geometry: ReturnType<typeof createThreadGeometry>, crest: number) {
  const position = geometry.getAttribute("position");
  const angles = new Set<number>();
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const z = position.getZ(index);
    if (Math.abs(Math.hypot(x, z) - crest) > crest * 0.002) continue;
    angles.add(Math.round(((Math.atan2(z, x) + 2 * Math.PI) % (2 * Math.PI)) * 1e4));
  }
  return angles.size;
}

describe("thread quality that follows the size", () => {
  it("keeps small threads at the 48 columns they had and gives larger ones more, in steps of twelve", () => {
    const counts = Object.fromEntries([3, 6, 20, 156.5].map((diameter) => [diameter, automaticThreadQuality(diameter)]));
    expect(counts).toEqual({ 3: 48, 6: 60, 20: 108, 156.5: 288 });
    for (let diameter = 1; diameter <= 160; diameter += 0.5) {
      const columns = automaticThreadQuality(diameter);
      expect(columns % 12).toBe(0);
      expect(columns).toBeGreaterThanOrEqual(DEFAULT_THREAD_QUALITY);
      expect(columns).toBeLessThanOrEqual(MAX_THREAD_QUALITY);
      // As round as a plain round shape of that diameter, or the 48 a thread always had.
      expect(Math.min(sagitta(diameter / 2, columns), sagitta(diameter / 2, DEFAULT_THREAD_QUALITY))).toBeLessThanOrEqual(ROUND_DEVIATION_TOLERANCE + 1e-12);
    }
  });

  it("draws a 156.5 mm thread within the tolerance of a plain round shape", () => {
    const radius = 156.5 / 2;
    const columns = crestColumns(thread("rod", 156.5, 2.5, 10.5), radius);
    expect(columns).toBe(288);
    expect(sagitta(radius, columns)).toBeLessThanOrEqual(ROUND_DEVIATION_TOLERANCE);
    expect(sagitta(radius, columns)).toBeLessThanOrEqual(sagitta(radius, automaticSideCount(156.5, 156.5)) * 1.1);
    // Segments of under 2 mm where 48 columns left 10.2 mm.
    expect((2 * Math.PI * radius) / columns).toBeLessThan(2);
    expect((2 * Math.PI * radius) / 48).toBeGreaterThan(10);
  });

  it("gives a rod, a bore, a nut and a screw of one diameter the same columns", () => {
    const roles: ThreadRole[] = ["rod", "bore", "nut", "screw"];
    const qualities = roles.map((role) => threadSettings({ threadRole: role, threadDiameter: 156.5, threadPitch: 2.5, threadClearance: 0.4 }).quality);
    expect(new Set(qualities)).toEqual(new Set([288]));
  });

  it("keeps a Quality that was set, also the 48 every saved thread has", () => {
    expect(threadSettings({ threadDiameter: 156.5, threadPitch: 2.5, threadQuality: 48 }).quality).toBe(48);
    expect(threadSettings({ threadDiameter: 156.5, threadPitch: 2.5, threadQuality: 120 }).quality).toBe(120);
    expect(threadSettings({ threadDiameter: 3, threadPitch: 0.5, threadQuality: 12 }).quality).toBe(12);
    expect(normalizeThreadQuality(1000)).toBe(MAX_THREAD_QUALITY);
    expect(MAX_THREAD_QUALITY % 6).toBe(0);
    expect(normalizeThreadQuality(undefined)).toBe(DEFAULT_THREAD_QUALITY);
    expect(normalizeThreadQuality(undefined, 156.5)).toBe(288);
    expect(crestColumns(thread("rod", 156.5, 2.5, 10.5, { threadQuality: 48 }), 156.5 / 2)).toBe(48);
    expect(crestColumns(thread("rod", 20, 2.5, 10, { threadQuality: 300 }), 10)).toBe(300);
  });

  it("still lowers the columns of a very tall thread to keep the mesh in bounds", () => {
    const tall = crestColumns(thread("rod", 160, 0.5, 100), 80);
    expect(tall % 6).toBe(0);
    expect(tall).toBeLessThan(automaticThreadQuality(160));
    expect(tall).toBeGreaterThanOrEqual(12);
  });

  it("makes a 300 mm and a 500 mm thread as round and exactly as wide as asked", () => {
    for (const diameter of [300, 500]) {
      const geometry = thread("rod", diameter, 3, 6);
      const settings = threadSettings({ threadRole: "rod", threadDiameter: diameter, threadPitch: 3 });
      expect(sagitta(diameter / 2, settings.quality)).toBeLessThanOrEqual(ROUND_DEVIATION_TOLERANCE + 1e-12);
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      const wide = threadNaturalFootprint({ ...settings, chamfer: 0, chamferLow: 0 }).width;
      expect(box.max.x - box.min.x).toBeCloseTo(wide, 2);
      expect(box.max.z - box.min.z).toBeCloseTo(wide, 2);
    }
  });

  it("follows the size on a thread saved without a Quality, and a set Quality stays set", async () => {
    const asset = toolbarShapeAssets.find((entry) => entry.kind === "thread")!;
    const made = makeShapeFromAsset(asset, { x: 0, z: 0 });
    // As my-mod saved one before upstream's mark (threadQualityAuto): no Quality at all.
    const { threadQuality: _quality, threadQualityAuto: _mark, ...unset } = made;
    const fresh = unset as WorkplaneShape;
    expect(threadSettings(fresh).quality).toBe(automaticThreadQuality(fresh.threadDiameter!));
    const saved48 = canonicalizeShape({ ...fresh, threadQuality: 48 });
    expect(saved48.threadQuality).toBe(48);
    // A shape default of its own still reaches a new thread.
    expect(makeShapeFromAsset(asset, { x: 0, z: 0 }, { threadQuality: 60 }).threadQuality).toBe(60);

    // Pulled twice as wide: an unset Quality follows the new diameter, a set one stays.
    const pulled = (shape: WorkplaneShape) => threadFootprintPatch({ ...shape, width: shape.width * 2, depth: shape.depth * 2 });
    expect(pulled(fresh).threadQualityAuto).toBe(true);
    expect(threadSettings(pulled(fresh)).quality).toBe(automaticThreadQuality(pulled(fresh).threadDiameter!));
    expect(pulled(saved48).threadQuality).toBe(48);

    const fine = { ...fresh, id: "fine", threadQuality: 300 };
    const shapes = [fresh, saved48 as WorkplaneShape, fine].map((shape, index) => ({ ...shape, id: `thread-${index}` }));
    const bytes = await exportLylProject({
      projectId: "project-thread-quality",
      projectName: "Threads",
      createdAt: 1_700_000_000_000,
      modifiedAt: 1_700_000_100_000,
      shapes,
      history: [editorHistoryEntry(shapes, [])],
      historyIndex: 0,
      assets: [],
      workspace: DEFAULT_WORKPLANE_WORKSPACE,
      snapGrid: DEFAULT_SNAP_GRID,
      placementElevation: 0,
    });
    const restored = await importLylProject(bytes);
    expect(restored.shapes.map((shape) => threadSettings(shape).quality)).toEqual([automaticThreadQuality(fresh.threadDiameter!), 48, 300]);
    expect(restored.shapes[0].threadQualityAuto ?? restored.shapes[0].threadQuality === undefined).toBe(true);
  });
});
