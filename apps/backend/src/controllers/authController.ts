import { Request, Response } from 'express';
import { z } from 'zod';

import { loginUser, registerUser } from '../services/authService.js';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const register = async (req: Request, res: Response) => {
  const payload = credentialsSchema.parse(req.body);
  const user = await registerUser(payload);
  res.status(201).json({ user });
};

export const login = async (req: Request, res: Response) => {
  const payload = credentialsSchema.parse(req.body);
  const session = await loginUser(payload);
  res.json({ session });
};
