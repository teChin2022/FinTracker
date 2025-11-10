import { Router } from 'express';

import { authRouter } from './auth.js';
import { budgetsRouter } from './budgets.js';
import { categoriesRouter } from './categories.js';
import { profilesRouter } from './profiles.js';
import { transactionsRouter } from './transactions.js';

export const router = Router();

router.use('/auth', authRouter);
router.use('/categories', categoriesRouter);
router.use('/transactions', transactionsRouter);
router.use('/budgets', budgetsRouter);
router.use('/profiles', profilesRouter);
