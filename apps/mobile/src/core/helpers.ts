export function formatInr(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function normalizeQuery(value: string): string {
  return value.trim().toLowerCase();
}

export function matchesLocality(
  itemLocality: string | undefined,
  itemCity: string | undefined,
  itemPincode: string | undefined,
  selectedLocality: string,
): boolean {
  const loc = normalizeQuery(selectedLocality);
  if (!loc || loc === 'all localities' || loc === 'all') return true;
  const hay = `${itemLocality || ''} ${itemCity || ''} ${itemPincode || ''}`.toLowerCase();
  return hay.includes(loc);
}
