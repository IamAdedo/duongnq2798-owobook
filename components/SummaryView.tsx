"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, TYPE_LABEL, type SummaryLine, type Summary, type EntryType } from "@/lib/client";
import { formatNaira } from "@/lib/money";

type Period = "today" | "this_week";
type Lit = "sales" | "spent" | null;
const KINDS: Record<Exclude<Lit, null>, EntryType[]> = { sales: ["sale"], spent: ["purchase", "expense"] };

/** Tap a total to light the book lines it was added from. */
export function SummaryView() {
  const [period, setPeriod] = useState<Period>("today");
  const [data, setData] = useState<{ summary: Summary; lines: SummaryLine[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [lit, setLit] = useState<Lit>(null);

  async function load(p: Period) {
    setData(null); setFailed(false); setLit(null);
    const res = await api.summary(p);
    if (res.ok) setData({ summary: res.data.summary, lines: res.data.lines }); else setFailed(true);
  }
  useEffect(() => { load(period); }, [period]);

  const s = data?.summary;
  const litLines = lit && data ? data.lines.filter((l) => KINDS[lit].includes(l.type)) : [];
  const spent = s ? s.purchasesKobo + s.expensesKobo : 0;

  return (
    <>
      <h1 className="screen-title">How market be</h1>
      <div className="seg" role="group" aria-label="Period">
        <button type="button" aria-pressed={period === "today"} onClick={() => setPeriod("today")}>Today</button>
        <button type="button" aria-pressed={period === "this_week"} onClick={() => setPeriod("this_week")}>This week</button>
      </div>

      {failed && (
        <div className="empty" role="alert" style={{ margin: 18 }}>
          <h2>Could not add up the book</h2>
          <button type="button" className="btn btn-ghost" onClick={() => load(period)}>Try again</button>
        </div>
      )}
      {!data && !failed && (
        <div aria-hidden className="totals">{[0, 1, 2, 3].map((i) => <div key={i} className="skel" style={{ height: 78 }} />)}</div>
      )}
      {s && data && (
        <>
          <div className="totals">
            <button type="button" className="total-card" aria-pressed={lit === "sales"} onClick={() => setLit(lit === "sales" ? null : "sales")}>
              <span>Sales</span><strong className="num">{formatNaira(s.salesKobo)}</strong>
            </button>
            <button type="button" className="total-card" aria-pressed={lit === "spent"} onClick={() => setLit(lit === "spent" ? null : "spent")}>
              <span>Spent</span><strong className="num">{formatNaira(spent)}</strong>
            </button>
            <div className={`total-card static profit${s.profitKobo < 0 ? " neg" : ""}`}>
              <span>Profit, estimated</span><strong className="num">{s.profitKobo < 0 ? "−" : ""}{formatNaira(Math.abs(s.profitKobo))}</strong>
            </div>
            <Link href="/app/owed" className="total-card static" style={{ textDecoration: "none", color: "inherit" }}>
              <span>Owed to you</span><strong className="num">{formatNaira(s.owedKobo)}</strong>
            </Link>
          </div>
          <p className="trace" role="status">
            {lit
              ? `${formatNaira(lit === "sales" ? s.salesKobo : spent)} = ${litLines.length} line${litLines.length === 1 ? "" : "s"} from your book, lit below.`
              : data.lines.length ? "Tap Sales or Spent to see the lines it was added from." : ""}
          </p>
          {data.lines.length === 0 ? (
            <div className="empty" style={{ margin: 18 }}>
              <h2>Nothing in the book {period === "today" ? "today" : "this week"}</h2>
              <p style={{ margin: 0 }}>Tell the book what you sold on the Book tab.</p>
            </div>
          ) : (
            <ul className="lines" data-testid="lines">
              {data.lines.map((l) => {
                const on = lit ? KINDS[lit].includes(l.type) : false;
                return (
                  <li key={l.id} className={lit ? (on ? "lit" : "dim") : ""} data-lit={on || undefined}>
                    <span>{TYPE_LABEL[l.type]}{l.item ? ` · ${[l.quantity, l.unit, l.item].filter(Boolean).join(" ")}` : ""}</span>
                    <span className="num">{formatNaira(l.amountKobo)}</span>
                    <small>
                      {l.customerName ? `${l.customerName} · ` : ""}
                      {new Date(l.createdAt).toLocaleString("en-NG", { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}
                    </small>
                  </li>
                );
              })}
            </ul>
          )}
          {s.topItems.length > 0 && (
            <p className="trace">Top item: {s.topItems[0]!.item} · {formatNaira(s.topItems[0]!.salesKobo)}</p>
          )}
        </>
      )}
    </>
  );
}
