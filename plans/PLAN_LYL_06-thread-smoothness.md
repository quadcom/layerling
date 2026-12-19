# PLAN_LYL_06: threads stay smooth at large diameters

**Status (2026-12-19):** **built and tested** on branch `thread-smoothness` (`5109c6861`, from `main` 1.208.0+34),
merged into the 1.208 `my-mod` (`100fe6bad`), pushed, image built, **running on the server**. Combined tests:
typecheck OK, 13,693 unit tests pass. Not yet proven in a print. No upstream PR until Adrian has proven it.

**Adrian's answers (2026-12-19):** (1) a thread with no saved Quality follows its size automatically (Recommended
option chosen); (2) upstream PR: "save the PR for later when the solution is proven" - build it PR-ready on its own
branch from `main`, merge into `my-mod` for his server, open no PR until he has proven it in prints.

**Progress (2026-12-19):** an agent builds branch `thread-smoothness` from `main` (1.208.0+34) in its own worktree, box
project `layerling-thread`. Meanwhile `my-mod` is rebuilt on 1.208 as branch `my-mod-208` (worktree
`.claude/worktrees/m208`): `main` + `axis-lock`, `wheel-steps`, `view-lock`, `spacemouse` (their 1.208 versions, as in
PRs #2877-#2880) + the lock wired into 3DxWare + plans and the image workflow. Next: merge `thread-smoothness` into
it, test, swap it in as `my-mod` (merge -s ours, no force push), push, server.

## What was built (2026-12-19)

- A new thread leaves `threadQuality` empty = "follow the size": `automaticThreadQuality(diameter)` = the sides that
  keep the nominal circle within 0.005 mm (`ROUND_DEVIATION_TOLERANCE`, shared with round shapes through
  `cornersWithin()` in `roundness.ts`), rounded up to a multiple of 6 (hex heads, nuts and sockets need corners on
  columns), never below 48. Rod, bore, nut and screw of one size get the same count (nominal diameter, no clearance).
- `MAX_THREAD_QUALITY` 96 -> 510 (512 is not a multiple of 6). `MAX_THREAD_VERTICES` (140,000) still lowers tall threads.
- A typed Quality wins; designs that saved 48 keep 48. Before, every new thread stored 48 (catalog default) and
  `canonicalizeShape` wrote 48 onto threads without one; a very old file with no `threadQuality` now follows the size.
- Inspector: switch **Quality follows the size** above the Quality slider (like "Sides follow the size"); off keeps
  the shown number as typed, on clears the field. Shape defaults show the automatic count. Loader and defaults
  accept 12-510. Texts in 27 languages, guide chapter 9, MCP description, changelog.
- Column counts: M3 48 -> 48, M6 48 -> 60, M20 48 -> 102, 156.5 mm 48 -> 282.
- Light Shade, built with the project's mesh code from his .lyl settings and measured with `stl-arcs.mjs`: rod 10.24 mm
  flats / 0.168 mm off (saved 48, matches his print) -> 1.74 mm / 0.005 mm automatic (5,028 -> 29,548 triangles);
  bore 10.26 / 0.169 -> 1.75 / 0.005 (1,984 -> 11,684).
- STEP: a thread on its own goes to STEP as its exact helical body (already smooth); a thread inside a group goes as the
  group's mesh made into flat faces, which is Adrian's case, so it gets smoother once the group mesh is rebuilt.
- Tests (box): typecheck; 13,629 unit tests incl. new `threadSmoothness.test.ts`; the 15 thread e2e files (one case,
  `cadThreadStarts` four starts at 44 deg, pinned to Quality 48: its 24 sample points miss crest points that fail
  the check at every count, a sampling quirk of the test).

## For Adrian (to prove it)

His file keeps 48: on both threads (rod and bore) turn on **Quality follows the size**. Both sit inside groups, so
each group's mesh must be rebuilt afterwards (edit the thread inside the open group, or regroup), then export and
print. Not tried in the app yet. Open calls: the 48 floor (small threads unchanged) and 510 as the top.

## The problem

Adrian's "Light Shade v2" printed with flat spots and a noisy, ticking wall on his P1S. Measured from his STL
(11,076 triangles):

| Part | Radius | Segment length | Off the true circle | Cause |
|---|---|---|---|---|
| Thread (rod and bore, 156.5 mm) | 77-78 mm | 10.1-10.3 mm | 0.17 mm | thread Quality 48 = 48 columns per turn |
| Base outer edge (175 mm), parts of it | 87-88 mm | 5.73 mm | 0.047 mm | 96 sides baked into an older group mesh |
| Cone hole bottom | 72 mm | 4.70 mm | 0.038 mm | 96 sides baked into a group mesh |
| Everything else | - | 0.8-1.9 mm | 0.005 mm | automatic side count: fine |

The thread is the real problem. `threadQuality` (lib/threadGeometry.ts, `DEFAULT_THREAD_QUALITY = 48`, range
12-96 in steps of 6) is a fixed number of columns round the circle, whatever the diameter. That is fine for an
M6 bolt and far too coarse for a 156 mm lamp-shade thread. Even the maximum, 96, leaves 5.1 mm segments
(0.04 mm off). Plain round shapes don't have this problem: they use `automaticSideCount` (lib/roundSideCount.ts),
which follows the size and keeps every shape within 0.005 mm.

The STEP export doesn't avoid it: threads go into STEP as flat faces (292 planes, 33 circles in his file). Bambu
Studio's arc fitting can't help either, because the facets are already 10 mm straight lines.

## The fix (proposed)

1. Let thread columns follow the diameter like other round shapes: when Quality is left on automatic, use
   `automaticSideCount(diameter)` rounded to a multiple of 6. A typed Quality still wins.
2. Raise `MAX_THREAD_QUALITY` above 96 (for example to 512, like `MAX_HIGH_RESOLUTION_SIDES`). The existing
   `MAX_THREAD_VERTICES = 140000` cap already lowers the column count for very tall threads.
3. Old designs keep their saved 48 unless the user clears the field, so nothing changes under them.
4. Branch from `main` (PR-ready for upstream), then merge into `my-mod` (see the branch workflow).

Open questions for Adrian: whether he wants this as an upstream PR, and what the default should be for threads
with no saved Quality (automatic, or keep 48).

## Workaround until then

Set Quality to 96 on both threads (the rod and the bore it screws into) and re-export.
