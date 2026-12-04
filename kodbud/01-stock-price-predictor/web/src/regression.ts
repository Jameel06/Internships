export type PricePoint = { t: number; c: number };

export type Forecast = {
  target: number;
  changePct: number;
  r2: number;
  path: number[];
  samples: number;
  clamped: boolean;
};

const HORIZON = 10;

/**
 * Fits close(t) -> close(t + HORIZON) with ordinary least squares.
 * The 10-day target is then interpolated into a smooth projection path,
 * which is more honest than feeding predictions back in recursively.
 */
export function fitForecast(points: PricePoint[], horizon = HORIZON): Forecast {
  const usable = points.length - horizon;
  if (usable < 30) throw new Error("Not enough history to fit a model");

  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < usable; i += 1) {
    const x = points[i].c;
    const y = points[i + horizon].c;
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
  }

  const denominator = usable * sxx - sx * sx;
  const slope = denominator === 0 ? 0 : (usable * sxy - sx * sy) / denominator;
  const intercept = (sy - slope * sx) / usable;

  const meanY = sy / usable;
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < usable; i += 1) {
    const predicted = intercept + slope * points[i].c;
    const actual = points[i + horizon].c;
    ssRes += (actual - predicted) ** 2;
    ssTot += (actual - meanY) ** 2;
  }
  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;

  const last = points[points.length - 1].c;
  let target = intercept + slope * last;
  const floor = last * 0.4;
  const ceiling = last * 1.6;
  const clamped = target < floor || target > ceiling;
  target = Math.min(ceiling, Math.max(floor, target));

  const path: number[] = [];
  for (let step = 1; step <= horizon; step += 1) {
    path.push(last + ((target - last) * step) / horizon);
  }

  return {
    target,
    changePct: ((target - last) / last) * 100,
    r2,
    path,
    samples: usable,
    clamped,
  };
}
