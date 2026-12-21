import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { syncPlateUnderside } from "@/components/workplane/viewportScene";

/** A plate as rebuildWorkplane makes it: a flat fill turned to lie down, its writing, and its grid lines. */
function plateLayer(turn?: THREE.Euler) {
  const layer = new THREE.Group();
  const plate = new THREE.Group();
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial());
  fill.name = "WorkplaneBase";
  fill.rotation.x = -Math.PI / 2;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial());
  label.name = "WorkplaneLabel";
  const grid = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial());
  grid.name = "WorkplaneGrid";
  plate.add(fill, label, grid);
  if (turn) plate.rotation.copy(turn);
  layer.add(plate);
  layer.updateMatrixWorld(true);
  return { layer, fill, label, grid };
}

describe("the plate seen from below (Adrian, 2026-12-21)", () => {
  it("keeps only its grid lines below and everything above", () => {
    const { layer, fill, label, grid } = plateLayer();
    expect(syncPlateUnderside(layer, new THREE.Vector3(0, -50, 30))).toBe(true);
    expect(fill.visible).toBe(false);
    expect(label.visible).toBe(false);
    expect(grid.visible).toBe(true);
    // Nothing to change while the camera stays below.
    expect(syncPlateUnderside(layer, new THREE.Vector3(10, -5, 0))).toBe(false);
    expect(syncPlateUnderside(layer, new THREE.Vector3(0, 50, 30))).toBe(true);
    expect(fill.visible).toBe(true);
    expect(label.visible).toBe(true);
  });

  it("judges a workplane standing on a side face by its own side", () => {
    // Turned to stand up, facing +x: "below" is now the -x side.
    const { layer, fill } = plateLayer(new THREE.Euler(0, 0, -Math.PI / 2));
    syncPlateUnderside(layer, new THREE.Vector3(40, 5, 0));
    expect(fill.visible).toBe(true);
    syncPlateUnderside(layer, new THREE.Vector3(-40, 5, 0));
    expect(fill.visible).toBe(false);
  });
});
