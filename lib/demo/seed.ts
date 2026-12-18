import type { AppRepo, NewEntry } from "../repo/types";
import { toKobo } from "../money";
import { lagosDateKey } from "../period";

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** Fills a shop with one example week of trading. Every timestamp is in the past. */
export async function seedDemoShop(repo: AppRepo, shopId: string, now: Date): Promise<void> {
  const t = now.getTime();
  const past = (ms: number) => new Date(Math.min(ms, t - 60_000)).toISOString();
  const ngozi = await repo.findOrCreateCustomer(shopId, "Mama Ngozi");
  const tunde = await repo.findOrCreateCustomer(shopId, "Brother Tunde");
  const ada = await repo.findOrCreateCustomer(shopId, "Aunty Ada");
  const e = (type: NewEntry["type"], naira: number, extra: Partial<NewEntry> = {}): NewEntry => ({
    type, item: null, quantity: null, unit: null, amountKobo: toKobo(naira), customerId: null, dueDate: null, rawText: null, ...extra,
  });
  const dayStart = (d: number) => Math.floor((t + HOUR) / DAY) * DAY - HOUR - d * DAY; // Lagos midnight, d days ago

  for (let d = 6; d >= 0; d--) {
    const at = (hourWat: number) => past(dayStart(d) + hourWat * HOUR);
    const bags = 2 + (d % 3);
    await repo.insertEntries(shopId, [e("expense", 1500, { item: "Transport" })], at(7));
    await repo.insertEntries(shopId, [e("sale", 15000 * bags, { item: "Rice", quantity: bags, unit: "bag" })], at(9));
    await repo.insertEntries(shopId, [e("sale", 9500, { item: "Groundnut oil", quantity: 1, unit: "keg" })], at(11));
    await repo.insertEntries(shopId, [e("sale", 2400, { item: "Maggi", quantity: 2, unit: "pack" })], at(13));
  }
  await repo.insertEntries(shopId, [e("purchase", 160000, { item: "Rice", quantity: 4, unit: "bag" })], past(dayStart(6) + 6 * HOUR));
  await repo.insertEntries(shopId, [e("credit_given", 12000, { customerId: tunde.id, dueDate: lagosDateKey(new Date(t - 3 * DAY)) })], past(dayStart(5) + 12 * HOUR));
  await repo.insertEntries(shopId, [e("credit_given", 8000, { customerId: ada.id })], past(dayStart(2) + 10 * HOUR));
  await repo.insertEntries(shopId, [e("payment_received", 3000, { customerId: ada.id })], past(dayStart(1) + 15 * HOUR));
  await repo.insertEntries(shopId, [e("credit_given", 25000, { customerId: ngozi.id, dueDate: lagosDateKey(new Date(t + DAY)) })], past(dayStart(1) + 16 * HOUR));
}
