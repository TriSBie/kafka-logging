import type { Request, Response, NextFunction } from 'express';
import pinoHttp from 'pino-http';
import type { Logger } from 'pino';

/**
 * HTTP logger middleware based on pino-http, enriches logs with correlationId.
 */
export function createRequestLogger(logger: Logger): ReturnType<typeof pinoHttp> {
  return pinoHttp({
    logger,
    customProps: (req) => {
      const correlationId: string | undefined = (req as Request & { correlationId?: string }).correlationId;
      return correlationId ? { correlationId } : {};
    },
    serializers: {
      req(req) {
        return {
          method: req.method,
          url: req.url,
          headers: { 'user-agent': req.headers['user-agent'] },
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  });
}

/**
 * Helper to log a concise access line after response completes.
 */
export function logOnFinish(req: Request, res: Response, next: NextFunction): void {
  const startedAtMs: number = Date.now();
  // This event is emitted when the response is finished sending to the client.
  res.on('finish', () => {
    const durationMs: number = Date.now() - startedAtMs;
    const correlationId: string | undefined = (req as Request & { correlationId?: string }).correlationId;
    const logger = (req as unknown as { log?: { info: (o: Record<string, unknown>, m: string) => void } }).log;

    if (logger && typeof logger.info === 'function') {
      logger.info({
        correlationId,
        method: req.method,
        path: req.originalUrl ?? req.url,
        statusCode: res.statusCode,
        durationMs,
      }, 'request completed');
    }
  });
  next();
}


