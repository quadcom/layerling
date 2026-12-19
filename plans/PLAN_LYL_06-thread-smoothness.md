# PLAN_LYL_06: threads stay smooth at large diameters

**Status (2026-12-19):** go-ahead given, being built (handed over from the "stepping issues" session).

**Adrian's answers (2026-12-19):** (1) a thread with no saved Quality follows its size automatically (Recommended
option chosen); (2) upstream PR: "save the PR for later when the solution is proven" - build it PR-ready on its own
branch from `main`, merge into `my-mod` for his server, open no PR until he has proven it in prints.

**Progress (2026-12-19):** an agent builds branch `thread-smoothness` from `main` (1.208.0+34) in its own worktree, box
project `layerling-thread`. Meanwhile `my-mod` is rebuilt on 1.208 as branch `my-mod-208` (worktree
`.claude/worktrees/m208`): `main` + `axis-lock`, `wheel-steps`, `view-lock`, `spacemouse` (their 1.208 versions, as in
PRs #2877-#2880) + the lock wired into 3DxWare + plans and the image workflow. Next: merge `thread-smoothness` into
it, test, swap it in as `my-mod` (merge -s ours, no force push), push, server.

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
