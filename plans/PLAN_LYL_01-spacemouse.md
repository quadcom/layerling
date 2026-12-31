# PLAN_LYL_01 — SpaceMouse (NDOF) support

**Status (2026-10-18):** **built and working** — tried by Adrian in Firefox with his SpaceMouse through 3DxWare:
motion, Layerling commands on buttons, and zoom right up to the model (after the zoom fix below). Committed on
branch `spacemouse` and merged into `my-mod` (Adrian's OK, 2026-10-18). Type check clean; 20 unit tests pass; full suite passes
except `useRememberedFlag.test.ts`, which fails the same way on the untouched code (Node 26).

**View lock (2026-10-18, later):** merged from `view-lock` into `my-mod` (Adrian: "Merge up the view-lock branch to
my-mods so my server has all mods we've made"; merge `5311bb11`, which also carries `orbit-fix`). Pushed, image
built, and the server runs it. In the merge, upstream 1.91's own `orbitViewBy` (same stop short of straight down or
up) replaced the lock branch's copy; `layerlingOrbitView` still lets go of a locked view first, which now also
covers upstream's new arrow-key turning. Checked in headless Chromium after the merge: Front then Esc, Front twice,
Left then Top then the badge all go back to the starting view.

**Tilt over the top (2026-12-18):** Adrian: the SpaceMouse "seems to hit hard stops when navigating around an
object". Cause: the tilt stopped at straight down and straight up (`TILT_LIMIT` in `navlibCamera.ts`, from
`orbit-fix`). Built on branch `spacemouse-tumble` (commit `c3418ea7`, cut from `my-mod`): the tilt goes on over the
top as Blender's turntable does, the view upside down and not rolled; a turn back over the top sets it upright; the
pole itself is stepped over (1e-3 rad); a twist counts the same way on the screen upside down; the view cube turns
over with the view; a turn with the mouse or a finger sets an upside-down view upright first. Type check and all
2,572 unit tests pass on the build box. Merged into `my-mod` (`4032418e`, Adrian's OK
2026-12-18), pushed, image built, and the server runs it. **Open: Adrian to try it with the real SpaceMouse.**

**Zoom wall (2026-12-18, later):** Adrian, after the tilt fix: "still hard stops. If I zoom into an object I will
hit a hard stop wall that stops me from getting any closer"; it stops well short of the surface, and the mouse wheel
gets closer at the same spot. Likely cause (not proven on the device): 3DxWare writes `view.target` every frame and
carries it along with the camera; once it left the pivot box (`state.pivotLimits`: plate or bodies sideways, -70 to
120 mm or the bodies' height), `constrainCamera` pulled it back and dragged the camera with it. Built on
`spacemouse-zoom-wall`: `depthInside` in `navlibCamera.ts` cuts the target's depth along the line of sight to stay in
that box (host `targetLimits`), as the wheel's `pivotKeptAhead` does. Tests pass on the build box (2,574). Merged into
`my-mod` locally; **not pushed, not tried with the real SpaceMouse.** If it still stops, next step: log 3DxWare's
`view.target` and the camera each frame to see what it really sends.

**Runaway speed report (upstream issue henmedia/layerling#2257, 2026-12-21):** Jeff-Haas (SpaceMouse Compact,
Windows 11, 3DxWare 10.9.16, likely Chrome/the desktop app) tried "Through 3DxWare" after upstream merged our
`08a0e7e68`: more than a light tap sends the view flying, in every direction (twist slower but jumpy); the speed in
Layerling and in 3DxWare make no difference; unticking "Through 3DxWare" fixes it. henmedia pinged `quadcom` for ideas.
Code on `my-mod` and `upstream/main` is the same. Checked: the old WebHID and game-controller readers do stop while
3DxWare is connected (`spaceMouseDriverActive()` in `useSpaceMouse.ts`), so a double move from them is unlikely
(Adrian's first guess). Leading guess, not proven: 3DxWare may build each frame's `view.affine` from its own copy of
the camera rather than reading ours again; `applyAffine` then takes the whole gap between its copy and our camera
(speed factor, reversed directions, dropped roll, target moves) as new motion each frame, which can grow without
bound, and would also explain why the speed setting does nothing. Other suspects: `frame.timingSource` 0 with
`frame.time` in ms, and `view.extents` reporting `camera.far` for a perspective view. Next: reproduce on Adrian's
SpaceMouse in Chrome with a per-frame log of what 3DxWare reads and writes. Adrian's call whether to reply on the issue.
Adrian's own guess (2026-12-21): with the box off the mouse still works, so something else takes the NDOF input. That
part is by design (the old WebHID/game-controller readers are the fallback); whether they also run with the box on is
what a live log in Chrome must show. Same day: upstream 1.210.0 merged into `my-mod` (`f2c6d4aa6`, local, **not pushed**),
so Adrian's build has the same 3D mouse code as Jeff's; upstream had already merged our PRs #2877-#2880 on 2026-12-19.
`my-mod` now differs from upstream in app code only by the thread-smoothness change (PLAN_LYL_06).
**Adrian's decision (2026-12-21):** "If 3dxware is enabled, disable the game controller" (nobody uses a game controller
and a 3D mouse at once). Built on branch `spacemouse-3dx-only` (cut from `main`, commit `897d6f56a`): with the box
ticked, connected or not, no WebHID device is opened and no game controller is polled; unticked, both come back. WebHID
is included too, since Chrome reopens a once-connected device on every load. Settings show 3DxWare's directions and speed
as soon as the box is ticked. Type check clean, the 81 tests in the five 3D mouse files pass on the build box, and the two
new tests fail on the old code. Merged into `my-mod` (`1228bb00f`), local, **not pushed**. Side effect to mention in any
PR: Firefox and Safari have the box ticked by default, so there a mouse without 3DxWare is no longer read as a game
controller until the box is unticked. Pushed and deployed (server runs `ba21064e2`, 2026-12-21).
**Safety net (Adrian's OK, 2026-12-21):** Adrian first wanted 3DxWare only in Firefox (Chrome works through the game
controller; in Firefox the game controller gives nothing, Probe 1). Kept in Chrome instead, as opt-in (henmedia offered it
to Jeff for his flipping axes; Safari has no WebHID). Commit `f6c431231`: 3DxWare holds the mouse only while connected
or during the first look (`spaceMouseDriverClaimsMouse`); not found, WebHID and the game controller are read again, and
a later look on focus does not take the mouse away until 3DxWare answers. Defaults unchanged. 88 tests in the 3D mouse
files pass on the build box. Merged into `my-mod` (`f3ed098e9`), local. Idea parked: a "3DxWare found, use it?" notice
(quiet check in Firefox/Safari; in Chrome only after a click, as Chrome may ask about local network access).
Pushed and deployed (server runs `30e89c4a5`). **Adrian, 2026-12-21: "It's working in chrome properly now"** (Through 3DxWare ticked, no runaway; he never saw the runaway himself, as he rarely uses Chrome). **Upstream PR henmedia/layerling#2928** and a reply on #2257 asking Jeff to confirm after release (both 2026-12-21). Open: Jeff's answer; if it still runs away, next suspect is `navlibCamera.ts` (per-frame log).
New quirk (Adrian, 2026-12-21): with no roll the horizon still looks tilted, because the perspective is centred on the whole viewport while the properties panel covers its right side. **Built** on branch `centre-view` (cut from `main`, commit `20cbdd861`): lens shift (`setViewOffset`) to the open area's middle, following the panel with a glide (Adrian chose "follow the panel" over a fixed shift), setting "Centre the view on the open area" on by default as a view habit, texts in 27 languages, guide paragraph in 27 languages, What's New card. Full suite passes on the build box (14,837 tests); checked in headless SwiftShader Chrome on the box. **Upstream PR henmedia/layerling#2927** (Adrian: "submit as PR"). Merged into `my-mod`, pushed and deployed (server runs `67fdd505f`, 2026-12-21).

**Re-opened (Adrian, 2026-12-22):** "We have to also re-investigate the speed issue reported earlier ... they are still
happening even though we couldn't recreate the issue." Latest on #2257 (after 1.211.0, which has PR #2928): Jeff sees
the view move about 6-7x faster with Through 3DxWare than without, even with the speed slider at its left end (0.25);
"barely controllable". henmedia suggested a lower base factor. Also open from Jeff's Firefox test on 1.210.0: in the
sketch with Through 3DxWare only zoom works, the cap does not slide the plate.
Investigation (2026-12-22): `navlibCamera.applyAffine` scales each frame's step from OUR camera by the speed slider. If
3DxWare kept its own camera instead of reading ours each frame, any speed other than 1 would make the gap grow every
frame - a runaway that gets worse as the slider goes left, matching Jeff, and invisible at Adrian's speed 1. Against it:
Jeff's sketch zoom runs at normal speed, and that is scaled the same way (`view.extents`), so 3DxWare probably does read
back each frame. Not settled without data. Built branch `navlib-trace` (from `main`): an opt-in trace in `navlib.ts`
(localStorage `layerling.navlibTrace` = "1", reload; `layerlingNavlibTrace()` in the console gives the last 4000
reads/writes as JSON), merged into `my-mod`. Next: Adrian tries Jeff's setting (speed slider far left, Through 3DxWare,
Chrome and Firefox, the 3D view and a sketch pan) with the trace on and sends the JSON; then fix from what it shows.
**Decided (Adrian, 2026-12-22):** Jeff cannot load Adrian's server and Adrian has not Jeff's hardware, so a diagnostic
goes upstream: a "3D mouse report" button in the 3D mouse settings (record ~10 s, save a file: setup, what the page
tells 3DxWare, each 3DxWare frame's step from our camera and from 3DxWare's own last one, whether it read our camera
first, the steps applied, speeds in deg/s and mm/s, and the same measured without 3DxWare). Adrian: "Yes and submit
the pr". Branch `spacemouse-report` from the latest `upstream/main`; replaces the console-only `navlib-trace` in my-mod.
**Built (2026-12-22):** branch `spacemouse-report` (`edd4fad10`, from `upstream/main` 1.211.0): new
`lib/spaceMouseReport.ts` (recorder, summary, file), hooks in `navlib.ts` (every call), `navlibCamera.ts` (each step from
our camera and from 3DxWare's last one, read-first flag, applied step) and `WorkplaneViewport.tsx` (camera speed each
frame), a "Report for a problem" section in `SpaceMouseSetting.tsx` (Record 10 s, summary, Save report as JSON), six texts
in 27 languages, `tests/unit/spaceMouseReport.test.ts`. Full suite on the branch: 15,581 passed. **Upstream PR
henmedia/layerling#2970** (Adrian: "Yes and submit the pr"). The PR says Adrian will add his own two recordings. **Merged upstream** (seen 2026-12-22); the recordings are still wanted to diagnose #2257. Merged
into `my-mod` (`e96ba3f08`), which also brought upstream 1.211.0 into `my-mod`; the console-only trace was removed;
upstream's own #2962 (plate opacity seen from below, a setting) replaced our `plate-underside` in `my-mod`. Full suite
on the merged `my-mod`: 15,615 passed, typecheck clean; pushed and deployed.
Small gap seen the same day, not fixed: a speed-slider change made in another tab is not picked up by an open tab's
3DxWare route until reload (cached value); it would not explain 6-7x.

**Orbit drift (Adrian, 2026-12-23):** "a loss of control with NDOF when approaching a 360 spin"; corrected: "it happens
after orbiting around an item and the rotation point comes back around again". His recording (report JSON, Firefox,
speed 1, nothing reversed) was in `.scratch/layerling-3d-mouse-3dxware-2026-12-23T16-07-58.json` (pruned after 7 days).
**Proven from it:**
- 3DxWare reads our camera only at the start of a motion (3 of 428 frames read first) and then moves a copy of its own.
  This settles the #2257 question: it does not read back each frame.
- Its copy rolls (down to -65 degrees in one long orbit) while our view stays level (turntable). The gap between its
  camera and ours grew to 65 degrees and 94 mm. Its cap input is applied in its own rolled frame, so after a long orbit
  the cap's directions are off from what is on screen: the likely "loss of control".
- Our camera followed 3DxWare's copy (minus roll) closely: a replay of the recording through `navlibCamera` gave 324 degrees
  of heading against its 326. The app's real camera moved exactly what `applyAffine` applied (report samples vs frames,
  every 250 ms window): nothing else (orbit controls, `constrainCamera`) moved it.
- 3DxWare writes `view.target` every frame, at a fixed depth from its own camera (202 mm in the first orbit), so its target
  swings far round with the camera; its rotation centre is not its target.
- Hand input in 3DxWare's own camera frame, first orbit: twist 223, tilt -143, roll -23 degrees.
**Built:** branch `spacemouse-orbit-target` (from `upstream/main` becbbe7e; local `main` fast-forwarded to it),
commit `f2ea1888b`: when 3DxWare names no target, the target turns with the camera about the pivot (it used to slide
along the line of sight each frame of a turn about a pivot beside that line). New test fails on the old code; 99 tests in
the 3D mouse files and the type check pass on the build box. Real but minor: 3DxWare names a target every frame, so it
does not fix Adrian's drift. Not merged into `my-mod`.
**Tried and dropped:** taking each step from 3DxWare's last camera, in screen terms (turn as seen on its screen, put on
ours). In the replay our view then went over the top and far off (positions to -2800 mm). Part of that is the replay not
knowing the first orbit's pivot (set before the recording started), so not yet a fair test.
Replay harness: `tests/unit/zz-replay-3dx.test.ts` (untracked, never commit; `REPLAY=<json>` env; copy the JSON to the
box with scp).
**Next (waits on Adrian):** a longer recording that includes the pivot being set (small nudge, let go, then the long
orbit), so the replay knows the pivot; Adrian asked whether 10 s is long enough. Then decide the fix: likely tell 3DxWare
to keep its horizon level, or follow its steps in screen terms with the pivot.
**Lock Horizon tried (Adrian, 2026-12-23):** with 3DxWare's Lock Horizon on, "the whole view started to shift to the
right and when it reaches the edge of the browser window, it would snap back and the center dot kept getting bigger with
each snap back". Can't tell if the orbit drift went, as this hid it. Not yet explained; the growing pivot dot suggests
the camera ends further from the pivot after each snap. Suspect to check: the lens shift of "Centre the view on the open
area" (`view.frustum` is shifted), which 3DxWare may handle differently with the horizon locked. Needs a recording.
**Report length 30 s (Adrian: "yes", 2026-12-23):** branch `spacemouse-report-30s` (from `main` becbbe7e, PR-ready, not
pushed, no PR): `SPACE_MOUSE_REPORT_SECONDS` 30, call and step limits 36,000, guide "30 seconds" in all 28 languages
(Romanian "30 de secunde", Arabic "30 ثانية"), bounds test follows. Full suite on the build box: all pass (16,378 + the
fixed bounds test). On `my-mod` the same change by hand (commit `4b6b0e8c`; a merge would have brought 377 upstream commits,
and `my-mod`'s guide has no report paragraph yet); type check and 3D mouse tests pass. Pushed `my-mod` for the server.
**Next:** Adrian records 30 s twice: (1) Lock Horizon off, tap the cap and let go first, then the long orbit; (2) Lock
Horizon on, the slide to the right. Optional quick test: "Centre the view on the open area" off with Lock Horizon on.

**Jeff's two recordings (#2257, Adrian put them in `.scratch` 2026-12-30, pruned after 7 days):** upstream 1.219.0
(already has upstream's 0fcd23718 "step from 3DxWare's own camera", 8655bf650 "damp cap pan and zoom to 1/5" and
30fc2eadd "ignore cap roll on turntable"; none of these are in `my-mod`), Chrome 159, SpaceMouse Compact, navlib
1.5.2. 3DxWare run: speed slider 0.25, nothing reversed, 10 s. Direct (WebHID) run: slider 4, all five reversed.
Analysis script `.scratch/jeff3dx.py` (also pruned). Found:
- No runaway on 1.219.0: the view turned 30-50 deg/s every second of the 10 s, steady. Each turn applied was exactly
  0.25 of 3DxWare's step and each slide 0.05 (0.25 x 1/5), so the slider works there.
- 3DxWare still reads our camera only once (1 of 585 frames), and its own copy ended up to 180 deg and 3 m away from
  ours. Harmless now that upstream steps from 3DxWare's own last camera, but it confirms the cause of the old runaway.
- **Turning is not his anomaly:** 3DxWare's raw turn peaks at about 290 deg/s for him; Adrian's 12-23 run (speed 1)
  peaked at 513 deg/s.
- **Sliding is:** 3DxWare's raw slide, after taking out the orbit about its own target, averages about 43 mm per frame
  (about 2.5 m/s, peaks 8 m/s), enough to carry its copy 3 m from a part 270 mm away in about a second. Adrian's whole
  movement on 12-23 averaged 0.37 m/s, turns included. Against turning, his 3DxWare slides are about 4x heavier than
  his own direct run's. So the extra speed is in what his 3DxWare sends for pan/zoom: likely his 3DxWare settings for
  Layerling (pan/zoom speed or axis sensitivity), or the Compact's cap pushed while turning. Not proven: Adrian's 12-23
  file is gone, so his raw slide alone can't be split out.
- Upstream's 1/5 damping fixes Jeff but would make Adrian's slides 5x slower when `my-mod` takes upstream.
**Open:** a pan-only recording from Adrian (to compare raw slides fairly); ask Jeff for his 3DxWare speed and axis
settings for Layerling. Adrian's call whether to post this on #2257.
3DxWare files worth asking Jeff for (checked on Adrian's PC, 2026-12-30): `%APPDATA%\3Dconnexion\3DxWare\Cfg\Layerling.xml`
(buttons, plus a speed/axis section only if changed: Adrian's has none, so he runs 3DxWare's defaults),
`%APPDATA%\3Dconnexion\3DxWare\navlib\Layerling.user.config` (Adrian: MotionModel Examine, PivotMode AutoPivot,
ShowMovingPivot, LockHorizon false, MoveObjects false), `%APPDATA%\3Dconnexion\3DxWare\Cfg\Global.xml` (its `Created/User`
can hold the Windows user name: blank it before posting). The 3DxWare log
(`%LOCALAPPDATA%\3Dconnexion\3Dconnexion\3DxWare\3DxWare\3DxService.log`) is empty because `Global.xml` has `LogLevel` 0;
what a higher level records is untested.
**Decided (Adrian, 2026-12-30):** "we're going to keep our version rather than rebasing from upstreams mods. I don't
think their fixes are fixes as while it slows down Jeff's it's also slowing down mine which was always working from the
start. The cause must be found elsewhere." So `my-mod` keeps its own 3DxWare camera code: when upstream is next merged in,
keep `my-mod`'s side of `navlibCamera.ts` for upstream's 0fcd23718, 5f31d8bb8, 8655bf650 and 30fc2eadd (and check the
tests that came with them). Lead for "elsewhere": Layerling tells 3DxWare the same things on both PCs (same five reads:
selection.empty, view.target, view.affine, view.perspective, view.frustum; target 202 vs 268 mm away; frustum near
0.104 vs 0.135, far 6000), yet Jeff's 3DxWare sends back 7-10x bigger slides, so the difference sits on 3DxWare's side
(his settings or device). Next: Jeff's three settings files.
Adrian (2026-12-30): his position is that upstream should revert their changes so he can sort it out. Told him: `my-mod`
does have one real bug, hidden at his settings: `applyAffine` scales 3DxWare's step from OUR camera, but 3DxWare never
reads ours back, so any slider other than 1 (or a reversed axis) makes the two cameras part and the view runs away
(Jeff's old runaway). Upstream's 0fcd23718 (step from 3DxWare's own last camera) fixes exactly that and changes nothing
at slider 1; only 8655bf650 (the 1/5 pan/zoom damping) slows Adrian down. Suggested: ask upstream to revert only
8655bf650, and fix the scaling bug in `my-mod` (take 0fcd23718 or our own). Waiting on Adrian.
**Adrian (2026-12-30): "let's get things sorted properly on our side before we send any requests upstream."**
**Built:** branch `spacemouse-step-own` (cut from `my-mod`, not `main`: upstream's copy of `navlibCamera.ts` has moved
on), commit `99bf023dc`, fast-forwarded into `my-mod` locally, **not pushed, not deployed, not tried with the real
mouse.** `applyAffine` takes each step from 3DxWare's last sent camera unless it read the view since (`from`), as a
turn in its own camera's axes (`local = from⁻¹·rotation`, done to the view as `before·local·before⁻¹`) plus a move in
its own screen's terms about the point it turns about (its pivot, else its named target, else a point kept at its
depth); the named target's depth is measured from its own camera; without one the target turns with the camera (the
`spacemouse-orbit-target` fix, folded in, so that branch is superseded). `lastSent` is kept after `motion: false`
(a last frame comes from the copy too), set also on a held frame, and cleared after one of 3DxWare's view buttons.
Tests: 5 new in `navlib.test.ts` (speed 0.25 twist and slide, a rolled copy's twist stays a twist, last frame, held
view); all 5 fail on the old code; type check and the 6 3D mouse test files pass on the build box. Replay of Jeff's
recording (`.scratch/zz-replay-jeff.test.ts`, pruned after 7 days): at his 0.25 the old code turned 83-225 deg/s
(the slider did almost nothing, as Jeff said), the new 18-47 deg/s; at speed 1 old and new match (to 1 mm/s).
Jeff's big slides themselves stay (they come from his 3DxWare: the settings files). Not addressed: the Lock Horizon
slide to the right. **Pushed and deployed (Adrian: "yes", 2026-12-30):** the server runs `bd3520551`, HTTP 200.
**Adrian (2026-12-30): "full orbit numerous times shows no issues."** Orbit drift fixed. Asked him for one 30 s
report at speed 1 (10 s orbit, 10 s slides only, a few zooms) to measure his raw 3DxWare slide speed against Jeff's.
**Compared (2026-12-30, `.scratch/compare3dx.py`, pruned after 7 days):** Adrian's report (Firefox 162, on `bd3520551`) vs
Jeff's. Same navlib (1.5.2.26327), the same five reads at motion start, read-first once, target 307 vs 268 mm away,
nearly the same frustum: Layerling tells both 3DxWares the same. What 3DxWare sends back, per frame, from its own copy:
turn median 1.1 vs 2.8 deg (max 3.3 vs 4.8: Jeff ~1.5-2.5x); slide sideways/up on slide-only frames median 1.4 vs 49
mm (p90 3.1 vs 67, max 4.2 vs 73: Jeff ~17-35x); zoom median 0.7 vs 18.5 mm (max 8.4 vs 58: ~7x). As a share of the
target's depth per frame (p90): 1% vs 25%. So Jeff's 3DxWare is set to slide and zoom far faster than it turns:
his 3DxWare settings (pan/zoom speed, axis sensitivity) or a different motion model. Next: his three settings files.
Adrian's 3DxWare files are defaults (checked 2026-12-30): `Cfg\Layerling.xml` has only his 5 button commands plus Rx/Ry/Rz
at scale 1, not reversed, and inherits `ID_Default_S80_Navlib_Cfg` (shipped `AppDefCfg_S80_Navlib.xml`: only
`ResponseCurve` 1.7, no axis or speed overrides); `Global.xml` has no speed; `navlib\Layerling.user.config` matches his
untouched `LayerlingTest` and other apps (Examine, AutoPivot, ShowMovingPivot, LockHorizon false). So anything in Jeff's
files beyond that (a Tx/Ty/Tz scale, a speed, another motion model) is the likely cause.
Adrian has asked Jeff on #2257 for his config files (posted himself, 2026-12-30). **Waiting on Jeff's files**; then
compare them with Adrian's defaults above. Upstream requests (revert of the 1/5 damping etc.) wait until then.
**Jeff's files arrived (2026-12-30, attached to #2257; copies in `.scratch/jeff config`, pruned after 7 days). Likely cause found: his
3DxWare runs Layerling in Helicopter mode** (`Layerling.user.config`: MotionModel `Helicopter`; Adrian's is `Examine`, called
Object mode in 3DxWare). `PivotMode`, `LockHorizon` and all his other settings there match Adrian's. `Cfg\Layerling.xml`: only
`OverallScale` 0.34 (saved 2026-12-21), no axis changes, same inherited defaults; so he had already cut 3DxWare's speed to about
a third and still got the big slides. `Global.xml`: nothing about speed.
His recording was made in that mode (`.scratch/helicheck.py`): turns about the camera itself, not the part (orbit share 0.02-0.08;
Adrian's 0.6-1.25), screen-right always level (0.00 deg; Adrian's up to 90), `pivot.visible` false (Adrian's true).
Not proven: that Helicopter alone makes the slides that big (his file and Adrian's differ in mode, device and speed at once).
Test: Jeff sets Object mode and 3DxWare speed back to default, or Adrian tries Helicopter for one report.
henmedia on #2257 (2026-12-30): the 1/5 damping (`NAVLIB_PAN_ZOOM_SCALE`) was a stopgap; "feel free to change or remove it as
part of your fix". **Next (Adrian):** run that test, ask Jeff to; then a PR removing the damping. Reply asking Jeff to try Object mode
posted on #2257 (2026-12-30, Adrian: "Yes"). **Jeff answered (2026-12-31 04:15 UTC): cause confirmed.** "changing from Object mode to any of the other modes speeds up the
response so that the workplane moves too fast. Changing it back sets the speed to something controllable." He did not say in
so many words that it is solved. His two Object mode recordings (`.scratch/jeff2`, pruned after 7 days; sliders 1 and 1.41)
agree, measured with `compare3dx.py` (raw 3DxWare steps, before Layerling's slider and damping): slide-only sideways/up median
0.96 and 1.57 mm per frame (was 49 in Helicopter; Adrian 1.42), share of target depth p90 1.3% and 2.1% (was 25%; Adrian 1.0%);
he now orbits the part (share about 1), pivot shown. So same mouse, same PC: the mode is the cause, not the Compact.
Still fast: every mode other than Object (any user who picks one). **Next (Adrian decides):** PR removing the 1/5 damping, as
it now slows Object mode users 5x; whether to damp only the other modes is open (Layerling is not told the mode;
`pivot.visible` false at motion start is a possible sign, seen in one recording only).
**Can the other modes work? (Adrian asked, 2026-12-31.) Probably yes, not built or tried.** 3Dconnexion's own docs (the npm package
`@3dconnexion/3dconnexionjs`, PDF 3.11.16, and `TDx.SpaceMouse.Navigation3D.xml` in the 3DxWare folder): `model.unitsToMeters` sets
"the speed in the first-person motion model" and the walk height (eye 1.5 m above the floor), and is asked only once per connection.
Layerling answers 0.001 (true mm), so 3DxWare flies at human pace past a 27 cm part: Jeff's Helicopter camera moved at a median
2.4 m/s, p90 4.6. Lead: answer a larger number (the scene as a room-sized model), which should slow the first-person modes only and
leave Object mode alone, as the docs name only first-person and walk for it. Asked once, so it can't follow the model's size
unless the controller is made again. Target Camera may not count as first-person: test each mode.
**Seeing the mode:** no documented way found. `settings` and `MotionModel` are names inside `TDxNavLib.dll`, and the server has a `read` call,
but `3dx_rpc:read <controller> "settings.MotionModel"` answered "Invalid type" (so did `focus`): not settled.
**Do not send `3dx_rpc:get`:** the probe (2026-12-31 12:00:56) crashed Adrian's 3DxNLServer (event 1000, 0xc0000409); it does not restart
by itself. It lives at `C:\Program Files (x86)\3Dconnexion\3DxWare\3DxNLServer\bin\3dxnlserver.exe`. Restarted 2026-12-31 12:08 with his OK; answers as before.
**Idea (Adrian, 2026-12-31): notice too-fast 3DxWare movement and prompt the user to switch 3DxWare to Object mode.** Not built, waits on
his go-ahead. Judge 3DxWare's raw steps, before our slider. Two signs, from the four recordings: (1) slide per frame as a share
of the target's depth, p90 25% in Helicopter against 1-2% in Object (largest about 5%); (2) the camera turns on the spot (orbit
share 0.02-0.08 against 0.6-1.4). Needs either to hold for about a second, so one hard push does not set it off. Target Camera
likely orbits, so only sign 1 could catch it; Fly, Drone and Target Camera each need a recording. `pivot.visible` is weak: the user
can hide the pivot. Prompt once, with "Don't show again"; we can't switch the mode for them (no known way).
Adrian also asked if Object is the right mode: yes for this work, the others are preference; the guide should recommend it.
**Built (Adrian: "yes", 2026-12-31):** branch `spacemouse-object-mode` (from `main`, fast-forwarded to upstream 9618199b), worktree
`.claude/worktrees/spacemouse-object-mode`, one commit, **not pushed, no PR, not in `my-mod`, not tried with a real mouse, the notice not yet seen in a
browser.** (1) `NAVLIB_PAN_ZOOM_SCALE` (the 1/5 damping) removed; (2) `spaceMouseTooFast.ts` + `SpaceMouseTooFastNotice.tsx`: a notice when
3DxWare's raw steps slide the view more than 6 target distances in one second, once per page load, "Don't warn again" for good;
(3) guide line in all 28 languages, changelog. The second sign (turning on the spot) was dropped: over one second it overlaps between
the modes. Replay of the four recordings: Helicopter trips it at 1.3 s, the three Object ones never. Not covered: a slow flying mode, or one
beside a large part. The full suite ran once in 4 parts on the box: 2 failures (own test, Czech form of address), both fixed and rerun with the
3D mouse, guide and language tests (593 pass), type check clean; the whole suite was not run again after that.
**Open:** Adrian tries it with his mouse (Object, then each other mode, one 30 s report each), then the PR (show him the text first). `my-mod`
never had the damping; taking this branch into it brings about 3,400 upstream commits.


**Not done / open:**
- Adrian to try the view lock on the server (flat straight-on view, Esc, the badge, the same view button again).
- Upstream PR to henmedia/layerling — Adrian's call.
- Not tried (Adrian will test the flat view and Chrome himself): the flat (O) view and the sketch with the cap; a Chrome page served from the LAN (Chrome may ask for
  "local network access" before it lets the page reach 127.51.68.120).
- Known limits: roll is dropped (the view keeps up at the top); labels with a number ("Show 3 hidden") refresh
  only on a mode or language change; no command icons sent to 3DxWare; no guide page.

## Goal

A 3Dconnexion SpaceMouse moves the view in Layerling: all six motions of the cap in the 3D view, pan and zoom
in a 2D sketch, and the buttons do view commands. Asked for by Adrian, 2026-10-18 (first mod of his fork).

## Decisions (Adrian, 2026-10-18)

- Device: SpaceMouse Pro or Enterprise on Windows, 3DxWare driver installed.
- Read it with **WebHID** (Chrome and Edge only; Firefox and Safari have no WebHID). No 3Dconnexion SDK: its JS
  library is not open source and Layerling is AGPL.
- WebHID needs a secure page, so Adrian put his Layerling behind HTTPS (2026-10-18). (Later moot: the 3DxWare
  route below needs no HTTPS.)
- Motion: a setting for "move the object" (default, like 3DxWare) and "move the camera" (all directions reversed).

## Design

- `apps/web/src/lib/spaceMouse.ts` — pure code, unit tested: device filter, reading the HID reports
  (report 1 = move, 6 or 12 bytes; report 2 = turn; report 3 = button bits), the button-to-command table,
  the settings and their storage, and the step a frame takes from the cap's position.
- `apps/web/src/lib/spaceMouseDevice.ts` — the browser side: `navigator.hid`, reconnects a device granted
  before, keeps the latest cap position, sends button presses, and a React hook for the settings page.
  Motion stops when the window loses focus or the tab is hidden.
- 3D view (`WorkplaneViewport.tsx`): each animation frame turns the cap position into pan, zoom (toward the
  pivot; the pivot first moves to the depth of what is in the middle of the screen, as the wheel does), spin
  around the vertical and tilt. Roll is ignored: the view keeps "up" up, like the rest of the app. No motion
  while the camera controls are switched off (a drag in progress) or a sketch is open.
- Sketch (`SketchWorkspace.tsx`): left/right and up/down pan, push/pull zooms.
- Buttons (Pro bit numbers): Menu (0) opens the SpaceMouse settings, Fit (1) = F, T (2) top, R (4) right,
  F (5) front, 1 (12) home view, 2 (13) flat/perspective, 3 (14) left, 4 (15) back, rotation lock (26)
  toggles turning off. Esc, Alt, Shift, Ctrl and roll are left to 3DxWare, which sends them as keys.
- Settings: a new "SpaceMouse" section in the workspace settings: connect button, status, speed, object/camera
  mode, turning on/off, invert each of the five used axes, and a live readout of the axes and buttons
  (to check the axis directions and the Enterprise's buttons).
- Words in English and every language marked complete.

## Open

- Axis signs follow spacenavd's notes on the raw HID data; checked only on a real device. The invert toggles
  cover a wrong sign.
- Whether Chrome gets the reports with 3DxWare running on Windows. If not, the fallback is 3DxWare's local
  WebSocket (navlib) — a much bigger job.
- The Enterprise's extra buttons may use another report; the live readout will show it.
- 3DxWare's own profile for Chrome may also scroll or zoom the page; it may need turning off for Chrome.
- Not done: a guide page, remapping buttons, upstream PR (Adrian's call).

## Firefox (Adrian, 2026-10-18)

Adrian uses Firefox, which has no WebHID. A Firefox add-on cannot read HID either; it would need a helper
program through native messaging. Unconfirmed forum report (search snippet, the forum blocks fetches): WebHID gets
no input while 3DxWare runs, which would also hit Chrome on his PC. Next step: probe page
`.scratch/probe/index.html` (served on http://localhost:3006 with caching off) tests the Gamepad API, WebHID and
3DxWare's local server (`wss://127.51.68.120:8181`, the route Onshape uses) in his real browsers. The chosen
route depends on what it shows.

### Probe 1 result (Adrian, Firefox 158, 3DxWare on, 2026-10-18)

- Gamepad API: one pad `beef-046d-Unknown Gamepad`, all axes 0 while the cap moved: not usable.
- WebHID: not in Firefox (as expected). Chrome not tried yet.
- 3DxWare server: `https://127.51.68.120:8181/version` answers "Server version: 1.5.0.21893"; Firefox accepted
  its certificate. The probe's WebSocket at `/3dconnexion` failed: wrong path (see below), or an origin check.

### The 3DxWare web protocol (read from spacenav-ws 0.1.5, GPL-3, github.com/rmstorm/spacenav-ws, which copies it for Onshape on Linux)

- `GET https://127.51.68.120:8181/3dconnexion/nlproxy` → `{"port": ..., "version": ...}`. On Adrian's PC (3DxWare 1.5.0.21893) it says **port 8182**: the socket is not on 8181. CORS lets a localhost page read it.
- WebSocket `wss://127.51.68.120:<port from nlproxy>/` (path `/`), subprotocol `wamp`, WAMP v1 JSON arrays:
  0 WELCOME `[0, session, 1, ident]`, 1 PREFIX `[1, prefix, uri]`, 2 CALL `[2, id, uri, ...args]`,
  3 CALLRESULT `[3, id, result]`, 4 CALLERROR, 5 SUBSCRIBE `[5, topic]`, 8 EVENT `[8, topic, payload]`.
- Client: PREFIX `3dx_rpc` = `wss://127.51.68.120/3dconnexion#`, `3dconnexion` = `wss://127.51.68.120/3dconnexion`;
  CALL `3dx_rpc:create` `"3dconnexion:3dmouse"`, version → `{connexion: "mouse0"}`; CALL `3dx_rpc:create`
  `"3dconnexion:3dcontroller"`, `"mouse0"`, `{name, version, ...}` → `{instance: "controller0"}`;
  SUBSCRIBE `3dconnexion:3dcontroller/controller0`; CALL `3dx_rpc:update` `"controller0"`, `{focus: true}`.
- Server → client: EVENT on the controller topic carrying a CALL `[2, id, "self:read", "", prop]` or
  `[2, id, "self:update", "", prop, value]`; the client answers with CALLRESULT `[3, id, value]`.
- Properties seen: `view.affine` (camera-to-world, 16 numbers, translation in elements 12-14, like three.js
  `matrixWorld.elements`), `view.perspective`, `view.extents`, `view.target`, `view.constructionPlane`,
  `model.extents` (6 numbers, min then max), `selection.empty`, `selection.extents`, `hit.lookat`, `views.front`,
  `motion`. The real driver likely reads more (navlib: `view.fov`, `view.frustum`, `pivot.*`, `hit.*`,
  `coordinateSystem`, `commands.*`, `transaction`, `frame.*`).
- So 3DxWare does the motion maths itself; the page only hands over and takes back its camera.

### Probe 2 result and the real handshake (2026-10-18)

- With port 8182 the socket opened (`wamp`), WELCOME `"Nl-Proxy v1.5.0.21893"`, and `3dx_rpc:create 3dconnexion:3dmouse`
  answered `{connexion: <id>}`. A localhost page is accepted: no origin block. The controller create then got no answer.
- 3Dconnexion's own library (`3dconnexion.cjs` v0.8.0, "3Dconnexion SDK" licence, found in public GitHub copies of the
  SDK, e.g. glass9/3DxDemos) does it this way:
  PREFIX `3dx_rpc`, `3dconnexion` **and `self` = `location.href`**; mouse create with version `"0.8.0"`; controller
  create with `{version: 0.8, name, rowMajorOrder: false}` (a number, no other fields); SUBSCRIBE
  `3dconnexion:3dcontroller/<instance>`; focus with CALL `3dx_rpc:update` `"3dconnexion:3dcontroller/<instance>"`, `{focus}`.
  Server calls arrive as EVENT payload `[2, id, "self:read"|"self:update", _, prop, value]`: the property is at index 4,
  the value at 5. Unknown property → `[4, id, method + "#generic", prop + " unknown property"]`.
  Buttons: `events.keyPress`/`keyRelease` (V3DK_MENU 0x1e, V3DK_FIT 0x1f) and `commands.activeCommand` for an app's
  exported command tree (`commands.tree`, `commands.activeSet`).
- Default matrices are column-major (three.js `elements` order). Its manual is marked "3Dconnexion Internal Only
  (Confidential)" although it sits in public repos: use it only to understand the protocol, write our own client,
  and do not ship 3Dconnexion's files in the fork.

### Probe 3 result: motion works in Firefox (Adrian, 2026-10-18)

- Full handshake OK: controller `{instance: <number>}`, focus update answered `{}`.
- Moving the cap (no buttons pressed) made 3DxWare write `motion`, `pivot.visible`, `pivot.position`, `hit.lookfrom`,
  `hit.direction`, `hit.aperture`, `hit.selectionOnly`, `settings.changed`, numbered `transaction` begin/end pairs, and
  per frame `view.affine` (column-major camera-to-world) plus `view.target`. So 3DxWare does the motion and the page
  only has to read and write its camera.
- **Buttons not tested yet.** That 3DxWare handles Fit and the view buttons itself comes from its library and manual,
  not from a test.
- The page was plain HTTP on localhost: this route needs no HTTPS on Layerling's side.

### Buttons and Layerling commands (Adrian, 2026-10-18)

- 3DxWare's settings app lists **Layerling** as its own application (from the controller's `name`), not Firefox.
  Its button panel showed the buttons doing what they were already set to do (opening programs).
- Wanted: Layerling's own functions in that panel, to map to buttons. The protocol does this: CALL `3dx_rpc:update`
  on the controller with `{commands: {activeSet: "Default", tree}}`; tree = `{nodes: [ActionSet]}`, nodes
  `{id, label, type, nodes}` with type 0 = action set (button bank; id "Default" hides its label), 1 = category,
  2 = action `{id, label, description, type: 2}`. A mapped button press arrives as server write
  `commands.activeCommand` = the action id. Optional icons through the `images` property (not tried).
- Probe 4 (nl.html) now sends six sample commands (View: Fit, Home, Flat/normal; Edit: Undo, Redo, Duplicate).
  Result: the six commands **show up in 3DxWare's button panel** under Layerling (Adrian, 2026-10-18; first try failed
  only because of a syntax error in the probe). **Button press back to the page works:** mapped buttons arrived as
  `commands.activeCommand` = `"LYL_DUPLICATE"` and `"LYL_HOME"`, each followed by `""` (the release). Focus changes
  make 3DxWare write `settings.changed` (a counter). Whole route proven in Firefox, 2026-10-18.

## Decision: rebuild on 3DxWare's server (Adrian, 2026-10-18)

- **Remove the WebHID code.** One route: 3DxWare's local server, every browser, 3DxWare's own settings. Without
  3DxWare (Linux) spacenav-ws stands in for it.
- **Commands offered to 3DxWare's button panel: View, Edit, Tools and Shapes** (Claude picks the commands in each;
  Adrian trims later).

## Build design (2026-10-18)

- `lib/navlib.ts` — our own WAMP v1 client for 3DxWare (no 3Dconnexion code): handshake, calls, answering the
  server's reads and writes through a "navigation model", button commands. Unit tested with a fake socket.
- `lib/spaceMouseConnection.ts` — finds the port (`/3dconnexion/nlproxy`), opens the socket, retries on window focus
  (at most every 30 s), tells 3DxWare about focus, holds the active view's model (sketch over 3D view), sends the
  command tree (sets "Default" = 3D editor, "Sketch"), passes button commands on, status + on/off setting.
- `lib/navlibCamera.ts` — the 3D view's model on a three.js camera. Property rules from the 3DconnexionJS manual:
  `view.affine` camera-to-world, column-major (= `matrixWorld.elements`); `view.fov` vertical, radians;
  `view.frustum` `[l, r, b, t, near, far]` at the near plane; `view.extents` ortho box in view coords
  `[l, b, -far, r, t, far]` (written to zoom an ortho view); `view.target`; `model.extents`/`selection.extents`
  `[min, max]` world; `coordinateSystem` and `views.front` identity (Layerling: y up, front camera on +z, like the
  navlib); `hit.lookfrom/direction/aperture/selectionOnly` then read `hit.lookat` (nearest hit or null);
  `pointer.position` on the near plane; `pivot.position`/`pivot.visible` (show a pivot marker); `transaction`
  >0 begin, 0 end; `motion` true/false; `view.rotatable` false = pan and zoom only, used for the sketch.
- Roll is dropped: the camera keeps y up (OrbitControls), so the target is kept on the camera's line of sight.
- Commands: the toolbar's palette list (Ctrl+K) goes to 3DxWare grouped as in the toolbar, minus the per-design
  object entries; plus a View group (fit, home, flat/normal, six views). A press runs the palette entry if enabled.

## First test in Layerling (Adrian, 2026-10-18)

- **It works** in Firefox through 3DxWare.
- Quirk found: zooming in stopped at a fixed point, "almost like the borders of the design grid". Cause: with no
  `view.target` from 3DxWare the orbit target was carried forward with the camera, ran off the plate, and
  `constrainCamera`'s plate limit on the target pulled the camera back. Fixed in `navlibCamera.ts`: the target
  stays at its depth (so the camera comes closer); near it, it moves on to the surface ahead (hit test, as the
  wheel does); right at a surface the camera stops at the view's closest distance. Two unit tests added.
  **Retried by Adrian: success.**

## Simplify Mesh window (Adrian, 2026-10-18)

- Found by Adrian on the server: the cap did nothing in Simplify Mesh's side-by-side compare. That panel draws both
  halves with one camera of its own. Fixed: while it is open it registers that camera with 3DxWare (the last view
  registered is moved), so the cap turns both halves together; closing it gives the cap back to the workplane.
  Hit tests and model box use the original mesh; no pivot marker there. Other renderers checked: the revolve
  preview is a still picture with no controls, and `myShapeThumbnail` draws icons off-screen, so neither needs it.
  Committed 35bbde58, merged into my-mod, image built and running on the server. Waits on Adrian to try it.

## Two issues from Adrian's try (2026-10-18)

1. **Standard views don't stay locked.** A view button (Top, Front, Left...) only jumps the camera there; the next
   touch of the cap turns the view away again (Bambu Studio does the same). That makes lining parts up hard.
   Wanted: a view that stays put until he lets it go. Possible hook: navlib's `view.rotatable` (false = 3DxWare
   should not turn the view), plus dropping any turn in `applyAffine` while locked (pan and zoom still work).
   How the lock is released is Adrian's call (asked 2026-10-18).
2. **The cap tilts over the top.** With the mouse, tilting to look straight down stops at the top. With the cap,
   it goes past the top and the whole view spins round, so you come down on the back. Cause: `applyAffine`
   (`apps/web/src/lib/navlibCamera.ts`) takes 3DxWare's camera as is, then `lookAt` with "up" at the top flips it
   once the camera is upside down. Fix: stop the tilt just short of straight down or up, as the orbit controls do.

**Adrian's answers on the lock (2026-10-18):** it must work for everyone, not only SpaceMouse users: a view
button locks turning for the mouse too. **Esc** leaves the lock (the SpaceMouse's Esc button sends Esc through
3DxWare, so it does too). Show a small lock badge by the view cube while locked.

**Upstream PRs (Adrian, 2026-10-18):** he wants to send this work to henmedia/layerling as PRs. Proposed: one PR
for SpaceMouse support (`spacemouse` + `spacemouse-simplify` + `orbit-fix`, squashed onto the latest
`upstream/main`, without `plans/` and without the fork-image workflow), and the view lock as a second PR.
Upstream was 40 commits ahead of `main` on 2026-10-18. Waits on his OK before anything is pushed or opened.
Order (Adrian, 2026-10-18): build and finish the view lock first, on branch `view-lock`; once it works, push both PRs.
The lock PR changes SpaceMouse code that is not upstream yet, so `view-lock` is built on top of `orbit-fix` and
its PR goes up after (or stacked on) the SpaceMouse PR.

### View lock: built on `view-lock` (2026-10-18), not yet tried by Adrian

- A view button, keys 1–6 or a SpaceMouse view command locks turning (`lockView` in `WorkplaneViewport.tsx`):
  the orbit controls' `enableRotate` goes off, and 3DxWare is told `view.rotatable` = false; any turn it still
  sends is taken back about its pivot (`navlibCamera.ts`), so the cap only pans and zooms. F (fit) keeps the lock.
- Let go by: Esc (a capture-phase listener that runs before the editor's, so the selection stays; a drag in
  progress still takes Esc first), the house button, a view cube edge or corner, a drag on the view cube, the
  badge, or the MCP orbit tool. Another view button moves the lock to that side.
- Badge: a round lock button right of the view cube (`.view-lock-badge`, light and dark); words `view.unlock` in
  en, de, fr, nl, cs, ru, sl. Graphite theme rebuilt.
- Tests: 2 new unit tests (held view only pans and zooms; a held top view keeps its heading). Type check clean;
  full suite passes except the known `useRememberedFlag` failures.
- Not checked in a browser: the browser tool can't open the 3D editor (no WebGL). Waits on Adrian to try it in
  Firefox: mouse orbit locked after Top/Front, Esc and badge unlock, cap pans/zooms but doesn't turn while locked.
- Open: Esc unlocks before it puts down a tool or leaves a mode (tape, section, workplane); say if that is wrong.
  No guide page or shortcuts-list entry yet.

### Adrian's try of the lock (2026-10-18): lock works; three findings

1. **3DxWare's own Top/Right/Front buttons** moved the view but did not lock it (his remapped buttons to
   Layerling's view commands did). Now: a camera 3DxWare sets exactly square to a side, from a view that was not
   already that side, is taken as Layerling's view button for that side (`squareView`), so it locks too.
2. **The orbit fix did not work.** The flip near straight down was not the camera passing over the top: there a
   twist moves the line of sight sideways across the top, and turning "up" back to the top made that a big swing
   of the heading, frame by frame. Now (`mouseLikeTurn` in `navlibCamera.ts`) the cap turns the view as the mouse
   does: the twist spins round the vertical, the tilt changes the angle and stops just short of straight down or
   up, roll is dropped; 3DxWare's pan and zoom are kept as they were on the screen. A test shows the old code
   drifting off; the new one holds. This replaces the `orbit-fix` commit's approach; the SpaceMouse PR should
   carry the new code.
3. **Zoom stops short in a locked view.** Cause not proven. Tried: 3DxWare is no longer told the view can't turn
   (`view.rotatable` stays true; the lock takes the turn back itself). Asked Adrian whether it was the cap or the
   wheel, and whether it still happens.

**Adrian's retest (2026-10-18):** the orbit fix works (the cap stops at the top). The lock is not yet what he
wants: Front and Right still show perspective (parallax), so they are not straight-on 2D views. Next: a view
button also switches to the flat (orthographic) view while locked; letting go puts back the view he had.
Built: `lockView` switches a perspective view to flat as it locks and back as it lets go; pressing O by hand while
locked means letting go leaves the projection alone. Waits on Adrian's try. Watch: the flat view zooms by its own
zoom range (`orthographicZoomRange`), which may be where a zoom now stops.

**Asked (Adrian, 2026-10-18):** pressing a view button (Top, Front, Right) a second time undoes it: back to the 3D
view he had before the lock. Built for every view button (cube, keys 1–6, Layerling's commands, 3DxWare's own).
Esc and the badge still only let go where the view is.
Adrian (2026-10-18): Esc "only says selection cleared". In headless Chromium (SwiftShader, `.scratch/esc-check.mjs`)
Esc did unlock, but left the camera on the side, so likely nothing seemed to happen and a second Esc cleared the
selection. Now Esc, the badge and the same view button again all go back to the 3D view from before the lock
(`leaveLockedView`); checked in that browser: Front then Esc, Front twice, Left then Top then the badge all land on
the starting view, selection kept. Adrian said Esc may be dropped if it is a hassle; kept, as it works.
