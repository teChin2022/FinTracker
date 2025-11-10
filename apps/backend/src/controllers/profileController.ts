import { Request, Response } from 'express';
import { z } from 'zod';

import { ProfilePayload, getProfileByUserId, upsertProfile } from '../services/profileService.js';

const profileSchema = z.object({
  user_id: z.string().uuid(),
  full_name: z.string().optional().nullable(),
  avatar_url: z.string().url().optional().nullable(),
  email: z.string().email().optional().nullable(),
  bio: z.string().optional().nullable(),
  preferred_language: z.string().optional().nullable(),
  line_notify_token: z.string().optional().nullable(),
  line_notification_freq: z.string().optional().nullable(),
  line_notify_recipient: z.string().optional().nullable()
});

export const getProfile = async (req: Request, res: Response) => {
  const userId = z.string().uuid().parse(req.query.userId);
  const profile = await getProfileByUserId(userId);
  res.json({ profile });
};

export const upsertProfileHandler = async (req: Request, res: Response) => {
  const payload = profileSchema.parse(req.body) as ProfilePayload;
  const profile = await upsertProfile(payload);
  res.json({ profile });
};
