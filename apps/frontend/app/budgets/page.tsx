'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CalendarClock, PlusCircle, TrendingDown, TrendingUp } from 'lucide-react';

import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Budget, Category } from '@/types';
import { BudgetAPI, CategoryAPI, TransactionAPI } from '@/lib/api';
import { currencyFormatter } from '@/lib/utils';
import { useAuthSession } from '@/lib/session';

const budgetSchema = z.object({
  id: z.string().optional(),
  category_id: z.string(),
  amount: z.preprocess((value) => Number(value), z.number().positive()),
  month: z.preprocess((value) => Number(value), z.number().min(1).max(12)),
  year: z.preprocess((value) => Number(value), z.number().min(2000))
});

const BudgetsPage = () => {
  const session = useAuthSession();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [spendingByCategory, setSpendingByCategory] = useState<Record<string, number>>({});

  const form = useForm<z.infer<typeof budgetSchema>>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category_id: '',
      amount: 0,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear()
    }
  });

  const loadData = async () => {
    if (!session?.user.id) return;
    const [budgetsResponse, categoriesResponse, summaryResponse] = await Promise.all([
      BudgetAPI.list(session.user.id),
      CategoryAPI.list(session.user.id),
      TransactionAPI.summary(session.user.id)
    ]);
    setBudgets(budgetsResponse);
    setCategories(categoriesResponse);
    setSpendingByCategory(summaryResponse.byCategory);
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  const handleSubmit = async (values: z.infer<typeof budgetSchema>) => {
    if (!session?.user.id) return;
    if (values.id) {
      const { id, ...payload } = values;
      await BudgetAPI.update(id, payload);
    } else {
      await BudgetAPI.create({ ...values, user_id: session.user.id });
    }
    setOpen(false);
    form.reset();
    loadData();
  };

  const startCreate = () => {
    form.reset({
      id: undefined,
      category_id: '',
      amount: 0,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear()
    });
    setOpen(true);
  };

  const startEdit = (budget: Budget) => {
    form.reset({
      id: budget.id,
      category_id: budget.category_id,
      amount: budget.amount,
      month: budget.month,
      year: budget.year
    });
    setOpen(true);
  };

  const handleDelete = async (id: string) => {
    await BudgetAPI.remove(id);
    loadData();
  };

  const categoryLookup = useMemo(() => {
    return categories.reduce<Record<string, Category>>((acc, category) => {
      acc[category.id] = category;
      return acc;
    }, {});
  }, [categories]);

  return (
    <AppShell>
      <div className='space-y-6'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-semibold text-slate-900'>Budget Management</h1>
            <p className='text-sm text-slate-500'>Manage your monthly and yearly budgets.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={startCreate}>
                <PlusCircle className='mr-2 h-4 w-4' /> New Budget
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{form.getValues('id') ? 'Edit Budget' : 'Create Budget'}</DialogTitle>
              </DialogHeader>
              <form className='space-y-4' onSubmit={form.handleSubmit((values) => handleSubmit(values))}>
                <div className='space-y-2'>
                  <Label htmlFor='category_id'>Category</Label>
                  <Select value={form.watch('category_id')} onValueChange={(value) => form.setValue('category_id', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder='Select a category' />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                  <div className='space-y-2'>
                    <Label htmlFor='amount'>Amount</Label>
                    <Input type='number' step='0.01' {...form.register('amount', { valueAsNumber: true })} />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='month'>Month</Label>
                    <Input type='number' min={1} max={12} {...form.register('month', { valueAsNumber: true })} />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='year'>Year</Label>
                    <Input type='number' min={2000} {...form.register('year', { valueAsNumber: true })} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type='submit'>{form.getValues('id') ? 'Save Changes' : 'Create Budget'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Budgets</CardTitle>
            <CardDescription>Monitor your progress and adjust budgets as needed.</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            {budgets.map((budget) => {
              const spent = spendingByCategory[budget.category_id] ?? 0;
              const remaining = budget.amount - spent;
              const percentage = budget.amount > 0 ? Math.min(100, Math.max(0, Math.round((spent / budget.amount) * 100))) : 0;
              const category = categoryLookup[budget.category_id];
              return (
                <div key={budget.id} className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm'>
                  <div className='flex flex-wrap items-center justify-between gap-3'>
                    <div>
                      <p className='text-sm font-semibold text-slate-900'>{category?.name ?? 'Budget'}</p>
                      <p className='text-xs text-slate-500'>For {budget.month}/{budget.year}</p>
                    </div>
                    <div className='flex items-center gap-4 text-sm'>
                      <span className='flex items-center gap-1 text-emerald-600'>
                        <TrendingUp className='h-4 w-4' /> {currencyFormatter.format(spent)} spent
                      </span>
                      <span className='flex items-center gap-1 text-slate-500'>
                        <CalendarClock className='h-4 w-4' /> {currencyFormatter.format(remaining)} remaining
                      </span>
                    </div>
                  </div>
                  <Progress value={percentage} className='mt-4' />
                  <div className='mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500'>
                    <span>Budget amount: {currencyFormatter.format(budget.amount)}</span>
                    <span className={remaining < 0 ? 'text-red-500' : 'text-emerald-500'}>
                      {remaining < 0 ? (
                        <span className='inline-flex items-center gap-1'>
                          <TrendingDown className='h-4 w-4' /> {currencyFormatter.format(Math.abs(remaining))} over budget
                        </span>
                      ) : (
                        <span className='inline-flex items-center gap-1'>
                          <TrendingUp className='h-4 w-4' /> {currencyFormatter.format(remaining)} available
                        </span>
                      )}
                    </span>
                    <div className='flex gap-2'>
                      <Button variant='outline' size='sm' onClick={() => startEdit(budget)}>
                        Edit
                      </Button>
                      <Button variant='ghost' size='sm' className='text-red-500 hover:bg-red-50' onClick={() => handleDelete(budget.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
            {budgets.length === 0 && <p className='text-sm text-slate-500'>No budgets yet. Create one to start tracking progress.</p>}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default BudgetsPage;
