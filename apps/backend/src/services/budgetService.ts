import { supabase } from '../utils/supabaseClient.js';

export interface BudgetPayload {
  user_id: string;
  category_id: string;
  amount: number;
  month: number;
  year: number;
}

export const listBudgets = async (userId: string) => {
  const { data, error } = await supabase
    .from('budgets')
    .select('*, categories(name, type, color, icon)')
    .eq('user_id', userId)
    .order('year', { ascending: false })
    .order('month', { ascending: false });

  if (error) {
    throw Object.assign(new Error('Unable to fetch budgets'), { status: 500, details: error.message });
  }

  return data;
};

export const createBudget = async (payload: BudgetPayload) => {
  const { data, error } = await supabase.from('budgets').insert(payload).select('*, categories(name, type, color, icon)').single();

  if (error) {
    throw Object.assign(new Error('Unable to create budget'), { status: 400, details: error.message });
  }

  return data;
};

export const updateBudget = async (id: string, payload: Partial<BudgetPayload>) => {
  const { data, error } = await supabase
    .from('budgets')
    .update(payload)
    .eq('id', id)
    .select('*, categories(name, type, color, icon)')
    .single();

  if (error) {
    throw Object.assign(new Error('Unable to update budget'), { status: 400, details: error.message });
  }

  return data;
};

export const deleteBudget = async (id: string) => {
  const { error } = await supabase.from('budgets').delete().eq('id', id);

  if (error) {
    throw Object.assign(new Error('Unable to delete budget'), { status: 400, details: error.message });
  }

  return { success: true };
};
