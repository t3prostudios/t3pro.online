
'use server';

import Stripe from 'stripe';
import { Client, Invoice } from './db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-01-27-preview',
});

/**
 * Creates a Stripe Checkout Session for a specific invoice.
 * @param client The client organization details.
 * @param invoice The invoice to be paid.
 * @param successUrl The URL to redirect to after successful payment.
 * @param cancelUrl The URL to redirect to if the user cancels.
 */
export async function createCheckoutSession(
  client: any, // Using any for flexiblity with Firestore data
  invoice: any,
  successUrl: string,
  cancelUrl: string
) {
  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === 'sk_test_placeholder') {
    throw new Error('Stripe Secret Key is not configured correctly in .env');
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Invoice #${invoice.id} - ${client.name || client.fullName}`,
              description: `Professional engagement for ${client.name || client.fullName}`,
            },
            unit_amount: Math.round(invoice.amount * 100), // Stripe expects cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: client.email,
      metadata: {
        clientId: client.id,
        invoiceId: invoice.id,
      },
    });

    return { url: session.url };
  } catch (error: any) {
    console.error('Stripe Session Error:', error);
    throw new Error(error.message || 'Stripe failed to initialize.');
  }
}
