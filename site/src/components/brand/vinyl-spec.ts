/**
 * The Underset record, as one spec. The SVG (VinylArt) and the 3D face texture
 * (vinyl3d.ts) both draw from it, so the two can never drift apart.
 * Units are the SVG's: a 640 × 640 box, centre 320.
 */
export const VINYL = {
  size: 640,
  centre: 320,
  discRadius: 310,
  discColor: '#121410',
  grooves: Array.from({ length: 26 }, (_, i) => 118 + i * 7),
  grooveColor: '#1d2019',
  grooveWidth: 1.2,
  labelRadius: 100,
  labelColor: '#c8ff2e',
  text: 'LESS DIGGING · MORE MIXING ·',
  textRadius: 68,
  textLength: 418,
  textSize: 15,
  textColor: '#0b0c0a',
  holeRadius: 7,
  holeColor: '#0b0c0a',
} as const
