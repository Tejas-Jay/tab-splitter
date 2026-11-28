export function formatINR(paise: number): string {
  const sign = paise < 0 ? '-' : '';
  const absolute = Math.abs(paise);
  const rupees = Math.floor(absolute / 100);
  const decimals = String(absolute % 100).padStart(2, '0');
  const grouped = String(rupees).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}₹${grouped}.${decimals}`;
}

export function parseRupeesToPaise(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole, fraction = ''] = trimmed.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function formatInputRupees(paise: number): string {
  return (paise / 100).toFixed(2);
}
