import { Router } from 'express';

import { getCategories, patchCategory, postCategory, removeCategory } from '../controllers/categoryController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const categoriesRouter = Router();

categoriesRouter.get('/', asyncHandler(getCategories));
categoriesRouter.post('/', asyncHandler(postCategory));
categoriesRouter.patch('/:id', asyncHandler(patchCategory));
categoriesRouter.delete('/:id', asyncHandler(removeCategory));
