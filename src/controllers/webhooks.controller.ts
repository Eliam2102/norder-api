import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../services/payment.service';
import { prisma } from '../lib/prisma';
import { addDays, subDays, setHours, setMinutes } from 'date-fns';
import { env } from '../config/env';
import axios from 'axios';
import { Logger } from '../lib/logger';

export class WebhookController {
    private service = new PaymentService();

    async handleStripe(req: Request, res: Response, next: NextFunction) {
        try {
            const sig = req.headers['stripe-signature'] as string;

            // Raw body is required for verification
            // In express, we need body-parser verify to get raw buffer.
            // Assuming middleware provides req.body as Buffer for this route OR we configure it to do so.
            // For typical Express + JSON setups, we need to handle this route specifically to get Buffer.
            // We will assume `req.rawBody` or `req.body` is correct buffer if configured.

            // NOTE: In the `src/app.ts` we must ensure raw body is captured for this route.

            // @ts-ignore
            const rawBody = req.rawBody || req.body;

            const result = await this.service.handleWebhook(sig, rawBody);

            /*
            if (result.type === 'checkout.session.completed' && result.appointmentId) {
                // ... (Logic commented out due to Schema changes. Needs rewrite)
                // TODO: Rewrite Stripe integration for new Appointment/Payment schema
            }
            */

            res.json({ received: true });
        } catch (err) {
            next(err);
        }
    }
}
