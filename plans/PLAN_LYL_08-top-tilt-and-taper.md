# PLAN_LYL_08: tilt a body's top, and a taper that starts at zero

**Status (2026-12-21):** **built and tested, merged into `my-mod` (`06a4d75d6`), pushed, **on the server** since `d69abfe1c`.** Branches
`taper-zero` (`a6cebb4b3`, Part B) and `top-tilt` (`4211b25e5`, Part A), each from `main` 1.210.0, full suite green
on each (14,850 and 14,836 tests). Merged `my-mod`: typecheck + 11 nearest test files (81 tests) green. Not yet
tried by Adrian in his design. No upstream PRs. Adrian (2026-12-21): "build both parts, yes" - to the question
"Should I build both parts, with the taper in percent?", so the taper unit is **percent**.

**Why:** Adrian's Light Shade (a hollow cone screwed onto a threaded base, 208 mm across, 83 mm tall) needs its top
rim tilted and maybe shifted, with the wall keeping its thickness. Today he exports to Blender for that. While
working on it, the cone's overlapping size fields hid an oval and a phantom taper in his design.

## Part A: Top Tilt (the original request)

- Two new settings on the **Twist & Lean** card: **Top Tilt, front/back** and **Top Tilt, left/right**, in degrees,
  centre-zero. The top face tilts about its own middle; every point's height is scaled by where it sits across, so
  each horizontal slice keeps its shape and the wall keeps its thickness side to side (like Blender rotating the top
  loop with the rest following).
- Works on any body that has Twist & Lean today, meshes and joined groups included, so the finished shade can be
  tilted as one piece.
- Works with **keep-shape zones**: a cylinder zone over the threaded band keeps the thread round and upright, so it
  still meets the base.
- Already there and stays: Width/Length Offset on the same card shifts the top sideways.
- Note: the true wall thickness, measured square to a leaning side, gets thinner where a side leans more. Same as any
  shear; say so in the field's hint.

## Part C: Bottom Tilt (asked 2026-12-21, after Part A was on the server)

- Adrian: "The Top Tilt should have a corresponding bottom tilt. It only makes sense."
- Idea: **Bottom Tilt, front/back** and **left/right** on the same card, the mirror of Top Tilt: lift = (1 - t) x the
  tilt, so the top stays as it is and the bottom face slants; each level keeps its outline from above.
- Adrian chose (2026-12-22) **B: it turns about its middle**, like Top Tilt; half of the bottom dips below where it
  was and he lifts the part himself (not option A, resting on its low point). Same answer is the go-ahead.
- Status: **built** on `top-tilt` (`fd9ade81e`): fields `extrudeBottomTiltX/Z`, `shapeTiltLift` = t x top + (1 - t) x
  bottom (renamed from shapeTopTiltLift; `shapeHasTilt`), card rows + 3 texts in 27 languages, MCP schema. Tilt tests
  + nearest files (39) and typecheck green on the box. Merged into `my-mod` (`1215c74d2`), deploying.

## Part B: shape fields that don't overlap (Adrian's rule, see memory `fewer-overlapping-fields`)

- **Cone:** only Top Radius, Bottom Radius, Height. No Width/Length fields. A size typed on the on-object X or Y
  label sets the bottom diameter both ways (stays round).
- **Taper card, every shape:** shows the change from the shape, not absolute sizes; 0 = no taper; sliders
  centre-zero (negative narrows, positive widens). Unit: percent recommended (keeps its meaning when resized) -
  Adrian to choose.
- **No phantom taper:** resizing a body (fields, radii, labels, handles) keeps its taper as it was. Root cause found:
  `taperTop/BottomWidth/Depth` are stored absolute and only `widthPatch`/`depthPatch` on an already tapered body
  scale them; `setBaseRadius`, the untapered branch of `widthPatch`, and the label path leave them behind, so the
  next size change turns them into a taper (`shapeTaperScaleAt` = taper size / body size).
- **Saved files:** keep the stored fields so files still open in upstream Layerling; an existing taper shows as its
  real number in the card.
- Cones already oval or tapered: one **Make round** button (keeps the bottom and top seen on screen).

## Progress (2026-12-21)

- Part B on branch `taper-zero` (worktree `.claude/worktrees/taper`, box project `layerling`): `patchKeepingTaper` and
  `patchKeepingConeRound` in `workplaneShapes.ts`, applied in `shapeWithInspectorPatch` (LayerlingEditor), so every
  panel field, label, handle and MCP change goes through them; cone panel = Top Radius, Bottom Radius, Height (+ Make
  round button on oval/tapered cones, `coneMadeRoundPatch`); Taper card in percent (ids `taperTop/BottomWidth/Length`,
  centre-zero, -95..95, typed up to 900; all back to 0 clears the stored sizes). 3 new texts in 27 languages; labels
  reuse `prop.topWidth` etc. + " (%)". New tests `tests/unit/taperStartsAtZero.test.ts` (12) pass; typecheck OK.
  Full suite: 14,850 passed.
- Part A on branch `top-tilt` (worktree `.claude/worktrees/tilt`, box project `layerling-thread`): fields
  `extrudeTopTiltX/Z` (degrees, +-60, the sense of rotationX/Z), `shapeTopTiltLift` + `shapeDeformMinBands` (16 bands)
  in `workplaneShapes.ts`, applied in `extrudeDeformOf`/`transformMesh` (editorMeshCore), the viewport's single-body
  and grouped deform (viewportShapeObjects), the imported-mesh frame (ViewportOverlays) and the print-bed corners
  (printBed); counts as twist/lean everywhere (`shapeHasExtrudeDeform`), so exact CAD falls back to the mesh and
  keep-shape zones work (they use `extrudeDeformOf`). MCP: `layerling-mcp-tools.mjs` + settings keys. Card rows reuse
  `prop.loftTiltX/Z` + " (°)", 1 new hint text in 27 languages. Tests `tests/unit/topTilt.test.ts` (5) pass;
  typecheck OK. Full suite: 14,836 passed.
- Known limit: the selection frame is the body's box; a tilted top's high side reaches above it (as a lean reaches
  past it sideways).

## Evidence (2026-12-21, Adrian's `Light Shade v2.lyl`)

- Hole cone: width 167.7, taperBottom 187.79, taperTop 171.70 -> bottom drawn at 187.79 whatever Bottom Radius says;
  top = 2 x topRadius x 171.70 / width, so a smaller bottom radius made the top bigger.
- Outer cone: 190.17 x 208 with a taper that cancels out (draws round, 208 -> 95.1).

## Open

- Adrian to try: Make round on both Light Shade cones, then Top Tilt with a keep-shape zone over the thread.
- Upstream PRs: only if Adrian wants them (Part B changes upstream's Taper card for every shape).
