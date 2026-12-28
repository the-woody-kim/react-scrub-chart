# react-scrub-chart

A scrubbable SVG line chart for **React**, written in **TypeScript**. Drag, hover or arrow-key across it and every series reads out its value at that point. The curves are smoothed, and they still pass through every data point exactly.

**[Live demo](https://the-woody-kim.github.io/react-scrub-chart/)**

![Dragging across a two-series temperature chart: the readout and the dots follow the cursor, and a Sunrise tag appears at its marker](docs/demo.gif)

- **No chart library.** It's one React component and about 65 lines of path math. About 3 kB of JS gzipped, plus 1 kB of CSS.
- **Pointer, touch and keyboard.** Arrow keys move one point at a time from the last value, Shift moves a tenth of the chart, Home and End jump to the ends, and Escape clears. Screen readers get a slider that speaks each point's label and values.
- **Uneven data.** A series that is empty or shorter than the others shows "–" where it has no value.
- **Smooth, without false peaks.** The curve passes through every point. Between two points it never goes above the higher one or below the lower one. The shape in between is still a guess, so the readout only ever shows your data.
- **Markers.** Tag an index ("Sunrise", "Deploy", "Price change") and the tag shows when the scrubber reaches it.
- **Themed with CSS custom properties.** Light and dark out of the box, and the stroke width holds at any width.

I built it for the decision-fatigue panel on [woodykim.com](https://woodykim.com), then pulled it out as a standalone package.

## Install

```sh
npm install github:the-woody-kim/react-scrub-chart
```

It needs React 18 or later as a peer dependency. Installing builds `dist/`.

## Usage

```tsx
import { ScrubChart } from "react-scrub-chart";
import "react-scrub-chart/style.css";

export function Temperature() {
  return (
    <ScrubChart
      title="Temperature"
      restLabel="Now"
      series={[
        { id: "lisbon", label: "Lisbon", values: [12.1, 11.4, 13.8, 18.2, 20.6, 17.9] },
        { id: "oslo", label: "Oslo", values: [2.4, 1.9, 4.1, 7.6, 8.8, 6.2] },
      ]}
      labels={["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"]}
      ticks={[0, 3, 5]}
      markers={[{ index: 2, label: "Sunrise" }]}
      format={(v) => `${v.toFixed(1)}°`}
    />
  );
}
```

### Props

| Prop | Type | Default | |
|---|---|---|---|
| `series` | `{ id, label, values, color? }[]` | required | One line per series. `color` is any CSS colour. |
| `labels` | `string[]` | | One per point. Shown in the header while scrubbing and under the ticks. |
| `ticks` | `number[]` | first and last | Indices to label along the bottom. |
| `markers` | `{ index, label, color? }[]` | `[]` | Draws a rule at `index`, plus a tag while the scrubber is on it. |
| `title` | `string` | | Heading, and the plot's accessible name. |
| `restLabel` | `string` | | Header text when nobody is scrubbing. The readout then shows each series' last value. |
| `domain` | `[min, max]` | zero (or lowest) to highest | The y-range. |
| `guides` | `number[]` | quarters of the domain | Values to draw dashed guide lines at. |
| `format` | `(value) => string` | one decimal | Formats the readout. |
| `height` | `number` | `160` | Plot height in px. The width follows the container. |
| `area` | `boolean` | `true` | Fill under each line. |
| `onScrub` | `(index \| null) => void` | | Called when the scrubber reaches a new point, and with `null` when it leaves. |

### Theming

Set any of these on `.scrub-chart` or on any ancestor. To make the chart follow your own theme, point them at your tokens on the element that switches it:

```css
:root {
  --scrub-ink: var(--text);
  --scrub-surface: var(--background);
}
```

| Property | Light | Dark | |
|---|---|---|---|
| `--scrub-ink` | `#18181b` | `#f4f4f5` | Text, and markers with no `color` |
| `--scrub-muted` | `#71717a` | `#a1a1aa` | Labels, ticks and the scrub line |
| `--scrub-guide` | `#e4e4e7` | `#3f3f46` | Guide lines, and markers at rest |
| `--scrub-surface` | `#ffffff` | `#18181b` | Ring around the dots, text on tags |
| `--scrub-series-1` | `#2563eb` | `#60a5fa` | First series with no `color`, and the focus ring |
| `--scrub-series-2` | `#a1a1aa` | `#71717a` | Second series |
| `--scrub-series-3` | `#16a34a` | `#16a34a` | Third series |
| `--scrub-series-4` | `#ea580c` | `#ea580c` | Fourth series, then it starts again |

These defaults follow the operating system. If your app has its own light and dark switch, set the first six, so the chart follows your switch instead.

### Path helpers

The geometry is exported too, so you can draw the same curve elsewhere:

```ts
import { smoothPath, areaPath, indexAt, domainOf } from "react-scrub-chart";

smoothPath([[0, 10], [50, 0], [100, 30]]); // "M 0 10 C … 100 30"
indexAt(0.6, 5); // 2, the nearest point 60% of the way across
```

## Develop

```sh
npm install
npm run dev        # the demo, at localhost:5173/react-scrub-chart/
npm test           # Vitest
npm run typecheck
```

## License

[MIT](LICENSE) © Woody Kim
