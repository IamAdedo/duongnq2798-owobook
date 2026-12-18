"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

type State = "idle" | "sending" | "sent" | "error";

export function SignInForm({ linkError }: { linkError: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>(linkError ? "error" : "idle");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback` } });
    setState(error ? "error" : "sent");
  }

  if (state === "sent") {
    return <p role="status" className="signin-note">Check your email. The link opens your book.</p>;
  }
  return (
    <form onSubmit={send} className="signin-form">
      <label htmlFor="email">Email</label>
      <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send me a link"}</button>
      {state === "error" && <p role="alert">Could not send. Check the email and try again.</p>}
      <p className="signin-fine">Beta. Free. Your book stays yours.</p>
    </form>
  );
}
