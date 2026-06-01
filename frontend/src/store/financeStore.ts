import { create } from 'zustand';

export type Frequency = 'WEEKLY' | 'MONTHLY';

export interface Income {
  id: string;
  title: string;
  amount: number;
  currency: string;
  incomeDate: string;
  source: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  currency: string;
  deadline: string;
}

export interface RecurringItem {
  id: string;
  title: string;
  amount: number;
  currency: string;
  frequency: Frequency;
  nextDueDate: string;
  type: 'Subscription' | 'Rent' | 'EMI' | 'Insurance' | 'Bill';
}

interface FinanceState {
  incomes: Income[];
  goals: SavingsGoal[];
  recurringItems: RecurringItem[];
  addIncome: (income: Omit<Income, 'id'>) => void;
  deleteIncome: (id: string) => void;
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateGoalSaved: (id: string, savedAmount: number) => void;
  deleteGoal: (id: string) => void;
  addRecurringItem: (item: Omit<RecurringItem, 'id'>) => void;
  deleteRecurringItem: (id: string) => void;
}

const STORAGE_KEY = 'finance-planner';

const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

const initial = readSaved();

const persist = (state: Pick<FinanceState, 'incomes' | 'goals' | 'recurringItems'>) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const newId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const useFinanceStore = create<FinanceState>((set, get) => ({
  incomes: initial.incomes || [],
  goals: initial.goals || [],
  recurringItems: initial.recurringItems || [],

  addIncome: (income) => set(state => {
    const next = { ...state, incomes: [{ ...income, id: newId() }, ...state.incomes] };
    persist(next);
    return next;
  }),

  deleteIncome: (id) => set(state => {
    const next = { ...state, incomes: state.incomes.filter(income => income.id !== id) };
    persist(next);
    return next;
  }),

  addGoal: (goal) => set(state => {
    const next = { ...state, goals: [{ ...goal, id: newId() }, ...state.goals] };
    persist(next);
    return next;
  }),

  updateGoalSaved: (id, savedAmount) => set(state => {
    const next = { ...state, goals: state.goals.map(goal => goal.id === id ? { ...goal, savedAmount } : goal) };
    persist(next);
    return next;
  }),

  deleteGoal: (id) => set(state => {
    const next = { ...state, goals: state.goals.filter(goal => goal.id !== id) };
    persist(next);
    return next;
  }),

  addRecurringItem: (item) => set(state => {
    const next = { ...state, recurringItems: [{ ...item, id: newId() }, ...state.recurringItems] };
    persist(next);
    return next;
  }),

  deleteRecurringItem: (id) => {
    const state = get();
    const next = { ...state, recurringItems: state.recurringItems.filter(item => item.id !== id) };
    persist(next);
    set(next);
  },
}));
