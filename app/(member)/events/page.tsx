import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCtx } from "@/lib/context";
import { upcomingEvents } from "@/lib/events";
import { addDays, prettyDate } from "@/lib/time";
import EventCard from "@/components/EventCard";

const WEEKS = 4;

type Search = { more?: string; joined?: string; waitlisted?: string; error?: string };

export default async function EventsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const { db, now } = await getCtx();
  const events = await upcomingEvents(db, user.id, now);
  const mine = events.filter((e) => e.mine);
  const others = events.filter((e) => !e.mine);
  // Repeating events (every Thursday...) would flood the list, so show the next 4 weeks unless asked.
  const until = addDays(now.date, WEEKS * 7);
  const showAll = sp.more === "1";
  const shown = showAll ? others : others.filter((e) => e.date < until);
  const hidden = others.length - shown.length;
  const done = events.find((e) => String(e.id) === (sp.joined ?? sp.waitlisted));

  return (
    <>
      <div className="bar">
        <h1>Events</h1>
        <p>Shoots and get-togethers at the club</p>
      </div>
      <div className="pad">
        {done && sp.joined && <p className="note ok" role="status">You&apos;re signed up for {done.title} on {prettyDate(done.date)}.</p>}
        {done && sp.waitlisted && <p className="note ok" role="status">{done.title} on {prettyDate(done.date)} is full, so you&apos;re on the waitlist (#{done.my_position}). If a place opens up, it&apos;s yours automatically.</p>}
        {sp.error && <p className="note error" role="alert">{sp.error}</p>}

        {mine.length > 0 && (
          <>
            <h2 className="lbl">You&apos;re signed up</h2>
            {mine.map((e) => <EventCard key={e.id} e={e} now={now} back="/events" />)}
          </>
        )}
        <h2 className="lbl">{showAll ? "Coming up" : `Next ${WEEKS} weeks`}</h2>
        {shown.length === 0 && <p className="empty-state">Nothing in the next {WEEKS} weeks.</p>}
        {shown.map((e) => <EventCard key={e.id} e={e} now={now} back={showAll ? "/events?more=1" : "/events"} />)}
        {hidden > 0 && (
          <Link href="/events?more=1" className="btn sec">Show more ({hidden} later {hidden === 1 ? "event" : "events"})</Link>
        )}
      </div>
    </>
  );
}
