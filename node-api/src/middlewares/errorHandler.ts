import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  status?: number;
  /** Set by body-parser when the request body cannot be parsed. */
  type?: string;
}

/**
 * True when the error came from reading the request body: body-parser throws a
 * SyntaxError whose message quotes the parser state and fragments of the
 * payload, so it is answered with a fixed message instead of echoing it.
 */
const isBodyParseFailure = (err: AppError): boolean =>
  err instanceof SyntaxError || err.type === 'entity.parse.failed';

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  // Express recognises an error handler by its four parameters, so `next` has
  // to stay even though the handler always answers the request itself.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
) => {
  console.error(err);
  if (isBodyParseFailure(err)) {
    res.status(400).json({ message: 'Invalid JSON body' });
    return;
  }
  const status = err.status ?? 500;
  const clientError = status >= 400 && status < 500;
  res.status(status).json({
    message: (clientError && err.message) || 'Internal Server Error',
  });
};
