import Link from "next/link";
import { getCtx } from "@/lib/context";
import { requireStaff } from "@/lib/auth";
import { activityLabel } from "@/lib/config";
import SubmitButton from "@/components/SubmitButton";
import { REQUEST_STATUS, REQUEST_TYPES, requestCounts, requestQueue, requestTime } from "@/lib/requests";
import { requestStatusAction } from "../actions";

type Search = { show?: string; msg?: string; error?: string };

export default async function StaffRequests({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  await requireStaff();
  const { db, cfg } = await getCtx();
  // One simple toggle: "Open" is everything still to do (open or in progress); "Done" is the log.
  const showDone = sp.show === "done";
  const [rows, counts] = await Promise.all([requestQueue(db, showDone ? { status: "done" } : { toDo: true }), requestCounts(db)]);
  const toDo = counts.byStatus.open + counts.byStatus.in_progress;
  const back = showDone ? "/staff/requests?show=done" : "/staff/requests";

  return (
    <>
      {sp.msg && <p className="note ok" role="status" style={{ marginBottom: 12 }}>{sp.msg}</p>}
      {sp.error && <p className="note error" role="alert" style={{ marginBottom: 12 }}>{sp.error}</p>}
      <section className="panel">
        <h2>Member requests</h2>
        <p className="muted" style={{ marginBottom: 10 }}>
          One-way, non-urgent requests from members (&ldquo;out of clays&rdquo;, &ldquo;unlock the shed&rdquo;). There are no replies: members see the status change. If you need to talk to them, find them or call. Every request is kept as a permanent log.
        </p>
        <nav className="toggle" aria-label="Show">
          <Link href="/staff/requests" className={!showDone ? "on" : ""} aria-current={!showDone ? "page" : undefined}>Open ({toDo})</Link>
          <Link href="/staff/requests?show=done" className={showDone ? "on" : ""} aria-current={showDone ? "page" : undefined}>Done ({counts.byStatus.done})</Link>
        </nav>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Sent</th><th>Area</th><th>Member</th><th>Note</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={6} className="empty">{showDone ? "Nothing done yet." : "Nothing to do. Nice."}</td></tr>}
              {rows.map((r) => {
                const [label, tone] = REQUEST_STATUS[r.status];
                return (
                  <tr key={r.id}>
                    <td>RQ-{String(r.id).padStart(4, "0")}<br /><span className="muted">{requestTime(r.created_at, cfg.timezone)}</span></td>
                    <td><strong>{activityLabel(cfg, r.activity)}</strong><br /><span className="muted">{REQUEST_TYPES[r.type]}</span></td>
                    <td>{r.member_name}<br /><span className="muted">#{r.member_no}</span></td>
                    <td style={{ minWidth: 200 }}>{r.note}</td>
                    <td>
                      <span className={`pill ${tone}`}>{label}</span>
                      {r.started_by_name && r.started_at && <><br /><span className="muted">Started by {r.started_by_name}, {requestTime(r.started_at, cfg.timezone)}</span></>}
                      {r.done_by_name && r.done_at && <><br /><span className="muted">Done by {r.done_by_name}, {requestTime(r.done_at, cfg.timezone)}</span></>}
                    </td>
                    <td>
                      {r.status !== "done" && (
                        <form action={requestStatusAction} className="actions">
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="back" value={back} />
                          {r.status === "open" && <SubmitButton name="to" value="in_progress" className="btn small sec" pending="…">In progress</SubmitButton>}
                          <SubmitButton name="to" value="done" className="btn small" pending="…">Done</SubmitButton>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
