import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'ClipCatch Backend Resolver',
    version: '1.0.0',
    phase: 'Phase 1: Proof of Concept',
    timestamp: new Date().toISOString(),
  });
});

export default router;
