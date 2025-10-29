import { v4 as uuidv4 } from 'uuid';
import type { Request, Response, NextFunction } from 'express';

export const CORRELATION_ID_HEADER: string = 'x-correlation-id';

/**
 * Express middleware that ensures every request has a correlation ID.
 * If absent, it generates one and sets it on the response too.
 */
export function attachCorrelationId(req: Request, res: Response, next: NextFunction): void {
  const existing: string | undefined = (req.headers[CORRELATION_ID_HEADER] as string | undefined) ?? undefined;
  // if the correlation id is already set, use it, otherwise generate a new one
  const correlationId: string = existing && existing.length > 0 ? existing : uuidv4();
  // set the correlation id on the response header
  res.setHeader(CORRELATION_ID_HEADER, correlationId);
  // set the correlation id on the request object
  (req as Request & { correlationId?: string }).correlationId = correlationId;
  // call the next middleware
  next();
}


