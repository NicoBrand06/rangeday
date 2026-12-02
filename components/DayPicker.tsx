import { weekday } from "@/lib/time";
import DayStrip from "./DayStrip";

/** Today is labelled "Today"; other days show the weekday. */
export default function DayPicker({ dates, current, today, href }: { dates: string[]; current: string; today: string; href: (d: string) => string }) {
  return (
    <DayStrip
      days={dates.map((d) => ({ date: d, href: href(d), top: d === today ? "Today" : weekday(d), num: Number(d.slice(8)), on: d === current }))}
    />
  );
}
