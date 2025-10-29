import { Router, type Request, type Response } from 'express';

/**
 * Health and readiness endpoints.
 */
export function createHealthRouter(): Router {
    const router = Router();
    router.get('/health', (_req: Request, res: Response) => {
        res.status(200).json({ status: 'ok' });
    });
    router.get('/ready', (_req: Request, res: Response) => {
        res.status(200).json({ ready: true });
    });
    return router;
}


