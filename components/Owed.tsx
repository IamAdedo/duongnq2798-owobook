"use client";

import { useEffect, useState } from "react";
import { TriangleAlert, Clock } from "lucide-react";
import { api, initials, dueLabel, type Debtor, type AgentResult, type ApiError } from "@/lib/client";
import { formatNaira } from "@/lib/money";
import { Reminder } from "./Reminder";

type Draft = { loading: true } | { loading: false; result: AgentResult } | { loading: false; error: ApiError };

export function Owed() {
  const [debtors, setDebtors] = useState<Debtor[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  async function load() {
    setFailed(false);
    const res = await api.debtors();
    if (res.ok) setDebtors(res.data.debtors); else setFailed(true);
  }
  useEffect(() => { load(); }, []);

  async function remind(d: Debtor) {
    setDrafts((p) => ({ ...p, [d.customerId]: { loading: true } }));
    const res = await api.chat(`Remind ${d.name}`, true);
    setDrafts((p) => ({ ...p, [d.customerId]: res.ok ? { loading: false, result: res.data } : { loading: false, error: res.error } }));
  }

  if (failed) return (
    <div className="empty" role="alert" style={{ margin: 18 }}>
      <h2>Could not open the list</h2>
      <p style={{ margin: "0 0 12px" }}>Check your network.</p>
      <button type="button" className="btn btn-ghost" onClick={load}>Try again</button>
    </div>
  );

  if (!debtors) return (
    <div aria-hidden style={{ display: "grid", gap: 10, padding: 14 }}>
      <div className="skel" style={{ height: 120 }} />
      {[0, 1, 2].map((i) => <div key={i} className="skel" style={{ height: 56 }} />)}
    </div>
  );

  const total = debtors.reduce((a, d) => a + d.owedKobo, 0);
  const late = debtors.filter((d) => d.overdueDays > 0);
  const lateKobo = late.reduce((a, d) => a + d.owedKobo, 0);

  return (
    <>
      <h1 className="screen-title">Who dey owe me</h1>
      <section className="outside" aria-label="Money outside">
        <span className="label">Money wey dey outside</span>
        <strong className="total num" data-testid="outside-total">{formatNaira(total)}</strong>
        {debtors.length > 0 && (
          <div className="bar" aria-hidden>
            {debtors.map((d) => <i key={d.customerId} className={d.overdueDays > 0 ? "late" : ""} style={{ flexGrow: d.owedKobo }} />)}
          </div>
        )}
        <div className="meta">
          <span>{debtors.length} customer{debtors.length === 1 ? "" : "s"}</span>
          {late.length > 0 && <b><TriangleAlert aria-hidden size={14} /> {late.length} late · {formatNaira(lateKobo)}</b>}
        </div>
      </section>

      {debtors.length === 0 ? (
        <div className="empty" style={{ margin: 18 }}>
          <h2>Nobody owes you</h2>
          <p style={{ margin: 0 }}>When you sell on credit, tell the book, for example “Tunde take 2 carton, go pay Friday”.</p>
        </div>
      ) : (
        <ul className="debts">
          {debtors.map((d) => {
            const due = dueLabel(d.earliestDue, d.overdueDays);
            const draft = drafts[d.customerId];
            return (
              <li key={d.customerId} className="debt">
                <div className="debt-row">
                  <span className="av" aria-hidden>{initials(d.name)}</span>
                  <span className="who">
                    <b>{d.name}</b>
                    <span className={`st ${due.late ? "late" : "due"}`}>
                      {due.late ? <TriangleAlert aria-hidden /> : <Clock aria-hidden />} {due.text}
                    </span>
                  </span>
                  <span className="debt-end">
                    <span className="debt-amt num">{formatNaira(d.owedKobo)}</span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => remind(d)} disabled={draft?.loading}
                      aria-label={`Draft a reminder for ${d.name}`}>
                      {draft?.loading ? "Writing…" : "Remind"}
                    </button>
                  </span>
                </div>
                {draft && !draft.loading && "result" in draft && draft.result.reminder && (
                  <Reminder name={d.name} text={draft.result.reminder.text} waUrl={draft.result.reminder.waUrl} hasPhone={Boolean(d.phone)} />
                )}
                {draft && !draft.loading && "result" in draft && !draft.result.reminder && <p className="draft">{draft.result.reply}</p>}
                {draft && !draft.loading && "error" in draft && <p className="draft" role="alert" style={{ color: "var(--a-late)" }}>Could not write the reminder. Try again.</p>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
