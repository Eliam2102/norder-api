import { Router } from 'express';
import { WebhookController } from '../controllers/webhooks.controller';
import express from 'express';

const router = Router();
const controller = new WebhookController();

// IMPORTANT: Stripe webhook requires raw body.
// The raw body parsing should be handled in `app.ts` or specifically here.
// For simplicity, we assume global config handles raw body for this path or generic raw.
router.post('/stripe', controller.handleStripe.bind(controller));

export default router;
