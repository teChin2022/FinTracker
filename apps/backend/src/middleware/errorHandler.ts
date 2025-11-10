import { NextFunction, Request, Response } from 'express';

export interface ApiError extends Error {
  status?: number;
  details?: unknown;
}

export const errorHandler = (err: ApiError, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? 500;
  res.status(status).json({
    error: err.message,
    details: err.details ?? null
  });
};
