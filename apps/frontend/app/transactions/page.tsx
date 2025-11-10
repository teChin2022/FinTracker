'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { z } from 'zod';
import { PlusCircle, Trash2 } from 'lucide-react';

import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Category, Transaction } from '@/types';
import { CategoryAPI, TransactionAPI } from '@/lib/api';
import { currencyFormatter } from '@/lib/utils';
import { useAuthSession } from '@/lib/session';

const transactionSchema = z.object({
  id: z.string().optional(),
  category_id: z.string(),
  amount: z.preprocess((value) => Number(value), z.number().positive()),
  type: z.enum(['income', 'expense']),
  date: z.string(),
  note: z.string().optional()
});

const TransactionsPage = () => {
  const session = useAuthSession();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof transactionSchema>>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      category_id: '',
      amount: 0,
      type: 'expense',
      date: new Date().toISOString().slice(0, 10),
      note: ''
    }
  });

  const fetchData = async () => {
    if (!session?.user.id) return;
    setLoading(true);
    try {
      const [transactionsResponse, categoriesResponse] = await Promise.all([
        TransactionAPI.list(session.user.id),
        CategoryAPI.list(session.user.id)
      ]);
      setTransactions(transactionsResponse);
      setCategories(categoriesResponse);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  const handleSubmit = async (values: z.infer<typeof transactionSchema>) => {
    if (!session?.user.id) return;
    if (values.id) {
      const { id, ...payload } = values;
      await TransactionAPI.update(id, payload);
    } else {
      await TransactionAPI.create({ ...values, user_id: session.user.id });
    }
    setOpen(false);
    form.reset();
    fetchData();
  };

  const handleDelete = async (transactionId: string) => {
    await TransactionAPI.remove(transactionId);
    fetchData();
  };

  const filteredTransactions = useMemo(() => {
    if (filter === 'all') return transactions;
    return transactions.filter((transaction) => transaction.type === filter);
  }, [filter, transactions]);

  const startCreate = () => {
    form.reset({
      category_id: '',
      amount: 0,
      type: 'expense',
      date: new Date().toISOString().slice(0, 10),
      note: ''
    });
    setOpen(true);
  };

  const startEdit = (transaction: Transaction) => {
    form.reset({
      id: transaction.id,
      category_id: transaction.category_id,
      amount: transaction.amount,
      type: transaction.type,
      date: transaction.date.slice(0, 10),
      note: transaction.note ?? ''
    });
    setOpen(true);
  };

  return (
    <AppShell>
      <div className='space-y-6'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-semibold text-slate-900'>Transactions</h1>
            <p className='text-sm text-slate-500'>Manage and categorize every financial movement.</p>
          </div>
          <div className='flex items-center gap-2'>
            <Select value={filter} onValueChange={(value) => setFilter(value as typeof filter)}>
              <SelectTrigger className='w-36'>
                <SelectValue>
                  {filter === 'all' ? 'All Transactions' : filter === 'income' ? 'Income' : 'Expenses'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Transactions</SelectItem>
                <SelectItem value='income'>Income</SelectItem>
                <SelectItem value='expense'>Expenses</SelectItem>
              </SelectContent>
            </Select>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button onClick={startCreate}>
                  <PlusCircle className='mr-2 h-4 w-4' /> Add Transaction
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{form.getValues('id') ? 'Edit Transaction' : 'Add Transaction'}</DialogTitle>
                </DialogHeader>
                <form
                  className='space-y-4'
                  onSubmit={form.handleSubmit((values) => {
                    handleSubmit(values);
                  })}
                >
                  <div className='space-y-2'>
                    <Label htmlFor='category_id'>Category</Label>
                    <Select value={form.watch('category_id')} onValueChange={(value) => form.setValue('category_id', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder='Choose a category' />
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
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                    <div className='space-y-2'>
                      <Label htmlFor='type'>Transaction Type</Label>
                      <Select value={form.watch('type')} onValueChange={(value) => form.setValue('type', value as 'income' | 'expense')}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='income'>Income</SelectItem>
                          <SelectItem value='expense'>Expense</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='amount'>Amount</Label>
                      <Input type='number' step='0.01' {...form.register('amount', { valueAsNumber: true })} />
                    </div>
                  </div>
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                    <div className='space-y-2'>
                      <Label htmlFor='date'>Date</Label>
                      <Input type='date' {...form.register('date')} />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='note'>Note</Label>
                      <Textarea rows={3} {...form.register('note')} placeholder='Optional details about this transaction' />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type='submit'>{form.getValues('id') ? 'Save Changes' : 'Create Transaction'}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Transactions</CardTitle>
            <CardDescription>
              {loading ? 'Loading your financial activity...' : `${filteredTransactions.length} transactions displayed.`}
            </CardDescription>
          </CardHeader>
          <CardContent className='overflow-x-auto'>
            <table className='min-w-full divide-y divide-slate-200 text-sm'>
              <thead className='bg-slate-50 text-xs uppercase tracking-wide text-slate-500'>
                <tr>
                  <th className='px-4 py-3 text-left'>Date</th>
                  <th className='px-4 py-3 text-left'>Description</th>
                  <th className='px-4 py-3 text-left'>Category</th>
                  <th className='px-4 py-3 text-right'>Amount</th>
                  <th className='px-4 py-3 text-center'>Type</th>
                  <th className='px-4 py-3 text-right'>Actions</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100 bg-white'>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className='hover:bg-slate-50'>
                    <td className='px-4 py-3 text-slate-600'>{format(new Date(transaction.date), 'MMM d, yyyy')}</td>
                    <td className='px-4 py-3 text-slate-900'>{transaction.note ?? '—'}</td>
                    <td className='px-4 py-3 text-slate-600'>{transaction.categories?.name ?? 'Uncategorized'}</td>
                    <td className='px-4 py-3 text-right font-medium text-slate-900'>
                      {currencyFormatter.format(transaction.amount)}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <span
                        className={
                          transaction.type === 'income'
                            ? 'inline-flex rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700'
                            : 'inline-flex rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700'
                        }
                      >
                        {transaction.type}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-right'>
                      <div className='flex justify-end gap-2'>
                        <Button variant='outline' size='sm' onClick={() => startEdit(transaction)}>
                          Edit
                        </Button>
                        <Button variant='ghost' size='sm' className='text-red-500 hover:bg-red-50' onClick={() => handleDelete(transaction.id)}>
                          <Trash2 className='h-4 w-4' />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={6} className='px-4 py-12 text-center text-sm text-slate-500'>
                      No transactions match the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default TransactionsPage;
