import Stripe from 'stripe';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { AppError } from '../middlewares/error.middleware';

// Using a mockable class structure.
// In real prod, this would be new Stripe(env.STRIPE_SECRET_KEY, ...)
// Here we assume env.STRIPE_SECRET_KEY is set.

const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-12-15.clover',
});

export class PaymentService {

    async createCheckoutSession(
        appointmentId: string,
        phone: string,
        amountMxn: number = 300
    ) {
        // In strict TDD/Mock mode without real keys, this might fail if we call real Stripe.
        // For this deliverable, we write the PROD code.
        try {
            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                line_items: [
                    {
                        price_data: {
                            currency: 'mxn',
                            product_data: {
                                name: 'Nutritional Consultation Booking',
                            },
                            unit_amount: amountMxn * 100, // cents
                        },
                        quantity: 1,
                    },
                ],
                mode: 'payment',
                success_url: `${env.STRIPE_SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${env.STRIPE_CANCEL_URL}`,
                metadata: {
                    appointmentId,
                    phone,
                },
            });
            return {
                checkoutUrl: session.url,
                sessionId: session.id,
            };
        } catch (error: any) {
            throw new AppError(`Stripe Error: ${error.message}`, 502);
        }
    }

    async handleWebhook(signature: string, rawBody: Buffer) {
        try {
            const event = stripe.webhooks.constructEvent(
                rawBody,
                signature,
                env.STRIPE_WEBHOOK_SECRET
            );

            if (event.type === 'checkout.session.completed') {
                const session = event.data.object as Stripe.Checkout.Session;
                const { appointmentId } = session.metadata || {};
                const paymentIntentId = session.payment_intent as string;

                if (appointmentId) {
                    // Fulfill logic here or call a fulfillment service
                    // For now, return data to controller to handle db updates
                    return {
                        type: 'checkout.session.completed',
                        appointmentId,
                        paymentIntentId
                    };
                }
            }
            return { type: event.type };
        } catch (err: any) {
            throw new AppError(`Webhook Error: ${err.message}`, 400);
        }
    }
}
