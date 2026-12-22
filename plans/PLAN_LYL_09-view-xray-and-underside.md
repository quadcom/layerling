# PLAN_LYL_09: X-ray view and a plate that fades from below

**Status (2026-12-21):** **built and tested, merged into `my-mod` (`5dbd6d510`), pushed, **on the server** (`80abe6bd1`).** Full suite on
the merged `my-mod`: 14,887 passed, 1 failed (`ag28FindingsC`: a custom key could take Alt+Z) - fixed on `xray-view`
(`9f1d38982`, Alt+Z added to `LISTED_ONLY_KEYS`) and rechecked with typecheck. Not yet tried by Adrian. No PRs. Adrian (2026-12-21): "all three" - to "Should I build all three
view items now (this section fix, the plate fading from below, and the X-ray toggle)?". One branch each from `main`
(`section-switch`, `plate-underside`, `xray-view`), merged into `my-mod`.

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

## Progress (2026-12-21)

- `section-switch` (`eb013499a`): `toggleSectionView` no longer turns the cut off; the button only shows/hides the
  panel, the panel's Active switch turns the cut off, the button stays lit while it is on. The open panel itself
  covers nothing beyond its 285 px box (`.section-tool-popover`); no headless check was made.
- `plate-underside` (`cae686964`): `syncPlateUnderside` (viewportScene.ts), called each drawn frame after the camera
  moves: a plate's fill (`WorkplaneBase*`) and writing (`WorkplaneLabel`, `WorkplanePrinterLabel`) hide while the
  camera is on its underside, judged per plate by its own normal; grid lines, axis arrows stay. Test
  `plateUnderside.test.ts`.
- `xray-view` (`7c56eb43f`): `xrayLook` (lib/xrayView.ts) applied to the viewport's shapes in LayerlingEditor:
  every solid `transparent`, every group also `multicolor`; holes and hidden bodies untouched; never saved. Alt+Z
  (Blender's key; X alone locks a drag to an axis) and a glasses button after the section button in the view bar
  (`VIEW_BAR_BUTTONS` id `xray`, can be taken out of the bar). Texts `camera.xray`, `camera.xrayHint` in 27
  languages. Test `xrayView.test.ts`.
- Defaults chosen: X-ray uses the existing see-through strength (`TRANSPARENT_SOLID_OPACITY`); the plate's fill and
  writing hide fully from below.

- 2026-12-22: upstream 1.211.0 has its own answer, #2962 "Workplane opacity seen from below is adjustable" (a
  setting; 0 hides the fill). Taken in `my-mod` instead of our `plate-underside` (its code and test removed there);
  the branch stays only as a record, no PR.

- 2026-12-22, **section view, View mode drifts while orbiting.** Adrian: "As you orbit the view using the 'View'
  mode, the Position coarse setting slider moves which eventually breaks the display ... This happens whether using
  the mouse to orbit or NDOF." Cause (upstream code, #644/#2118): the view cut's frame origin was
  `controls.target`, the orbit pivot. Zooming to the pointer and the 3D mouse move that pivot, so the cut then
  swung round a far-off point and left the design. The slider range (`getSectionBounds` along the view direction)
  was also recomputed per frame, so the knob slid under a fixed position. Fix, branch `section-view-steady`
  (`603deebb3`, from `main`), merged into `my-mod` (`aed7acd9e`): the frame origin is `sectionDesignMiddle` (middle
  of the shown design), and `sectionBoundsFor` gives the view cut a steady range (`sectionViewBounds`: the ball round
  that middle holding every shown shape). All other call sites use `sectionBoundsFor`. Test
  `sectionViewSteady.test.ts`. Tried by Adrian on the server: "Bloody Brilliant!". Upstream PR **henmedia/layerling#2973** (Adrian: "I think we can push this as a pr as well"), opened 2026-12-22 with the Move with camera and depth keys below; code comments carry no names (`ccb4b3899`). Keep the branch until it closes.
  Full suite on merged `my-mod` (`aed7acd9e`): 2,308 files passed, typecheck clean.
- 2026-12-22, **Move with the camera + depth keys.** Adrian described Blender's way (cut at a fixed distance from
  the camera, zooming in cuts deeper), I recommended keeping the design-held cut as default and offering Blender's as
  a switch; Adrian: "yes, add the Move with camera switch. Can we add a keyboard shortcut to adjust the depth perhaps
  with a scrollwheel move, or tap keys to cut deeper/shorter?" Built on `section-view-steady` (`1503fe628`), merged
  into `my-mod` (`e3a323dc2`):
  - `SectionPlaneSettings.moveWithCamera`: the view frame's origin is the camera position; `follow()` keeps the
    offset through zoom and pan too. Switching converts the offset so the cut does not jump
    (`handleSectionMoveWithCamera`). Checkbox under "Turn with the view", disabled while the view is held.
    `sectionBoundsFor` starts the range at 0 (not behind the camera). MCP `moveWithCamera`.
  - `[` / `]` move the cut 1 mm back / deeper while the cut is on (panel open or not), Shift (`{` `}`) 10 mm;
    Alt + wheel over the view, wheel up = deeper, Shift+Alt 10 mm. `sectionOffsetStepped`, `SECTION_DEPTH_STEP_MM`.
    The paint brush keeps `[ ]` while it is out. Shortcuts list group `camera.sectionView` / `shortcuts.sectionDepth`.
  - Texts `camera.sectionMoveWithCamera(Hint)`, `shortcuts.sectionDepth` in 27 languages.
  - Defaults chosen (Adrian can change): 1 mm step, 10 mm with Shift; Move with camera off at the start.
  - Full suite on merged `my-mod` (`e3a323dc2`): 2,308 files passed, typecheck clean.

## Open

- Answered (Adrian, 2026-12-21): "turning on split view [the section view] shows the split but the split control UI
  blocks any other actions from happening. Turning it off closes the display but also disables the tool."
  Code: the camera-bar button opens the panel and turns the cut on; pressed again it closes the panel AND turns the
  cut off (`toggleSectionView`, #1101). The panel's X and Esc only hide the panel and keep the cut. Told Adrian.
  Decided (Adrian, 2026-12-21): "the tool control panel should have an on/off toggle so that you can click the tool
  off on the tool palette" - the panel's own switch turns the cut on and off; the tool palette (view-bar) button
  only opens and closes the panel. Fix idea: the button only shows/hides the panel; the panel's Active switch alone turns the cut off; the button
  stays lit while the cut is on. Still to find: what the open panel blocks (nothing in the click code refuses edits;
  check in headless Chromium whether the panel covers the view or Measure catches clicks).

- Defaults chosen while building (Adrian can change): see Progress.
