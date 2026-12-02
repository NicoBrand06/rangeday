import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { getCtx } from "@/lib/context";
import { staffEventList } from "@/lib/events";
import { prettyDate, prettyTime } from "@/lib/time";

type StaffEvent = Awaited<ReturnType<typeof staffEventList>>[number];

/** "24/24 full", "18/24", "Cancelled", with the word always shown (never colour alone). */
function Places({ e }: { e: StaffEvent }) {
  if (e.cancelled) return <span className="pill red">Cancelled</span>;
  const full = e.going >= e.capacity;
  return (
    <span>
      {e.going}/{e.capacity} {full ? <strong>full</strong> : "going"}
      {e.waiting ? <span className="muted"> · {e.waiting} waiting</span> : null}
    </span>
  );
}

export default async function StaffEvents() {
  await requireStaff();
  const { db, now } = await getCtx();
  const events = await staffEventList(db, now);

  // A repeating event becomes one row (its next date up front); one-off events stay as their own rows.
  type Group = { key: string; repeat: string | null; items: StaffEvent[] };
  const groups: Group[] = [];
  const bySeries = new Map<number, Group>();
  for (const e of events) {
    if (e.series_id && e.repeat) {
      let g = bySeries.get(e.series_id);
      if (!g) {
        g = { key: `s${e.series_id}`, repeat: e.repeat, items: [] };
        bySeries.set(e.series_id, g);
        groups.push(g);
      }
      g.items.push(e);
    } else {
      groups.push({ key: `e${e.id}`, repeat: null, items: [e] });
    }
  }

  return (
    <section className="panel">
      <div className="row" style={{ marginBottom: 10 }}>
        <h2 style={{ marginBottom: 0 }}>Events</h2>
        <span className="spacer" />
        <Link href="/staff/events/new" className="btn small">+ New event</Link>
      </div>
      {groups.length === 0 && <p className="empty">No upcoming events.</p>}
      <ul className="event-groups">
        {groups.map((g) => {
          const next = g.items.find((e) => !e.cancelled) ?? g.items[0];
          if (!g.repeat) {
            return (
              <li key={g.key} className="event-group">
                <div className="event-head">
                  <div className="grow">
                    <strong>{next.title}</strong>
                    <div>{prettyDate(next.date)} · {prettyTime(next.start_time)} · {next.location}</div>
                    <div><Places e={next} /></div>
                  </div>
                  <Link href={`/staff/events/${next.id}`} className="btn small sec">Manage</Link>
                </div>
              </li>
            );
          }
          return (
            <li key={g.key} className="event-group">
              <details>
                <summary className="event-head">
                  <div className="grow">
                    <strong>{next.title}</strong>, {g.repeat.charAt(0).toLowerCase() + g.repeat.slice(1)}
                    <div>Next: {prettyDate(next.date)} · {prettyTime(next.start_time)} · <Places e={next} /></div>
                  </div>
                  <span className="event-toggle">{g.items.length} {g.items.length === 1 ? "date" : "dates"}</span>
                </summary>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Date</th><th>Places</th><th><span className="sr-only">Manage</span></th></tr></thead>
                    <tbody>
                      {g.items.map((e) => (
                        <tr key={e.id}>
                          <td>{prettyDate(e.date)}</td>
                          <td><Places e={e} /></td>
                          <td><Link href={`/staff/events/${e.id}`} className="btn small sec">Manage</Link></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
