import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { ScrubChart } from "../src";
import "../src/scrub-chart.css";
import "./demo.css";
import { labels, markers, series, ticks } from "./data";

function Demo() {
  const [at, setAt] = useState<number | null>(null);
  return (
    <main>
      <h1>react-scrub-chart</h1>
      <p className="lede">
        A line chart for React you read by dragging across it. Smooth curves that pass through every
        point, a readout for each series and markers for what happened when. TypeScript, no chart
        library, about 3 kB gzipped.
      </p>
      <section className="card">
        <ScrubChart
          title="Temperature"
          restLabel="24:00"
          series={series}
          labels={labels}
          ticks={ticks}
          markers={markers}
          format={(v) => `${v.toFixed(1)}°`}
          onScrub={setAt}
        />
      </section>
      <p className="hint">
        {at === null ? "Drag, hover or focus the chart and use the arrow keys." : `Index ${at}: ${labels[at]}`}
        <span> Sample data.</span>
      </p>
      <pre>{`import { ScrubChart } from "react-scrub-chart";
import "react-scrub-chart/style.css";

<ScrubChart
  title="Temperature"
  series={[{ id: "lisbon", label: "Lisbon", values }]}
  labels={times}
  markers={[{ index: 13, label: "Sunrise" }]}
  format={(v) => \`\${v.toFixed(1)}°\`}
/>`}</pre>
      <p className="links">
        <a href="https://github.com/the-woody-kim/react-scrub-chart">Source on GitHub</a> · MIT · by{" "}
        <a href="https://woodykim.com">Woody Kim</a>
      </p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
