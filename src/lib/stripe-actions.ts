'use server';

import Stripe from 'stripe';

// Initialize Stripe with the secret key from environment variables
// Using a stable API version to ensure compatibility across all account types
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

/**
 * Creates a Stripe Checkout Session for a specific invoice.
 * @param client The client organization details.
 * @param invoice The invoice to be paid.
 * @param successUrl The URL to redirect to after successful payment.
 * @param cancelUrl The URL to redirect to if the user cancels.
 */
export async function createCheckoutSession(
  client: any,
  invoice: any,
  successUrl: string,
  cancelUrl: string
) {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  // Validation to ensure the key is properly configured
  if (!secretKey || secretKey === 'sk_test_placeholder' || secretKey === '') {
    console.error('[Stripe] Configuration Error: STRIPE_SECRET_KEY is missing or invalid in .env');
    throw new Error('Stripe Secret Key is not configured correctly in your environment variables.');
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

    if (!session.url) {
      throw new Error('Stripe failed to generate a checkout URL.');
    }

    return { url: session.url };
  } catch (error: any) {
    console.error('[Stripe] Session Creation Error:', error.message);
    throw new Error(error.message || 'Stripe failed to initialize the checkout session.');
  }
}
