// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShapeInspector } from "@/components/workplane/ShapeInspector";
import { DEFAULT_WORKPLANE_WORKSPACE } from "@/lib/workplaneSettings";
import {
  canonicalizeShape,
  coneMadeRoundPatch,
  coneNeedsMakingRound,
  coneSeenDiameters,
  patchKeepingConeRound,
  patchKeepingTaper,
  shapeHasTaper,
  shapeTaperDimensions,
} from "@/lib/workplaneShapes";
import type { WorkplaneShape } from "@/types/layerling";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
if (!HTMLElement.prototype.scrollTo) HTMLElement.prototype.scrollTo = () => {};

let root: Root | null = null;
let host: HTMLElement | null = null;
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

function shapeOf(kind: WorkplaneShape["kind"], overrides: Partial<WorkplaneShape> = {}): WorkplaneShape {
  return { id: `t-${kind}`, kind, name: kind, color: "#3b82f6", width: 40, depth: 40, height: 40, x: 0, z: 0, elevation: 0, rotation: 0, ...overrides };
}

/** A body after a change, as the editor makes it: the two rules, then the tidy-up. */
function changed(shape: WorkplaneShape, patch: Partial<WorkplaneShape>) {
  return canonicalizeShape({ ...shape, ...patchKeepingTaper(shape, patchKeepingConeRound(shape, patch)) } as WorkplaneShape);
}

/** The hole cone of Adrian's Light Shade (2026-12-21): round, but with a taper of its own stored in millimetres. */
const lightShadeHole = shapeOf("cone", {
  width: 167.7,
  depth: 167.7,
  height: 69.33,
  baseRadius: 83.85,
  topRadius: 42.41,
  hole: true,
  taperBottomWidth: 187.79,
  taperBottomDepth: 187.79,
  taperTopWidth: 171.7,
  taperTopDepth: 171.7,
});

describe("a size change keeps the taper (Adrian, 2026-12-21)", () => {
  it("lets no taper appear when the stored taper sizes only copied the body", () => {
    const box = shapeOf("box", { taperTopWidth: 40, taperTopDepth: 40, taperBottomWidth: 40, taperBottomDepth: 40 });
    expect(shapeHasTaper(box)).toBe(false);
    const wider = changed(box, { width: 60, size: 60 });
    expect(shapeHasTaper(wider)).toBe(false);
    expect(wider.taperTopWidth).toBeUndefined();
  });

  it("keeps a real taper's share of the body", () => {
    const box = shapeOf("box", { taperTopWidth: 30, taperTopDepth: 40, taperBottomWidth: 40, taperBottomDepth: 40 });
    const wider = changed(box, { width: 80, size: 80 });
    const taper = shapeTaperDimensions(wider);
    expect(taper.topWidth).toBeCloseTo(60, 6);
    expect(taper.bottomWidth).toBeCloseTo(80, 6);
    expect(taper.topDepth).toBeCloseTo(40, 6);
  });

  it("passes a change of the taper itself on as it is", () => {
    const box = shapeOf("box", { taperTopWidth: 30 });
    const patch = { width: 80, taperTopWidth: 20 };
    expect(patchKeepingTaper(box, patch)).toBe(patch);
  });

  it("moves a tapered cone's bottom, not its top, when its bottom radius changes", () => {
    const before = coneSeenDiameters(lightShadeHole);
    const after = coneSeenDiameters(changed(lightShadeHole, { baseRadius: 80, width: 160, depth: 160, size: 160 }));
    expect(after.bottomX).toBeLessThan(before.bottomX - 5);
    expect(after.topX).toBeCloseTo(before.topX, 6);
  });
});

describe("a round cone stays round", () => {
  it("takes a width alone both ways, its bottom radius along", () => {
    const cone = shapeOf("cone", { baseRadius: 20, topRadius: 5 });
    const wider = changed(cone, { width: 60, size: 60 });
    expect(wider.width).toBe(60);
    expect(wider.depth).toBe(60);
    expect(wider.baseRadius).toBe(30);
    expect(wider.topRadius).toBe(5);
  });

  it("leaves an oval cone from an older design to each direction", () => {
    const oval = shapeOf("cone", { width: 160, depth: 175, baseRadius: 80, topRadius: 40 });
    expect(patchKeepingConeRound(oval, { width: 170 })).toEqual({ width: 170 });
  });
});

describe("Make round", () => {
  it("keeps what is seen of Adrian's hole cone and clears the taper", () => {
    expect(coneNeedsMakingRound(lightShadeHole)).toBe(true);
    const seen = coneSeenDiameters(lightShadeHole);
    expect(seen.bottomX).toBeCloseTo(187.79, 2);
    expect(seen.topX).toBeCloseTo((2 * 42.41 * 171.7) / 167.7, 6);
    const round = canonicalizeShape({ ...lightShadeHole, ...coneMadeRoundPatch(lightShadeHole) } as WorkplaneShape);
    expect(coneNeedsMakingRound(round)).toBe(false);
    expect(shapeHasTaper(round)).toBe(false);
    expect(round.width).toBeCloseTo(187.79, 2);
    expect(round.depth).toBeCloseTo(187.79, 2);
    expect(coneSeenDiameters(round).topX).toBeCloseTo(seen.topX, 6);
  });

  it("averages an oval's two ways", () => {
    const oval = shapeOf("cone", { width: 160, depth: 176, baseRadius: 80, topRadius: 40 });
    const round = canonicalizeShape({ ...oval, ...coneMadeRoundPatch(oval) } as WorkplaneShape);
    expect(round.width).toBeCloseTo(168, 6);
    expect(round.depth).toBeCloseTo(168, 6);
  });
});

function renderInspector(shape: WorkplaneShape, onUpdate = vi.fn()) {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root!.render(createElement(ShapeInspector, { shape, snap: 1, snapOpen: false, workspace: DEFAULT_WORKPLANE_WORKSPACE, onUpdate, onSnapChange: vi.fn(), onSnapOpenChange: vi.fn() }));
  });
  return { container: host, onUpdate };
}

const row = (container: HTMLElement, id: string) => container.querySelector<HTMLLabelElement>(`label.range-property[data-property="${id}"]`);

function commitText(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => input.focus());
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  act(() => input.blur());
}

/** The card remembers whether it is open: open it only when it is closed. */
function openTaperCard(container: HTMLElement, id: string) {
  const header = container.querySelector<HTMLButtonElement>(`button[aria-controls="taper-${id}"]`)!;
  if (header.getAttribute("aria-expanded") !== "true") act(() => header.click());
}

describe("the panel", () => {
  it("shows a cone its radii and height only", () => {
    const { container } = renderInspector(shapeOf("cone", { baseRadius: 20, topRadius: 5 }));
    expect(row(container, "baseRadius")).not.toBeNull();
    expect(row(container, "topRadius")).not.toBeNull();
    expect(row(container, "height")).not.toBeNull();
    expect(row(container, "width")).toBeNull();
    expect(row(container, "length")).toBeNull();
    expect(container.querySelector('[data-testid="cone-make-round"]')).toBeNull();
  });

  it("offers Make round on a cone that needs it", () => {
    const { container, onUpdate } = renderInspector(lightShadeHole);
    const button = container.querySelector<HTMLButtonElement>('[data-testid="cone-make-round"]');
    expect(button).not.toBeNull();
    act(() => button!.click());
    expect(onUpdate.mock.calls[0][0]).toEqual(coneMadeRoundPatch(lightShadeHole));
  });

  it("shows the taper in percent, 0 with none, and sets it from a percentage", () => {
    const box = shapeOf("box", { width: 50 });
    const { container, onUpdate } = renderInspector(box);
    openTaperCard(container, box.id);
    const top = row(container, "taperTopWidth")!;
    expect(top).not.toBeNull();
    const text = top.querySelector<HTMLInputElement>('input[type="text"]')!;
    expect(Number(text.value)).toBe(0);
    expect(Number(top.querySelector<HTMLInputElement>('input[type="range"]')!.min)).toBeLessThan(0);
    commitText(text, "-20");
    expect(onUpdate.mock.calls.at(-1)![0].taperTopWidth).toBeCloseTo(40, 6);
  });

  it("clears every stored taper size when the taper is set back to 0", () => {
    const box = shapeOf("box", { width: 50, depth: 50, taperTopWidth: 40, taperTopDepth: 50, taperBottomWidth: 50, taperBottomDepth: 50 });
    const { container, onUpdate } = renderInspector(box);
    openTaperCard(container, box.id);
    commitText(row(container, "taperTopWidth")!.querySelector<HTMLInputElement>('input[type="text"]')!, "0");
    const patch = onUpdate.mock.calls.at(-1)![0];
    expect("taperTopWidth" in patch && patch.taperTopWidth === undefined).toBe(true);
    expect("taperBottomDepth" in patch && patch.taperBottomDepth === undefined).toBe(true);
  });
});
