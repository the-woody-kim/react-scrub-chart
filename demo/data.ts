// Sample data for the demo: a made-up spring day in two cities, every 30 minutes.
// Nothing here is measured.
const STEPS = 49;
const hour = (i: number) => i / 2;

const temp = (low: number, high: number, peakHour: number, wobble: number) =>
  Array.from({ length: STEPS }, (_, i) => {
    const t = hour(i);
    const day = Math.cos(((t - peakHour) / 24) * Math.PI * 2);
    const value = low + ((high - low) * (day + 1)) / 2 + Math.sin(i * 0.9) * wobble;
    return Math.round(value * 10) / 10;
  });

export const labels = Array.from({ length: STEPS }, (_, i) => {
  const t = hour(i);
  return `${String(Math.floor(t)).padStart(2, "0")}:${t % 1 ? "30" : "00"}`;
});

export const ticks = [0, 12, 24, 36, 48];

export const series = [
  { id: "lisbon", label: "Lisbon", values: temp(11, 21, 15, 0.6) },
  { id: "oslo", label: "Oslo", values: temp(2, 9, 14, 0.8) },
];

export const markers = [
  { index: 13, label: "Sunrise" },
  { index: 41, label: "Sunset" },
];
