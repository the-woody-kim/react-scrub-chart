import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ScrubChart, type ScrubChartProps } from "./ScrubChart.js";

const html = (props: ScrubChartProps) => renderToStaticMarkup(<ScrubChart {...props} />);
const lisbon = { id: "lisbon", label: "Lisbon", values: [12, 18, 17] };

describe("ScrubChart", () => {
  it("shows a dash, never NaN, for a series with no values", () => {
    const out = html({ series: [lisbon, { id: "oslo", label: "Oslo", values: [] }] });
    expect(out).toContain("<dd>17</dd>");
    expect(out).toContain("<dd>–</dd>");
    expect(out).toContain("Oslo no data");
    expect(out).not.toContain("NaN");
  });

  it("renders with no series at all", () => {
    const out = html({ series: [] });
    expect(out).not.toContain("NaN");
    expect(out).toContain('aria-valuemax="0"');
  });

  it("is a named slider that speaks the resting value", () => {
    const out = html({ title: "Temperature", restLabel: "Now", series: [lisbon] });
    expect(out).toContain('role="slider"');
    expect(out).toContain('aria-label="Temperature"');
    expect(out).toContain('aria-valuemin="0" aria-valuemax="2" aria-valuenow="2"');
    expect(out).toContain('aria-valuetext="Now, Lisbon 17"');
  });
});
