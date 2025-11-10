import { supabase } from '../utils/supabaseClient.js';

export interface CategoryPayload {
  user_id: string;
  name: string;
  type: 'income' | 'expense';
  color?: string | null;
  icon?: string | null;
}

export const listCategories = async (userId: string) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) {
    throw Object.assign(new Error('Unable to fetch categories'), { status: 500, details: error.message });
  }

  return data;
};

export const createCategory = async (payload: CategoryPayload) => {
  const { data, error } = await supabase.from('categories').insert(payload).select().single();

  if (error) {
    throw Object.assign(new Error('Unable to create category'), { status: 400, details: error.message });
  }

  return data;
};

export const updateCategory = async (id: string, payload: Partial<CategoryPayload>) => {
  const { data, error } = await supabase
    .from('categories')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw Object.assign(new Error('Unable to update category'), { status: 400, details: error.message });
  }

  return data;
};

export const deleteCategory = async (id: string) => {
  const { error } = await supabase.from('categories').delete().eq('id', id);

  if (error) {
    throw Object.assign(new Error('Unable to delete category'), { status: 400, details: error.message });
  }

  return { success: true };
};
