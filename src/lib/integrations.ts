'use server';

/**
 * Praxis Connect Integrations Logic
 * 
 * This file contains the SendGrid API integration for automated email delivery.
 */

import { Client, Invoice } from './db';
import sgMail from '@sendgrid/mail';

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || 'SG.placeholder_key';

// Initialize SendGrid only if a valid-looking key is provided
if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.placeholder')) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

/**
 * Handles post-payment automation.
 * In a production environment, this would be triggered by a Stripe Webhook.
 */
export async function handlePaymentSuccess(client: Client, invoice: Invoice) {
  console.log(`[Stripe] Payment verified for ${client.name || client.fullName}. Invoice: ${invoice.id}`);
  
  const assetsToDeliver = client.assets;

  if (assetsToDeliver.length === 0) {
    console.log('[SendGrid] No assets found for delivery.');
    return;
  }

  const emailPayload = {
    to: client.email!,
    from: 'delivery@praxisconnect.com', // Must be a verified sender in your SendGrid account
    subject: `Official Files Delivered: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #1888b8;">Your Project Files are Ready</h1>
        <p>Thank you for your payment of <strong>$${invoice.amount.toLocaleString()}</strong>.</p>
        <p>You can download your official high-resolution files using the secure links below:</p>
        <ul style="list-style: none; padding: 0;">
          ${assetsToDeliver.map(asset => `
            <li style="margin-bottom: 10px; padding: 15px; background: #f4f4f4; border-radius: 8px; border: 1px solid #eee;">
              <div style="font-weight: bold; margin-bottom: 5px;">${asset.fileName}</div>
              <a href="${asset.officialUrl}" style="color: #1888b8; font-size: 14px; text-decoration: none;">Download Official Asset →</a>
            </li>
          `).join('')}
        </ul>
        <p style="font-size: 11px; color: #999; margin-top: 30px; text-align: center;">
          Secure links are intended for your organization only. Links expire after 24 hours.
        </p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.placeholder')) {
      await sgMail.send(emailPayload);
      console.log('[SendGrid] Automated delivery email sent successfully.');
    } else {
      console.log('[SendGrid] Simulation Mode: Automated delivery email logged.', emailPayload);
    }
  } catch (error) {
    console.error('[SendGrid] Error sending delivery email:', error);
  }
  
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

  const emailPayload = {
    to: client.email,
    from: 'support@praxisconnect.com', // Must be a verified sender in your SendGrid account
    subject: `New Message from Praxis Connect: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
        <h1 style="color: #1888b8; font-size: 24px; margin-bottom: 10px;">New Project Update</h1>
        <p>Hello ${client.fullName || client.name},</p>
        <p>You have received a new message on your project desk regarding your engagement with Praxis Connect:</p>
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 10px; border-left: 4px solid #1888b8; margin: 25px 0;">
          <p style="margin: 0; font-style: italic; color: #444; line-height: 1.6;">"${messageText}"</p>
        </div>
        <p>Please log in to your private portal to view the full conversation and respond to your project lead.</p>
        <div style="text-align: center; margin: 35px 0;">
          <a href="https://praxisconnect.com/portal/${client.slug}" style="background-color: #1888b8; color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Access Project Portal</a>
        </div>
        <hr style="margin-top: 40px; border: 0; border-top: 1px solid #eee;" />
        <p style="font-size: 11px; color: #999; text-align: center; margin-top: 20px;">
          Authorized Secure Communication channel for Praxis Connect Partners.
        </p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.placeholder')) {
      await sgMail.send(emailPayload);
      console.log('[SendGrid] Message notification email sent successfully.');
    } else {
      console.log('[SendGrid] Simulation Mode: Message notification email logged.', emailPayload);
    }
  } catch (error) {
    console.error('[SendGrid] Error sending message notification:', error);
  }

  return true;
}

/**
 * Sends a passcode recovery email to the client.
 */
export async function handleForgotPasscode(client: Client) {
  if (!client.email) {
    console.log('[SendGrid] No client email available for passcode recovery.');
    return false;
  }

  const emailPayload = {
    to: client.email,
    from: 'security@praxisconnect.com', // Must be a verified sender in your SendGrid account
    subject: `Your Portal Access Key: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
        <h1 style="color: #1888b8; font-size: 24px; margin-bottom: 10px;">Passcode Recovery</h1>
        <p>Hello ${client.fullName || client.name},</p>
        <p>We received a request to recover the access key for your private portal at Praxis Connect.</p>
        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 10px; border: 1px solid #1888b8; margin: 25px 0; text-align: center;">
          <p style="margin: 0; font-size: 10px; color: #999; text-transform: uppercase; letter-spacing: 0.1em; font-weight: bold;">Your Current Passcode</p>
          <p style="margin: 10px 0 0 0; font-size: 32px; font-weight: bold; color: #1888b8; letter-spacing: 0.5em;">${client.passcode}</p>
        </div>
        <p>Please keep this key secure. You can change your passcode at any time within your portal security settings.</p>
        <div style="text-align: center; margin: 35px 0;">
          <a href="https://praxisconnect.com/portal/${client.slug}" style="background-color: #1888b8; color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Access Project Portal</a>
        </div>
        <hr style="margin-top: 40px; border: 0; border-top: 1px solid #eee;" />
        <p style="font-size: 11px; color: #999; text-align: center; margin-top: 20px;">
          This is an automated security message. If you did not request this, please contact your project lead immediately.
        </p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY && !SENDGRID_API_KEY.startsWith('SG.placeholder')) {
      await sgMail.send(emailPayload);
      console.log('[SendGrid] Passcode recovery email sent successfully.');
    } else {
      console.log('[SendGrid] Simulation Mode: Passcode recovery email logged.', emailPayload);
    }
    return true;
  } catch (error) {
    console.error('[SendGrid] Error sending passcode recovery email:', error);
    return false;
  }
}
