'use client';

import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Budget, Category, DashboardSummary, Transaction } from '@/types';
import { BudgetAPI, CategoryAPI, TransactionAPI } from '@/lib/api';
import { currencyFormatter, percentageFormatter } from '@/lib/utils';
import { useAuthSession } from '@/lib/session';

const CHART_COLORS = ['#2563eb', '#22c55e', '#f97316', '#facc15', '#ec4899', '#14b8a6'];

const DashboardPage = () => {
  const session = useAuthSession();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user.id) return;
      setLoading(true);
      try {
        const [summaryResponse, transactionsResponse, budgetsResponse, categoriesResponse] = await Promise.all([
          TransactionAPI.summary(session.user.id),
          TransactionAPI.list(session.user.id),
          BudgetAPI.list(session.user.id),
          CategoryAPI.list(session.user.id)
        ]);
        setSummary(summaryResponse);
        setTransactions(transactionsResponse.slice(0, 5));
        setBudgets(budgetsResponse);
        setCategories(categoriesResponse);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session?.user.id]);

  const categoryLookup = useMemo(() => {
    return categories.reduce<Record<string, Category>>((acc, category) => {
      acc[category.id] = category;
      return acc;
    }, {});
  }, [categories]);

  const chartData = useMemo(() => {
    if (!summary) return [] as { name: string; value: number }[];
    return Object.entries(summary.byCategory).map(([categoryId, value]) => ({
      name: categoryLookup[categoryId]?.name ?? 'Uncategorized',
      value
    }));
  }, [summary, categoryLookup]);

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpense = summary?.totalExpense ?? 0;
  const netBalance = totalIncome - totalExpense;
  const savingsProgress = totalIncome > 0 ? Math.max(0, Math.min(100, Math.round((netBalance / totalIncome) * 100))) : 0;

  return (
    <AppShell>
      <div className='space-y-6'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-semibold text-slate-900'>Dashboard Overview</h1>
            <p className='text-sm text-slate-500'>Manage your income and expense categories at a glance.</p>
          </div>
          <Button onClick={() => window.location.reload()} variant='secondary'>
            Refresh
          </Button>
        </div>

        {loading && (
          <div className='flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white/80 p-4 text-sm text-slate-500'>
            <Loader2 className='h-4 w-4 animate-spin text-brand' /> Fetching the latest numbers...
          </div>
        )}

        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          <Card>
            <CardHeader>
              <CardDescription>Total Income</CardDescription>
              <CardTitle className='text-2xl'>{currencyFormatter.format(totalIncome)}</CardTitle>
              <p className='text-xs text-emerald-500'>↑ {percentageFormatter.format(0.15)} from last month</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Total Expense</CardDescription>
              <CardTitle className='text-2xl'>{currencyFormatter.format(totalExpense)}</CardTitle>
              <p className='text-xs text-red-500'>↓ {percentageFormatter.format(0.12)} from last month</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Net Balance</CardDescription>
              <CardTitle className='text-2xl'>{currencyFormatter.format(netBalance)}</CardTitle>
              <p className='text-xs text-slate-500'>Updated today</p>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Savings Goal</CardDescription>
              <CardTitle className='text-2xl'>75%</CardTitle>
              <p className='text-xs text-slate-500'>Goal: {currencyFormatter.format(totalIncome * 0.2)}</p>
            </CardHeader>
            <CardContent>
              <Progress value={savingsProgress} />
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-3'>
          <Card className='lg:col-span-2'>
            <CardHeader>
              <CardTitle>Spending by Category</CardTitle>
              <CardDescription>A breakdown of your expenses for this month.</CardDescription>
            </CardHeader>
            <CardContent className='h-72'>
              {chartData.length === 0 ? (
                <div className='flex h-full items-center justify-center text-sm text-slate-500'>
                  Add transactions to see your spending distribution.
                </div>
              ) : (
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie data={chartData} dataKey='value' nameKey='name' innerRadius={60} outerRadius={100} paddingAngle={4}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${entry.name}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => currencyFormatter.format(value)} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest financial activity</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              {transactions.map((transaction) => (
                <div key={transaction.id} className='flex items-center justify-between'>
                  <div>
                    <p className='text-sm font-medium text-slate-900'>{transaction.note ?? transaction.categories?.name ?? 'Transaction'}</p>
                    <p className='text-xs text-slate-500'>{format(new Date(transaction.date), 'MMM d, yyyy')}</p>
                  </div>
                  <span className={transaction.type === 'income' ? 'text-sm font-semibold text-emerald-500' : 'text-sm font-semibold text-red-500'}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {currencyFormatter.format(Math.abs(transaction.amount))}
                  </span>
                </div>
              ))}
              {transactions.length === 0 && <p className='text-sm text-slate-500'>No recent transactions available.</p>}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Budget Performance</CardTitle>
            <CardDescription>Monitor your monthly and yearly budgets.</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            {budgets.map((budget) => {
              const spent = summary?.byCategory[budget.category_id] ?? 0;
              const percentValue = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;
              const percentage = Math.min(100, Math.max(0, percentValue));
              return (
                <div key={budget.id} className='rounded-lg border border-slate-100 bg-slate-50 p-4'>
                  <div className='flex items-center justify-between text-sm font-medium text-slate-700'>
                    <div>
                      <p>{categoryLookup[budget.category_id]?.name ?? 'Budget'}</p>
                      <p className='text-xs text-slate-500'>Budget: {currencyFormatter.format(budget.amount)}</p>
                    </div>
                    <span className={percentage > 100 ? 'text-red-500' : 'text-emerald-500'}>{percentageFormatter.format(percentage / 100)}</span>
                  </div>
                  <Progress value={Math.min(100, percentage)} className='mt-3' />
                </div>
              );
            })}
            {budgets.length === 0 && <p className='text-sm text-slate-500'>Create a budget to start tracking progress.</p>}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default DashboardPage;
