# Pull request texts for PLAN_LYL_10 (drafts, not posted)

Nothing here goes to GitHub before Adrian says so. Order: 1, then 2 after 1 is merged (both touch the same lines of the camera and
the guide, so 2 is rebased on 1), 3 any time.

## 1. `spacemouse-object-mode`

**3D mouse through 3DxWare: full speed again, and a notice when it is in a flying mode (#2257)**

For #2257. The very large steps on Jeff's PC come from 3DxWare's **navigation mode**, not from his mouse: his settings had Layerling on
Helicopter (Drone), and with Object Mode, 3DxWare's default, his recordings match mine. So this takes the 1/5 damping of pan and
zoom out again, which slowed everybody in Object Mode, and tells people about the mode instead.

What 3DxWare sent for a slide, per frame: Jeff in Helicopter 49 mm, Jeff in Object Mode 1.0 and 1.6 mm, mine in Object Mode 1.4 mm.

- `NAVLIB_PAN_ZOOM_SCALE` is gone; the speed slider and the reversed directions work as before.
- **A notice** when 3DxWare flies the camera: it names the setting, comes once per page load, and has "Don't warn again". 3DxWare does not
  tell the page its mode, but it hides its pivot in the flying modes, so half a second of moving with the pivot hidden is enough,
  unless the view turns round its target (Object Mode with the pivot hidden by the user). Very fast slides trigger it too.
- Two new texts and a guide line in all 28 languages. I am not a native speaker of most of them, so corrections are welcome.

Replayed on five real recordings: Helicopter 0.5 s and Fly 0.8 s after the first move, Object Mode never. Target Camera has no recording; it may
not set the notice off.

## 2. `spacemouse-over-top`

**3D mouse through 3DxWare: over the top without the turn reversing, and a stop there if wanted (#3225)**

For #3225. A tilt past straight down turned the direction of a twist round right at the top, so the plate suddenly spun back. Now the
direction stays as it was while the view looks steeply down or up and while the cap twists, as Blender's turntable keeps it during a
drag. Seen from the side, upside down, the model follows the cap on the screen again.

- **Stop the tilt at the top and bottom**, a tick box under **Through 3DxWare**, ends the tilt there instead, as with the normal mouse. Off to
  begin with.
- Two new texts and a guide line in all 28 languages.
- New tests: the plate spins the same way just before and just past straight down, no jump while tilting and twisting over the top, and the stop.

## 3. `thread-diameter`

**Thread: a diameter up to 500 mm**

A thread ended at 160 mm, which is too small for a large jar lid, a lamp shade or a pipe fitting. **Diameter** now takes a typed value up to
500 mm; the slider still ends at 160, so small sizes stay easy to pick.

- Above 160 mm the columns round the circle grow with the diameter (up to 180 at 500 mm), so a wide thread lies as close to its circle as one of
  160 mm. Up to 160 mm nothing changes. **Quality** goes up to 180.
- The limits were also written out as numbers in the project loader and the shape defaults; they now use the same constants, in a small
  module of their own so the start page does not load three.js for them.
- Tests: a 300 mm rod and nut, the roundness up to 500 mm, a saved 220 mm thread opened again, and the defaults.

## Reply to shippa and henmedia on Discussion #3225

> Happy to. You are right that the turn reverses once the view goes past the top: the code switched the twist's direction right at that point. I have
> a fix where it just carries on without reversing, and a tick box, "Stop the tilt at the top and bottom", for anyone who prefers it to end
> there like the normal mouse. I'll send it as a pull request.
