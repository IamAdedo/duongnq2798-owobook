import { createMemoryRepo } from "./memory";
import { createSupabaseRepo } from "./supabase";
import type { AppRepo } from "./types";

let shared: AppRepo | null = null;

/** In-memory repo when OWOBOOK_MEMORY=1 (tests, e2e); Supabase otherwise. */
export function getRepo(): AppRepo {
  shared ??= process.env.OWOBOOK_MEMORY === "1" ? createMemoryRepo() : createSupabaseRepo();
  return shared;
}
