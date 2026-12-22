/**
 * What a voice sounds like right now, for drawing only.
 *
 * Each is [loudness, low, mid, high], all 0..1. The object is changed in
 * place and read once a frame by the orb, so it never passes through React
 * state. The shape is the app's own.
 */
export type Band4 = [number, number, number, number];
export type Levels = { mic: Band4; voice: Band4 };

export const newLevels = (): Levels => ({
  mic: [0, 0, 0, 0],
  voice: [0, 0, 0, 0],
});
