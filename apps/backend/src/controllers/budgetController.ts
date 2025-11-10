import { Request, Response } from 'express';
import { z } from 'zod';

import { BudgetPayload, createBudget, deleteBudget, listBudgets, updateBudget } from '../services/budgetService.js';

const baseSchema = z.object({
  category_id: z.string().uuid(),
  amount: z.number(),
  month: z.number().min(1).max(12),
  year: z.number().min(2000)
});

const createSchema = baseSchema.extend({
  user_id: z.string().uuid()
});

export const getBudgets = async (req: Request, res: Response) => {
  const userId = z.string().uuid().parse(req.query.userId);
  const budgets = await listBudgets(userId);
  res.json({ budgets });
};

export const postBudget = async (req: Request, res: Response) => {
  const payload = createSchema.parse({
    ...req.body,
    amount: Number(req.body.amount),
    month: Number(req.body.month),
    year: Number(req.body.year)
  }) as BudgetPayload;
  const budget = await createBudget(payload);
  res.status(201).json({ budget });
};

export const patchBudget = async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(req.params.id);
  const payload = baseSchema.partial().parse({
    ...req.body,
    amount: req.body.amount ? Number(req.body.amount) : undefined,
    month: req.body.month ? Number(req.body.month) : undefined,
    year: req.body.year ? Number(req.body.year) : undefined
  });
  const budget = await updateBudget(id, payload);
  res.json({ budget });
};

export const removeBudget = async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(req.params.id);
  await deleteBudget(id);
  res.status(204).send();
};
