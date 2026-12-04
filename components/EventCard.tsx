import Link from "next/link";
import type { EventRow } from "@/lib/events";
import { hasStarted, spotsLeft } from "@/lib/events";
import type { ClubNow } from "@/lib/time";
import { prettyTime, weekday } from "@/lib/time";
import SubmitButton from "./SubmitButton";
import { rsvpAction } from "@/app/(member)/events/actions";

/** The event's status in words (never colour alone). */
export function EventStatus({ e }: { e: EventRow }) {
  if (e.cancelled) return <span className="pill red">Cancelled</span>;
  if (e.mine === "going") return <span className="pill green">✓ You&apos;re going</span>;
  if (e.mine === "waitlist") return <span className="pill amber">On the waitlist (#{e.my_position})</span>;
  const left = spotsLeft(e);
  if (left === 0) return <span className="pill">Full</span>;
  return <span className="status-text">{left} {left === 1 ? "place" : "places"} left</span>;
}

/**
 * One event: date, name, time and place, its status, and a clear "Sign up" or "Join waitlist" button.
 * Tapping the name opens the details (where members can also cancel). `back` is where the button returns to.
 */
export default function EventCard({ e, now, back }: { e: EventRow; now: ClubNow; back?: string }) {
  const month = new Date(`${e.date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  const canSignUp = !e.cancelled && !e.mine && !hasStarted(e, now);
  const full = spotsLeft(e) === 0;
  return (
    <div className="event-row">
      <Link href={`/events/${e.id}`} className="event-main">
        <div className="thumb" aria-hidden>
          <small>{month}</small>
          <b>{Number(e.date.slice(8))}</b>
        </div>
        <div className="grow">
          <h3>{e.title}</h3>
          <p>{weekday(e.date)} {Number(e.date.slice(8))} {month} · {prettyTime(e.start_time)} · {e.location}</p>
          <p><EventStatus e={e} /></p>
        </div>
      </Link>
      {canSignUp && (
        <form action={rsvpAction} className="event-action">
          <input type="hidden" name="id" value={e.id} />
          <input type="hidden" name="going" value="1" />
          {back && <input type="hidden" name="back" value={back} />}
          <SubmitButton className={`btn${full ? " sec" : ""}`} pending="Signing up…">
            {full ? "Join waitlist" : "Sign up"}
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
