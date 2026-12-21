# PLAN_LYL_08: tilt a body's top, and a taper that starts at zero

**Status (2026-12-21):** **planned, not built.** Waiting on Adrian: go-ahead, and the taper unit (percent
recommended). Nothing on a branch yet.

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

## Evidence (2026-12-21, Adrian's `Light Shade v2.lyl`)

- Hole cone: width 167.7, taperBottom 187.79, taperTop 171.70 -> bottom drawn at 187.79 whatever Bottom Radius says;
  top = 2 x topRadius x 171.70 / width, so a smaller bottom radius made the top bigger.
- Outer cone: 190.17 x 208 with a taper that cancels out (draws round, 208 -> 95.1).

## Open

- Adrian: go-ahead; percent or millimetres for the taper.
- Build order once approved: B first (it fixes his design's confusion), then A. Each on its own branch from `main`,
  merged into `my-mod`, tested on the build box, then the server.
- Upstream PRs: only if Adrian wants them (Part B changes upstream's Taper card for every shape).
