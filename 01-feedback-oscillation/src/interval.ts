/** 95% Wilson interval for a share, in percent. Treats runs as independent, so it is slightly too narrow. */
export function interval(part: number, whole: number): string {
  const z = 1.96;
  const p = part / whole;
  const middle = (p + z ** 2 / (2 * whole)) / (1 + z ** 2 / whole);
  const half = (z * Math.sqrt((p * (1 - p)) / whole + z ** 2 / (4 * whole ** 2))) / (1 + z ** 2 / whole);
  return `${part}/${whole} = ${(100 * p).toFixed(1)}% (${(100 * Math.max(0, middle - half)).toFixed(1)} to ${(100 * (middle + half)).toFixed(1)}%)`;
}
