import { COLLECTIONS, type CollectionSet } from "../data/collections";
import { SPECIAL_RULES } from "../data/catalog";
import { canonicalName } from "../data/items";
import type { BagItem } from "./store";

export type LootVerdict = {
  name: string;
  qty: number;
  verdict: "keep" | "sell" | "special";
  title: string;
  detail: string;
};

export function judgeItem(name: string, qty: number): LootVerdict {
  const canonical = canonicalName(name);
  const special = SPECIAL_RULES.find((rule) => rule.match.test(name) || rule.match.test(canonical));
  if (special) {
    return { name: canonical, qty, verdict: "special", title: special.title, detail: special.detail };
  }

  const sets = COLLECTIONS.filter((set) =>
    set.needs.some((need) => need.name.toLowerCase() === canonical.toLowerCase()),
  );
  if (sets.length > 0) {
    const best = sets.slice().sort((a, b) => b.cratePrice - a.cratePrice)[0];
    return {
      name,
      qty,
      verdict: "keep",
      title: "Collection piece",
      detail: `Needed for a crate worth ${best.cratePrice.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}. Sold piece by piece, the set is worth about ${best.fenceValue.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}.`,
    };
  }

  return {
    name,
    qty,
    verdict: "sell",
    title: "Safe to sell",
    detail: "This item is not in the known collections. If it is ordinary loot, take it to the fence.",
  };
}

export function setProgress(bag: BagItem[]) {
  const counts = new Map(bag.map((item) => [canonicalName(item.name).toLowerCase(), item.qty]));
  return COLLECTIONS.map((set) => {
    const missing = set.needs
      .map((need) => ({
        ...need,
        have: counts.get(need.name.toLowerCase()) ?? 0,
      }))
      .filter((need) => need.have < need.qty);
    const complete = missing.length === 0 && set.needs.some((need) => (counts.get(need.name.toLowerCase()) ?? 0) > 0);
    const started = set.needs.some((need) => (counts.get(need.name.toLowerCase()) ?? 0) > 0);
    return { set, missing, complete, started };
  })
    .filter((row) => row.started)
    .sort((a, b) => Number(b.complete) - Number(a.complete) || b.set.cratePrice - a.set.cratePrice);
}

export function findSets(query: string): CollectionSet[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const canonical = canonicalName(query).toLowerCase();
  return COLLECTIONS.filter((set) =>
    set.needs.some(
      (need) => need.name.toLowerCase().includes(needle) || need.name.toLowerCase().includes(canonical),
    ),
  );
}
