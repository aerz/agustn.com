import type { Point } from './renderer';

export function createSpherePoints(count = 750): Point[] {
  const points: Point[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let index = 0; index < count; index++) {
    const z = 1 - (index + 0.5) / count;
    const radius = Math.sqrt(1 - z * z);
    const angle = index * goldenAngle;
    points.push({
      x: 120 + Math.cos(angle) * radius * 105,
      y: 120 + Math.sin(angle) * radius * 105,
      shade: 0.22 + z * 0.48,
      energy: 0,
    });
  }

  return points;
}

// Broad interference waves inspired by https://ascii.rest/plasma/.
export function sphereTextureAt(point: Point, seconds: number): number {
  const x = (point.x - 120) / 105;
  const y = (point.y - 120) / 105;
  const phase = seconds * 0.15;
  const centerX = Math.sin(phase) * 0.45;
  const centerY = Math.cos(phase * 2) * 0.3;
  const field =
    Math.sin(x * 2.4 + phase * 3) +
    Math.sin(y * 2.8 - phase * 2) +
    Math.sin((x * Math.cos(phase) + y * Math.sin(phase)) * 2 + phase * 4) +
    Math.sin(Math.hypot(x - centerX, y - centerY) * 3.6 - phase * 5);

  return Math.max(0, Math.min(1, 0.5 + field * 0.16));
}
