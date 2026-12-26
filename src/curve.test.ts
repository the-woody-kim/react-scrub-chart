import { describe, expect, it } from "vitest";
import { areaPath, domainOf, indexAt, indexForKey, smoothPath } from "./curve.js";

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
      "M 0 0 C 1.67 1.67 6.67 6.67 10 10 C 13.33 13.33 18.33 18.33 20 20",
    );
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
