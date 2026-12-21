# PLAN_LYL_07: threads wider than 160 mm

**Status (2026-12-21):** **built and tested** on branch `thread-diameter` (`cd8fd4ed5` + fix `e59d0680a`, from
`main` 1.210.0), merged into `my-mod`, pushed, image built, **running on the server** (`153d160f4`). Tests: full suite once (3 failures, all fixed), then the fixed
tests + typecheck on the merged `my-mod` (Adrian asked to skip a second full run). No upstream PR yet: Adrian
decides once he has used it.

**Why:** Adrian (2026-12-21) could not make a thread wider than 160 mm, which blocked a project. The cap was
upstream's own `MAX_THREAD_DIAMETER = 160`, also hard-coded as `160` in the project loader and the shape
defaults.

## What was built

- `MAX_THREAD_DIAMETER` 160 -> **500 mm** (typed; in `threadDiameterLimits.ts`, re-exported by `threadGeometry`); new `THREAD_DIAMETER_SLIDER_MAX = 160`, so the properties
  slider keeps its range and a typed value goes beyond it (`typedMax`, the way upstream lets a cylinder pass its slider).
- `lylProject.ts` (opening a saved project) and `workplaneSettings.ts` (shape defaults) use the constants instead of
  a bare `160`, so a saved 220 mm thread opens and a wide default is kept.
- Pitch, depth, nut size and Quality already follow the diameter; `MAX_THREAD_VERTICES` still caps tall threads.
- Test: `tests/unit/threadLargeDiameter.test.ts` (clamp at 500, 300 mm rod and nut build at full width, tidy,
  project round-trip, shape defaults).

## Progress

- 2026-12-21: branch tests (thread suites + typecheck) pass on the build box. Full suite on merged `my-mod`: running.
- 2026-12-21: first full run: 14,862 passed, 3 failed (names not captured; the log kept only totals). Rerun
  with full log streaming started. Still unknown whether the 3 failures are mine or pre-existing (memory notes one
  known failing upstream test). Do not push or deploy until this is settled.
- 2026-12-21: all 3 were mine. `audit-gp24-06-scale-percent` expected the 160 mm clamp (now clamps at 500; a new
  thread is 5x as long as wide, so its size cap is 5000 there). `startPageImports` (2 tests): importing the limits
  from `threadGeometry` into `workplaneSettings` pulled three.js onto the start page; the limits now live in
  `threadDiameterLimits.ts`. Fix `e59d0680a` on the branch, merged into `my-mod` (`cbaeec2a`); the 3 tests and
  typecheck pass there.

## Open

- Watch item (Adrian, 2026-12-21): a body under a thread "went out of proportion" while he changed the thread's
  diameter, so the two passed through each other. Not reproduced: a probe showed rod and nut keep centre and bottom
  through the Diameter field; only a screw with Grow from center on sinks (its head grows). Typing in the on-object
  size labels grows from the opposite side. Adrian keeps watching; reopen if it happens again.
- Not yet proven in Adrian's own design. 500 mm is a guess at "big enough"; Adrian can ask for more.
- Upstream PR from `thread-diameter`: only if Adrian wants it.
