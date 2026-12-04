import { requireUser } from "@/lib/auth";
import { getCtx } from "@/lib/context";
import { activityFor, activityLabel } from "@/lib/config";
import { getBooking } from "@/lib/booking";
import { icsEvent, zonedToUtc } from "@/lib/calendar";

/** Download one of your own bookings as a calendar file. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { db, cfg } = await getCtx();
  const b = await getBooking(db, Number((await params).id));
  if (!b || b.user_id !== user.id) return new Response("Not found", { status: 404 });
  const area = activityLabel(cfg, b.activity);
  // A sporting clays start time begins a round (about 2 hours); other areas are one 30-minute booking.
  const act = activityFor(cfg, b.activity);
  const minutes = act && act.slotMinutes < 30 ? cfg.roundMinutes : (act?.slotMinutes ?? 30);
  const lane = b.station_name !== area ? ` (${b.station_name})` : "";
  const ics = icsEvent({
    uid: `booking-${b.id}@rangeday`,
    title: `${area}${lane} at ${cfg.clubName}`,
    location: cfg.clubName,
    description: `${b.party_size === 1 ? "Just you" : `${b.party_size} people`}. Reference RD-${String(b.id).padStart(5, "0")}.`,
    start: zonedToUtc(b.date, b.start_time, cfg.timezone),
    minutes,
  });
  return new Response(ics, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="rangeday-booking-${b.id}.ics"` },
  });
}
