# Upstream PR texts (PLAN_LYL_05) — drafts for Adrian

**Status (2026-12-19):** **opened** on henmedia/layerling, all four mergeable: #2877 view-lock, #2878 axis-lock,
#2879 wheel-steps, #2880 spacemouse (https://github.com/henmedia/layerling/pull/<n>). Pictures on the fork's `pr-media`
branch (keep it until the PRs are closed). Next: answer review comments; when merged upstream, merge `main` into
`my-mod` and drop the fork's own copies. Earlier note: Each goes to `henmedia/layerling` from `quadcom:<branch>` into `main`.
Before opening: Adrian reads and OKs each text; the `[ ]` items under "Before opening" are done; screenshots added
where marked. Base: upstream `main` at `9597eaf88` (1.208.0+34), merged into each branch 2026-12-19.

Order suggested: view lock, axis lock, wheel steps, 3D mouse (the 3D mouse PR is the largest; the others are
independent of each other).

---

## PR 1 — branch `view-lock`

**Title:** View lock: a view button holds the view to its side, flat, until it is let go

```markdown
## Summary

A face of the view cube, or the keys 1 to 6, now also *hold* the view on that side, for lining parts up by eye.
The held view is shown flat (orthographic), and the mouse, touch and a 3D mouse can no longer turn it; panning and
zooming still work. A small lock badge on the cube's corner shows it.

- Letting go: Esc, the badge, or the same view button again go back to the view from before: its pivot, distance,
  zoom and projection.
- Home, a corner, edge or drag of the view cube, the arrow keys, a saved view (7 to 0), looking onto the workplane
  (P), the presentation's turntable and opening a design's own view let go of it where it is.
- Switching the projection by hand (O) while held keeps that projection afterwards.
- Shift with the held side's key only frames the selection, as before.
- A view cube turn still running when a pan or zoom takes over is finished on its side first (`stopCameraTurn`), so a
  held view never stops between two sides.
- Only the main view holds; the second view window is unchanged.
- Texts in all 27 languages, the Esc key in the shortcut list, the guide and the changelog.

## Pictures

![A box in a held Front view: flat, with the lock badge on the view cube's corner](https://raw.githubusercontent.com/quadcom/layerling/pr-media/pr-media/view-lock-badge.png)
A held Front view: shown flat, the lock badge on the view cube's corner. A click on it, Esc or Front again go back.

## Testing

- [x] `npm run typecheck`
- [x] `npm test`: all pass (some mesh, CAD and upload tests can time out on a busy machine, on `main` too).
      New `tests/unit/viewLock.test.ts` (6 tests).
- [x] `npm run test:e2e`: 396 files, 3,058 tests pass, with all four of these PRs together (run before the merge of
      1.208.0; CI runs it again).
- [x] Manually tested: scripted in headless Chrome (SwiftShader) on a dev server: a cube face locks, flattens and
      shows the badge; a right drag does not turn it; Esc, the badge and the same key go back to the exact earlier
      view; O while held keeps the lock; Home and a cube corner let go; no page errors.

## Notes

- Esc order: it follows the editor's existing order. With a tool open (the tape measure, say), the first Esc closes
  the tool and the second lets go of the view. Happy to move it first if you prefer.
- Leaving a design while a view is held stores the flat side view as the design's view.
- The WebHID / game controller 3D mouse also respects the lock (4 lines in `useSpaceMouse.ts`).
- No change to storage, import, export, grouping or undo/redo.
```

---

## PR 2 — branch `axis-lock`

**Title:** Axis lock keys: tap X, Y or Z while drawing, dragging or measuring, as in Blender

```markdown
## Summary

While something is being drawn or dragged, a tap on X or Y (and Z in the tape measure) holds the move to that axis
until the point is placed or the drag ends; the same key again lets go. It works as in Blender, and it is an
addition to Shift, which keeps working as before (a tapped key wins over Shift).

- **Sketch:** while a line is drawn or a point, line or selection is dragged, X keeps it level and Y upright. A dashed
  line along the axis and a badge at the top show the lock. While locked, a moved selection does not snap to other
  points, as with Shift.
- **3D view:** a dragged body takes X and Y on the workplane's axes (passed into the existing `dragAxisLock`).
- **Tape measure:** after the first point, or while one of its ends is dragged, X, Y or Z keeps the point on the axis
  through where it started. A corner or edge under the pointer gives its position along that axis, faces no longer
  catch the pointer, and elsewhere the pointer picks the spot on the grid. So a part's height can be measured from
  its top corner straight down to the plate.
- Keys are read with `pressedKey()`, so they work on Cyrillic, Greek, Hebrew and Arabic layouts too.
- Texts in all 27 languages; guide chapters 4, 7 and 10 in every language; a What's New card (en/da/de); changelog.

## Pictures

![A sketch line held to X: a dashed line along the axis and the badge "Locked to X"](https://raw.githubusercontent.com/quadcom/layerling/pr-media/pr-media/axis-lock-sketch.png)
A sketch line held to X after a tap on X.

![The tape measure from a box's top corner straight down, held to Z, reading 24.03](https://raw.githubusercontent.com/quadcom/layerling/pr-media/pr-media/axis-lock-tape.png)
The tape measure held to Z from the box's top corner: the height straight down to the plate.

## Testing

- [x] `npm run typecheck`
- [x] `npm test`: all pass (a few time-outs under load pass when run alone, on `main` as on this branch).
      `tests/unit/axisLock.test.ts` has 10 tests, incl. non-Latin keyboards and the reserved keys.
- [x] `npm run test:e2e`: 396 files, 3,058 tests pass, with all four of these PRs together (run before the merge of
      1.208.0; CI runs it again).
- [x] Manually tested on the editor, incl. the tape measure

## Notes

- **Keys of your own:** X, Y and Z are now listed in the shortcut list, so they are refused as keys of your own (added
  to `LISTED_ONLY_KEYS`, as J is). A key of your own runs first and would otherwise take the tap. A key of your own
  already set on plain X, Y or Z is dropped. Ctrl+X/Y/Z and Alt+X are not affected.
- One upstream test changed: the presentation mode test used plain X and Y as keys of its own; it now uses G and K,
  as X and Y are reserved here.
- The new Arc tool has no axis lock yet.
- The translations other than English were not checked by native speakers.
```

---

## PR 3 — branch `wheel-steps`

**Title:** Mouse wheel for fine steps: while dragging a handle, a body or a sketch point, and in every number field

```markdown
## Summary

The mouse wheel fine-tunes what is being changed, instead of zooming, while something is held:

- **3D view:** while a size, height, lift, slide, corner radius, top edge rounding, slope end or narrow end handle is
  held, each notch makes it a step longer or shorter, after the grid (0.01 mm by default; Shift 0.1 mm, Ctrl and Alt
  finer). A turn handle turns by 0.1° a notch. A dragged body goes a step further along the axis it moves on most.
- **Sketch:** while a point, line, selection or picture is dragged, each notch carries it a step further along the
  drag; while a line or measurement is drawn, it gets a step longer or shorter. Turning adds the turn step after the
  pointer's own snapping (which would swallow so fine a step). Z held while turning the wheel zooms, as before.
- What the wheel added stays until the drag ends or the point is placed.
- **Number fields:** the fields that already step with the wheel (properties, Edge, Split, Section, sketch shape
  fields) are unchanged. Every other number field (the size boxes beside a body, the move and ruler boxes, the
  sketch's boxes, import and settings fields) now steps too once clicked into, through one listener on the window
  (`lib/wheelAnyField.ts`); only fields marked with `data-wheel-step` take it. A clicked size box beside a body keeps
  the wheel instead of handing it to the camera.
- **Settings, Measurement:** three new rows: the step for length fields (Auto keeps each field's own step, which is
  today's behaviour), the step while dragging, and the step while turning.
- Texts in all 27 languages; guide chapters 3 and 7 in every language; a What's New card (en/da/de); changelog.

## Pictures

![The three wheel step rows under Measurement in the workspace settings](https://raw.githubusercontent.com/quadcom/layerling/pr-media/pr-media/wheel-settings.png)
The three new rows under Measurement.

![A box's height handle on a 1 mm grid, fine-tuned with the wheel to 24.03 mm](https://raw.githubusercontent.com/quadcom/layerling/pr-media/pr-media/wheel-handle.png)
The height handle dragged to 24 mm on the 1 mm grid, then three wheel notches: 24.03 mm.

## Testing

- [x] `npm run typecheck`
- [x] `npm test`: all pass (time-outs under load pass when run alone). `tests/unit/wheelValueStep.test.ts` and the
      i18n, guide and What's New tests.
- [x] `npm run test:e2e`: 396 files, 3,058 tests pass, with all four of these PRs together (run before the merge of
      1.208.0; CI runs it again).
- [x] Manually tested on the editor: handles, a dragged body and sketch drags

## Notes

- **Behaviour change:** the wheel no longer zooms while a handle, a body or a sketch item is held; it nudges it.
  Without anything held, the wheel zooms as before.
- **Storage:** three new workspace settings with defaults; nothing else stored changes.
- **Undo/redo:** a drag fine-tuned with the wheel is still one step, written when the drag ends.
- The lift arrow adds the wheel's step after its new height snap, as the slide arrows do; Alt still turns the snap off.
- Cmd counts as Ctrl on a Mac, as in `useWheelField.ts`.
- The custom snap grid field is always in millimetres, so it now steps in millimetres in an inch workspace too.
- The translations other than English were not checked by native speakers.
```

---

## PR 4 — branch `spacemouse`

**Title:** 3D mouse: a third way, through 3DxWare, so it works in Firefox and Safari too

```markdown
## Summary

3Dconnexion's driver, 3DxWare, runs a local server (`wss://127.51.68.120`, port from `/3dconnexion/nlproxy`) that
moves a page's camera itself; this is how some web CAD tools support the SpaceMouse. This adds it as a third way for
the 3D mouse, next to WebHID and the game controller (#1013, #2010):

- It works in every browser, including Firefox and Safari, which have no WebHID.
- 3DxWare does the motion, using its own settings and axis handling, so the directions are the same in every
  browser and do not change with how the browser sees the device (see the back and forth in #2257).
- 3DxWare's button panel lists the editor's commands (the command search's list plus fit, home, flat/normal view and
  the six sides), so they can be put on the SpaceMouse's buttons. Its own Top, Front, Right... buttons do what the
  view buttons do.

What's in it:

- `lib/navlib.ts`: a small WAMP v1 client of our own for that server (no 3Dconnexion code).
- `lib/navlibCamera.ts`: the 3D view's answers to 3DxWare. The view turns as a turntable and carries on over the top
  (upside down, not rolled; a turn with the mouse sets it upright again, and the view cube turns over with it). The
  orbit target stays on the line of sight and inside the pivot limits, so a zoom goes right up to the model.
- `lib/navlibSketch.ts`: the sketch, a flat view that only pans and zooms. The Simplify mesh compare turns both
  halves.
- `lib/spaceMouseConnection.ts`: finds 3DxWare, keeps the connection, tells it when the page is in front, passes
  button commands on. 3DxWare's pivot shows as a small ball while it turns the view.
- `SpaceMouseWay` gains `"3dx"` with its own reverse switches. The 3D mouse speed and the reverse switches scale and
  turn round each part of 3DxWare's motion (shift, lift, zoom, tilt, twist); the default speed changes nothing.
- While 3DxWare drives the view, the WebHID and game controller ways leave it alone, so one push never moves the view
  twice. The same guards as the other ways: not behind a dialog, during a drag or in a hidden tab.
- In presentation mode 3DxWare's buttons run only the view commands and the presentation's own, as the keys do, and
  the 3D mouse pauses the turntable while it moves the view, as a hand does.
- **Settings, 3D mouse:** a "Through 3DxWare" switch with its status. On by default where the browser has no WebHID
  (Firefox, Safari); off in Chrome and Edge, so their users get no local network prompt unless they want this way.
- Texts in all 27 languages, the guide's 3D mouse section and a What's New card.

## Pictures

![The 3D mouse settings: Through 3DxWare ticked and connected, the reverse switches and the speed slider](https://raw.githubusercontent.com/quadcom/layerling/pr-media/pr-media/3dmouse-settings.png)
The 3D mouse settings in Firefox, connected through 3DxWare.

## Testing

- [x] `npm run typecheck`
- [x] `npm test`: all pass when run alone (some geometry and upload tests time out under load). New
      `tests/unit/navlib.test.ts` (client, camera, sketch, speed and reverse) and `tests/unit/spaceMouse3dxWay.test.ts`
      (which way wins, no double motion, separate reverse switches).
- [x] `npm run test:e2e`: 396 files, 3,058 tests pass, with all four of these PRs together (run before the merge of
      1.208.0; CI runs it again).
- [x] Manually tested with a SpaceMouse Pro/Enterprise and 3DxWare 10 in Firefox on Windows

## Notes

- **Storage:** two new keys, `layerling.spaceMouse3dx` (the switch) and `layerling.spaceMouseInvert3dx` (its reverse
  switches).
- 3Dconnexion's own JavaScript library is not used: it is not open source. The client is written from the protocol.
- If the view lock PR is merged too, one line ties them together: 3DxWare may then pan and zoom a held view but not
  turn it (`locked: () => heldViewRef.current !== null` in the camera model's host).
- Chrome may ask for "local network access" before a page from another host can reach `127.51.68.120`.
```

---

## Before opening (for Claude)

- [x] 2026-12-19 Adrian: "I tested the 3dxware and it works" (1.207 build on his server, Firefox).
- [x] 2026-12-19 Adrian: "axis lock works" (1.207 build on his server).
- [x] 2026-12-19 Adrian: "keep your defaults and open the PRs, scroll steps works": texts OK; Esc order as upstream's
      (tool first, then the lock), P lets go of the lock, X/Y/Z reserved; wheel steps tried on his server.
- [x] Adrian tries axis lock, wheel steps and the SpaceMouse checklist on his server (1.207 build); tick "Manually
      tested" only for what he tried.
- [x] `npm run test:e2e` on the build box, 2026-12-19, on `my-mod` (all four together): 396 files, 3,058 tests pass.
- [x] Screenshots taken 2026-12-19 (`.scratch/pr-shots/`, five on the build box, the 3D mouse one by Adrian in Firefox).
- [ ] When opening: push them to an orphan branch `pr-media` of the fork, folder `pr-media/` (the links above point there).
- [ ] Upstream moved on to 1.208.0+34 (`9597eaf88`, 326 commits) and every branch conflicted (2-5 files). 2026-12-19:
      `main` fast-forwarded and pushed; four agents merge `main` into each branch in their own worktrees and test on the
      box (`layerling-pr-*`). Then: push the branches and `pr-media`, open the four PRs.
- [ ] End each body with the Claude Code line (attribution rule).
