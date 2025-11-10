import { Router } from 'express';

import { getBudgets, patchBudget, postBudget, removeBudget } from '../controllers/budgetController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const budgetsRouter = Router();

budgetsRouter.get('/', asyncHandler(getBudgets));
budgetsRouter.post('/', asyncHandler(postBudget));
budgetsRouter.patch('/:id', asyncHandler(patchBudget));
budgetsRouter.delete('/:id', asyncHandler(removeBudget));
