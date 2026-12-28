import { describe, expect, it } from "vitest";
import { areaPath, domainOf, indexAt, indexForKey, smoothPath, type Point } from "./curve.js";

/** How far the drawn curve strays above or below the two points it joins, at worst. */
function overshoot(points: Point[]): number {
  const n = smoothPath(points).match(/-?[\d.]+/g)!.map(Number);
  let worst = 0;
  for (let i = 1; i < points.length; i++) {
    const at = 2 + (i - 1) * 6;
    const [y1, a, b, y2] = [n[at - 1], n[at + 1], n[at + 3], n[at + 5]];
    for (let t = 0; t <= 1; t += 0.01) {
      const u = 1 - t;
      const y = u ** 3 * y1 + 3 * u * u * t * a + 3 * u * t * t * b + t ** 3 * y2;
      worst = Math.max(worst, Math.min(y1, y2) - y, y - Math.max(y1, y2));
    }
  }
  return worst;
}

describe("smoothPath", () => {
  it("is empty for no points and a move for one", () => {
    expect(smoothPath([])).toBe("");
    expect(smoothPath([[3, 4]])).toBe("M 3 4");
  });

  it("passes through every point", () => {
    const points = [[0, 10], [50, 0], [100, 30], [150, 5]] as const;
    const ends = smoothPath(points).match(/(-?[\d.]+ -?[\d.]+)(?= C|$)/g);
    expect(ends).toEqual(["0 10", "50 0", "100 30", "150 5"]);
  });

  it("draws a straight line through collinear points", () => {
    expect(smoothPath([[0, 0], [10, 10], [20, 20]])).toBe(
      "M 0 0 C 3.33 3.33 6.67 6.67 10 10 C 13.33 13.33 16.67 16.67 20 20",
    );
    expect(smoothPath([[0, 0], [30, 30]])).toBe("M 0 0 C 10 10 20 20 30 30");
  });

  it.each<[string, Point[]]>([
    ["a step", [[0, 0], [10, 0], [20, 100], [30, 100]]],
    ["a spike", [[0, 0], [10, 0], [20, 100], [30, 0], [40, 0]]],
    ["a zigzag below zero", [[0, 40], [10, -65], [20, 30], [30, -70], [40, 25]]],
    ["uneven spacing", [[0, 0], [1, 2], [60, 100], [61, 100], [90, 7]]],
    ["two points at the same x", [[0, 0], [10, 5], [10, 50], [20, 50]]],
  ])("stays between the two points it joins: %s", (_, points) => {
    expect(overshoot(points)).toBeLessThan(0.01);
  });
});

describe("areaPath", () => {
  it("closes the line down to the baseline", () => {
    expect(areaPath("M 0 5 L 10 2", [[0, 5], [10, 2]], 20)).toBe("M 0 5 L 10 2 L 10 20 L 0 20 Z");
  });
});

describe("indexAt", () => {
  it("rounds to the nearest point and clamps outside the plot", () => {
    expect(indexAt(0, 5)).toBe(0);
    expect(indexAt(0.6, 5)).toBe(2);
    expect(indexAt(0.63, 5)).toBe(3);
    expect(indexAt(-1, 5)).toBe(0);
    expect(indexAt(2, 5)).toBe(4);
    expect(indexAt(0.5, 1)).toBe(0);
  });
});

describe("domainOf", () => {
  it("starts at zero unless the data dips below it", () => {
    expect(domainOf([4, 9, 2])).toEqual([0, 9]);
    expect(domainOf([-3, 6])).toEqual([-3, 6]);
  });

  it("never returns an empty range", () => {
    expect(domainOf([])).toEqual([0, 1]);
    expect(domainOf([0, 0])).toEqual([0, 1]);
  });
});

describe("indexForKey", () => {
  it("steps forward and back, and stops at the ends", () => {
    expect(indexForKey("ArrowRight", 2, 5)).toBe(3);
    expect(indexForKey("ArrowUp", 2, 5)).toBe(3);
    expect(indexForKey("ArrowLeft", 2, 5)).toBe(1);
    expect(indexForKey("ArrowDown", 2, 5)).toBe(1);
    expect(indexForKey("ArrowRight", 4, 5)).toBe(4);
    expect(indexForKey("ArrowLeft", 0, 5)).toBe(0);
  });

  it("jumps a tenth with Shift, and at least one point", () => {
    expect(indexForKey("ArrowRight", 0, 50, true)).toBe(5);
    expect(indexForKey("ArrowRight", 0, 4, true)).toBe(1);
  });

  it("handles Home, End and Escape, and ignores other keys", () => {
    expect(indexForKey("Home", 3, 5)).toBe(0);
    expect(indexForKey("End", 1, 5)).toBe(4);
    expect(indexForKey("Escape", 1, 5)).toBeNull();
    expect(indexForKey("a", 1, 5)).toBeUndefined();
  });
});
