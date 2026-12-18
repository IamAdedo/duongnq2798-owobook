"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, ArrowUp } from "lucide-react";
import { api, type AgentResult, type ApiError } from "@/lib/client";
import { formatNaira } from "@/lib/money";
import { Slip } from "./Slip";
import { Reminder } from "./Reminder";

type Turn =
  | { id: number; kind: "me"; text: string }
  | { id: number; kind: "book"; result: AgentResult }
  | { id: number; kind: "error"; error: ApiError; text: string };

const ERR: Record<ApiError, string> = {
  slow: "Network slow, abeg try again. Nothing was saved.",
  network: "No network. Nothing was saved.",
  limit: "Demo limit reached. Open your own book, it's free.",
  unauthorized: "This demo shop has ended.",
  not_found: "Not found.",
  bad_request: "Keep it under 500 letters.",
};

const STARTERS = ["I sell 2 bag rice 90k, Brother Tunde pay 50k, remain go come Friday", "How market be today?", "Who dey owe me?"];

type SpeechRec = { lang: string; interimResults: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

export function Chat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [canTalk, setCanTalk] = useState(false);
  const rec = useRef<SpeechRec | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(0);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    setCanTalk(Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition));
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [turns, busy]);

  async function send(line: string) {
    const t = line.trim();
    if (!t || busy) return;
    setText("");
    setTurns((p) => [...p, { id: ++seq.current, kind: "me", text: t }]);
    setBusy(true);
    const res = await api.chat(t);
    setBusy(false);
    setTurns((p) => [...p, res.ok ? { id: ++seq.current, kind: "book", result: res.data } : { id: ++seq.current, kind: "error", error: res.error, text: t }]);
  }

  function talk() {
    if (listening) { rec.current?.stop(); return; }
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "en-NG";
    r.interimResults = false;
    r.onresult = (e) => { const said = Array.from(e.results).map((x) => x[0]!.transcript).join(" "); setText((p) => (p ? p + " " : "") + said); };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  }

  return (
    <>
      <div className="chat" aria-live="polite">
        {turns.length === 0 && (
          <div className="empty">
            <h2>Tell the book wetin happen</h2>
            <p style={{ margin: 0 }}>Type or talk, in Pidgin or English. OwoBook writes a slip; it goes in your book only when you confirm.</p>
            <div className="suggest">
              {STARTERS.map((s) => <button key={s} type="button" className="chip" onClick={() => send(s)}>{s}</button>)}
            </div>
          </div>
        )}
        {turns.map((t) => {
          if (t.kind === "me") return <p key={t.id} className="bubble bubble-me">{t.text}</p>;
          if (t.kind === "error") return (
            <div key={t.id} className="bubble bubble-error" role="alert">
              <span>{ERR[t.error]}</span>
              {t.error === "limit" && <a className="btn btn-ghost btn-sm" href="/signin">Open my own book</a>}
              {(t.error === "slow" || t.error === "network") && <button type="button" className="btn btn-ghost btn-sm" onClick={() => send(t.text)}>Try again</button>}
            </div>
          );
          const r = t.result;
          return (
            <div key={t.id} style={{ display: "grid", gap: 10 }}>
              {r.reply && !r.reminder && <p className="bubble bubble-book">{r.reply}</p>}
              {r.proposal && <Slip proposal={r.proposal} onFix={(raw) => { setText(raw); box.current?.focus(); }} onSaved={() => {}} />}
              {r.debtors && r.debtors.length > 0 && (
                <ul className="debts" style={{ padding: 0, background: "var(--a-soft)", borderRadius: 16 }}>
                  {r.debtors.map((d) => (
                    <li key={d.customerId} className="debt" style={{ padding: "10px 14px", display: "flex", justifyContent: "space-between" }}>
                      <span>{d.name}{d.overdueDays > 0 && <span className="st late" style={{ marginLeft: 8 }}>{d.overdueDays}d late</span>}</span>
                      <span className="num">{formatNaira(d.owedKobo)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {r.reminder && <Reminder name={r.reminder.customerName} text={r.reminder.text} waUrl={r.reminder.waUrl} hasPhone={Boolean(r.reminder.phone)} />}
            </div>
          );
        })}
        {busy && <div className="writing" aria-label="OwoBook is writing"><i /><i /><i /></div>}
        <div ref={end} />
      </div>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <label htmlFor="line" className="sr-only">What happened in the shop</label>
        <textarea id="line" ref={box} rows={1} maxLength={500} value={text} placeholder="Wetin happen for shop?"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }} />
        {canTalk && (
          <button type="button" className="icon-btn icon-mic" aria-pressed={listening} aria-label={listening ? "Stop listening" : "Talk"} onClick={talk}>
            <Mic aria-hidden />
          </button>
        )}
        <button type="submit" className="icon-btn icon-send" aria-label="Send" disabled={busy || !text.trim()}>
          <ArrowUp aria-hidden />
        </button>
      </form>
    </>
  );
}
