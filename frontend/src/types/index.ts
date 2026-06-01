export interface User {
  id: number;
  fullName: string;
  email: string;
  currency: string;
  timezone: string;
  role: string;
  avatarUrl?: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  colorHex: string;
}

export interface Expense {
  id: number;
  title: string;
  amount: number;
  currency: string;
  expenseDate: string;
  paymentMode: string;
  notes?: string;
  receiptUrl?: string;
  recurring: boolean;
  recurrenceRule?: string;
  category: Category;
  createdAt: string;
}

export interface Budget {
  id: number;
  amount: number;
  spent: number;
  periodType: string;
  periodYear: number;
  periodMonth: number;
  alertPct: number;
  category?: Category;
}

export interface AiInsight {
  id: number;
  insightType: 'WARNING' | 'INFO' | 'TIP' | 'SUCCESS';
  title: string;
  body: string;
  periodMonth: number;
  periodYear: number;
  read: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

