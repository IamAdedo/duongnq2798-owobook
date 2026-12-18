import { Suspense } from "react";
import { getShop } from "@/lib/session";
import { Chat } from "@/components/Chat";
import { StartDemo } from "@/components/StartDemo";

async function Book({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const [shop, sp] = await Promise.all([getShop(), searchParams]);
  if (!shop) return <StartDemo auto={sp.demo === "1"} />;
  return <Chat />;
}

export default function BookPage(props: { searchParams: Promise<{ demo?: string }> }) {
  return (
    <Suspense fallback={<div aria-hidden className="skel" style={{ margin: 18, height: 180 }} />}>
      <Book searchParams={props.searchParams} />
    </Suspense>
  );
}
