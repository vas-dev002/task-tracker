import { NextFunction, Request, Response } from 'express';

export interface AppError extends Error {
  status?: number;
  type?: string;
}

/**
 * Express only treats a middleware as an error handler when it takes four
 * parameters, so `next` stays in the signature even though it is unused.
 *
 * The message handed back is always a constant: a malformed request body makes
 * the JSON parser throw a SyntaxError whose message quotes the payload, and
 * that must not be reflected to the caller. The detail stays in the log.
 */
export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
) => {
  console.error(err);

  if (res.headersSent) {
    return;
  }

  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    res.status(400).json({ message: 'Invalid JSON body' });
    return;
  }

  res.status(500).json({ message: 'Internal Server Error' });
};
