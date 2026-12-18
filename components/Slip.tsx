"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useTransform, animate, useReducedMotion } from "motion/react";
import { Check, BookCheck, ArrowRight, UserPlus } from "lucide-react";
import { formatNaira } from "@/lib/money";
import { api, TYPE_LABEL, type ApiError } from "@/lib/client";
import type { Proposal, ProposedEntry } from "@/lib/types";

type Phase = "pending" | "filing" | "saved" | "error";

function rowClass(e: ProposedEntry) {
  if (e.type === "credit_given") return "slip-row owe";
  if (e.type === "payment_received") return "slip-row paid";
  return "slip-row";
}

function detail(e: ProposedEntry): string {
  const parts: string[] = [];
  if (e.item) parts.push([e.quantity, e.unit, e.item].filter(Boolean).join(" "));
  if (e.customerName) parts.push(e.type === "credit_given" || e.type === "payment_received" ? e.customerName : `to ${e.customerName}`);
  if (e.dueDate) parts.push(`due ${new Date(e.dueDate + "T12:00:00Z").toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}`);
  return parts.join(" · ");
}

const ERR: Record<ApiError, string> = {
  network: "No network. The slip is still here; try again.",
  not_found: "This slip is no longer in your book's queue.",
  slow: "The book is slow right now. Try again.",
  limit: "Too many tries. Wait a minute.",
  unauthorized: "Your demo shop has ended. Start a new one.",
  bad_request: "Could not file this slip.",
};

/** The signature interaction: swipe the slip right (or press Confirm) to file it into the book. */
export function Slip({ proposal, onFix, onSaved }: { proposal: Proposal; onFix: (raw: string) => void; onSaved: () => void }) {
  const [phase, setPhase] = useState<Phase>("pending");
  const [error, setError] = useState<ApiError | null>(null);
  const [again, setAgain] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const railOpacity = useTransform(x, [0, 80], [0, 1]);

  async function file() {
    if (phase === "filing") return;
    if (phase === "saved") { setAgain(true); return; }
    setPhase("filing");
    setError(null);
    const width = wrap.current?.offsetWidth ?? 320;
    if (!reduce) animate(x, width * 0.55, { type: "spring", stiffness: 380, damping: 32 });
    const res = await api.confirm(proposal.id);
    if (res.ok) {
      setSavedAt(new Date().toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }));
      if (!reduce) await animate(x, width + 24, { duration: 0.24, ease: [0.16, 1, 0.3, 1] });
      setPhase("saved");
      x.set(0);
      onSaved();
    } else {
      setPhase("error");
      setError(res.error);
      if (!reduce) animate(x, 0, { type: "spring", stiffness: 380, damping: 32 });
    }
  }

  const total = proposal.entries.length;

  if (phase === "saved") {
    return (
      <motion.div className="slip" initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0.12 : 0.24 }}
        role="status" aria-live="polite" data-testid="slip-saved">
        <div className="slip-head">
          <b>In the book</b>
          <span className="slip-tag saved"><BookCheck aria-hidden size={13} /> Written once</span>
        </div>
        {proposal.entries.map((e, i) => (
          <div key={i} className={rowClass(e)}>
            <span className="what">{TYPE_LABEL[e.type]}</span>
            <span className="amt num">{formatNaira(e.amountKobo)}</span>
          </div>
        ))}
        <p className="slip-note"><Check aria-hidden size={15} /> {total} line{total === 1 ? "" : "s"} saved at {savedAt}.</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={file}>Confirm again</button>
        {again && <p className="slip-hint" role="status">Already in the book. Written once.</p>}
      </motion.div>
    );
  }

  return (
    <div className="slip-wrap" ref={wrap}>
      <motion.div className="slip-rail" style={{ opacity: railOpacity }} aria-hidden>
        <ArrowRight size={16} /> Into the book
      </motion.div>
      <motion.div
        className="slip"
        data-testid="slip"
        style={{ x }}
        drag={phase === "filing" || reduce ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.9 }}
        dragSnapToOrigin={false}
        onDragEnd={(_, info) => {
          const width = wrap.current?.offsetWidth ?? 320;
          if (info.offset.x > width * 0.35 || info.velocity.x > 700) file();
          else animate(x, 0, { type: "spring", stiffness: 380, damping: 32 });
        }}
      >
        <div className="slip-head">
          <b>Slip for the book</b>
          <span className="slip-tag pending">{phase === "filing" ? "Writing…" : "Not saved yet"}</span>
        </div>
        {proposal.entries.map((e, i) => (
          <div key={i} className={rowClass(e)}>
            <span className="what">
              {TYPE_LABEL[e.type]}
              {e.isNewCustomer && <span className="new-tag"><UserPlus aria-hidden size={11} style={{ verticalAlign: "-1px" }} /> new</span>}
            </span>
            <span className="amt num">{formatNaira(e.amountKobo)}</span>
            {detail(e) && <small>{detail(e)}</small>}
          </div>
        ))}
        {error && <p role="alert" className="slip-hint" style={{ color: "var(--a-late)" }}>{ERR[error]}</p>}
        <div className="slip-acts">
          <button type="button" className="btn btn-ghost" onClick={() => onFix(proposal.rawText)} disabled={phase === "filing"}>Fix</button>
          <button type="button" className="btn btn-ink" onClick={file} disabled={phase === "filing"} data-testid="confirm">
            <Check aria-hidden size={17} /> {phase === "filing" ? "Writing…" : "Confirm"}
          </button>
        </div>
        <p className="slip-hint">{reduce ? "Only your Confirm writes it in the book." : "Swipe the slip right, or press Confirm. Only you write the book."}</p>
      </motion.div>
    </div>
  );
}
