# RangeDay: product notes

The key decisions behind this MVP, what each one traded away, and what would make me change my mind. Written so I can explain any of them in an interview.

Source material: [the case study](RangeDay_Product_Case_Study.pdf) (discovery, RICE, roadmap, metrics) and [wireframes](wireframes.html). All data is synthetic.

**How to read this.** Sections 1–12 are the original MVP decisions. Sections 13–25 cover the beta: real accounts, club settings, event series and waitlists, and the booking-types and lessons update. Where the beta changed an earlier decision, the earlier section says so.

---

## 1. Scope: build the slice that can be shown end to end

**Decision.** The prototype covers booking, events, a busy meter, reserve-for-pickup and the staff desk. The case study's Q1 MVP instead leads with reminders (F05), stock check (F07) and weather alerts (F20).

**Why.** Those three depend on outside systems: an SMS/push provider, the club's inventory feed, and real member contact details. In a prototype they'd be fake, and a faked stock feed demonstrates nothing. Events (Q2 in the case study) and reserve-for-pickup (Q3) *can* be built honestly, and they show the full loop: member asks → staff act → member sees the result.

**Tradeoff.** The prototype doesn't follow the RICE order. If this were the real Q1 build, reminders would come before events, because no-shows carry about 70% of the business case.

**Interview line.** *"The roadmap says what to ship first to the club. The prototype says what I can prove works without integrations. Those are different questions, so I scoped them differently and wrote down why."*

## 2. Reserve for pickup without live stock

**Decision.** A reservation is a *request*. Staff check the real shelf, then confirm or decline with a note. There are no stock badges and no payment.

**Why.**
- Stock questions are 18% of desk calls, and stock was the top research theme (T4).
- The full answer, a live inventory feed, is the riskiest dependency in the plan.
- "Request + human confirm" removes the wasted drive and most of the call, with zero integration.

**Tradeoff.** Members wait for staff, and staff take on a small queue. If staff are slow, trust drops.

**What would change my mind.**
- A high **decline rate** means members are guessing blind. That's the evidence to fund the POS integration first.
- A long **time to decision** means the queue needs an owner or alerts.

The app stores `created_at` and `updated_at` on every reservation, so both are measurable from day one.

**Design detail.** I removed the wireframe's "In stock / Low: 4 left" badges, because showing stock we don't have would be worse than showing none. A note explains this instead.

## 3. POS integration: next, not now

**Plan.**
1. **Read-only.** Pull stock from the club's inventory system at least every 15 minutes. Show *In stock / Low / Out with next delivery date*, never exact counts above 10, as the case study specified. Add a freshness stamp ("Stock updated 12 minutes ago").
2. **Assist.** Pre-check reservations against stock; staff only handle exceptions.
3. **Write-back.** Hold reserved units in the POS and complete the sale at pickup.

**Why staged.** Each step is useful on its own, and each can be stopped if the data is unreliable. Stock data that's wrong is the case study's top trust risk.

## 4. Double-booking is prevented by the database, not just the screen

**Decision.** A unique index on *(station, date, time)* for live bookings, plus checks in the app.

**Why.** Double-bookings are a guardrail metric (6 a month → 0). An app-only check has a race window: two people tapping Confirm at once. The database rule closes it. A test fires two simultaneous bookings and asserts exactly one wins.

**Tradeoff.** None worth mentioning. This is the cheapest reliability win in the project.

## 5. Phone bookings go through the same rules

**Decision.** Staff book on a member's behalf with the same function the app uses, and the booking is tagged `source = phone`.

**Why.**
- It removes the paper binder, the root cause of double-bookings (T3).
- It keeps members who prefer the phone fully served. The desk answer rate is a guardrail.
- It's how the North Star (self-serve share) gets measured: app ÷ all bookings.

## 6. Booking rules

| Rule | Value | Reasoning |
|---|---|---|
| Slot length | 30 min, from opening; hours are now a club setting (beta) | Matches the wireframe; roughly one round of trap or skeet |
| Booking window | Today + 13 days | Case study: availability for 14 days |
| Party size | 1 to 5 per station | Typical squad size |
| Per member | Max 2 bookings a day; not two stations at the same time | Stops hoarding of peak Saturday slots; an open policy question in the case study, so it's one line to change |
| Member cancel cut-off | 6 pm the day before | From the case study PRD (F04). After it, the app says "call the desk"; staff can still cancel |
| Scarcity label | "1 left" / "2 left" in amber | Case study: show *low (1–2 left)* before the member commits |

**Open questions I'd take to the club:** Do guests count toward the daily limit? Should attended sessions count toward the limit, or only upcoming ones? Is 6 pm the right cut-off for Sunday-morning bookings?

## 7. Check-in and no-shows are the money metric

**Decision.** One-tap check-in, no-show (only after the slot starts) and undo on the desk. A badge counts "started, not checked in".

**Why.** The case study's business case is $34,384 a year in benefits, and about 70% of that comes from re-filling no-show slots, not from labor savings. Without check-in data, the no-show rate can't be measured, so the main value can't be proven.

**Tradeoff.** It relies on staff tapping consistently. QR self check-in (roadmap) would remove that dependency.

## 8. The busy meter uses the utilization formula

> *Updated in the beta (see 15): the meter is now per area and measures each booking type its own way. It also works for any day.*

**Decision.** "How busy" = booked station-time ÷ available station-time, per hour. Under 35% is quiet, 35–69% moderate, and 70% or more busy. The same number appears as *Peak utilization* on the desk.

**Why.** One definition, two audiences. Members see crowd levels; operations see the metric (target: 71% → 80% on Saturday mornings).

**Tradeoff.** It's based on bookings, not people actually on site. It counts stations, not party size, so a solo shooter and a squad of five weigh the same. Good enough to steer members to quieter times. It would get sharper with check-in data.

**Also:** it's today-only on the member side. Showing it for any chosen day on the booking screen is a cheap follow-up.

## 9. Events are protected against overfilling

> *Updated in the beta (see 20): a full event now offers a waitlist instead of refusing.*

**Decision.** An RSVP is added in a single database step that only succeeds if there's still room. Staff can't lower capacity below current RSVPs. A cancelled event stays visible, marked *Cancelled*, so members who RSVP'd notice.

**Known gap.** Events don't block station bookings. A clinic on the skeet field doesn't stop members booking it. It's on the roadmap. In a pilot, staff would book the station themselves to block it.

## 10. Demo login, not real auth

> *Replaced in the beta (see 21): real email/password accounts. The one-tap demo logins remain, but only when `DEMO_MODE` is on.*

**Decision.** One tap to be Sam (member) or Jordan (staff). The cookie only says which demo user you picked.

**Why.** A public demo must not collect real credentials, and recruiters should get in instantly. Real sign-in (email magic link) is solved technology, so building it would show nothing new about the product.

**Risk accepted.** Anyone can open the staff view on the demo. That's fine for synthetic data, and it's exactly why the data must stay synthetic.

## 11. Accessibility basics from the start

The case study made accessibility a Must (F24) because older members are the adoption risk. The MVP includes:
- Tap targets of at least 44 px.
- Text sized in `rem`, so it scales with the phone's text setting.
- The wireframe green darkened slightly to pass WCAG AA contrast with white text.
- Labels on every form field.
- A hidden text version of the busy chart for screen readers.

A dedicated large-text / high-contrast mode is on the roadmap. It hasn't been formally audited.

## 12. Stack: chosen for one-command local runs and free hosting

Next.js on Vercel, SQLite locally and Turso (hosted SQLite) in production. Same code in both places; a single environment variable switches between them. I chose plain SQL over an ORM to keep the number of concepts small. The rules are in `lib/` and are tested against a real temporary database, not mocks.

**Tradeoff.** No live push updates; the desk updates when the page reloads. Fine for a demo, but the PRD asks for the console to update within 60 seconds of a booking, so auto-refresh is on the roadmap.

---

# Beta: booking types and lessons (decision log)

## 13. Three booking types instead of one model

**Decision.** Each area has a type set in club settings:
- **Slot-booked:** your own field per slot.
- **Shared:** bookable up to N people per slot.
- **Walk-around:** never booked.

**Why.** The first build treated everything like a trap field. That's wrong for how a ranch is actually used:
- **The clays course** is 15 stations people walk around in any order. Booking "Group A at 10:00" invented a constraint that doesn't exist.
- **The flat range, pond and archery range** hold several parties at once.
- **Trap, skeet and 5-Stand** really are one squad per field.

One model would either over-restrict the open areas or allow double-booking on the fields.

**Alternatives considered.**
- *Make everything bookable with a big capacity.* Rejected: a "full" clays course isn't a real state, and members would book "just in case".
- *Hard-code which areas behave how.* Rejected: every club is different, so the type is a setting.

**The default club** has one field or space per area: one 5-Stand, one trap and one skeet field, one flat range, one fishing pond, one archery range, and the 15-station clays course. Staff can add more fields in Settings if a club has them; the booking rules already handle several fields per area (and are tested that way).

**Tradeoff.** Three code paths and three explanations for members. Each area's booking screen says in one line how it works.

## 14. The clays course is not booked at all

**Decision.** No booking for walk-around areas. Members can optionally tap **"Planning to come?"** (non-binding, no limit), and staff **check in** arrivals: either a member's planned visit, or a walk-in group with just a headcount.

**Why.** Requiring a booking for a course that never fills adds friction and buys nothing. What members actually want to know is *"will it be crowded?"*

**Tradeoff.** The busy level is an estimate, and it depends on staff checking people in. If the desk is slammed and skips check-ins, the course looks quieter than it is. Walk-in check-in is one tap plus a number, to keep that cost low.

**What would change my mind.** If check-ins are often missed (for example, check-ins far below the till's green-fee count), move to QR self check-in at the first station.

## 15. Busyness: one formula per type, the same three levels everywhere

| Type | Measure | Capacity |
|---|---|---|
| Slot-booked | parties booked | fields × slots in the hour |
| Shared | people booked | limit × slots in the hour |
| Walk-around | estimated people on the course (peak in the hour) | the "gets busy at" number (default 30) |

Under 35% is **Quiet**, 35–69% **Moderate** and 70% or more **Busy**, for every area. The whole-club view is the average of the areas.

**Tradeoff.** Averaging treats a quiet pond and a packed trap field as "moderate overall". That's why the home screen shows every area's own level directly under the club-wide chart.

## 16. Expected visitors count only for times still ahead

**Decision.**
- **Check-ins** always count.
- **Planned visits** count only for times that haven't happened yet. A planned visit that never checked in drops out of the past.

**Why.** For the future, plans are the only signal. For the past, they'd be fiction: a member who planned to come at 10 and didn't shouldn't make 10 am look busy.

## 17. A round lasts about 2 hours (configurable)

**Decision.** A check-in or planned visit counts as "on the course" for one round, `roundMinutes`, default 120.

**Why.** Someone who checks in at 10:00 is on the course until about noon. Counting them only in the 10:00 slot would make the course look empty at 11.

**Tradeoff.** Fast and slow groups differ. A club can tune the number in Policies. A "checked out" tap would be more accurate, but people forget to do it.

## 18. Shared areas: the limit is checked and saved in one step

**Decision.** A shared booking is one SQL statement: *insert only if the people already booked plus this party ≤ the limit.*

**Why.** "Check, then insert" has a gap: two members could each see 4 of 5 and both book. A test fires 10 simultaneous single bookings at a 5-person pond, and exactly 5 succeed.

**Tradeoff.** No field is assigned within a shared area. That's realistic: nobody owns a lane on the pond bank.

## 19. Lessons

**Decisions.**
- **Fixed length** (`lessonMinutes`, default 60) on a 30-minute grid. One length keeps the member flow to three taps. Per-instructor or per-discipline lengths are a later setting if instructors ask.
- **No double-booking an instructor.** Lessons can overlap (9:00 and 9:30), so a simple unique index isn't enough. The insert only succeeds if no booked lesson for that instructor, *or that member*, overlaps. It's one statement, so simultaneous requests can't both win; a test checks this.
- **Open times** come from the instructor's weekly windows (up to two a day, for a lunch break), minus days off, booked lessons, past times and time outside club hours.
- **Blocking a day that already has lessons is allowed, with a warning** listing the affected members. Lessons aren't cancelled automatically. *Why:* instructors get sick, and the system shouldn't stop staff recording reality. But members deserve a phone call, not a silent cancellation.
- **Inactive, not deleted.** Deactivating an instructor hides them from booking; booked lessons and history stay.
- **Lessons don't reserve a field (yet).** A trap lesson doesn't block a trap field. *Tradeoff:* a rare clash on busy days. *Mitigation:* staff can book the field too. *Later:* link lessons to a field.

## 20. Event waitlists

**Decision.** RSVPs to a full event join a waitlist. When a place opens (a cancellation, or staff adding places), the earliest person is promoted automatically, in one database step that never fills past capacity.

**Why.** "Full, check back later" loses demand and creates unfairness: whoever refreshes most often wins. Members see their position ("#2 on the waitlist").

**Tradeoff.** Promotion is silent until notifications exist, so a promoted member finds out in the app. This is the first thing `lib/notify.ts` should send.

**Series.** Weekly, monthly (nth weekday) and yearly rules generate dates about 12 weeks ahead, topped up automatically. Staff can edit one date or "this and all later", and cancel one date or end the series.

## 21. Real accounts, built without an auth library

**Decision.** Email and password with Node's built-in scrypt, random session tokens stored only as hashes, 30-day sessions, and a 15-minute lockout after 5 wrong passwords. Every staff page **and** every staff action checks the role on the server. The `proxy.ts` redirect is a convenience, not the security boundary.

**Why no library.** Fewer moving parts to explain and maintain for a small app. The tradeoff is owning the details, so they're covered by tests (hashing, lockout, expiry, reset).

**Email waits.** Sending email needs a provider and domain setup. Until then, staff issue a one-time temporary password from the People page, and confirmations are shown in the app.

## 22. A demo-mode switch protects both the demo and real clubs

- **On (public portfolio link):**
  - Demo logins and synthetic data.
  - Weekly reset.
  - **Branding locked**, so visitors can't deface it.
  - **The shared demo staff login can't touch real sign-ups.** Otherwise anyone could reset a real person's password.
  - Emails masked.
- **Off (a real club):** no fake members, no demo buttons, and **nothing is ever auto-wiped.** The prototype wiped data weekly; that would be unacceptable with real members.

## 23. Settings over code

**Decision.** Everything a club would change is in one staff Settings page, validated on the server:
- Name, logo and colours (with a contrast warning).
- Hours.
- Areas, booking types and limits.
- Fields.
- Shop items.
- Policies: booking window, daily limit, cancel cut-off, pickup expiry, round length, lesson length and time zone.

**Why.** The same app can serve another club without a developer.

## 24. Pickup requests expire without a scheduled job

**Decision.** Pending requests expire X days after they're made, and confirmed holds X days after confirmation. Expiry is applied whenever reservations are read.

**Why.** No cron job to host or forget, and the result is identical from anyone's point of view.

**Tradeoff.** An expired row only changes status when someone looks. That's fine, because nobody can see a reservation without reading it.

## 25. Why Turso stayed

It was already a real hosted database with persistence across users and devices. Moving to Postgres would have meant a rewrite for no user-visible benefit at this scale. Numbered migrations now let the schema change without wipes.

## 26. "Let the shop know": one-way requests, not chat

**Decision.** Members can send short, non-urgent requests or problem reports to the pro shop ("Trap launcher is out of clays"). Each one has an area, a type (Equipment issue / Need help / Other) and a note of up to 300 characters. Staff work a queue and mark each request In progress, then Done. Members only see the status. There are no replies or threads.

**Why.** Most of these messages are "please fix or fetch X" and need an action, not a conversation. Two-way chat would bring expectations of a fast answer, someone watching it all day, and moderation, which a small desk team can't promise. A phone call is still the channel for real conversations, and every urgent or safety issue goes there: the form opens with "Urgent or safety issue? Call the shop" and a tap-to-call number.

**Choices made while building:**
- **Where it lives.** A "Tell the shop" button sits in the top-right of every member screen's header and opens `/requests`. It started as a card on the Pro Shop tab, but that tab is for reserving gear, so the request form was hard to find there. It isn't a sixth tab either, because the bottom bar is already full at 360px.
- **Shop phone setting.** A new club setting, edited next to the club name. It's locked on the public demo like the rest of the branding, so a visitor can't swap in another number.
- **Status only moves forward.** Requests go Open → In progress → Done, or straight to Done. The update refuses anything else, so two staff tapping at once can't overwrite who handled it. The log records who started it and who finished it, with times.
- **A permanent log.** A database trigger refuses deletes. Requests stay readable after a member deletes their account (it shows "Deleted member"). This lets staff spot patterns, such as "trap launcher out of clays" three times in a week. The queue shows a count per area for that reason.
- **Spam limit.** A member can have at most 5 unfinished requests. The check and the save happen in one statement, so double taps can't get past it.
- **Default staff view is "To do"** (Open plus In progress), newest first, with the full log one tap away. Filters for status and area live in the URL and stay set after you act on a row.
- **Notifications.** None for now: no push, SMS or email. `lib/notify.ts` is still the single place to add them.

**Left out on purpose:**
- **Internal staff notes on a request.** They'd start to look like a reply.
- **Photos.** They need file storage.
- **A member phone number for callbacks.** Accounts don't store one yet; staff can look the member up on People.
- **Reopening a Done request.** The member sends a new one instead, which keeps the pattern count honest.

**Tradeoff.** Members get no direct answer, only a status. If "I asked and nobody told me why" turns up in feedback, the first thing to add is a short closing note, visible to the member, when staff mark a request Done. That still doesn't make it a chat.

## 27. Simplified for older members (2026-11-25)

**Goal.** Many members are older. Aim for fewer choices on each screen, bigger text and plain words, without losing any rules.

**Removed**
- **Pro shop (reserve for pickup).** The member tab, the staff Reservations tab and the card on Today are gone. So are its code, its settings tab and the "pickup expiry" policy. Migration 3 drops its tables; the public demo only ever held synthetic reservations. It's deferred to a later phase, with POS integration. Note 24 (pickup expiry) describes the removed feature.
- **Bar charts.** They're gone from Home, the area pages and the staff desk. So is the separate "How busy" page.
- **"Booked in app %" and "Peak busy %" on the desk.** Both are still recorded, just not on the daily view.
- **Jargon** such as "repeats", "Social", "RSVP" and "Slot-booked" on member screens.

**Changed**
- **Home:** one list of areas, each with a status word and one big button: **Book**, or **Walk in** for the clays course. Before, each area appeared twice.
- **Busyness is one sentence:** "Right now: Quiet. Best time left today: 4 pm." The badge colour always matches the word (green Quiet, amber Moderate, red Busy), and the word is always shown. "Best time" means the quietest hour still ahead; ties go to the earliest.
- **Book screen:** the area name is the title, with a small **Change** link that goes to the area list. The Book tab opens on that list. Only open times are shown, as filled buttons, with no legend. Shared areas still say "3 places left" on each time. When nothing's open: "No open times today. Try tomorrow.", with a button to the next day.
- **Events:** the list shows the next 4 weeks, with **Show more** for the rest. Each event has its own **Sign up** or **Join waitlist** button, and the member stays on the list afterwards.
- **Readability:** 18px base text, every tap target at least 48px, darker secondary text, no information shown by colour alone, and the bottom bar labels are always visible.
- **Staff Today:** one **Check in** button per row. No-show, undo and cancel sit under a small **More** menu. There are three counts (Bookings, Checked in, No-shows) and no busy chart.
- **Staff Events:** each repeating event is one row ("Sunset Clays, every Thursday. Next: Thu 26 Nov · 24/24 full") that opens to show its dates.
- **Staff Requests:** a single **Open / Done** switch, newest first, with the area as a column.

**Choices made while building**
- **No-shows are marked by hand from the More menu, not automatically after 15 minutes.** Members often turn up late, and a wrong automatic no-show would be worse than an unmarked one. Today already flags "started, not checked in".
- **Shared areas get "Book", not a third button label.** The request named "Book" and "Walk in" only.
- **Full times are hidden too, not just past ones.** The request said to show only open times. If the member already has a booking that day, a note at the top says so.

## 28. Matching the ranch's real setup (2026-11-25)

**Decision.** Areas now have real lanes and fields, and the app assigns them. Members still choose only the **area, time and party size**. The lane appears on their confirmation and on the staff Desk.
- **Flat range:** 6 handgun + 4 long gun lanes, up to 4 people per lane. One question first, "Handgun or long gun?", as two big buttons.
- **Sporting clays:** 5 starting stations, with start times every 15 minutes. Each start time at a station is one group's.
- **High Tower:** added as a single field.
- **5-Stand, Trap, Skeet:** unchanged, one field each, every 30 minutes.
- **Fishing pond, Archery range:** unchanged, shared.

**How.** Migration 4 adds a start-time interval per area (15 or 30 minutes) and an optional lane type per lane. Staff edit both in Settings → Areas & fields. A question is asked only when an area's lanes have more than one type. The app tries each free lane in turn, and the database's unique rule means two members racing for the last lane can't both get it (tested with 8 members racing for 6 handgun lanes).

**Lessons.** Only instructors with open times are shown. On a day with none: "No openings today."

**Choices made while building**
- **Sporting clays is now booked by start time, not walk-around.** "Start times every 15 minutes" at 5 starting stations means each start can fill up, so it works like a tee time. It shows a **Book** button now, not "Walk in", and the desk's walk-in check-in panel no longer appears. Walk-around is still a setting any club can use for an area.
- **Lane size.** Lanes take up to 4 people. A bigger group is asked to call the front desk rather than being split across lanes automatically.
- **Picking the lane.** The app takes the first free lane in order. Staff booking by phone still pick the exact lane.
- **Made-up names only.** Lanes are "Handgun lane 1–6", "Long gun lane 1–4" and "Starting station 1–5".

## 29. Full times shown again, and a visual busy meter (2026-11-25)

- **Full times are back, greyed out.** They have a light grey background, grey text and "Full" under the time, and they can't be tapped. Open times stay solid green buttons, and times already past today stay hidden. Seeing full times tells members the area is popular, which hiding them didn't. If everything left is full, a line says so, with a "Try tomorrow" button. A member's own booking shows as "Your booking".
- **The busy meter is visual again, without the old problems.**
  - **Home:** a capacity bar for right now, with one word next to it.
  - **Area page:** a "Popular times" chart for today, one bar per hour, with the current hour outlined, "Now" above it and the word underneath.
  - **Colours:** green, amber and red, the same tones as the word badges, so colour and word can't disagree. That was the problem with the old chart's legend.
  - **Less text:** the "Best time / Busiest" line is gone.
- **Choices made while building:**
  - The chart always shows **today**, even when a later day is picked below it, because the request asked for today only.
  - Past hours are faded, not hidden, so the shape of the day still reads.
  - On long days (more than 10 open hours), every other hour is labelled, and the current hour always is.

## 30. Booking page polish (2026-11-25)

- **Header:** the small "Change" link is now a clear **Book something else** button, and "Start times every 30 minutes" is gone.
- **Order:** area name → **Pick a day** → **How busy** (for that day) → **Times**. The chart now follows the day picker ("How busy · Sat 28 Nov", or "How busy today"). That replaces entry 29's "always today", since members plan for the day they pick.
- **Chart:**
  - Full-strength green, amber and red, with no faded hours.
  - Every hour has a visible bar.
  - The word sits under the tallest bar ("Busy at 12 pm"), and tapping a bar shows its word.
  - "Now" and "Open now / Closed now" appear only for today, and both come from the same hours as the bars, so they can't disagree.
- **Times:** each open time shows that hour's word ("8:00 am · Quiet"), so members can pick a quiet time without reading the chart. Full times stay grey with "Full".
- **Confirming:** tapping a time opens one screen with area, day, time and how many people, plus a big **Confirm booking** button. Next comes **You're booked**, with **Add to calendar**: a standard calendar file with the right time zone, and a sporting clays start lasting one round.
- **Plain words everywhere:**
  - "Change", "slot", "RSVP", "cut-off", "walk-around" and "party" are replaced on member and staff pages.
  - The booking types are now named "One group per field or lane", "Shared by several groups" and "Walk-in (no booking)".
  - "Change password" stays, because it's plain English.
- **Not done:** lessons don't have the separate confirmation screen or Add to calendar yet. They still confirm on the same page.

## 31. Booking page, simpler still (2026-11-25)

- **The chart is gone from the booking page,** along with its floating labels and the "Busy at 12 pm" pill. Busyness now rides on the time buttons themselves. Each open time is a white button with a dark border, the time, and a coloured dot plus word (green Quiet, amber Moderate, red Busy). One line above the times says "Quiet times are marked green." That replaces entry 30's chart: members were choosing a time anyway, so the information sits where the choice is.
- **Selected state:** a tapped time fills dark navy straight away, while the confirmation screen loads. Coming back with "Pick a different time" keeps it navy.
- **Full times** stay grey with "Full" and can't be tapped. Past times stay hidden.
- **Day picker:** the selected day is dark navy and is always scrolled into view, even when the page is opened on a date two weeks out. Today is labelled "Today". The chosen date is the heading above the times, e.g. "Friday, 4 December".
- **No open times:** "Fully booked. Try another day.", plus a button for the next day that has openings. The app checks the following days to find it. A closed day says "Closed this day. Try another day."
- **Kept:** the capacity bar on Home, which wasn't part of this request.

---

## Quick answers for interviews

- **"What changed after building it?"** A walk-around clays course isn't a bookable resource. Treating it like a trap field invented a constraint, so I split areas into three booking types and made the type a club setting.
- **"What was hardest to decide?"** Cutting live stock. It was the strongest research signal, and also the riskiest dependency. "Request + confirm" kept most of the value and made the dependency a later, evidence-driven decision.
- **"How would you know it's working?"** Self-serve booking share (North Star, shown live on the desk), no-show rate (now measurable), and zero double-bookings (guardrail, enforced by the database). For pickup: decline rate and time to decision.
- **"What would you build next?"** Reminders with one-tap cancel, because no-shows carry the business case. Then the read-only POS feed, if the decline rate shows members are guessing.
- **"What did AI do vs you?"** I wrote the case study, set the scope and priorities, made the product calls in this file, and tested the app. Claude Code wrote most of the code under my direction.
