import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { title: "Open my own book · OwoBook" };

async function Form({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <SignInForm linkError={error === "link"} />;
}

export default function SignInPage(props: { searchParams: Promise<{ error?: string }> }) {
  return (
    <main className="signin">
      <Link href="/" className="app-mark">OwoBook</Link>
      <h1 style={{ marginTop: 28 }}>Open your own book</h1>
      <p>We send a one-time link to your email. No password.</p>
      <Suspense fallback={<div aria-hidden className="skel" style={{ height: 150 }} />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
      <p className="signin-fine" style={{ marginTop: 20 }}>Just looking? <Link href="/app?demo=1">Try the demo shop</Link> first.</p>
    </main>
  );
}
