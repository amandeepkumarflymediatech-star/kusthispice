import dns from "node:dns/promises";
import net from "node:net";
import nodemailer from "nodemailer";
import type { OrderItemRecord, OrderRecord } from "./types";

export function isSmtpConfigured(): boolean {
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASS || "";
  return Boolean(
    process.env.SMTP_HOST &&
      user &&
      pass &&
      !user.includes("your-email") &&
      !pass.includes("your-app-password")
  );
}

async function createTransporter() {
  const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
  const pass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");

  let connectHost = smtpHost;
  if (!net.isIP(smtpHost)) {
    try {
      const resolved = await dns.lookup(smtpHost, { family: 4 });
      if (resolved?.address) {
        connectHost = resolved.address;
      }
    } catch {
      // Fall back to original hostname if OS lookup fails
    }
  }

  return nodemailer.createTransport({
    host: connectHost,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.SMTP_USER,
      pass,
    },
    tls: {
      servername: smtpHost,
      rejectUnauthorized: true,
    },
  });
}

function getFromAddress(): string {
  return process.env.MAIL_FROM || "Kusthi Spice <noreply@kusthispice.com>";
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;background-color:#FAF7F0;font-family:Georgia, 'Times New Roman', serif;color:#143322;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E4DCCB;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#143322;padding:24px 32px;text-align:center;border-bottom:3px solid #D4A24C;">
                <div style="font-size:24px;font-weight:bold;letter-spacing:2px;color:#D4A24C;">KUSTHI SPICE</div>
                <div style="font-size:12px;letter-spacing:1.5px;color:#F5EFE2;margin-top:4px;text-transform:uppercase;">Strength in Every Pinch · Single-Origin Purity</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.6;color:#1F2E25;">
                <h2 style="margin-top:0;color:#143322;font-family:Georgia,serif;">${title}</h2>
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="background:#F5EFE2;padding:18px 32px;text-align:center;font-family:sans-serif;font-size:12px;color:#5A665E;">
                © ${new Date().getFullYear()} Kusthi Spice · Crafted in Small Batches · India
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
}

async function sendMailSafe(options: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    console.info(
      `[Nodemailer preview - SMTP not configured] To: ${options.to} | Subject: ${options.subject}`
    );
    return { sent: false, skipped: true };
  }
  try {
    const transporter = await createTransporter();
    await transporter.sendMail({
      from: getFromAddress(),
      to: options.to,
      subject: options.subject,
      html: options.html,
      replyTo: options.replyTo,
    });
    return { sent: true };
  } catch (err) {
    console.error("[Nodemailer error]", err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Failed to send email",
    };
  }
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; message: string }> {
  if (!isSmtpConfigured()) {
    return {
      ok: false,
      message: "SMTP credentials in .env are still placeholders. Update SMTP_USER and SMTP_PASS to send live emails.",
    };
  }
  try {
    const transporter = await createTransporter();
    await transporter.verify();
    return { ok: true, message: "SMTP connection verified successfully." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "SMTP verification failed",
    };
  }
}

export async function sendOrderConfirmationEmail(
  order: OrderRecord,
  items: OrderItemRecord[]
): Promise<boolean> {
  const safeOrderNumber = escapeHtml(String(order.order_number || ""));
  const safeCustomerName = escapeHtml(String(order.customer_name || ""));
  const safeCustomerEmail = escapeHtml(String(order.customer_email || ""));
  const safeCustomerPhone = escapeHtml(String(order.customer_phone || ""));
  const safeAddress = escapeHtml(String(order.shipping_address || ""));
  const safeCity = escapeHtml(String(order.shipping_city || ""));
  const safeState = escapeHtml(String(order.shipping_state || ""));
  const safePostalCode = escapeHtml(String(order.shipping_postal_code || ""));
  const safeCountry = escapeHtml(String(order.shipping_country || ""));
  const safeCouponCode = escapeHtml(String(order.coupon_code || "Promo"));

  const rowsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #EEE6D8;">${escapeHtml(String(item.product_name || ""))} <span style="color:#66706A;">(${escapeHtml(String(item.variant_label || ""))})</span></td>
        <td style="padding:10px 8px;border-bottom:1px solid #EEE6D8;text-align:center;">${Number(item.quantity) || 0}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #EEE6D8;text-align:right;">₹${Number(item.line_total_inr).toFixed(2)}</td>
      </tr>`
    )
    .join("");

  const html = wrapEmailLayout(
    `Thank You for Your Order, ${safeCustomerName}!`,
    `
      <p>Your Kusthi Spice harvest order <strong>#${safeOrderNumber}</strong> is confirmed and being freshly packed.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:18px 0;">
        <thead>
          <tr style="background:#FAF7F0;text-align:left;font-size:13px;color:#5A665E;">
            <th style="padding:10px 8px;">Item</th>
            <th style="padding:10px 8px;text-align:center;">Qty</th>
            <th style="padding:10px 8px;text-align:right;">Total</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <p style="text-align:right;margin:4px 0;">Subtotal: ₹${Number(order.subtotal_inr).toFixed(2)}</p>
      ${
        Number(order.discount_inr) > 0
          ? `<p style="text-align:right;margin:4px 0;color:#1A7F4B;">Discount (${safeCouponCode}): -₹${Number(order.discount_inr).toFixed(2)}</p>`
          : ""
      }
      <p style="text-align:right;margin:4px 0;">Shipping: ${Number(order.shipping_inr) === 0 ? "FREE" : `₹${Number(order.shipping_inr).toFixed(2)}`}</p>
      <p style="text-align:right;font-size:18px;font-weight:bold;color:#143322;margin-top:8px;">Grand Total: ₹${Number(order.total_inr).toFixed(2)}</p>
      <div style="background:#FAF7F0;padding:14px 16px;border-radius:8px;margin-top:20px;">
        <strong>Delivery Address:</strong><br/>
        ${safeAddress}, ${safeCity}, ${safeState} - ${safePostalCode}, ${safeCountry}<br/>
        Phone: ${safeCustomerPhone}
      </div>
    `
  );

  const customerResult = await sendMailSafe({
    to: order.customer_email,
    subject: `Order Confirmed #${order.order_number} | Kusthi Spice`,
    html,
  });

  if (process.env.ADMIN_NOTIFY_EMAIL) {
    await sendMailSafe({
      to: process.env.ADMIN_NOTIFY_EMAIL,
      subject: `[New Paid Order] #${order.order_number} · ₹${Number(order.total_inr).toFixed(2)}`,
      html: wrapEmailLayout(
        `New Order #${safeOrderNumber}`,
        `<p><strong>Customer:</strong> ${safeCustomerName} (${safeCustomerEmail}, ${safeCustomerPhone})</p>
         <p><strong>Total:</strong> ₹${Number(order.total_inr).toFixed(2)}</p>
         <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rowsHtml}</table>`
      ),
    });
  }

  return customerResult.sent;
}

export async function sendOrderStatusUpdateEmail(order: OrderRecord): Promise<void> {
  const safeOrderNumber = escapeHtml(String(order.order_number || ""));
  const safeCustomerName = escapeHtml(String(order.customer_name || ""));
  const safeStatus = escapeHtml(String(order.fulfillment_status || ""));
  const safeTracking = order.tracking_number
    ? escapeHtml(String(order.tracking_number))
    : "";

  const html = wrapEmailLayout(
    `Order #${safeOrderNumber} Status Update`,
    `
      <p>Hi ${safeCustomerName},</p>
      <p>Your Kusthi Spice order <strong>#${safeOrderNumber}</strong> is now <strong style="text-transform:uppercase;color:#143322;">${safeStatus}</strong>.</p>
      ${
        safeTracking
          ? `<p><strong>Tracking Number:</strong> ${safeTracking}</p>`
          : ""
      }
      <p>You can check your order anytime on our Track Order page using your order number and email.</p>
    `
  );
  await sendMailSafe({
    to: order.customer_email,
    subject: `Order #${order.order_number} is now ${order.fulfillment_status} | Kusthi Spice`,
    html,
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendContactNotificationEmails(payload: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<{ customerSent: boolean; adminSent: boolean; error?: string }> {
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safePhone = escapeHtml(payload.phone || "N/A");
  const safeSubject = escapeHtml(payload.subject);
  const safeMessage = escapeHtml(payload.message).replace(/\r?\n/g, "<br/>");

  const adminRecipient = process.env.ADMIN_NOTIFY_EMAIL || process.env.SMTP_USER;

  const [customerResult, adminResult] = await Promise.all([
    sendMailSafe({
      to: payload.email,
      subject: `We received your message: ${payload.subject} | Kusthi Spice`,
      html: wrapEmailLayout(
        `Thanks for Reaching Out, ${safeName}`,
        `<p>We have received your inquiry regarding <strong>${safeSubject}</strong>. Our spice care team will reply within 24 hours.</p>
         <blockquote style="background:#FAF7F0;padding:12px 16px;border-left:3px solid #D4A24C;margin:16px 0;">${safeMessage}</blockquote>`
      ),
    }),
    adminRecipient
      ? sendMailSafe({
          to: adminRecipient,
          replyTo: payload.email,
          subject: `[Contact Inquiry] ${payload.subject} - ${payload.name}`,
          html: wrapEmailLayout(
            `New Contact Inquiry`,
            `<p><strong>From:</strong> ${safeName} (${safeEmail})</p>
             <p><strong>Phone:</strong> ${safePhone}</p>
             <p><strong>Subject:</strong> ${safeSubject}</p>
             <div style="background:#FAF7F0;padding:12px 16px;border-left:3px solid #D4A24C;margin:16px 0;">${safeMessage}</div>`
          ),
        })
      : Promise.resolve<{ sent: boolean; skipped?: boolean; error?: string }>({ sent: false }),
  ]);

  return {
    customerSent: customerResult.sent,
    adminSent: adminResult.sent,
    error: adminResult.error || customerResult.error,
  };
}

export async function sendNewsletterWelcomeEmail(
  email: string,
  name?: string | null
): Promise<void> {
  const safeName = name ? escapeHtml(String(name)) : "";
  await sendMailSafe({
    to: email,
    subject: `Welcome to Kusthi Spice · Enjoy 10% Off with KUSTHI10`,
    html: wrapEmailLayout(
      `Welcome to the Kusthi Spice Kitchen${safeName ? `, ${safeName}` : ""}!`,
      `<p>Thank you for joining our inner circle of spice lovers, home chefs, and purity seekers.</p>
       <p>Use code <strong style="background:#143322;color:#D4A24C;padding:4px 10px;border-radius:6px;letter-spacing:1px;">KUSTHI10</strong> at checkout for <strong>10% off</strong> your first order above ₹299.</p>
       <p>Expect seasonal single-origin harvest alerts, traditional akhada wellness recipes, and chef tips—never spam.</p>`
    ),
  });
}

export async function sendCustomerOtpEmail(
  email: string,
  code: string
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  return sendMailSafe({
    to: email,
    subject: `${code} is your Kusthi Spice sign-in code`,
    html: wrapEmailLayout(
      `Your Sign-In Verification Code`,
      `<p>Enter this 6-digit code to sign in to your Kusthi Spice account and view your orders:</p>
       <div style="margin:24px 0;text-align:center;">
         <span style="display:inline-block;padding:14px 28px;font-size:28px;font-weight:bold;letter-spacing:8px;background:#F7F7F7;border:1px solid #E5E5E5;border-radius:10px;color:#111111;">${code}</span>
       </div>
       <p style="font-size:13px;color:#666666;">This code expires in 10 minutes. If you did not request this code, you can safely ignore this email.</p>`
    ),
  });
}
