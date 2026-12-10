export interface Landmark3D {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export function calcularAngulo3D(
  a: Landmark3D,
  b: Landmark3D,
  c: Landmark3D
): number {
  const ux = a.x - b.x;
  const uy = a.y - b.y;
  const uz = a.z - b.z;

  const vx = c.x - b.x;
  const vy = c.y - b.y;
  const vz = c.z - b.z;

  const dot = ux * vx + uy * vy + uz * vz;

  const crossX = uy * vz - uz * vy;
  const crossY = uz * vx - ux * vz;
  const crossZ = ux * vy - uy * vx;
  const crossNorm = Math.hypot(crossX, crossY, crossZ);

  if (crossNorm === 0 && dot === 0) return 0;

  return (Math.atan2(crossNorm, dot) * 180) / Math.PI;
}