"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, HandCoins, ChartNoAxesColumn } from "lucide-react";

const TABS = [
  { href: "/app", label: "Book", Icon: BookOpen },
  { href: "/app/owed", label: "Owed", Icon: HandCoins },
  { href: "/app/summary", label: "Summary", Icon: ChartNoAxesColumn },
] as const;

export function Tabs() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Book sections">
      {TABS.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
          <Icon aria-hidden strokeWidth={1.7} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
