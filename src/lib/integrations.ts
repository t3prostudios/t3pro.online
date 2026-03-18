
'use server';

/**
 * T3pro Integrations Logic
 * 
 * Handles automated communication and fiscal resolution workflows.
 */

import { Client, Invoice } from './db';
import sgMail from '@sendgrid/mail';

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || '';
const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'support@t3pro.services';

// Initialize SendGrid
if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.')) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

/**
 * Handles post-payment automation.
 * Triggered after a successful Stripe checkout session.
 */
export async function handlePaymentSuccess(client: Client, invoice: Invoice) {
  console.log(`[T3pro] Payment verified for ${client.name || client.fullName}. Invoice: ${invoice.id}`);
  
  const assetsToDeliver = client.assets || [];

  const emailPayload = {
    to: client.email!,
    from: FROM_EMAIL, 
    subject: `Official Assets Dispatched: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: sans-serif; color: #111; max-width: 600px; margin: 0 auto; padding: 40px; border: 1px solid #eee; border-radius: 24px;">
        <h1 style="color: #1888b8; font-size: 28px;">T3pro <span style="font-weight: normal; color: #666;">Delivery</span></h1>
        <p>Hello ${client.fullName || client.name},</p>
        <p>Your fiscal resolution for <strong>Invoice #${invoice.id}</strong> ($${invoice.amount.toLocaleString()}) has been confirmed. Your high-fidelity project deliverables are now available for retrieval.</p>
        
        <div style="margin: 30px 0; padding: 20px; background: #f8f9fa; border-radius: 16px;">
          <h3 style="margin-top: 0; font-size: 12px; text-transform: uppercase; color: #888;">Authorized Deliverables</h3>
          <ul style="list-style: none; padding: 0;">
            ${assetsToDeliver.length > 0 ? assetsToDeliver.map(asset => `
              <li style="margin-bottom: 12px; padding: 12px; background: white; border-radius: 12px; border: 1px solid #eee;">
                <div style="font-weight: bold; font-size: 14px;">${asset.fileName}</div>
                <a href="${asset.officialUrl}" style="color: #1888b8; font-size: 12px; text-decoration: none; font-weight: bold;">DOWNLOAD OFFICIAL ASSET →</a>
              </li>
            `).join('') : '<li style="color: #999; font-style: italic; font-size: 14px;">No digital assets attached to this project.</li>'}
          </ul>
        </div>

        <p style="font-size: 14px; color: #666;">Access these files via your <a href="${process.env.NEXT_PUBLIC_BASE_URL || ''}/portal/${client.slug}" style="color: #1888b8;">Project Vault</a>.</p>
        <hr style="margin: 40px 0; border: 0; border-top: 1px solid #eee;" />
        <p style="font-size: 10px; color: #aaa; text-align: center; text-transform: uppercase;">
          Automated Infrastructure Stewardship by T3pro
        </p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.')) {
      await sgMail.send(emailPayload);
      console.log('[SendGrid] Official delivery email dispatched.');
    } else {
      console.log('[SendGrid] Simulation Mode. Payload:', JSON.stringify(emailPayload, null, 2));
    }
    return true;
  } catch (error: any) {
    console.error('[SendGrid] Dispatch Error:', error.response?.body || error.message);
    return false;
  }
}

/**
 * Notifies the client of a new message from the administration.
 */
export async function handleMessageNotification(client: Client, messageText: string) {
  if (!client.email) return;

  const emailPayload = {
    to: client.email,
    from: FROM_EMAIL,
    subject: `New Project Update: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #1888b8;">New Portal Message</h2>
        <p>You have received a new update regarding your engagement with T3pro:</p>
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 10px; border-left: 4px solid #1888b8; margin: 25px 0;">
          <p style="margin: 0; font-style: italic;">"${messageText}"</p>
        </div>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.')) {
      await sgMail.send(emailPayload);
    }
  } catch (error) {
    console.error('[SendGrid] Notification Error:', error);
  }
}

/**
 * Sends a passcode recovery email.
 */
export async function handleForgotPasscode(client: Client) {
  if (!client.email) return false;

  const emailPayload = {
    to: client.email,
    from: FROM_EMAIL,
    subject: `Your T3pro Access Key`,
    html: `
      <div style="text-align: center; font-family: sans-serif; padding: 40px; border: 1px solid #eee; border-radius: 24px; max-width: 500px; margin: 0 auto;">
        <h1 style="color: #1888b8; font-size: 24px;">Access Key Recovery</h1>
        <p style="color: #666;">The passcode for your private project environment is:</p>
        <div style="font-size: 42px; font-weight: bold; letter-spacing: 0.2em; margin: 30px 0; color: #111;">${client.passcode}</div>
        <p style="font-size: 12px; color: #999;">If you did not request this, please contact your project lead immediately.</p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.')) {
      await sgMail.send(emailPayload);
      console.log('[SendGrid] Passcode recovery email dispatched.');
    } else {
      console.log('[SendGrid] Passcode Recovery Simulated for:', client.email, 'Code:', client.passcode);
    }
    return true;
  } catch (error) {
    console.error('[SendGrid] Recovery Error:', error);
    return false;
  }
}
