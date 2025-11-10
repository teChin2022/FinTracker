import { Request, Response } from 'express';
import { z } from 'zod';

import { CategoryPayload, createCategory, deleteCategory, listCategories, updateCategory } from '../services/categoryService.js';

const baseSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['income', 'expense']),
  color: z.string().optional().nullable(),
  icon: z.string().optional().nullable()
});

const createSchema = baseSchema.extend({
  user_id: z.string().uuid()
});

export const getCategories = async (req: Request, res: Response) => {
  const userId = z.string().uuid().parse(req.query.userId);
  const categories = await listCategories(userId);
  res.json({ categories });
};

export const postCategory = async (req: Request, res: Response) => {
  const payload = createSchema.parse(req.body) as CategoryPayload;
  const category = await createCategory(payload);
  res.status(201).json({ category });
};

export const patchCategory = async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(req.params.id);
  const payload = baseSchema.partial().parse(req.body);
  const category = await updateCategory(id, payload);
  res.json({ category });
};

export const removeCategory = async (req: Request, res: Response) => {
  const id = z.string().uuid().parse(req.params.id);
  await deleteCategory(id);
  res.status(204).send();
};
