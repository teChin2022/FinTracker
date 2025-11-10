'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pencil, PlusCircle, Trash2 } from 'lucide-react';

import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Category } from '@/types';
import { CategoryAPI } from '@/lib/api';
import { useAuthSession } from '@/lib/session';

const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  type: z.enum(['income', 'expense']),
  color: z.string().optional(),
  icon: z.string().optional()
});

const CategoriesPage = () => {
  const session = useAuthSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      type: 'expense',
      color: '#2563eb',
      icon: ''
    }
  });

  const loadCategories = async () => {
    if (!session?.user.id) return;
    const response = await CategoryAPI.list(session.user.id);
    setCategories(response);
  };

  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  const handleSubmit = async (values: z.infer<typeof categorySchema>) => {
    if (!session?.user.id) return;
    if (values.id) {
      const { id, ...payload } = values;
      await CategoryAPI.update(id, payload);
    } else {
      await CategoryAPI.create({ ...values, user_id: session.user.id });
    }
    setOpen(false);
    form.reset();
    loadCategories();
  };

  const handleDelete = async (id: string) => {
    await CategoryAPI.remove(id);
    loadCategories();
  };

  const startCreate = () => {
    form.reset({
      id: undefined,
      name: '',
      type: 'expense',
      color: '#2563eb',
      icon: ''
    });
    setOpen(true);
  };

  const startEdit = (category: Category) => {
    form.reset({
      id: category.id,
      name: category.name,
      type: category.type,
      color: category.color ?? '#2563eb',
      icon: category.icon ?? ''
    });
    setOpen(true);
  };

  return (
    <AppShell>
      <div className='space-y-6'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-semibold text-slate-900'>Category Management</h1>
            <p className='text-sm text-slate-500'>Manage your income and expense categories for your transactions.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button onClick={startCreate}>
                <PlusCircle className='mr-2 h-4 w-4' /> Add New Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{form.getValues('id') ? 'Edit Category' : 'Add New Category'}</DialogTitle>
              </DialogHeader>
              <form
                className='space-y-4'
                onSubmit={form.handleSubmit((values) => {
                  handleSubmit(values);
                })}
              >
                <div className='space-y-2'>
                  <Label htmlFor='name'>Category Name</Label>
                  <Input id='name' placeholder='e.g., Groceries' {...form.register('name')} />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='type'>Category Type</Label>
                  <Select value={form.watch('type')} onValueChange={(value) => form.setValue('type', value as 'income' | 'expense')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='expense'>Expense</SelectItem>
                      <SelectItem value='income'>Income</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <div className='space-y-2'>
                    <Label htmlFor='color'>Color</Label>
                    <Input type='color' id='color' {...form.register('color')} className='h-10 w-16 p-1' />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='icon'>Icon</Label>
                    <Input id='icon' placeholder='Optional icon name (e.g., shopping-bag)' {...form.register('icon')} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type='submit'>{form.getValues('id') ? 'Save Changes' : 'Create Category'}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Categories</CardTitle>
            <CardDescription>Organize and color-code your financial categories.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
              {categories.map((category) => (
                <div key={category.id} className='flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm'>
                  <div className='flex items-center gap-3'>
                    <span className='flex h-10 w-10 items-center justify-center rounded-full text-white' style={{ backgroundColor: category.color ?? '#2563eb' }}>
                      {category.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className='text-sm font-semibold text-slate-900'>{category.name}</p>
                      <p className='text-xs text-slate-500 capitalize'>{category.type}</p>
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Button variant='outline' size='sm' onClick={() => startEdit(category)}>
                      <Pencil className='mr-1 h-4 w-4' /> Edit
                    </Button>
                    <Button variant='ghost' size='sm' className='text-red-500 hover:bg-red-50' onClick={() => handleDelete(category.id)}>
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </div>
                </div>
              ))}
              {categories.length === 0 && <p className='col-span-full text-center text-sm text-slate-500'>No categories found. Create one to get started.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default CategoriesPage;
