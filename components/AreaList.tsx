import Link from "next/link";
import { areaNow, type AreaBusy } from "@/lib/busy";
import type { Activity } from "@/lib/config";
import type { ClubNow } from "@/lib/time";
import { BusyBar } from "./BusyMeter";

/**
 * The one list of areas, used on Home and as the Book screen's picker. Each row: the area's name,
 * how busy it is right now (as a word), and one big button: "Book", or "Walk in" for the walk-around course.
 */
export default function AreaList({ areas, busy, now }: { areas: Activity[]; busy: AreaBusy[]; now: ClubNow }) {
  if (!areas.length) return <p className="note">No areas are set up yet.</p>;
  return (
    <ul className="area-list" aria-label="Areas">
      {areas.map((a) => {
        const b = busy.find((x) => x.activity === a.key);
        const current = b ? areaNow(b.hours, now).current : null;
        const walk = a.mode === "walkaround";
        return (
          <li key={a.key} className="area-row">
            <div className="grow">
              <h3>{a.label}</h3>
              <p>
                <BusyBar hour={current} label={a.label} />
                {walk && <span className="area-hint"> No booking needed</span>}
              </p>
            </div>
            <Link href={`/book?activity=${a.key}`} className={`btn area-btn${walk ? " sec" : ""}`} aria-label={`${walk ? "Walk in" : "Book"}: ${a.label}`}>
              {walk ? "Walk in" : "Book"}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
