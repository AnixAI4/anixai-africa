import nodemailer from "nodemailer";
import { Resend } from "resend";
import * as fs from "fs";

interface EmailData {
  from?: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: { filename: string; path: string }[];
}

/**
 * Sends an email using Resend (free, Vercel-friendly) or GoDaddy SMTP (fallback)
 * @param emailData - The email data (from, to, subject, text, html)
 * @returns Promise that resolves when the email is sent
 * @throws Error if the email fails to send
 */
export async function sendEmail(emailData: EmailData): Promise<void> {
  const fromEmail =
    emailData.from || process.env.GODADDY_EMAIL || "info@anixaiafrica.com";

  // Try Resend first (free 100 emails/day, perfect for Vercel)
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && resendKey.startsWith("re_")) {
    try {
      const resend = new Resend(resendKey);

      // Convert file attachments to base64 for Resend
      const resendAttachments = emailData.attachments?.map((attachment) => {
        try {
          const fileContent = fs.readFileSync(attachment.path);
          console.log(`📎 Successfully read attachment: ${attachment.filename}`);
          return {
            filename: attachment.filename,
            content: fileContent,
          };
        } catch (error) {
          console.error(`❌ Failed to read attachment ${attachment.filename}:`, error);
          throw new Error(`Failed to read attachment: ${attachment.filename}`);
        }
      }) || [];

      const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.html || emailData.text,
        text: emailData.text,
        attachments: resendAttachments,
      });

      if (error) {
        throw new Error(error.message);
      }

      console.log("✅ Email sent successfully via Resend to", emailData.to);
      return;
    } catch (error: any) {
      const errorMsg = error?.message || "Unknown error";
      console.warn(`⚠️ Resend failed: ${errorMsg}. Falling back to SMTP...`);
      // Continue to SMTP fallback
    }
  }

  // Fallback to GoDaddy SMTP
  const transporter = nodemailer.createTransport({
    host: "smtpout.secureserver.net", // GoDaddy SMTP server
    port: 587, // Use port 587 for TLS (more reliable on Vercel)
    secure: false, // Use STARTTLS
    auth: {
      user: process.env.GODADDY_EMAIL || "info@anixaiafrica.com", // Your GoDaddy email address
      pass: process.env.GODADDY_EMAIL_PASSWORD || "", // Your GoDaddy email password
    },
    tls: {
      rejectUnauthorized: false, // Accept self-signed certificates
      ciphers: "SSLv3", // Enable older SSL/TLS versions if needed
    },
    connectionTimeout: 10000, // 10 seconds connection timeout
    greetingTimeout: 10000, // 10 seconds greeting timeout
    socketTimeout: 15000, // 15 seconds socket timeout
    debug: false, // Set to true for debugging
    logger: false, // Set to true for logging
  });

  const msg = {
    from: fromEmail,
    to: emailData.to,
    subject: emailData.subject,
    text: emailData.text,
    html: emailData.html,
    attachments: emailData.attachments,
  };

  console.log("message ", msg);

  try {
    await transporter.sendMail(msg);
    console.log("✅ Email sent successfully via SMTP to", emailData.to);
  } catch (error) {
    console.error("❌ Error sending email via SMTP:", error);
    throw new Error(
      "Failed to send email: " +
        (error instanceof Error ? error.message : String(error))
    );
  }
}
