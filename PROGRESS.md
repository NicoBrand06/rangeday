# RangeDay progress

_Last updated: 2026-11-25_

## Status
**Simplification for older members** and **the ranch's real lane setup** are done and verified locally (2026-11-25). They are **not pushed yet**. The previous work (beta, booking update, "Let the shop know") is live on rangeday.vercel.app.

## Done
- **Beta foundation:**
  - Numbered database migrations.
  - Real accounts (email and password, sessions, lockout) and a staff role, checked on the server.
  - `DEMO_MODE` switch.
- **Club settings admin:** branding (including the shop phone number), hours, areas and fields, and policies. The default club is the fictional "Oak & Feather Ranch".
- **Three booking types:**
  - **Slot-booked:** 5-Stand, Trap, Skeet. Exclusive, can be full.
  - **Shared:** Flat range, Fishing pond, Archery range. Up to 5 per slot, shown as "2 of 5 booked".
  - **Walk-around:** the 15-station clays course. No booking; Quiet/Moderate/Busy from check-ins and planned visits.
- **One field or space per area** (one of each), as the user specified.
- **Lessons:**
  - Instructors, weekly availability, days off and a schedule.
  - An instructor can't be double-booked.
- **Busy meter per area,** for all three types.
- **Events:** repeating series and waitlists with automatic promotion.
- **Polish:** loading and error states, Saving… buttons, mobile and 200% text checks.
- **"Let the shop know" (2026-11-17):**
  - One-way requests and problem reports from members to pro shop staff: area, type and a note of up to 300 characters.
  - Members reach it from a **"Tell the shop" button in a top ribbon on every member screen** (moved off the Pro Shop tab at the user's request, since that tab is for reserving gear).
  - The form opens with an "Urgent or safety issue? Call the shop" line with the shop's phone number, which is a new club setting.
  - Members see their requests' status (Open / In progress / Done).
  - Staff work a queue filtered by status and area, and the app records who handled each request and when.
  - It's a permanent log (deletes are blocked) and is added by migration 2.
  - Demo mode seeds 8 sample requests.
  - While testing, I fixed a bug in the existing staff tables: they scrolled sideways on phones.
- **Simplified for older members (2026-11-25):**
  - The pro shop is removed (deferred).
  - Home has one list of areas with a status word and one Book or Walk in button.
  - Busyness is one sentence instead of charts.
  - The Book screen shows only open times, with a "Change" link to switch area.
  - Events show 4 weeks, with a Sign up button on each.
  - Bottom bar: Home, Book, Events, Account.
  - 18px text and 48px buttons.
  - Staff desk:
    - One Check in button per row, with the rest under More.
    - Three daily counts and no chart.
    - Repeating events are grouped into one row.
    - Requests have a simple Open / Done switch.
- **Ranch setup (2026-11-25):**
  - The app assigns a free lane or field.
  - Flat range: 6 handgun + 4 long gun lanes, with the question "Handgun or long gun?".
  - Sporting clays: 5 starting stations, with start times every 15 minutes.
  - High Tower added.
  - Lessons show only instructors with openings ("No openings today.").
  - The Desk shows the lane.
  - Migration 4.
- **Full times and busy meter (2026-11-25):**
  - Full times show greyed out with "Full" and can't be tapped; past times stay hidden.
  - Home has a capacity bar plus a word for each area.
  - Area pages have a "Popular times" chart for today with "Now" marked.
  - Green/amber/red always matches the word, and the "busiest" text is removed.
- **Booking page polish (2026-11-25):**
  - "Book something else" button; the page order is day → how busy (that day) → times.
  - Full-colour chart with a bar for every hour, the word under the tallest bar or on tap, and Now only for today.
  - Each time shows a busy word.
  - A confirmation screen, then "You're booked" with Add to calendar.
  - Jargon replaced with plain words.
- **Booking page, simpler still (2026-11-25):**
  - The chart is removed.
  - Time buttons are white, with a coloured dot + word, and turn navy when tapped.
  - The selected day is always in view, with "Today" on today and a date heading.
  - One hint line: "Quiet times are marked green."
  - "Fully booked. Try another day." with the next opening.
- **Verification:**
  - 93 tests pass; typecheck and `next build` are clean.
  - Browser checks pass with demo mode on and off. "Let the shop know" was checked in demo mode only.
- **Docs:** README, PRODUCT_NOTES.md decision log, refreshed screenshots.

## Next (user)
1. Commit and push in GitHub Desktop.
2. On the live site, sign in as staff and press **Reset demo data**.
3. Decide whether to retake the README screenshots. They still show the old design.

## Later (out of scope)
- Payments, the pro shop (reserve for pickup) and POS/inventory.
- Push, SMS and email.
- Lessons that reserve a field.
- Waitlists for fields.
- Replies, photos or notifications on shop requests.
