import { describe, expect, it } from "vitest";
import { icsEvent, zonedToUtc } from "../lib/calendar";

describe("Add to calendar", () => {
  it("turns club time into the right moment, in winter and summer", () => {
    expect(zonedToUtc("2026-11-28", "09:00", "America/New_York").toISOString()).toBe("2026-11-28T14:00:00.000Z"); // EST, UTC-5
    expect(zonedToUtc("2026-07-04", "09:00", "America/New_York").toISOString()).toBe("2026-07-04T13:00:00.000Z"); // EDT, UTC-4
    expect(zonedToUtc("2026-11-28", "09:00", "America/Chicago").toISOString()).toBe("2026-11-28T15:00:00.000Z");
  });

  it("writes a calendar file with start, end and escaped text", () => {
    const ics = icsEvent({ uid: "b-1@rangeday", title: "Trap at Oak & Feather Ranch", location: "Oak & Feather Ranch", description: "2 people; ref RD-00001", start: new Date("2026-11-28T14:00:00Z"), minutes: 30 });
    expect(ics).toContain("DTSTART:20261128T140000Z");
    expect(ics).toContain("DTEND:20261128T143000Z");
    expect(ics).toContain(String.raw`DESCRIPTION:2 people\; ref RD-00001`);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
  });
});
