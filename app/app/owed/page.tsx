import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getShop } from "@/lib/session";
import { Owed } from "@/components/Owed";

async function Guard() {
  if (!(await getShop())) redirect("/app");
  return <Owed />;
}

export default function Page() {
  return <Suspense fallback={<div aria-hidden className="skel" style={{ margin: 18, height: 160 }} />}><Guard /></Suspense>;
}
