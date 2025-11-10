import { Router } from 'express';

import {
  getTransactions,
  getTransactionsSummary,
  patchTransaction,
  postTransaction,
  removeTransaction
} from '../controllers/transactionController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const transactionsRouter = Router();

transactionsRouter.get('/', asyncHandler(getTransactions));
transactionsRouter.post('/', asyncHandler(postTransaction));
transactionsRouter.get('/summary', asyncHandler(getTransactionsSummary));
transactionsRouter.patch('/:id', asyncHandler(patchTransaction));
transactionsRouter.delete('/:id', asyncHandler(removeTransaction));
