import emailjs from '@emailjs/browser';

/*
  EmailJS Template Setup (one-time, on https://www.emailjs.com/):
  ──────────────────────────────────────────────────────────────
  Create a template with these exact variable names:

    To email:      {{to_email}}
    From name:     Pestle Foods
    Reply to:      billing@pestlefoods.com
    Subject:       {{subject}}
    Body (HTML):   {{{message_html}}}   ← triple braces = raw HTML
    Body (plain):  {{message_plain}}

  Enable "Auto-reply" off. That's it.
*/

const SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const emailjsConfigured =
  SERVICE_ID && SERVICE_ID !== 'your_service_id' &&
  TEMPLATE_ID && TEMPLATE_ID !== 'your_template_id' &&
  PUBLIC_KEY && PUBLIC_KEY !== 'your_public_key';

export interface EmailPayload {
  to_email:      string;
  subject:       string;
  message_html:  string;
  message_plain: string; // clean plain text — used by Gmail compose fallback
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  if (emailjsConfigured) {
    await emailjs.send(
      SERVICE_ID, TEMPLATE_ID,
      payload as unknown as Record<string, unknown>,
      { publicKey: PUBLIC_KEY }
    );
    return;
  }

  // No credentials → open Gmail compose with clean plain text
  const url =
    'https://mail.google.com/mail/?view=cm&fs=1' +
    `&to=${encodeURIComponent(payload.to_email)}` +
    `&su=${encodeURIComponent(payload.subject)}` +
    `&body=${encodeURIComponent(payload.message_plain)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ── Qty adjustment email ──────────────────────────────────────────────────────

export interface QtyChangeParams {
  businessName: string;
  orderNumber:  string;
  itemName:     string;
  oldQty:       number;
  newQty:       number;
  newTotal:     number;
}

export function buildQtyChangePlain(p: QtyChangeParams): string {
  const reduced = p.newQty < p.oldQty;
  return [
    `Dear ${p.businessName},`,
    '',
    `We are writing to inform you of a quantity adjustment for order ${p.orderNumber} due to current stock availability.`,
    '',
    'Order Adjustment Details:',
    '',
    `  - Item: ${p.itemName}`,
    `  - Original Quantity: ${p.oldQty} cases`,
    `  - Adjusted Quantity: ${p.newQty} cases`,
    `  - New Order Total: $${p.newTotal.toFixed(2)}`,
    '',
    reduced
      ? `We sincerely apologize for this change; we currently only have ${p.newQty} case${p.newQty !== 1 ? 's' : ''} of ${p.itemName} in stock. A revised invoice will be sent to you shortly.`
      : `Your order has been updated to ${p.newQty} case${p.newQty !== 1 ? 's' : ''} of ${p.itemName}. A revised invoice will be sent if applicable.`,
    '',
    'Please reply to this email or call us at (512) 555-0100 if you have any questions.',
    '',
    'Best regards,',
    '',
    'Pestle Foods Wholesale Team',
    'orders@pestlefoods.com',
  ].join('\n');
}

export function buildQtyChangeHtml(p: QtyChangeParams): string {
  const reduced = p.newQty < p.oldQty;
  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:540px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#4F46E5,#6366F1);padding:24px 28px;">
      <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:rgba(255,255,255,0.6);">PESTLE FOODS WHOLESALE</p>
      <h1 style="margin:8px 0 0;font-size:20px;font-weight:800;color:#fff;">Order Quantity Adjustment</h1>
    </div>
    <div style="padding:28px;color:#374151;font-size:14px;line-height:1.7;">
      <p>Dear <strong>${p.businessName}</strong>,</p>
      <p>We are writing to inform you of a quantity adjustment for order <strong>${p.orderNumber}</strong> due to current stock availability.</p>
      <p><strong>Order Adjustment Details:</strong></p>
      <div style="background:${reduced ? '#fffbeb' : '#eff6ff'};border:1px solid ${reduced ? '#fde68a' : '#bfdbfe'};border-radius:10px;padding:16px 20px;margin:0 0 20px;">
        <table style="width:100%;font-size:14px;border-collapse:collapse;">
          <tr><td style="padding:4px 0;color:#6B7280;">Item</td><td style="text-align:right;font-weight:600;color:#111827;">${p.itemName}</td></tr>
          <tr><td style="padding:4px 0;color:#6B7280;">Original Quantity</td><td style="text-align:right;color:#DC2626;text-decoration:line-through;">${p.oldQty} cases</td></tr>
          <tr><td style="padding:4px 0;color:#6B7280;">Adjusted Quantity</td><td style="text-align:right;font-weight:700;color:#059669;">${p.newQty} cases</td></tr>
          <tr style="border-top:1px solid #e5e7eb;"><td style="padding-top:10px;color:#6B7280;">New Order Total</td><td style="padding-top:10px;text-align:right;font-weight:800;color:#111827;">$${p.newTotal.toFixed(2)}</td></tr>
        </table>
      </div>
      <p>${reduced
        ? `We sincerely apologize for this change; we currently only have ${p.newQty} case${p.newQty !== 1 ? 's' : ''} of ${p.itemName} in stock. A revised invoice will be sent to you shortly.`
        : `Your order has been updated to ${p.newQty} case${p.newQty !== 1 ? 's' : ''} of ${p.itemName}.`
      }</p>
      <p>Please reply to this email or call us at (512) 555-0100 if you have any questions.</p>
      <p>Best regards,</p>
    </div>
    <div style="background:#f9fafb;padding:16px 28px;border-top:1px solid #e5e7eb;font-size:12px;color:#9CA3AF;">
      <strong style="color:#374151;">Pestle Foods Wholesale Team</strong><br>
      orders@pestlefoods.com &nbsp;·&nbsp; (512) 555-0100
    </div>
  </div>
</body>
</html>`;
}

// ── Payment reminder email ────────────────────────────────────────────────────

export interface ReminderParams {
  businessName: string;
  invoices: Array<{ invoiceNumber: string; dueDate: string; amount: number; status: string }>;
  totalOwed:   number;
  hasOverdue:  boolean;
}

export function buildReminderPlain(p: ReminderParams): string {
  const lines: string[] = [
    `Dear ${p.businessName},`,
    '',
    p.hasOverdue
      ? `We are reaching out regarding overdue invoices on your Pestle Foods wholesale account totalling $${p.totalOwed.toFixed(2)}.`
      : `We hope business is going well! This is a friendly reminder about outstanding invoices on your Pestle Foods wholesale account totalling $${p.totalOwed.toFixed(2)}.`,
    '',
    'Outstanding Invoices:',
    '',
  ];

  for (const inv of p.invoices) {
    const due = new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const overdue = inv.status === 'past_due' ? ' [OVERDUE]' : '';
    lines.push(`  - Invoice: ${inv.invoiceNumber}${overdue} | Due: ${due} | Amount: $${inv.amount.toFixed(2)}`);
    lines.push(`    Pay online: https://pay.pestlefoods.com/invoice/${inv.invoiceNumber.toLowerCase()}`);
    lines.push('');
  }

  lines.push(
    `Total Outstanding: $${p.totalOwed.toFixed(2)}`,
    '',
    'You can pay securely online using the links above, or by cheque payable to Pestle Foods LLC.',
    'If payment has already been sent, please disregard — it may take 1–2 business days to reflect.',
    '',
    'If you have any questions or would like to discuss payment arrangements, please don\'t hesitate to contact us.',
    '',
    'Best regards,',
    '',
    'Pestle Foods Wholesale Billing Team',
    'billing@pestlefoods.com · (512) 555-0100',
  );

  return lines.join('\n');
}

export function buildReminderHtml(p: ReminderParams): string {
  const rows = p.invoices.map(inv => {
    const isOverdue = inv.status === 'past_due';
    const due = new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const payUrl = `https://pay.pestlefoods.com/invoice/${inv.invoiceNumber.toLowerCase()}`;
    return `<tr style="border-bottom:1px solid #f0f0f0;">
      <td style="padding:10px 12px;font-family:monospace;font-weight:700;color:#4F46E5;">${inv.invoiceNumber}</td>
      <td style="padding:10px 12px;text-align:center;color:${isOverdue ? '#DC2626' : '#374151'};">${isOverdue ? '⚠ ' : ''}${due}</td>
      <td style="padding:10px 12px;text-align:right;font-weight:700;color:#111827;">$${inv.amount.toFixed(2)}</td>
      <td style="padding:10px 12px;text-align:center;">
        <a href="${payUrl}" style="background:#4F46E5;color:#fff;padding:6px 14px;border-radius:8px;text-decoration:none;font-size:12px;font-weight:700;">Pay Now</a>
      </td>
    </tr>`;
  }).join('');

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:580px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#4F46E5,#6366F1);padding:28px 32px;">
      <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:rgba(255,255,255,0.6);">PESTLE FOODS WHOLESALE</p>
      <h1 style="margin:8px 0 0;font-size:22px;font-weight:800;color:#fff;">${p.hasOverdue ? '⚠ Overdue Payment Notice' : 'Friendly Payment Reminder'}</h1>
    </div>
    <div style="padding:28px 32px;color:#374151;font-size:14px;line-height:1.7;">
      <p>Dear <strong>${p.businessName}</strong>,</p>
      <p>${p.hasOverdue
        ? `We are reaching out regarding overdue invoices on your account totalling <strong>$${p.totalOwed.toFixed(2)}</strong>. We'd love to get this resolved quickly for you.`
        : `We hope business is going well! This is a friendly reminder about outstanding invoices on your Pestle Foods account totalling <strong>$${p.totalOwed.toFixed(2)}</strong>.`
      }</p>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;margin:0 0 20px;">
        <thead><tr style="background:#f9fafb;">
          <th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6B7280;">Invoice</th>
          <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6B7280;">Due Date</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6B7280;">Amount</th>
          <th style="padding:10px 12px;text-align:center;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#6B7280;">Pay</th>
        </tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr style="background:#f0fdf4;">
          <td colspan="2" style="padding:12px;font-weight:700;color:#374151;">Total Outstanding</td>
          <td style="padding:12px;text-align:right;font-weight:800;color:#059669;font-size:15px;">$${p.totalOwed.toFixed(2)}</td>
          <td></td>
        </tr></tfoot>
      </table>
      <p>You can pay securely online using the <strong>Pay Now</strong> buttons above, or by cheque payable to <strong>Pestle Foods LLC</strong>. If payment has already been sent, please disregard — it may take 1–2 business days to reflect.</p>
      <p>If you have any questions or would like to discuss payment arrangements, please don't hesitate to reach out. Thank you for being a valued Pestle Foods partner!</p>
      <p>Best regards,</p>
    </div>
    <div style="background:#f9fafb;padding:20px 32px;border-top:1px solid #e5e7eb;font-size:12px;color:#9CA3AF;">
      <strong style="color:#374151;">Pestle Foods Wholesale Billing Team</strong><br>
      billing@pestlefoods.com &nbsp;·&nbsp; (512) 555-0100
    </div>
  </div>
</body>
</html>`;
}
