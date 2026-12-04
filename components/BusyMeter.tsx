import { LEVEL_LABEL, type HourBusy, type Level } from "@/lib/busy";

// Colour rule everywhere: green = Quiet (under 35%), amber = Moderate (35-69%), red = Busy (70%+).
// The word is always shown next to (or under) the colour, never colour alone.

/** The status word in a badge of the matching colour. */
export function LevelBadge({ level }: { level: Level }) {
  return <span className={`pill level-${level}`}>{LEVEL_LABEL[level]}</span>;
}

/** Home: a horizontal fill bar (like a gym capacity bar) for how full an area is right now, plus the word. */
export function BusyBar({ hour, label }: { hour: HourBusy | null; label: string }) {
  if (!hour) return <span className="pill">Closed now</span>;
  return (
    <span className="busy-bar">
      <span
        className="busy-track"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={hour.pct}
        aria-label={`${label}: ${hour.pct}% full right now, ${LEVEL_LABEL[hour.level]}`}
      >
        <span className={`busy-fill fill-${hour.level}`} style={{ width: `${Math.max(4, hour.pct)}%` }} />
      </span>
      <LevelBadge level={hour.level} />
    </span>
  );
}
