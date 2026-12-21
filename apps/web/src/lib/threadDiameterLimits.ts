/**
 * The thread diameter limits, in a module of their own so the start page's settings can use them without loading
 * threadGeometry and three.js with it (startPageImports.test.ts).
 *
 * Typed, a thread may be as wide as a large jar lid or a pipe fitting; the slider still ends at
 * THREAD_DIAMETER_SLIDER_MAX so small sizes stay easy to pick. Pitch, depth, nut size and Quality all follow the
 * diameter, and MAX_THREAD_VERTICES (threadGeometry) keeps a wide, tall thread from running away.
 */
export const MIN_THREAD_DIAMETER = 1;
export const MAX_THREAD_DIAMETER = 500;
export const THREAD_DIAMETER_SLIDER_MAX = 160;
