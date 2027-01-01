# PLAN_LYL_10: upstream 1.220 in a copy beside the working one

**Status (2026-12-31):** built, tested, pushed and **running beside the working copy** (`2f0fc1153`, service `layerling-next`, port 3002; editor opens in a browser without errors); `my-mod` (the working version, 1.211) is unchanged. Not tried by Adrian yet.

**Why:** Adrian: take upstream's newest, put it on the server with his other mods, on a separate branch so there is a
working copy to go back to. Upstream has no dev channel: `main` is it, with releases almost daily.

**Side by side, not in place:** upstream's design format 7 (large designs) and 6 (much paint) cannot be opened by 1.211, so
going back by swapping the image could leave designs unreadable. The new version runs on a port of its own, which
also gives it browser storage of its own; designs come over by exporting and importing.

- Contains: upstream `main` 9618199b, everything in `my-mod`, `spacemouse-object-mode`, `spacemouse-report-30s`.
- 3D mouse camera (`navlibCamera.ts`): the new branch's (upstream's own-camera steps without the 1/5 damping), not my-mod's.
- Thread quality: upstream's mark `threadQualityAuto` with our roundness rule, now in steps of 12 (steps of 6 left some
  threads 0.005 mm too wide or narrow). Threads saved without a Quality go on following their size. 500 mm limit kept
  (Adrian, 2026-12-31: the old limit was "a biggie stopping a project completing"); a test covers 300 and 500 mm.
- X-ray button and "Quality follows the size" got the help cards upstream now asks for.
- Tests: full suite once in 6 parts on a busy box; every failure fixed or a timeout, and all those files pass since. The
  full suite was not run again after the fixes.

**Next:** Adrian tries it (3D mouse in each mode, a large thread, his usual designs). Good: fast-forward `my-mod` to it.
Not good: stop the copy; nothing else to undo.

**Adrian (2026-12-31):** "V1.211.0?. No warning in fly mode but control is impossible". That was the old copy (only it shows
1.211.0 and it has no warning; the new one shows 1.220.0), so the warning is still untested. It does show that Fly is unusable
on his PC too, not only Jeff's. Open risk: the warning needs a full second of steady movement, and someone who loses control may let go sooner.

**Warning tested by Adrian on the new copy (2026-12-31), Fly mode (`MotionModel` FreeCamera), own model:** first "No warning", then "it finally
showed me but only after a lot of flying around". So the notice itself works; it comes too late. Likely cause: the limit is in target
distances (6 a second) while flying modes go at a fixed pace, so it fades with distance: Jeff's Helicopter recording trips it
80% of the time at 270 mm, 52% at 400, 10% at 600, never at 1000 (`.scratch/dist.py`). Lowering the limit would catch Object mode
(up to 4.3). Candidate: `pivot.visible` false at the start of a motion (Helicopter false, Object true three times), not yet seen for
Fly, Target Camera or Drone. **Waits on Adrian:** a 30 s report in Fly (and the other two if he can) from port 3002. Then fix it on
`spacemouse-object-mode`, merge into `my-mod-next`, test against all recordings. No PR before that.

**Fixed (2026-12-31, from Adrian's Fly recording):** 3DxWare hid its pivot in all 14 Fly motions (Helicopter too; shown in all three Object
recordings). The warning now comes after 0.5 s of moving with the pivot hidden, unless the view turns round its target
(Object mode with the pivot hidden by the user); the speed sign stays as a second way. Replay of the five recordings: Fly at
0.8 s, Helicopter 0.5 s, Object never. Type check and 184 3D mouse tests pass on the branch. Target Camera and Drone have no recording of their own.
This sign also tells the flying modes apart, so slowing only those down would now be possible (not asked for).

**Upstream 2.0 (v2.0.0, 2027-01-01; 422 commits past our base), checked 2027-01-01:**
- Report: Discussion #3225 (shippa). Three points: (1) sideways tilt turned the view: fixed in 1.219, in `my-mod-next`, not in `my-mod`.
  (2) Flat view after a click on Top or Bottom did not turn with the cap: fixed in 2.0 (`8b4d16858`: no `view.constructionPlane`
  in the 3D view; shippa confirmed on the device). **Missing in both of our copies**; comes with a merge of 2.0.
  (3) **Open, upstream asked @quadcom:** shippa wants the tilt to stop at the top and bottom as with the mouse, since past it the rotation
  reverses. Going over the top was Adrian's own wish (2026-12-18: "hard stops"). Proposal: a tick box for it. Waits on Adrian.
- Our fixes: untouched by 2.0. The 1/5 damping is still in 2.0, so the PR is still needed. `spacemouse-object-mode` merges with a
  changelog conflict only.
- `my-mod-next` conflicts with 2.0 in 6 files. The real one is the taper: 2.0 adds side angles to the Taper card, where ours shows percent.
  2.0 still caps threads at 160 mm (three places), so ours must be kept again. 2.0 also adds "Make the matching part" for threads.

**Adrian's answers (2027-01-01), replacing "Waits on Adrian" in (3) above:** over the top or bottom there should be "no
flip, spin or twist", it "just kept going". Taper: upstream's angles are fine in place of our percentages ("I never
specified using a percentage value"). The thread diameter should go upstream as its own PR. He agreed to the next steps
(merge 2.0 into the 3002 copy; tick box to stop the tilt, off by default).

**Where the work stood (2027-01-01, check git for anything later):** `spacemouse-over-top` (over the top, plus the tick
box) and `thread-diameter` built; type checks and related tests pass. 2.0 was being combined into the 3002 copy with
upstream's taper angles. The full test run on the combined version was still going on a busy box, 11 test files failing
so far (to be rechecked one by one). Port 3002 not updated yet. PR texts and the reply to shippa are drafted in
`PR_TEXTS_LYL_10.md`, nothing posted.

**Open for Adrian:** (a) the Fly / Object mode warning check, wanted before the first PR; (b) told to him, not yet answered:
well past the top, seen from the side upside down, the twist direction still switches (after he stops twisting) so the
part follows his hand.

**Sent out (2027-01-01, Adrian: "yes it did. push everything out."):** the faster warning works for him in Fly and stays away in Object mode.
Upstream PRs: **#3324** (`spacemouse-object-mode`), **#3325** (`spacemouse-over-top`, stacked on #3324), **#3326** (`thread-diameter`, up to
500 mm); reply on Discussion #3225. `my-mod-next` pushed with upstream 2.0 (not the 148 commits after it, which the PR branches have).
Full suite on `my-mod-next`: all real failures fixed; left are 3 speed limits missed on a busy box and 2 upstream tests that are out of date
(`toolbarMenusAboveStatus`, `ag35GViewport`).
**Open:** Adrian tries over the top with his mouse on 3002; upstream's answers on the PRs; then `my-mod` takes `my-mod-next`.

**Adrian tried over the top (2027-01-01):** "I think I saw a roll after two or so revolutions", with a 30 s recording (`.scratch`, "adrian ...
16-56-11", pruned after 7 days). He was right, two causes, both in the first version of #3325:
- A hand's tilt always carries some twist (here about 40% of the tilt). Near straight down a turn round the vertical is a roll on the screen: up
  to 64 degrees a second, some 30 and more at each pass.
- The twist's direction was held as long as the cap twisted at all, so after a full turn it could stay mirrored (59% of the twist seen from
  the side went the wrong way).
**Fix (`createTwistGuide`):** near straight down and up the twist fades while the cap mostly tilts (below 0.7 of the tilt over the last 150 ms
none, from 1.4 in full), and the direction changes on leaving there. Replay of his recording: 14 degrees in the worst second, nothing mirrored,
a plain twist unchanged. Type check and 187 3D mouse tests pass. In #3325 and `my-mod-next` (cherry-picked, without the 148 newer upstream commits).
**Open:** Adrian tries it on 3002.

**Adrian on the roll fix (2027-01-01): "that works a lot better"**, and: "The cube at the top left corner flips and spins still. That should follow
the same movements as the view does." Cause: over the top the cube was drawn as a half roll with the pitch coming back and the yaw turned by
180; right in the end, but its 80 ms CSS transition showed all three on the way. Now its pitch counts on past 90 degrees (`viewCubeTurn`); a test
compares it with the camera step by step. In #3325 and `my-mod-next`. **Open:** he looks at the cube on 3002.

**Live (2027-01-01, Adrian: "I think we are good to push this to my live instance"):** `my-mod` fast-forwarded to `my-mod-next` (upstream 2.0 + the fork). The
old version is kept as git tag `my-mod-1.211` and on the server as image `ghcr.io/quadcom/layerling:my-mod-1.211`. Going back: point the
`layerling` service at that image; large or painted designs saved by 2.0 may then not open. The copy on 3002 still runs; Adrian decides when it goes.

**All three PRs merged upstream (2027-01-01 17:53 UTC)**; they come with the release after 2.0. henmedia fixed things on top (`5676f1441`), cherry-picked
here. The serious one: a saved 500 mm screw or nut with a head did not open again, as the project loader still held heads, grips and chamfers
to the limits for 160 mm. **The fork had that since 2026-12-21.** The files were whole; they open with the fix. Also: a twist with the horizon
locked, a twist after a turn with the mouse, one broken camera value, the notice over the update notice, wide fine threads too coarse.
His advice: when raising a limit, save a design at the new maximum with every option and open it again. 790 thread, file and 3D mouse tests pass.
He could not try his 3D mouse changes on a device and asks to hear if something feels wrong. **Open:** Adrian tries the mouse once more; a
later merge of upstream `main` (the fork has the same changes as separate commits, so expect clashes there).
