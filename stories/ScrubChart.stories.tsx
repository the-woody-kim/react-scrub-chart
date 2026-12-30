import type { CSSProperties } from "react";
import preview from "../.storybook/preview";
import { labels, markers, series, ticks } from "../demo/data";
import { ScrubChart, type ScrubChartProps } from "../src/ScrubChart";
import "../src/scrub-chart.css";

/** The chart's props, plus the container width and theme colours as controls. */
type Args = ScrubChartProps & { width: number; series1Color?: string; series2Color?: string };

const meta = preview.type<{ args: Args }>().meta({
  title: "ScrubChart",
  component: ScrubChart,
  tags: ["autodocs"],
  parameters: {
    controls: { include: ["height", "width", "area", "series1Color", "series2Color", "title", "restLabel"] },
  },
  args: { series, labels, ticks, markers, title: "Temperature", restLabel: "Now", height: 160, area: true, width: 560 },
  argTypes: {
    height: { control: { type: "range", min: 60, max: 400, step: 4 } },
    width: { control: { type: "range", min: 240, max: 960, step: 10 } },
    series1Color: { control: "color" },
    series2Color: { control: "color" },
    onScrub: { action: "scrub" },
  },
  render: ({ width, series1Color, series2Color, ...props }) => (
    // The chart follows the system theme, so the surface behind it has to as well.
    <div
      style={{
        colorScheme: "light dark",
        background: "light-dark(#ffffff, #18181b)",
        padding: 24,
        width,
        "--scrub-series-1": series1Color,
        "--scrub-series-2": series2Color,
      } as CSSProperties}
    >
      <ScrubChart {...props} />
    </div>
  ),
});

export const Playground = meta.story();

export const SingleSeries = meta.story({ args: { series: series.slice(0, 1), markers: [] } });

export const MissingData = meta.story({
  args: { series: [series[0], { ...series[1], values: series[1].values.slice(0, 20) }, { id: "rome", label: "Rome", values: [] }] },
});
