// One place where member confirmations would be sent (booking made, RSVP, promoted off a
// waitlist...). For the beta, confirmations are shown in the app only;
// email and push are on the Later list. When they're added, only this file needs to change.

export type Notice =
  | { kind: "booking"; userId: number; bookingId: number }
  | { kind: "lesson"; userId: number; lessonId: number }
  | { kind: "waitlist_promoted"; userId: number; eventId: number };

export async function notify(_notice: Notice): Promise<void> {
  // Intentionally does nothing yet.
}
