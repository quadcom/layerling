import type { WorkplaneShape } from "@/types/layerling";

/**
 * A body as the X-ray view draws it (Adrian, 2026-12-21): see-through, so what lies inside or behind shows - a thread
 * in its nut - and a group with each part in its own colour, so its parts can be told apart without opening it. Holes
 * and hidden bodies stay as they are. Only the view: the design is not changed.
 */
export function xrayLook(shape: WorkplaneShape): WorkplaneShape {
  if (shape.hole || shape.hidden) return shape;
  return shape.groupedShapes?.length ? { ...shape, transparent: true, multicolor: true } : { ...shape, transparent: true };
}
