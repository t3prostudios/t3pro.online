
'use server';

/**
 * T3pro Integrations Logic
 * 
 * Orchestrates automated communications and fiscal resolution workflows 
 * using the SendGrid API for professional-grade email dispatch.
 * 
 * @fileOverview
 * - handlePaymentSuccess: Dispatches high-fidelity assets upon invoice resolution.
 * - handleMessageNotification: Alerts clients of new administrative directives.
 * - handleForgotPasscode: Facilitates secure access key recovery.
 */

import { Client, Invoice } from './db';
import sgMail from '@sendgrid/mail';

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || '';
const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'support@t3pro.services';

// Initialize SendGrid with the provided API credentials
if (SENDGRID_API_KEY && SENDGRID_API_KEY.startsWith('SG.')) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

/**
 * Facilitates the secure recovery of a client's portal access key.
 * @param client The client entity requesting passcode retrieval.
 * @returns boolean indicating successful dispatch.
 */
export async function handleForgotPasscode(client: Client): Promise<boolean> {
  if (!client.email) {
    console.error('[SendGrid] Dispatch Aborted: Client email is missing.');
    return false;
  }

  console.log(`[SendGrid] Attempting recovery for: ${client.email} via verified sender: ${FROM_EMAIL}`);

  const emailPayload = {
    to: client.email,
    from: FROM_EMAIL,
    subject: `Access Key Retrieval: ${client.name || client.fullName}`,
    html: `
      <div style="text-align: center; font-family: 'Space Grotesk', sans-serif; padding: 60px; border: 1px solid #e2e8f0; border-radius: 32px; max-width: 500px; margin: 40px auto; background: #ffffff;">
        <h1 style="color: #0ea5e9; font-size: 24px; margin-bottom: 8px;">Security Credential</h1>
        <p style="color: #64748b; font-size: 14px; margin-bottom: 32px;">The access key for your private T3pro environment is provided below.</p>
        <div style="font-size: 48px; font-weight: 700; letter-spacing: 0.25em; margin: 40px 0; color: #0f172a; background: #f8fafc; padding: 24px; border-radius: 16px;">
          ${client.passcode}
        </div>
        <p style="font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.1em; margin-top: 32px;">
          If you did not initiate this request, please audit your security settings immediately.
        </p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY.startsWith('SG.')) {
      await sgMail.send(emailPayload);
      console.log(`[SendGrid] Passcode recovery SUCCESS: ${client.email}`);
      return true;
    } else {
      console.warn('[SendGrid] Simulation Mode: Valid SG Key missing. Verify your .env configuration.');
      console.log('[Simulation Payload]:', JSON.stringify(emailPayload, null, 2));
      return true; // Simulate success for development
    }
  } catch (error: any) {
    console.error('[SendGrid] Recovery Dispatch Failure. Ensure FROM_EMAIL is verified in SendGrid Dashboard.');
    console.error('Error Details:', error.response?.body || error.message);
    return false;
  }
}

/**
 * Executes post-payment automation including asset delivery.
 * @param client The client organization details.
 * @param invoice The resolved fiscal obligation.
 */
export async function handlePaymentSuccess(client: Client, invoice: Invoice) {
  console.log(`[T3pro] Payment verified for ${client.name || client.fullName}. Invoice: ${invoice.id}`);
  console.log(`[SendGrid] Dispatching official assets to: ${client.email} from: ${FROM_EMAIL}`);
  
  const assetsToDeliver = client.assets || [];

  const emailPayload = {
    to: client.email!,
    from: FROM_EMAIL, 
    subject: `High-Fidelity Assets Dispatched: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 48px; border: 1px solid #e2e8f0; border-radius: 32px;">
        <h1 style="color: #0ea5e9; font-size: 28px; margin-bottom: 24px;">T3pro <span style="font-weight: 400; color: #64748b;">Infrastructure</span></h1>
        <p style="font-size: 16px; margin-bottom: 24px;">Salutations, ${client.fullName || client.name},</p>
        <p style="line-height: 1.6; margin-bottom: 32px;">Fiscal resolution for <strong>Invoice #${invoice.id}</strong> has been confirmed. Your high-fidelity project deliverables have been authorized for immediate retrieval.</p>
        
        <div style="margin: 32px 0; padding: 24px; background: #f8fafc; border-radius: 20px; border: 1px solid #f1f5f9;">
          <h3 style="margin-top: 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.15em; color: #64748b;">Authorized Deliverables</h3>
          <ul style="list-style: none; padding: 0; margin: 16px 0 0 0;">
            ${assetsToDeliver.length > 0 ? assetsToDeliver.map(asset => `
              <li style="margin-bottom: 16px; padding: 16px; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">
                <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">${asset.fileName}</div>
                <a href="${asset.officialUrl}" style="color: #0ea5e9; font-size: 12px; text-decoration: none; font-weight: 700; text-transform: uppercase;">Download Asset →</a>
              </li>
            `).join('') : '<li style="color: #94a3b8; font-style: italic; font-size: 14px;">No digital assets attached to this project record.</li>'}
          </ul>
        </div>

        <p style="font-size: 14px; color: #64748b;">These files are also accessible via your <a href="${process.env.NEXT_PUBLIC_BASE_URL || ''}/portal/${client.slug}" style="color: #0ea5e9; font-weight: 600; text-decoration: none;">Secure Project Vault</a>.</p>
        <hr style="margin: 40px 0; border: 0; border-top: 1px solid #e2e8f0;" />
        <p style="font-size: 10px; color: #94a3b8; text-align: center; text-transform: uppercase; letter-spacing: 0.2em;">
          Automated Infrastructure Stewardship by T3pro
        </p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY.startsWith('SG.')) {
      await sgMail.send(emailPayload);
      console.log('[SendGrid] Official delivery SUCCESS.');
    } else {
      console.warn('[SendGrid] Simulation Mode active. Payload logged to console.');
    }
    return true;
  } catch (error: any) {
    console.error('[SendGrid] Asset Dispatch Failure:', error.response?.body || error.message);
    return false;
  }
}

/**
 * Notifies the client of a new administrative directive or message.
 */
export async function handleMessageNotification(client: Client, messageText: string) {
  if (!client.email) return;

  const emailPayload = {
    to: client.email,
    from: FROM_EMAIL,
    subject: `Administrative Update: ${client.name || client.fullName}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 32px; border: 1px solid #e2e8f0; border-radius: 24px;">
        <h2 style="color: #0ea5e9; font-size: 20px;">Secure Project Update</h2>
        <p style="font-size: 14px; color: #64748b;">You have received a new communication regarding your engagement with T3pro:</p>
        <div style="background-color: #f8fafc; padding: 24px; border-radius: 16px; border-left: 4px solid #0ea5e9; margin: 24px 0;">
          <p style="margin: 0; font-style: italic; font-size: 15px; color: #1e293b; line-height: 1.6;">"${messageText}"</p>
        </div>
        <p style="font-size: 12px; color: #94a3b8;">Respond directly via your portal dashboard.</p>
      </div>
    `
  };

  try {
    if (SENDGRID_API_KEY.startsWith('SG.')) {
      await sgMail.send(emailPayload);
      console.log(`[SendGrid] Notification SUCCESS: ${client.email}`);
    }
  } catch (error) {
    console.error('[SendGrid] Notification Dispatch Failure:', error);
  }
}
