import axios from 'axios';

import { Budget, Category, DashboardSummary, Profile, Transaction, AuthSession } from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api'
});

export const AuthAPI = {
  async signIn(email: string, password: string) {
    const { data } = await api.post<{ session: AuthSession }>('/auth/login', { email, password });
    return data.session;
  },
  async signUp(email: string, password: string) {
    const { data } = await api.post('/auth/register', { email, password });
    return data.user;
  }
};

export const CategoryAPI = {
  async list(userId: string) {
    const { data } = await api.get<{ categories: Category[] }>('/categories', {
      params: { userId }
    });
    return data.categories;
  },
  async create(category: Partial<Category> & { user_id: string }) {
    const { data } = await api.post<{ category: Category }>('/categories', category);
    return data.category;
  },
  async update(id: string, category: Partial<Category>) {
    const { data } = await api.patch<{ category: Category }>(`/categories/${id}`, category);
    return data.category;
  },
  async remove(id: string) {
    await api.delete(`/categories/${id}`);
  }
};

export const TransactionAPI = {
  async list(userId: string) {
    const { data } = await api.get<{ transactions: Transaction[] }>('/transactions', {
      params: { userId }
    });
    return data.transactions;
  },
  async summary(userId: string) {
    const { data } = await api.get<{ summary: DashboardSummary }>('/transactions/summary', {
      params: { userId }
    });
    return data.summary;
  },
  async create(transaction: Partial<Transaction> & { user_id: string }) {
    const { data } = await api.post<{ transaction: Transaction }>('/transactions', transaction);
    return data.transaction;
  },
  async update(id: string, transaction: Partial<Transaction>) {
    const { data } = await api.patch<{ transaction: Transaction }>(`/transactions/${id}`, transaction);
    return data.transaction;
  },
  async remove(id: string) {
    await api.delete(`/transactions/${id}`);
  }
};

export const BudgetAPI = {
  async list(userId: string) {
    const { data } = await api.get<{ budgets: Budget[] }>('/budgets', {
      params: { userId }
    });
    return data.budgets;
  },
  async create(budget: Partial<Budget> & { user_id: string }) {
    const { data } = await api.post<{ budget: Budget }>('/budgets', budget);
    return data.budget;
  },
  async update(id: string, budget: Partial<Budget>) {
    const { data } = await api.patch<{ budget: Budget }>(`/budgets/${id}`, budget);
    return data.budget;
  },
  async remove(id: string) {
    await api.delete(`/budgets/${id}`);
  }
};

export const ProfileAPI = {
  async get(userId: string) {
    const { data } = await api.get<{ profile: Profile }>('/profiles', {
      params: { userId }
    });
    return data.profile;
  },
  async upsert(profile: Profile) {
    const { data } = await api.post<{ profile: Profile }>('/profiles', profile);
    return data.profile;
  }
};
