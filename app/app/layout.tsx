import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getShop } from "@/lib/session";
import { Tabs } from "@/components/Tabs";

export const metadata: Metadata = { title: "Your book · OwoBook" };

async function ShopBadge() {
  const shop = await getShop();
  return shop ? <span className="app-shop">{shop.isDemo ? "Example shop" : "My shop"}</span> : null;
}

async function Limits() {
  const shop = await getShop();
  return shop?.isDemo ? <p className="app-limits">Example shop · beta · wiped after 24 h. <Link href="/signin">Open my own book</Link></p> : null;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <header className="app-top">
        <Link href="/" className="app-mark">OwoBook</Link>
        <Suspense fallback={null}><ShopBadge /></Suspense>
      </header>
      <Suspense fallback={null}><Limits /></Suspense>
      <main className="app-main">{children}</main>
      <Tabs />
    </div>
  );
}
