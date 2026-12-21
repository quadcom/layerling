import { describe, expect, it } from "vitest";
import { xrayLook } from "@/lib/xrayView";
import { VIEW_BAR_BUTTONS } from "@/lib/viewBarHidden";
import { MESSAGES_EN } from "@/lib/messages.en";
import type { WorkplaneShape } from "@/types/layerling";

const body = (overrides: Partial<WorkplaneShape> = {}): WorkplaneShape =>
  ({ id: "b", kind: "box", name: "Box", color: "#3b82f6", width: 10, depth: 10, height: 10, x: 0, z: 0, elevation: 0, rotation: 0, ...overrides }) as WorkplaneShape;

describe("X-ray view (Adrian, 2026-12-21)", () => {
  it("draws a body see-through and leaves the body it was given alone", () => {
    const solid = body();
    const drawn = xrayLook(solid);
    expect(drawn.transparent).toBe(true);
    expect(solid.transparent).toBeUndefined();
  });

  it("shows a group's parts each in its own colour", () => {
    const group = body({ kind: "mesh", groupedShapes: [body({ id: "a" }), body({ id: "c", color: "#ff0000" })] });
    const drawn = xrayLook(group);
    expect(drawn.transparent).toBe(true);
    expect(drawn.multicolor).toBe(true);
  });

  it("leaves holes and hidden bodies as they are", () => {
    const hole = body({ hole: true });
    const hidden = body({ hidden: true });
    expect(xrayLook(hole)).toBe(hole);
    expect(xrayLook(hidden)).toBe(hidden);
  });

  it("has a button in the view bar that can be taken out like the others", () => {
    const button = VIEW_BAR_BUTTONS.find((entry) => entry.id === "xray");
    expect(button?.label).toBe("camera.xray");
    expect(MESSAGES_EN["camera.xray"]).toBeTruthy();
  });
});
