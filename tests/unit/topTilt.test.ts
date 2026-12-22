// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShapeInspector } from "@/components/workplane/ShapeInspector";
import { meshForShape } from "@/lib/editorMeshCore";
import { DEFAULT_WORKPLANE_WORKSPACE } from "@/lib/workplaneSettings";
import { canonicalizeShape, EXTRUDE_TILT_MAX, shapeExtrudeDeformPatch, shapeHasExtrudeDeform, shapeTiltLift } from "@/lib/workplaneShapes";
import type { WorkplaneShape } from "@/types/layerling";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
if (!HTMLElement.prototype.scrollTo) HTMLElement.prototype.scrollTo = () => {};

function shapeOf(kind: WorkplaneShape["kind"], overrides: Partial<WorkplaneShape> = {}): WorkplaneShape {
  return canonicalizeShape({ id: `t-${kind}`, kind, name: kind, color: "#3b82f6", width: 100, depth: 100, height: 50, x: 0, z: 0, elevation: 0, rotation: 0, ...overrides } as WorkplaneShape);
}

const tan = (degrees: number) => Math.tan((degrees * Math.PI) / 180);

describe("top tilt (Adrian, 2026-12-21)", () => {
  it("lifts nothing at the bottom and the full tilt at the top", () => {
    const box = shapeOf("box", { extrudeTopTiltZ: 10, extrudeTopTiltX: 20 });
    expect(shapeHasExtrudeDeform(box)).toBe(true);
    expect(shapeTiltLift(box, 0, 50, 40)).toBeCloseTo(0, 12);
    expect(shapeTiltLift(box, 1, 50, 0)).toBeCloseTo(50 * tan(10), 9);
    // About X it goes the way rotationX turns: the front (+z) goes down.
    expect(shapeTiltLift(box, 1, 0, 40)).toBeCloseTo(-40 * tan(20), 9);
    expect(shapeTiltLift(box, 0.5, 50, 0)).toBeCloseTo(25 * tan(10), 9);
  });

  it("tilts a cone's top rim onto a plane, keeps its outline from above and leaves its bottom flat", () => {
    const cone = shapeOf("cone", { baseRadius: 50, topRadius: 25, extrudeTopTiltZ: 15 });
    const mesh = meshForShape(cone);
    const bottom = mesh.vertices.filter(([, y]) => Math.abs(y) < 1e-6);
    expect(bottom.length).toBeGreaterThan(10);
    const rim = mesh.vertices.filter(([x, , z]) => Math.abs(Math.hypot(x, z) - 25) < 1e-3);
    expect(rim.length).toBeGreaterThan(10);
    for (const [x, y] of rim) expect(y).toBeCloseTo(50 + x * tan(15), 6);
    // Nothing goes below the plate.
    expect(Math.min(...mesh.vertices.map(([, y]) => y))).toBeCloseTo(0, 6);
  });

  it("keeps every level's outline seen from above, so a wall keeps its width across", () => {
    const tube = shapeOf("cone", { baseRadius: 50, topRadius: 25 });
    const tilted = shapeOf("cone", { baseRadius: 50, topRadius: 25, extrudeTopTiltX: 25, extrudeTopTiltZ: -10 });
    const across = (shape: WorkplaneShape) => new Set(meshForShape(shape).vertices.map(([x, , z]) => Math.round(Math.hypot(x, z) * 1000) / 1000));
    // The tilted body's points lie on the same circles across as the straight one, cut into more levels.
    const straight = across(tube);
    const radii = [...across(tilted)];
    expect(radii.every((radius) => radius >= 25 - 1e-3 && radius <= 50 + 1e-3 || radius < 1e-3)).toBe(true);
    expect(straight.has(50) && straight.has(25)).toBe(true);
  });

  it("tilts the bottom the other way up: the full tilt at the bottom, nothing at the top (2026-12-22)", () => {
    const box = shapeOf("box", { extrudeBottomTiltZ: 10 });
    expect(shapeTiltLift(box, 0, 50, 0)).toBeCloseTo(50 * tan(10), 9);
    expect(shapeTiltLift(box, 1, 50, 0)).toBeCloseTo(0, 12);
    const cone = shapeOf("cone", { baseRadius: 50, topRadius: 25, extrudeBottomTiltX: 12 });
    const mesh = meshForShape(cone);
    const rim = mesh.vertices.filter(([x, , z]) => Math.abs(Math.hypot(x, z) - 50) < 1e-3);
    expect(rim.length).toBeGreaterThan(10);
    // About its middle: the front (+z) goes down, below where the bottom was.
    for (const [, y, z] of rim) expect(y).toBeCloseTo(-z * tan(12), 6);
    expect(Math.min(...mesh.vertices.map(([, y]) => y))).toBeLessThan(-5);
    const top = mesh.vertices.filter(([x, , z]) => Math.abs(Math.hypot(x, z) - 25) < 1e-3);
    for (const [, y] of top) expect(y).toBeCloseTo(50, 6);
  });

  it("is clamped for MCP as on the card", () => {
    const box = shapeOf("box");
    expect(shapeExtrudeDeformPatch(box, { tiltX: 90, tiltZ: -75, bottomTiltX: 70 })).toEqual({ extrudeTopTiltX: EXTRUDE_TILT_MAX, extrudeTopTiltZ: -EXTRUDE_TILT_MAX, extrudeBottomTiltX: EXTRUDE_TILT_MAX });
  });
});

let root: Root | null = null;
let host: HTMLElement | null = null;
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe("the Twist & Lean card", () => {
  it("offers the two tilts in degrees, 0 in the middle", () => {
    const cone = shapeOf("cone", { baseRadius: 50, topRadius: 25 });
    const onUpdate = vi.fn();
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root!.render(createElement(ShapeInspector, { shape: cone, snap: 1, snapOpen: false, workspace: DEFAULT_WORKPLANE_WORKSPACE, onUpdate, onSnapChange: vi.fn(), onSnapOpenChange: vi.fn() }));
    });
    const header = host.querySelector<HTMLButtonElement>(`button[aria-controls="twist-${cone.id}"]`)!;
    if (header.getAttribute("aria-expanded") !== "true") act(() => header.click());
    for (const id of ["extrudeTopTiltX", "extrudeTopTiltZ", "extrudeBottomTiltX", "extrudeBottomTiltZ"]) {
      const row = host.querySelector<HTMLLabelElement>(`label.range-property[data-property="${id}"]`)!;
      expect(row).not.toBeNull();
      const range = row.querySelector<HTMLInputElement>('input[type="range"]')!;
      expect(Number(range.min)).toBe(-EXTRUDE_TILT_MAX);
      expect(Number(range.max)).toBe(EXTRUDE_TILT_MAX);
      expect(Number(row.querySelector<HTMLInputElement>('input[type="text"]')!.value)).toBe(0);
    }
  });
});
