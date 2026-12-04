import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCtx } from "@/lib/context";
import { activityLabel } from "@/lib/config";
import { canMemberCancel, cancelDeadline, getBooking, isPast, stationsFor } from "@/lib/booking";
import { prettyDate, prettyTime } from "@/lib/time";
import SubmitButton from "@/components/SubmitButton";
import { cancelMyBooking } from "../../../book/actions";

const STATUS: Record<string, [string, string]> = {
  booked: ["Confirmed", "green"],
  checked_in: ["Checked in", "green"],
  no_show: ["No-show", "red"],
  cancelled: ["Cancelled", ""],
};

export default async function BookingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string; cancelled?: string; error?: string }> }) {
  const [{ id }, sp, user] = await Promise.all([params, searchParams, requireUser()]);
  const { db, cfg, now } = await getCtx();
  const b = await getBooking(db, Number(id));
  if (!b || b.user_id !== user.id) notFound();
  const upcoming = b.status === "booked" && !isPast(b.date, b.start_time, now);
  const [label, tone] = STATUS[b.status];
  const shared = Boolean(Number(b.shared));
  // Only mention the lane when the area has several (e.g. "Handgun lane 3"), not for a single field.
  const manyLanes = (await stationsFor(db, b.activity)).length > 1;

  return (
    <>
      <div className="bar">
        <Link href="/account" className="back">Back to my bookings</Link>
        <h1>Your booking</h1>
        <p>{activityLabel(cfg, b.activity)}</p>
      </div>
      <div className="pad">
        {sp.new && (
          <div className="booked" role="status">
            <p className="booked-title">✓ You&apos;re booked</p>
            <p>
              {activityLabel(cfg, b.activity)}, {prettyDate(b.date)} at {prettyTime(b.start_time)}.
              {manyLanes && <> You&apos;re on <strong>{b.station_name}</strong>.</>}
            </p>
            <a href={`/account/bookings/${b.id}/calendar`} className="btn sec" download>Add to calendar</a>
          </div>
        )}
        {sp.cancelled && <p className="note ok" role="status">Cancelled. The time is open for other members again.</p>}
        {sp.error && <p className="note error" role="alert">{sp.error}</p>}

        <div className={`card ${upcoming ? "highlight" : ""}`} style={{ marginTop: 12 }}>
          <div className="card-row">
            <h3 className="grow">{b.station_name}</h3>
            <span className={`pill ${tone}`}>{label}</span>
          </div>
          <dl className="kv" style={{ marginTop: 10 }}>
            <dt>When</dt><dd>{prettyDate(b.date)} · {prettyTime(b.start_time)}</dd>
            <dt>People</dt><dd>{b.party_size === 1 ? "Just you" : `${b.party_size} people`}</dd>
            <dt>Booked via</dt><dd>{b.source === "app" ? "App" : "Front desk (phone)"}</dd>
            <dt>Reference</dt><dd>RD-{String(b.id).padStart(5, "0")}</dd>
          </dl>
          {shared && <p style={{ marginTop: 8 }}>Other members may be there at the same time.</p>}
        </div>

        {upcoming &&
          (canMemberCancel(cfg, b.date, now) ? (
            <form action={cancelMyBooking}>
              <input type="hidden" name="id" value={b.id} />
              <SubmitButton className="btn danger" pending="Cancelling…">Cancel booking</SubmitButton>
              <p className="muted" style={{ marginTop: 8 }}>
                You can cancel until {prettyTime(cfg.cancelCutoff)} on {prettyDate(cancelDeadline(cfg, b.date).date)}.
              </p>
            </form>
          ) : (
            <p className="note warn">It&apos;s too late to cancel in the app. To cancel, call the front desk.</p>
          ))}

        <Link href="/book" className="btn sec">Book something else</Link>
      </div>
    </>
  );
}
