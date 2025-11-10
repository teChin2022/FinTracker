import { Request, Response } from 'express';
import { z } from 'zod';

import {
  TransactionPayload,
  createTransaction,
  deleteTransaction,
  getTransactionSummary,
  listTransactions,
  updateTransaction
} from '../services/transactionService.js';

const baseSchema = z.object({
  category_id: z.string().uuid(),
  amount: z.number(),
  note: z.string().optional().nullable(),
  type: z.enum(['income', 'expense']),
  date: z.string()
});

const createSchema = baseSchema.extend({
  user_id: z.string().uuid()
});

export const getTransactions = async (req: Request, res: Response) => {
  const userId = z.string().uuid().parse(req.query.userId);
  const transactions = await listTransactions(userId);
  res.json({ transactions });
};

export const getTransactionsSummary = async (req: Request, res: Response) => {
  const userId = z.string().uuid().parse(req.query.userId);
  const summary = await getTransactionSummary(userId);
  res.json({ summary });
};

export const postTransaction = async (req: Request, res: Response) => {
  const payload = createSchema.parse(req.body) as TransactionPayload;
  const transaction = await createTransaction(payload);
  res.status(201).json({ transaction });
};

export const patchTransaction = async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(req.params.id);
  const payload = baseSchema.partial().parse({
    ...req.body,
    amount: typeof req.body.amount === 'number' ? req.body.amount : Number(req.body.amount)
  });
  const transaction = await updateTransaction(id, payload);
  res.json({ transaction });
};

export const removeTransaction = async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(req.params.id);
  await deleteTransaction(id);
  res.status(204).send();
};
