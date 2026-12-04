import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getCtx } from "@/lib/context";
import { activityFor, areaSlots, slotsFor } from "@/lib/config";
import { availability, bookableDates, canMemberCancel, cancelDeadline, isPast, laneKinds } from "@/lib/booking";
import { busyByArea, LEVEL_LABEL, type HourBusy } from "@/lib/busy";
import { MAX_VISIT_PARTY, visitsOn } from "@/lib/visits";
import { prettyDate, prettyTime } from "@/lib/time";
import AreaList from "@/components/AreaList";
import TimeButton from "@/components/TimeButton";
import DayPicker from "@/components/DayPicker";
import Stepper from "@/components/Stepper";
import SubmitButton from "@/components/SubmitButton";
import { bookSlot, cancelVisitAction, planVisitAction } from "./actions";

type Search = { activity?: string; kind?: string; date?: string; time?: string; picked?: string; error?: string; planned?: string; visitCancelled?: string };

/** "2026-12-04" -> "Friday, 4 December" */
function longDate(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
  return `${f({ weekday: "long" })}, ${d.getUTCDate()} ${f({ month: "long" })}`;
}

/** A clear way back to the list of areas (replaces the old small "Change" link). */
function BookSomethingElse() {
  return <Link href="/book" className="btn sec bar-btn">Book something else</Link>;
}

export default async function BookPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const { db, cfg, now } = await getCtx();
  const areas = cfg.activities.filter((a) => a.active);
  const area = activityFor(cfg, sp.activity ?? "");

  // No area chosen yet: one simple list to pick from (the same list as Home).
  if (!area || !area.active) {
    const busy = await busyByArea(db, cfg, now.date, now);
    return (
      <>
        <div className="bar">
          <h1>What would you like to book?</h1>
        </div>
        <div className="pad">
          <AreaList areas={areas} busy={busy} now={now} />
          <Link href="/book/lesson" className="card card-row" style={{ marginTop: 10 }}>
            <div className="grow">
              <h3>Book a lesson</h3>
              <p>One-to-one with an instructor</p>
            </div>
            <span aria-hidden="true" className="chev">›</span>
          </Link>
        </div>
      </>
    );
  }

  // Areas with lane types (the flat range) ask one simple question before showing times.
  const kinds = await laneKinds(db, area.key);
  const kind = kinds.find((k) => k === sp.kind);
  if (kinds.length && !kind) {
    return (
      <>
        <div className="bar">
          <h1>{area.label}</h1>
          <BookSomethingElse />
        </div>
        <div className="pad">
          <h2 className="question">{kinds.length === 2 ? `${kinds[0]} or ${kinds[1].toLowerCase()}?` : "Which kind of lane?"}</h2>
          <div className="choice-list">
            {kinds.map((k) => (
              <Link key={k} href={`/book?${new URLSearchParams({ activity: area.key, kind: k, ...(sp.date ? { date: sp.date } : {}) })}`} className="btn">
                {k}
              </Link>
            ))}
          </div>
          <p className="note">We&apos;ll give you a free {kinds.map((k) => k.toLowerCase()).join(" or ")} lane. You&apos;ll see the lane number after you book.</p>
        </div>
      </>
    );
  }

  const dates = bookableDates(cfg, now);
  // After the last start time has passed, today has nothing left, so start on tomorrow.
  const todaySlots = area.mode === "walkaround" ? slotsFor(cfg, now.date) : areaSlots(cfg, area.key, now.date);
  if (!todaySlots.length || now.time >= todaySlots[todaySlots.length - 1]) dates.shift();
  const date = sp.date && dates.includes(sp.date) ? sp.date : dates[0];
  const title = `${area.label}${kind ? `: ${kind.toLowerCase()}` : ""}`;

  const href = (p: Partial<Search>) => {
    const q = new URLSearchParams({ activity: area.key, ...(kind ? { kind } : {}), date, ...p });
    if (!p.time) q.delete("time");
    if (!p.picked) q.delete("picked");
    return `/book?${q}`;
  };
  // How busy the chosen day is, hour by hour; each time button shows its hour's word.
  const dayBusy = (await busyByArea(db, cfg, date, now)).find((a) => a.activity === area.key)?.hours ?? [];

  // A time was tapped: one confirmation screen with everything in one place.
  if (sp.time && area.mode !== "walkaround") {
    const slots = await availability(db, cfg, area.key, date, user.id, now, kind);
    const chosen = slots.find((s) => s.time === sp.time && (s.status === "open" || s.status === "few") && !s.mine);
    if (chosen) {
      const shared = area.mode === "shared";
      const max = shared ? Math.min(chosen.spotsLeft ?? 1, ...chosen.free.map((s) => s.capacity)) : Math.max(...chosen.free.map((s) => s.capacity));
      return (
        <>
          <div className="bar">
            <h1>Check your booking</h1>
          </div>
          <div className="pad">
            {sp.error && <p className="note error" role="alert">{sp.error}</p>}
            <form action={bookSlot} id="confirm">
              <input type="hidden" name="activity" value={area.key} />
              <input type="hidden" name="date" value={date} />
              <input type="hidden" name="time" value={chosen.time} />
              {kind && <input type="hidden" name="kind" value={kind} />}
              <dl className="confirm-list">
                <dt>Area</dt><dd>{title}</dd>
                <dt>Day</dt><dd>{prettyDate(date)}</dd>
                <dt>Time</dt><dd>{prettyTime(chosen.time)}</dd>
              </dl>
              {shared && <p className="note">{chosen.people} of {chosen.limit} places are booked at this time. Others may be there with you.</p>}
              <h2 className="lbl">How many people?</h2>
              <Stepper kind="party" name="party" max={max} hint={shared ? `${chosen.spotsLeft} ${chosen.spotsLeft === 1 ? "place" : "places"} left at this time` : undefined} />
              <SubmitButton className="btn btn-big" pending="Booking…">Confirm booking</SubmitButton>
              <p className="note">
                {canMemberCancel(cfg, date, now)
                  ? `You can cancel in the app until ${prettyTime(cfg.cancelCutoff)} on ${prettyDate(cancelDeadline(cfg, date).date)}.`
                  : "To cancel this one after booking, call the front desk."}
              </p>
            </form>
            <Link href={href({ picked: chosen.time })} className="btn sec">Pick a different time</Link>
          </div>
        </>
      );
    }
  }

  return (
    <>
      <div className="bar">
        <h1>{title}</h1>
        <BookSomethingElse />
      </div>
      <div className="pad">
        {sp.error && <p className="note error" role="alert">{sp.error}</p>}
        <h2 className="lbl">Pick a day</h2>
        <DayPicker dates={dates} current={date} today={now.date} href={(d) => href({ date: d })} />
        {area.mode === "walkaround" ? (
          <WalkAround userId={user.id} areaKey={area.key} date={date} planned={!!sp.planned} cancelled={!!sp.visitCancelled} />
        ) : (
          <Times userId={user.id} areaKey={area.key} kind={kind} date={date} busy={dayBusy} href={href} laterDates={dates.slice(dates.indexOf(date) + 1)} picked={sp.picked} />
        )}
      </div>
    </>
  );
}

/** The times for a day: open ones are white buttons with a coloured dot + busy word; full ones are greyed out. Past times are hidden. */
async function Times({ userId, areaKey, kind, date, busy, href, laterDates, picked }: { userId: number; areaKey: string; kind?: string; date: string; busy: HourBusy[]; href: (p: Partial<Search>) => string; laterDates: string[]; picked?: string }) {
  const { db, cfg, now } = await getCtx();
  const area = activityFor(cfg, areaKey)!;
  const slots = await availability(db, cfg, area.key, date, userId, now, kind);
  const shown = slots.filter((s) => s.status !== "past");
  const isOpen = (s: (typeof slots)[number]) => (s.status === "open" || s.status === "few") && !s.mine;
  const open = shown.filter(isOpen);
  const mine = slots.filter((s) => s.mine);
  const levelAt = (t: string) => busy.find((h) => h.hour === Number(t.slice(0, 2)))?.level ?? "quiet";

  // No open times: suggest the next day that has some.
  let nextOpen: string | undefined;
  if (!open.length) {
    for (const d of laterDates) {
      if ((await availability(db, cfg, area.key, d, userId, now, kind)).some(isOpen)) {
        nextOpen = d;
        break;
      }
    }
  }

  return (
    <>
      <h2 className="date-heading">{longDate(date)}</h2>
      {mine.length > 0 && <p className="note ok">You already have a booking at {mine.map((s) => prettyTime(s.time)).join(" and ")} this day. See Account.</p>}
      {!open.length ? (
        <>
          <p className="empty-state">{slots.length ? "Fully booked. Try another day." : "Closed this day. Try another day."}</p>
          {nextOpen && (
            <Link href={href({ date: nextOpen })} className="btn">Next opening: {longDate(nextOpen)}</Link>
          )}
        </>
      ) : (
        <>
          <p className="times-hint">Quiet times are marked green.</p>
          <div className="slots">
            {shown.map((s) =>
              isOpen(s) ? (
                <TimeButton key={s.time} href={href({ time: s.time })} time={prettyTime(s.time)} level={levelAt(s.time)} word={LEVEL_LABEL[levelAt(s.time)]} picked={picked === s.time} />
              ) : (
                <div key={s.time} className="slot full" aria-disabled="true">
                  {prettyTime(s.time)}
                  <small>{s.mine ? "Your booking" : "Full"}</small>
                </div>
              ),
            )}
          </div>
        </>
      )}
    </>
  );
}

/** Walk-in area (no booking): an optional "I'm coming" so others can see how busy it will be. */
async function WalkAround({ userId, areaKey, date, planned, cancelled }: { userId: number; areaKey: string; date: string; planned: boolean; cancelled: boolean }) {
  const { db, cfg, now } = await getCtx();
  const area = activityFor(cfg, areaKey)!;
  const mine = (await visitsOn(db, date, area.key)).find((v) => v.user_id === userId && v.kind === "expected");
  const times = slotsFor(cfg, date).filter((t) => !isPast(date, t, now));

  return (
    <>
      {planned && <p className="note ok" role="status">Thanks! Just check in at the front desk when you arrive.</p>}
      {cancelled && <p className="note ok" role="status">Removed.</p>}
      <p className="note">No booking needed. Just come along and check in at the front desk. The course never gets &quot;full&quot;, but it can get busy.</p>

      {mine ? (
        <div className="card highlight">
          <h3>You said you&apos;re coming at about {prettyTime(mine.time)}</h3>
          <p>{mine.party_size === 1 ? "Just you" : `${mine.party_size} people`}. This isn&apos;t a booking; it helps everyone see how busy it will be.</p>
          <form action={cancelVisitAction}>
            <input type="hidden" name="id" value={mine.id} />
            <input type="hidden" name="back" value={`/book?activity=${area.key}&date=${date}`} />
            <SubmitButton className="btn sec" pending="Removing…">I&apos;m not coming after all</SubmitButton>
          </form>
        </div>
      ) : times.length ? (
        <form action={planVisitAction}>
          <input type="hidden" name="activity" value={area.key} />
          <input type="hidden" name="date" value={date} />
          <h2 className="lbl">Let others know you&apos;re coming (optional)</h2>
          <label className="field">
            <span>About what time?</span>
            <select className="input" name="time" defaultValue={times[0]}>
              {times.map((t) => <option key={t} value={t}>{prettyTime(t)}</option>)}
            </select>
          </label>
          <Stepper kind="party" name="party" max={MAX_VISIT_PARTY} hint="How many in your group" />
          <SubmitButton className="btn sec" pending="Saving…">I&apos;m coming</SubmitButton>
        </form>
      ) : (
        <p className="empty-state">The club has closed for the day.</p>
      )}
    </>
  );
}
