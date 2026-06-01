import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

interface SettingsState {
  theme: ThemeMode;
  displayCurrency: string;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setDisplayCurrency: (currency: string) => void;
}

const savedTheme = (localStorage.getItem('theme') as ThemeMode | null) || 'dark';
const savedCurrency = localStorage.getItem('displayCurrency') || 'USD';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  theme: savedTheme,
  displayCurrency: savedCurrency,

  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    document.documentElement.dataset.theme = theme;
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    document.documentElement.dataset.theme = next;
    set({ theme: next });
  },

  setDisplayCurrency: (currency) => {
    localStorage.setItem('displayCurrency', currency);
    set({ displayCurrency: currency });
  },
}));

document.documentElement.dataset.theme = savedTheme;

