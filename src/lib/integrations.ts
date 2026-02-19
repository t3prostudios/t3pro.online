
/**
 * Praxis Connect Integrations Logic
 * 
 * This file contains placeholders for Stripe and SendGrid API integrations.
 */

import { Client, Invoice } from './db';

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || 'SG.placeholder_key';
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder';

/**
 * Handles post-payment automation.
 * In a production environment, this would be triggered by a Stripe Webhook.
 */
export async function handlePaymentSuccess(client: Client, invoice: Invoice) {
  console.log(`[Stripe] Payment verified for ${client.name || client.fullName}. Invoice: ${invoice.id}`);
  
  // Find official files to deliver
  const assetsToDeliver = client.assets;

  if (assetsToDeliver.length === 0) {
    console.log('[SendGrid] No assets found for delivery.');
    return;
  }

  // Simulate SendGrid Email Payload
  const emailPayload = {
    to: client.email,
    from: 'delivery@praxisconnect.com',
    subject: `Official Files Delivered: ${client.name || client.fullName}`,
    html: `
      <h1>Your Project Files are Ready</h1>
      <p>Thank you for your payment of $${invoice.amount}.</p>
      <p>You can download your official high-resolution files using the secure links below:</p>
      <ul>
        ${assetsToDeliver.map(asset => `<li><a href="${asset.officialUrl}">${asset.fileName}</a></li>`).join('')}
      </ul>
      <p>Secure Link valid for 24 hours.</p>
    `
  };

  console.log('[SendGrid] Sending automated delivery email...', emailPayload);
  
  // Real implementation would use:
  // const sgMail = require('@sendgrid/mail');
  // sgMail.setApiKey(SENDGRID_API_KEY);
  // await sgMail.send(emailPayload);
  
  return true;
}

/**
 * Sends a notification email to the client when a message is sent from the admin.
 */
export async function handleMessageNotification(client: Client, messageText: string) {
  if (!client.email) {
    console.log('[SendGrid] No client email available for message notification.');
    return;
  }

  // Simulate SendGrid Email Payload
  const emailPayload = {
    to: client.email,
    from: 'support@praxisconnect.com',
    subject: `New Message from Praxis Connect: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h1 style="color: #1888b8;">New Project Update</h1>
        <p>Hello ${client.fullName || client.name},</p>
        <p>You have received a new message on your project desk regarding your engagement with Praxis Connect:</p>
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; border-left: 4px solid #1888b8; margin: 20px 0;">
          <p style="margin: 0; font-style: italic; color: #555;">"${messageText}"</p>
        </div>
        <p>Log in to your private portal to view the full conversation and respond.</p>
        <div style="text-align: center; margin-top: 30px;">
          <a href="https://praxisconnect.com/portal/${client.slug}" style="background-color: #1888b8; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Access Project Portal</a>
        </div>
        <hr style="margin-top: 40px; border: 0; border-top: 1px solid #eee;" />
        <p style="font-size: 12px; color: #999; text-align: center;">Authorized Secure Communication channel for Praxis Connect Partners.</p>
      </div>
    `
  };

  console.log('[SendGrid] Sending message notification email...', emailPayload);
  
  // Real implementation would use:
  // const sgMail = require('@sendgrid/mail');
  // sgMail.setApiKey(SENDGRID_API_KEY);
  // await sgMail.send(emailPayload);

  return true;
}
