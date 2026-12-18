import type { Metadata } from "next";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { title: "Open my own book · OwoBook" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="signin">
      <h1>Open your own book</h1>
      <p>We send a one-time link to your email. No password.</p>
      <SignInForm linkError={error === "link"} />
    </main>
  );
}
