/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import component from "./ScrubChart.tsx?raw";
import css from "./scrub-chart.css?raw";

describe("theme", () => {
  it("never sets a public colour, so a value from any ancestor reaches the chart", () => {
    expect(css.match(/--scrub-[\w-]+\s*:/g)).toBeNull();
  });

  it("gives every public colour a default", () => {
    const names = new Set([...css.matchAll(/var\((--scrub-[\w-]+)\s*,/g)].map((m) => m[1]));
    expect([...names].sort()).toEqual([
      "--scrub-guide",
      "--scrub-ink",
      "--scrub-muted",
      "--scrub-series-1",
      "--scrub-series-2",
      "--scrub-series-3",
      "--scrub-series-4",
      "--scrub-surface",
    ]);
  });

  it("reads colours only through those defaults", () => {
    expect((css + component).match(/var\(--scrub-[\w-]+\)|var\(--scrub-series-\$/g)).toBeNull();
  });
});
