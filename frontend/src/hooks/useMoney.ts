import { useSettingsStore } from '../store/settingsStore';
import { convertCurrency, formatMoney } from '../utils/currency';

export function useMoney() {
  const displayCurrency = useSettingsStore(state => state.displayCurrency);

  const format = (amount: number, sourceCurrency = 'USD') =>
    formatMoney(convertCurrency(amount, sourceCurrency, displayCurrency), displayCurrency);

  return { displayCurrency, format };
}

