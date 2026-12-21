# PLAN_LYL_09: X-ray view and a plate that fades from below

**Status (2026-12-21):** **requested, not planned in detail, not built.** Adrian asked while PLAN_LYL_08 was being
built. Next after PLAN_LYL_08, unless he says otherwise.

## Adrian's words (2026-12-21)

1. "When orbiting underneath the groundplane, I'd like the majority of it to disappear, just keep grid lines."
2. "Some kind of xray view I can toggle rather than having to open a group. I'd still like to be able to
   differentiate between the separate objects. I want to be able to see the threads and how they mesh together
   easier."

3. (Same day, after trying the section view) "When active, you can't do anything else. I'd like to keep section view
   and be able to tweak parts still."

## What exists today (checked in the code, 2026-12-21)

- **Hide workplane** button in the camera bar (`camera.hideWorkplane`): hides the plate by hand, grid included.
- **See-through** for the selection, key **T** (`shortcuts.transparent`, `inspector.transparent`): it is stored on
  the bodies (a design change), one selection at a time, and does not reach inside a closed group.
- **Split** has a view-only see-through (`split.seeThrough`), only while splitting.
- **Section view** (`layerling_set_section_view`, `sectionCutFace`): cuts the whole view on a plane; the best way to
  look at two threads meeting. Worth pointing Adrian at while X-ray is built.

## Ideas to work out

- Underside: when the camera is below the plate, fade the plate's fill (and its shadow catcher) and keep the grid
  lines, without a button. Above the plate nothing changes.
- X-ray: one view-only toggle (camera bar button + a key) that draws every body see-through, groups included, each
  in its own colour with its edges drawn solid, so parts stay apart and hidden faces (threads inside a nut) show.
  Not saved in the design; not the same as T.

- Section view + editing: a first read of `WorkplaneViewport.tsx` found no rule that refuses edits while the cut is on
  (the cut is `sectionSettings.enabled`; its panel is `sectionViewOpen`; Esc leaves it, `shortcuts.leaveMode`). Needs
  Adrian's exact steps, or a headless-Chromium check, to see what blocks him: clicking a body, a handle, or the panel.

## Open

- Adrian: what exactly stops working with the section view on (selecting a part, dragging it, the side panel)?

- Adrian: confirm the two ideas above before building (key for X-ray; how faint).
