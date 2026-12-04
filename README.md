# RangeDay

**A member app for a private sporting club: book a field or a lesson, see how busy each area is, sign up for events, tell the shop about a problem, and give the front desk one screen for the whole day.**

Built from my product case study ([RangeDay_Product_Case_Study.pdf](RangeDay_Product_Case_Study.pdf)) and its [wireframes](wireframes.html). Mobile-first, with a staff console for tablet or desktop. **Status: working beta**, with real accounts and a real database. A club's staff can run it from one admin area.

**Live demo:** [rangeday.vercel.app](https://rangeday.vercel.app). Create an account, or tap **Try the demo** as Sam (member) or Jordan (staff).

> **Data notice.** Oak & Feather Ranch is a fictional club (the case study calls it Cedar Ridge Sporting Club). Every member, booking, instructor, event, item and number in the demo is synthetic. The public demo resets weekly.

<p>
  <img src="docs/screenshots/02-home-busy.png" width="200" alt="Home: how busy each area is right now">
  <img src="docs/screenshots/04-book-shared.png" width="200" alt="Shared area booking showing '2 of 5 booked' per time">
  <img src="docs/screenshots/05-walkaround.png" width="200" alt="Walk-around clays course: busy forecast, no booking">
  <img src="docs/screenshots/06-lesson.png" width="200" alt="Book a lesson: instructors and their open times">
</p>
<img src="docs/screenshots/10-staff-today.png" width="820" alt="Staff desk: bookings with check-in and the assigned lane">

---

## The problem

At the club (850 members, about 600 active), **everything runs through the front desk phone and a paper binder.**

- Members can only book during desk hours, and can't see what's open. *"I plan my weekend at 11 pm. Calling isn't an option then."*
- **51% of 640 desk calls** in two weeks were about bookings, and another **18% were "do you have X in stock?"**
- The binder causes **double-bookings (about 6 a month)**, and nobody can measure **no-shows (about 9%)**.
- Staff spend roughly **20 hours a week** on routine calls.

*(All figures are synthetic, from the case study's discovery work: 14 member interviews, 6 staff interviews, a 212-person survey and a call log.)*

## Who it's for

| Persona | Job to be done | What they get |
|---|---|---|
| **Sam, weekend member** | Lock in a Saturday slot or a lesson without calling | Book any time in a few taps; see how busy each area is before driving out |
| **Jordan, front desk lead** | Keep the day running | App and phone bookings in one list, one-tap check-in, the assigned lane for each booking, lesson schedule, member request queue |
| **Club manager** | Set the club up and measure it | Settings for hours, areas, policies and branding; staff accounts; utilization and no-show tracking |

## What's in the beta

| Area | What it does |
|---|---|
| **Booking, matched to the ranch** | Members pick the **area, time and party size**, and the app gives them a free lane or field (shown after booking, and on the staff Desk). **Flat range:** 6 handgun + 4 long gun lanes; members answer one question, *"Handgun or long gun?"*, before seeing times. **Sporting clays:** 5 starting stations with start times **every 15 minutes**. **5-Stand, Trap, Skeet, High Tower:** one field each, every 30 minutes. **Fishing pond, Archery range:** shared, up to 5 people per slot (*"3 places left"*). Lanes, lane types and start-time intervals are all set in Settings. |
| **Lessons** | Pick a discipline and a date, and see only the instructors who have open times; if nobody does, it says *"No openings today."* Staff add instructors, set weekly availability, block days off and see the schedule. An instructor can never be double-booked. |
| **How busy, per area** | **Home:** each area has a capacity bar (0–100% full right now) with one word next to it. **Booking page:** no chart. Each open time carries its own coloured dot and word (*"8:00 am · ● Quiet"*), under one line: *"Quiet times are marked green."* Green = Quiet (under 35%), amber = Moderate (35–69%), red = Busy (70%+), always with the word. |
| **Events** | Repeating events (*Sunset Clays* weekly, *Members Shoot* first Saturday monthly, the yearly *Rodeo*) plus one-offs like the *Color Shoot*. Members see the next 4 weeks (with **Show more**) and a clear **Sign up** button on each event, or **Join waitlist** when it's full: when someone cancels or staff add places, the next person moves up automatically. Staff see the Going and Waitlist lists. |
| **Easy to use** | Built for members of every age: one list of areas on Home, each with a status word and one big **Book** button. 18px text, buttons at least 48px tall, strong contrast, and nothing shown by colour alone. On the Book screen you pick a day (the chosen day is always in view, with "Today" on today), then see the date as a heading ("Friday, 4 December") and its times. Open times are white buttons that turn dark navy when tapped, full times are greyed out with "Full", and past times are hidden. A fully booked day says *"Fully booked. Try another day."* and offers the next day with openings. Tapping a time opens one **check your booking** screen (area, day, time, people, **Confirm booking**), then **You're booked**, with **Add to calendar**. |
| **Let the shop know** | From the **Tell the shop** button at the top of every screen, members send non-urgent requests or problem reports to the pro shop (*"Trap launcher is out of clays"*): pick an area and a type, and write a short note. An "Urgent or safety issue? Call the shop" line comes first. Staff work a queue with a simple Open / Done switch, and mark requests In progress or Done. Who handled each one, and when, is saved. It's one-way, with no chat, and every request is kept as a permanent log for spotting patterns. |
| **Accounts** | Email and password sign-up, log in and out, change password, delete account. Staff role, with every staff page *and* action checked on the server. |
| **Club settings** | One admin page for club name, logo, colours, shop phone number, opening hours, areas and booking types, fields and policies. Nothing is hard-coded. |
| **Staff desk** | Today's bookings (app and phone) with one big **Check in** button per row (no-show, undo and cancel sit under **More**), three daily counts (bookings, checked in, no-shows), the lane or field each booking was given, phone bookings under the same rules, the lesson schedule, events (each repeating event is one row that opens to show its dates), the member request queue and a People page. |

<p>
  <img src="docs/screenshots/03-book-slot.png" width="190" alt="Slot-booked trap field: open and full times">
  <img src="docs/screenshots/07-events.png" width="190" alt="Events with waitlist status">
  <img src="docs/screenshots/08-waitlist.png" width="190" alt="On the waitlist with position">
</p>
<img src="docs/screenshots/12-staff-instructor.png" width="820" alt="Staff: instructor weekly availability and days off">
<img src="docs/screenshots/14-staff-settings-areas.png" width="820" alt="Staff settings: areas and their booking types">
<p>
  <img src="docs/screenshots/16-let-the-shop-know.png" width="200" alt="Let the shop know: call line for urgent issues, request form, and My requests with status">
</p>
<img src="docs/screenshots/17-staff-requests.png" width="820" alt="Staff request queue filtered by status and area, with who handled each request">

## Later (deliberately out of scope)

| Later | Why not now |
|---|---|
| **Payments** | The billing vendor has no API until late 2027, and members pay at the counter today. |
| **Pro shop: reserve for pickup** | Built in the beta, then removed to keep the app simple. Deferred to a later phase, together with POS integration. |
| **POS / inventory integration** | The highest-value idea in the research, but it depends on the club's system. Comes back with the pro shop. |
| **Push notifications, SMS and emails** | They need outside services. Every status is shown in the app, and `lib/notify.ts` is the single place to add them. |
| **Email verification and self-serve password reset** | They need email. For now, staff can issue a one-time temporary password from the People page. |
| **Lessons and events reserving a field** | A trap lesson doesn't yet block a trap field. Staff can book the field alongside. |
| **Waitlists for fields** | Events have waitlists; fields don't yet. Full times point members to other times and areas. |
| **Replies, photos or notifications on shop requests** | Requests are one-way by design (a status, not a chat). A short closing note from staff is the first thing to add if members want one. |
| Guest e-waivers, QR self check-in, reminders, weather alerts, live desk updates, reporting | Next on the roadmap in the case study. |

## Success metrics

| Metric | Type | Baseline → 6-month target | How the app measures it |
|---|---|---|---|
| **Self-serve booking share** | **North Star** | 0% → 60% | Every booking records its source (`app` or `phone`); recorded on every booking (left off the daily desk view to keep it simple) |
| Booking calls per week | Input | 164 → 70 | Proxy: bookings with source `phone` |
| No-show rate | Input | 9% → 5% | One-tap check-in and no-show on the desk |
| Peak utilization | Input | 71% → 80% | The busyness formula, per area |
| Double-booking incidents | Guardrail | 6/month → 0 | Prevented by database rules for fields, shared areas and instructors; covered by tests |

New in the beta: **waitlist conversion** (promotions ÷ waitlist joins), **lesson utilization** per instructor, and **lane use** per area (e.g. handgun vs long gun).

## Try it locally

You need [Node.js](https://nodejs.org) (LTS) and, for screenshots only, Google Chrome.

```bash
npm install
npm run dev          # open http://localhost:3000
```

The first page load creates a local SQLite database (`rangeday.db`). Locally the app runs in demo mode (see `.env.development`), so it fills itself with synthetic members, bookings and lessons.

| Command | What it does |
|---|---|
| `npm run dev` | Run the app locally |
| `npm test` | Run the 93 rule tests |
| `npm run reset-db` | Delete the local database; it's rebuilt on the next page load |
| `npm run screenshots` | Retake the README screenshots (app must be running) |

## Settings (environment variables)

| Variable | What it's for | Example |
|---|---|---|
| `TURSO_DATABASE_URL` | Where the hosted database lives. Leave unset locally to use a file. | `libsql://your-db.turso.io` |
| `TURSO_AUTH_TOKEN` | The password for that database. Keep it secret: only in Vercel, never in code. | *(from Turso)* |
| `DEMO_MODE` | `true` for a public demo: demo logins, synthetic data, weekly reset and locked branding. **Leave it unset for a real club**: nothing is ever wiped. | `true` |
| `STAFF_EMAILS` | Emails that become staff when they sign up or log in. That's how the first staff account is made; after that, use the People page. | `owner@club.com,desk@club.com` |

## How it's built

| Choice | Why |
|---|---|
| **Next.js 16 (React)** | Pages and server logic in one project, with server actions for forms. Vercel hosts it free. |
| **SQLite via libSQL / Turso** | Zero setup locally (a single file). In production, Turso's free hosted SQLite runs the same code. |
| **Numbered migrations** | The database records its version and upgrades itself, so changes never need a wipe. |
| **Plain SQL, no ORM; Node's built-in crypto** | Fewer tools: no auth or ORM library. Passwords use scrypt, and sessions are random tokens stored only as hashes. |
| **Vitest + Playwright** | Rule tests against a real temporary database, plus browser checks of every flow at 360 px, at 390 px and with 200% text size. |

**Where the rules live.** Every rule is in `lib/`, separate from the screens:
- `booking.ts` (fields, lanes the app assigns, shared areas)
- `visits.ts` (walk-around areas, if a club sets one up)
- `lessons.ts`
- `busy.ts`
- `events.ts`
- `requests.ts` (Let the shop know)
- `accounts.ts`
- `staff.ts`
- `admin.ts` (settings)

Screens ask "can this happen?" and show the answer in plain English.

**Nothing can be overbooked, even with simultaneous taps:**
- **Fields and lanes:** a unique database index. When two members race for the last lane, one gets it and the other is told it's full.
- **Shared areas, lessons, event places and waitlist promotions:** a single SQL statement that checks and saves together.

Tests fire simultaneous requests at each one and check that the limit holds.

```
app/(member)/   member screens: home, book (fields, lanes, shared areas, lessons), events, requests (Let the shop know), account
app/staff/      staff desk: today, lessons and instructors, events, requests, people, settings
app/login, app/signup
lib/            business rules, data model, migrations, starting data
tests/          rule tests
scripts/        reset and screenshot helpers
```

## Deploying

The live demo runs on **Vercel** (hosting) and **Turso** (database), both on free plans. Set the environment variables above in Vercel → Settings → Environment Variables, then redeploy. On the first visit the database upgrades itself to the latest structure and creates the club's starting setup. Existing data is kept. After a deploy that changes the demo's sample data, sign in as staff and press **Reset demo data** to see it.

---

**Built with AI assistance (Claude Code).** I set the scope, priorities and product decisions, and reviewed and tested the result. Claude Code wrote most of the code under my direction. The product thinking is in the [case study](RangeDay_Product_Case_Study.pdf) and [PRODUCT_NOTES.md](PRODUCT_NOTES.md).

Nicholas Brand · Portfolio project · 2026
