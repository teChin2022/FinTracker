import { Router } from 'express';

import { getProfile, upsertProfileHandler } from '../controllers/profileController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const profilesRouter = Router();

profilesRouter.get('/', asyncHandler(getProfile));
profilesRouter.post('/', asyncHandler(upsertProfileHandler));
profilesRouter.put('/', asyncHandler(upsertProfileHandler));
