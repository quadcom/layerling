# PLAN_LYL_05 — Catch up with upstream (1.91 to 1.207) and carry our features over

**Status (2026-12-18):** **built, tested, running on the server.** `my-mod` = upstream 1.207.0+95 + the four ported
features (`66fc02ffd`), pushed, image built, server updated (answers 200). Feature branches `axis-lock-2`,
`wheel-steps-2`, `view-lock-2`, `spacemouse-2` pushed to origin, PR-ready. **Not done:** Adrian's try (incl. the real
SpaceMouse checklist below); his three small decisions; PR texts shown to Adrian, then the four PRs opened.
**Branch names (2026-12-19, Adrian: yes):** the ported branches took the original names; `axis-lock`, `wheel-steps`,
`view-lock`, `spacemouse` now point at the 1.207 ports (locally and on origin), and the `-2` names are gone. The old
1.91 branches live on inside tag `my-mod-1.91`. Below, "`<name>-2`" means the branch now called `<name>`.

**Adrian's answers (2026-12-18):** "1 yes. 2 A. 3 yes, all" — (1) the approach below; (2) option (a): our 3DxWare
route becomes a second way in upstream's own "3D mouse" setting, sharing its speed and reverse switches; (3) offer
**every** feature to upstream as a PR (axis lock, wheel steps, view lock, SpaceMouse through 3DxWare). Show Adrian
each PR's text before it is opened (public).

Asked by Adrian, 2026-12-18: "should we look at pulling in upstream changes and including any of our features that
are not in the upstream?"

## Where things stand (2026-12-18)

- `main` and `my-mod` are on upstream **1.91.0**. `upstream/main` is at **1.207.0 + 95**: 5,641 commits ahead,
  4,191 files changed.
- Dry-run merges onto `upstream/main` (`git merge-tree`, nothing written) give conflicted files:
  `my-mod` 29, `axis-lock` 9, `wheel-steps` 16, `view-lock` 15, `spacemouse` 12. The big ones every time:
  `WorkplaneViewport.tsx`, `SketchWorkspace.tsx`, `LayerlingEditor.tsx`, `WorkspaceSettingsModal.tsx`, the message
  files, and the guide / What's New files.
- Our features against upstream:

| Feature (branch, plan) | In upstream? |
|---|---|
| Tap X / Y / Z to lock a drag to an axis, Blender style (`axis-lock`, PLAN_LYL_03) | No. Upstream only has the older "hold Shift" lock that 1.91 had too |
| Mouse wheel for fine steps in fields and while dragging (`wheel-steps`, PLAN_LYL_04) | No |
| View lock: view buttons lock the view straight on and flat, Esc or the same button go back (`view-lock`, PLAN_LYL_01) | No |
| SpaceMouse through 3DxWare's local server (`spacemouse`, later fixes on `my-mod`, PLAN_LYL_01) | **Partly**: upstream added its own "3D mouse" over **WebHID** (#1013, #2010: own speed slider, reverse switch per direction, Bambu/Orca mouse schemes). WebHID is Chrome/Edge only, so it does **not** work in Firefox, Adrian's browser. Ours goes through 3DxWare and works in every browser |
| Fork image workflow (`fork-image`, PLAN_LYL_02) | Fork-only, stays on `my-mod` |

## Approach (recommended)

1. Tag the old line: `my-mod-1.91` on today's `my-mod`, so the running image can always be rebuilt.
2. Fast-forward `main` to `upstream/main`; `npm install` (new dependencies since 1.91).
3. Port each feature branch onto the new `main` one at a time, as new branches (`axis-lock-2`, `wheel-steps-2`,
   `view-lock-2`, `spacemouse-2`), PR-ready as before: resolve the conflicts by hand against upstream's new code,
   not by taking either side whole. Order: axis-lock, wheel-steps, view-lock, spacemouse (the last two touch each
   other).
4. Each port: type check and the full unit suite on the build box, and a check in headless Chromium (memory: the
   Chrome tool has no WebGL).
5. New `my-mod` = new `main` + every ported branch + the fork-only commits (plans, image workflow, SpaceMouse
   fixes). Swap it in for the old `my-mod` only when all pass; then push, build the image, update the server.
6. Adrian tries it on the server.

Why not one big merge of upstream into `my-mod`: the merged branches would no longer be PR-ready, and 29 files of
conflicts at once are harder to check than four small sets.

## Decisions for Adrian

1. **Go ahead with the approach above?**
2. **SpaceMouse vs upstream's 3D mouse.** Options: (a) keep ours as a second way in upstream's own "3D mouse"
   setting ("through 3DxWare" next to "WebHID"), sharing its speed and reverse switches — best for a PR, most
   work; (b) keep ours as its own setting beside theirs; (c) drop ours and use theirs — would not work in Firefox.
3. **PRs to upstream** (henmedia/layerling): which features, if any. Still his call (open since 2026-10-18).

## Progress

- 2026-12-18: tag `my-mod-1.91` (= `692f3ef9`, what the server ran) pushed; `main` fast-forwarded to upstream
  `60dc96211` and pushed to origin.
- 2026-12-18: four ports started in parallel, each in its own worktree and its own build-box project:
  `axis-lock-2` (box `layerling-axis`), `wheel-steps-2` (`layerling-wheel`; upstream already steps number fields with
  the wheel, so only the missing parts are ported), `view-lock-2` (`layerling-viewlock`; no SpaceMouse code in it),
  `spacemouse-2` (`layerling-3dx`; the 3DxWare route as a third `SpaceMouseWay` beside upstream's WebHID and game
  controller ways, sharing their speed slider and reverse switches; `squareView` calls upstream's view button, the
  lock is wired only when merged with `view-lock-2`).
- Next: review each port, then a new `my-mod` = `main` + the four + fork-only commits (plans, image workflow), tests,
  push, server; Adrian tries it; then PR texts to Adrian before opening.
- Box projects `layerling-*` can be deleted from the dashboard when done.
- **`view-lock-2` done** (2026-12-18): `a7529907d` (lock, tests, texts in 27 languages), `805b465d0` (guide and
  changelog). Upstream has nothing like it (its P "look onto the workplane" moves once, no lock). API for the SpaceMouse
  merge: `setViewCubeFace(face)` presses a view button (locks; same side again goes back), `goBackFromHold()`,
  `letGoOfHeldView()`, `heldViewRef.current`; from camera code, `state.controls.enableRotate === false` means locked
  (upstream's WebHID hook now honours it). Helpers in `components/workplane/viewLock.ts`, `stopCameraTurn` in
  `cameraRig.ts` (finishes a running cube turn when locked). Changes from the old lock: Esc now follows upstream's
  fixed order (an open tool closes first, then the lock); saved views 7-0, P and a restored design view let go of the
  lock; Shift + the locked side's key only zooms. Typecheck OK; full suite OK apart from time-outs in mesh/CAD/upload
  tests (4 fail on plain main too; one perf test looked like box load). Browser check on the build box (SwiftShader):
  12 checks pass. Small known issues: ~0.002 deg drift after a fast turn then a view button (upstream's cube does the
  same); leaving a design while locked saves the flat side view.
  **For Adrian:** (1) Esc order: keep upstream's (tool first, then the lock) or let the lock go first as before?
  (2) Should P (look onto the workplane) also lock the view?
- **`wheel-steps-2` done** (2026-12-18): 5 commits `5f2981f34`..`74b22cc70`. Upstream already had the wheel in
  clicked panel fields (properties, Edge, Split, Section, sketch shape fields), Shift by the grid, arrow keys: kept
  theirs, only added our "length step" setting (Auto = upstream's behaviour). Ported: the wheel in every other number
  field (`lib/wheelAnyField.ts`, marked fields only, as upstream moved many to `inputMode="text"`), a clicked size box
  takes the wheel, the wheel while dragging in 3D (also upstream's new handles: slide arrows, corner radius, top edge
  rounding, slope end, narrow end) and in sketches (turn amount added after upstream's new 1 deg / 22.5 deg snap), Z +
  wheel zooms while drawing, three searchable settings rows under Measurement. The custom snap grid field now steps in
  mm in an inch workspace. 7 new messages and guide text in all 27 languages (translations by the agent, unchecked);
  What's New card in en/da/de. Typecheck OK; focused tests 221 pass; full suite: 8 files timed out while four suites
  ran at once, all pass alone. No browser check yet (do one on the combined `my-mod`).
- **`spacemouse-2` done** (2026-12-18): `08a0e7e68` (lib + tests), `e0ce7dc32` (wiring, settings, 27 languages),
  `bb072aa23` (guide, What's New). `SpaceMouseWay` = `"hid" | "pad" | "3dx"`; 3DxWare first: while its session is up
  (`spaceMouseDriverActive()`) upstream's WebHID/gamepad loop does nothing (jsdom test: no double motion). Switch
  "Through 3DxWare" (`layerling.spaceMouse3dx`): default on where there is no WebHID (Firefox, Safari), off in
  Chrome/Edge (no local-network prompt for every Chrome user). Speed and reverse: per-part factor
  `spaceMouseSpeedFactor(step)` (default 5 = 1), negative when reversed, applied to the frame's screen-space move
  (shift/lift/zoom) and inside `turntableTurn(before, sent, scale)` (tilt/twist); flat zoom `step ** factor`; sketch
  too. Our settings page folded into upstream's `SpaceMouseSetting.tsx`; our `lib/spaceMouse.ts` became
  `lib/navlibCommands.ts`. Host hooks `held()` (upstream's guards) and `motion()`. Command ids and the app name
  "Layerling" unchanged, so 3DxWare button mappings should survive. Typecheck OK; full suite: 11 files failed under
  load (geometry/upload/speed), all pass alone with the 3D mouse tests (536). Not tried in a browser.
  **Merge with `view-lock-2`:** add `locked: () => heldViewRef.current !== null` (or `state.controls.enableRotate ===
  false`) to the `createNavlibCameraModel` host; `squareView` and the 3dx view-face command handler call
  `setViewCubeFace`, which on `view-lock-2` already locks (same side again goes back).
  **Adrian's checklist (Firefox, real SpaceMouse):** Settings > Controls > 3D mouse shows "Through 3DxWare" ticked and
  connected; turn over the top; zoom right up to a part; reverse box and speed slider act live; mapped buttons and
  3DxWare's Top/Front/Right work (and lock); sketch pans/zooms; Simplify mesh turns both halves; pivot ball shows;
  mouse drag after going over the top sets upright; unticking stops the cap.
- **`axis-lock-2` done** (2026-12-18): `b0abeb00d` (sketch), `3e9535834` (3D tape measure and body drag),
  `9c143b326` (shortcuts, guide, What's New, changelog). Rebuilt by hand on upstream's rewritten sketch and viewport:
  a lock wins over upstream's new Shift alignment; body drag passes the axis into upstream's `dragAxisLock`; the tape
  measure wraps `resolveFreeTapeCandidate`; lock line in `workplane/axisLockLine.ts`; keys read with `pressedKey()`
  (works on Cyrillic, Greek, Hebrew, Arabic layouts). New: X, Y, Z added to `LISTED_ONLY_KEYS` in
  `customShortcuts.ts` (upstream's own "keys of your own", added after 1.91, would swallow the tap; upstream's tests
  require listed keys to be refused). Upstream's new Arc tool gets no lock. Texts and guide in 27 languages
  (agent's translations, unchecked); What's New en/da/de. Typecheck OK; 256 targeted tests pass; 7 time-outs under
  load pass alone on main and the branch. No browser check.
  **For Adrian:** keep X, Y, Z reserved (a personal shortcut already on them is dropped), or leave them free (a
  personal key then wins over the lock)?

- **Combined** (2026-12-18) on branch `my-mod-new` (worktree `.claude/worktrees/combine`): `main` + `axis-lock-2`,
  `wheel-steps-2`, `view-lock-2`, `spacemouse-2`, then the fork-only files (plans, `docker-my-mod.yml`) and the lock
  wired into the 3DxWare camera model (`locked: () => heldViewRef.current !== null`). Clashes: axis lock vs wheel in
  `SketchWorkspace.tsx` (4 spots: lock's `drawTowards`/`dragTowards` plus the wheel's nudge on top) and 27 sketch
  guide chapters + changelog (kept both lines); the two badges side by side in the viewport; both What's New cards
  kept. Plan files are edited on `my-mod-new` from here on.
- Pending decisions (defaults used until Adrian answers): Esc order = upstream's (tool first, then lock); P lets go
  of a lock; X, Y, Z reserved.

- Tests on the combined build (box): typecheck OK; full suite 13,255 passed after one fix (What's New cards of one
  topic must sit together). Browser check on the box (headless Chrome, SwiftShader): the view-lock script's 12
  checks pass, no page errors.
- `my-mod` swapped in without a force push: `git merge -s ours my-mod` on the new branch, then a fast-forward. The old
  line stays in history and as tag `my-mod-1.91`.
- Worktrees and helper branches removed. Build-box test projects `layerling-axis`, `layerling-axis-main`,
  `layerling-wheel`, `layerling-viewlock`, `layerling-3dx` left for the box to prune (or delete their cards).
- Local `node_modules` is still from 1.91: run `npm install` before any local typecheck.

- 2026-12-19: upstream released 1.208 meanwhile; `main` fast-forwarded to `9597eaf88` and merged into each branch
  (fixes: the presentation turntable lets go of a view lock; 3DxWare buttons follow presentation mode's key rules and
  the 3D mouse pauses the turntable; the wheel step comes after the lift arrow's new height snap, Cmd = Ctrl; upstream's
  presentation key test moved from X/Y to G/K). **PRs opened: #2877 view-lock, #2878 axis-lock, #2879 wheel-steps,
  #2880 spacemouse**, all mergeable. `my-mod` (the server) still has the 1.207 versions; bring it to 1.208 by merging
  `main` and the four branches when convenient (another session also works on `my-mod`).
- 2026-12-19 (later): done. `my-mod` rebuilt on 1.208 from `main` + the four PR branches + lock wiring + fork files +
  `thread-smoothness` (PLAN_LYL_06); old line joined with `merge -s ours`; `100fe6bad` runs on the server.

## Open

- Nothing started. The SpaceMouse zoom-wall and tilt fixes (2026-12-18) are on the old `my-mod` and must come along
  with the SpaceMouse port.
