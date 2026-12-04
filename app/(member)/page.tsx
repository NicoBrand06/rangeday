import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCtx } from "@/lib/context";
import { memberBookings } from "@/lib/booking";
import { activityLabel } from "@/lib/config";
import { busyByArea } from "@/lib/busy";
import { upcomingEvents } from "@/lib/events";
import { memberLessons } from "@/lib/lessons";
import { greeting, prettyDate, prettyTime } from "@/lib/time";
import AreaList from "@/components/AreaList";
import EventCard from "@/components/EventCard";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const { db, cfg, now } = await getCtx();
  const [{ upcoming }, lessons, busy, events] = await Promise.all([
    memberBookings(db, user.id, now),
    memberLessons(db, user.id, now),
    busyByArea(db, cfg, now.date, now),
    upcomingEvents(db, user.id, now),
  ]);

  // The soonest of the member's bookings and lessons.
  const next = [
    ...upcoming.slice(0, 1).map((b) => ({ key: b.date + b.start_time, href: `/account/bookings/${b.id}`, title: b.station_name === activityLabel(cfg, b.activity) ? b.station_name : `${activityLabel(cfg, b.activity)} · ${b.station_name}`, date: b.date, time: b.start_time })),
    ...lessons.upcoming.slice(0, 1).map((l) => ({ key: l.date + l.start_time, href: `/account/lessons/${l.id}`, title: `Lesson with ${l.instructor_name}`, date: l.date, time: l.start_time })),
  ].sort((a, b) => a.key.localeCompare(b.key))[0];
  const more = upcoming.length + lessons.upcoming.length - (next ? 1 : 0);

  return (
    <>
      <div className="bar">
        <h1>{greeting(now)}, {user.name.split(" ")[0]}</h1>
        {cfg.tagline && <p>{cfg.tagline}</p>}
      </div>
      <div className="pad">
        {sp.welcome && <p className="note ok" role="status">Welcome to {cfg.clubName}! Your account is ready.</p>}

        {next && (
          <>
            <h2 className="lbl">Your next booking</h2>
            <Link href={next.href} className="card highlight">
              <h3>{next.title}</h3>
              <p>{prettyDate(next.date)} at {prettyTime(next.time)}{more > 0 ? ` · ${more} more booked` : ""}</p>
            </Link>
          </>
        )}

        <h2 className="lbl">Book</h2>
        <AreaList areas={cfg.activities.filter((a) => a.active)} busy={busy} now={now} />
        <Link href="/book/lesson" className="card card-row" style={{ marginTop: 10 }}>
          <div className="grow">
            <h3>Book a lesson</h3>
            <p>One-to-one with an instructor</p>
          </div>
          <span aria-hidden="true" className="chev">›</span>
        </Link>

        <h2 className="lbl">What&apos;s on</h2>
        {events.filter((e) => !e.cancelled).slice(0, 2).map((e) => <EventCard key={e.id} e={e} now={now} />)}
        <Link href="/events" className="btn sec">See all events</Link>
      </div>
    </>
  );
}
