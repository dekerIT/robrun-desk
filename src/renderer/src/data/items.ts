import catalog from "./items.json";

export type CatalogItem = {
  id: string;
  file: string;
  name: string;
  ru: string;
};

export const ITEMS = catalog as CatalogItem[];

export function itemSrc(file: string): string {
  return `./items/${file}`;
}

export function sceneSrc(file: string): string {
  return `./scenes/${file}`;
}

export function findCatalogItem(query: string): CatalogItem | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  return (
    ITEMS.find((item) => item.name.toLowerCase() === needle || item.ru.toLowerCase() === needle) ??
    ITEMS.find((item) => item.name.toLowerCase().includes(needle) || item.ru.toLowerCase().includes(needle)) ??
    null
  );
}

export function searchItems(query: string, limit = 8): CatalogItem[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const exact: CatalogItem[] = [];
  const partial: CatalogItem[] = [];
  for (const item of ITEMS) {
    const name = item.name.toLowerCase();
    if (name === needle) exact.push(item);
    else if (name.includes(needle)) partial.push(item);
  }
  return [...exact, ...partial].slice(0, limit);
}

export function exactItem(query: string): CatalogItem | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  return ITEMS.find((item) => item.name.toLowerCase() === needle || item.ru.toLowerCase() === needle) ?? null;
}

export function canonicalName(query: string): string {
  return exactItem(query)?.name ?? query.trim();
}

export function iconForName(query: string): string | null {
  const item = findCatalogItem(query);
  return item ? itemSrc(item.file) : null;
}

export function labelForName(query: string): string {
  const item = findCatalogItem(query);
  if (!item) return query;
  return item.name;
}
