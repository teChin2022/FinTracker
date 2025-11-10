export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: 'income' | 'expense';
  color?: string | null;
  icon?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  note?: string | null;
  type: 'income' | 'expense';
  date: string;
  created_at?: string;
  updated_at?: string;
  categories?: Category;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  month: number;
  year: number;
  created_at?: string;
  updated_at?: string;
  categories?: Category;
}

export interface Profile {
  id?: string;
  user_id: string;
  full_name?: string | null;
  avatar_url?: string | null;
  email?: string | null;
  bio?: string | null;
  preferred_language?: string | null;
  line_notify_token?: string | null;
  line_notification_freq?: string | null;
  line_notify_recipient?: string | null;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  byCategory: Record<string, number>;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  expires_in: number;
  token_type: string;
  user: {
    id: string;
    email?: string;
  };
}
