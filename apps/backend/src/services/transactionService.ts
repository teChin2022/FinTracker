import { supabase } from '../utils/supabaseClient.js';

type TransactionType = 'income' | 'expense';

export interface TransactionPayload {
  user_id: string;
  category_id: string;
  amount: number;
  note?: string | null;
  type: TransactionType;
  date: string;
}

export const listTransactions = async (userId: string) => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, categories(name, type, color, icon)')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (error) {
    throw Object.assign(new Error('Unable to fetch transactions'), { status: 500, details: error.message });
  }

  return data;
};

export const createTransaction = async (payload: TransactionPayload) => {
  const { data, error } = await supabase.from('transactions').insert(payload).select('*, categories(name, type, color, icon)').single();

  if (error) {
    throw Object.assign(new Error('Unable to create transaction'), { status: 400, details: error.message });
  }

  return data;
};

export const updateTransaction = async (id: string, payload: Partial<TransactionPayload>) => {
  const { data, error } = await supabase
    .from('transactions')
    .update(payload)
    .eq('id', id)
    .select('*, categories(name, type, color, icon)')
    .single();

  if (error) {
    throw Object.assign(new Error('Unable to update transaction'), { status: 400, details: error.message });
  }

  return data;
};

export const deleteTransaction = async (id: string) => {
  const { error } = await supabase.from('transactions').delete().eq('id', id);

  if (error) {
    throw Object.assign(new Error('Unable to delete transaction'), { status: 400, details: error.message });
  }

  return { success: true };
};

export const getTransactionSummary = async (userId: string) => {
  const { data, error } = await supabase
    .from('transactions')
    .select('amount, type, category_id')
    .eq('user_id', userId);

  if (error) {
    throw Object.assign(new Error('Unable to compute summary'), { status: 500, details: error.message });
  }

  const totals = data?.reduce(
    (acc, transaction) => {
      const amount = Number(transaction.amount) || 0;
      if (transaction.type === 'income') {
        acc.totalIncome += amount;
      } else {
        acc.totalExpense += amount;
      }
      acc.byCategory[transaction.category_id] = (acc.byCategory[transaction.category_id] ?? 0) + amount;
      return acc;
    },
    { totalIncome: 0, totalExpense: 0, byCategory: {} as Record<string, number> }
  );

  return totals ?? { totalIncome: 0, totalExpense: 0, byCategory: {} };
};
