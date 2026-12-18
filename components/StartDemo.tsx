"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/client";

/** Opens a fresh example shop, then reloads the book with its cookie. */
export function StartDemo({ auto }: { auto: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "opening" | "error">(auto ? "opening" : "idle");

  async function open() {
    setState("opening");
    const res = await api.startDemo();
    if (res.ok) { router.replace("/app"); router.refresh(); }
    else setState("error");
  }
  useEffect(() => { if (auto) open(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="empty" style={{ margin: 18 }}>
      <h2>{state === "opening" ? "Opening the example shop…" : "Open a book"}</h2>
      <p style={{ margin: "0 0 14px" }}>The example shop has a week of sales and three customers who owe. It is wiped after 24 hours.</p>
      {state === "error" && <p role="alert" style={{ color: "var(--a-late)" }}>Could not open it. Try again.</p>}
      <div style={{ display: "grid", gap: 10 }}>
        <button type="button" className="btn btn-ink" onClick={open} disabled={state === "opening"}>Try the demo shop</button>
        <Link href="/signin" className="btn btn-ghost">Open my own book</Link>
      </div>
    </div>
  );
}
