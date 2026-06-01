export const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$', rate: 1 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 83.35 },
  { code: 'EUR', name: 'Euro', symbol: '€', rate: 0.92 },
  { code: 'GBP', name: 'British Pound', symbol: '£', rate: 0.79 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rate: 157.1 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rate: 1.36 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rate: 1.51 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', rate: 1.35 },
] as const;

export type CurrencyCode = typeof CURRENCIES[number]['code'];

export const currencyCodes = CURRENCIES.map(currency => currency.code);

export function getCurrencyMeta(code: string) {
  return CURRENCIES.find(currency => currency.code === code) || CURRENCIES[0];
}

export function convertCurrency(amount: number, from = 'USD', to = 'USD') {
  const source = getCurrencyMeta(from);
  const target = getCurrencyMeta(to);
  return (Number(amount || 0) / source.rate) * target.rate;
}

export function formatMoney(amount: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'JPY' ? 0 : 2,
  }).format(Number(amount || 0));
}

export function exchangeRateLabel(from: string, to: string) {
  return `1 ${from} = ${formatMoney(convertCurrency(1, from, to), to)}`;
}

