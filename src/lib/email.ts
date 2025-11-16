import nodemailer from "nodemailer";
import sgMail from "@sendgrid/mail";

interface EmailData {
  from?: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  attachments?: { filename: string; path: string }[];
}

/**
 * Sends an email using SendGrid (preferred for Vercel) or GoDaddy SMTP (fallback)
 * @param emailData - The email data (from, to, subject, text, html)
 * @returns Promise that resolves when the email is sent
 * @throws Error if the email fails to send
 */
export async function sendEmail(emailData: EmailData): Promise<void> {
  const fromEmail = emailData.from || process.env.GODADDY_EMAIL || "info@anixai.io";
  
  // Try SendGrid first (more reliable on Vercel/serverless) - only if properly configured
  const sendgridKey = process.env.SENDGRID_API_KEY;
  if (sendgridKey && sendgridKey.startsWith('SG.') && sendgridKey.length > 20) {
    try {
      sgMail.setApiKey(sendgridKey);
      
      const msg = {
        to: emailData.to,
        from: fromEmail,
        subject: emailData.subject,
        text: emailData.text,
        html: emailData.html || emailData.text,
      };

      await sgMail.send(msg);
      console.log("✅ Email sent successfully via SendGrid to", emailData.to);
      return;
    } catch (error: any) {
      const errorCode = error?.code || error?.response?.status;
      const errorMsg = error?.message || 'Unknown error';
      console.warn(`⚠️ SendGrid failed (${errorCode}): ${errorMsg}. Falling back to SMTP...`);
      // Continue to SMTP fallback
    }
  } else if (sendgridKey) {
    console.log("sendgridKey ", sendgridKey)
    console.warn("⚠️ Invalid SendGrid API key format. Using SMTP instead.");
  }

  // Fallback to GoDaddy SMTP
  const transporter = nodemailer.createTransport({
    host: "smtpout.secureserver.net", // GoDaddy SMTP server
    port: 587, // Use port 587 for TLS (more reliable on Vercel)
    secure: false, // Use STARTTLS
    auth: {
      user: process.env.GODADDY_EMAIL || "info@anixai.io", // Your GoDaddy email address
      pass: process.env.GODADDY_EMAIL_PASSWORD || "", // Your GoDaddy email password
    },
    tls: {
      rejectUnauthorized: false, // Accept self-signed certificates
      ciphers: 'SSLv3' // Enable older SSL/TLS versions if needed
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

  try {
    await transporter.sendMail(msg);
    console.log("✅ Email sent successfully via SMTP to", emailData.to);
  } catch (error) {
    console.error("❌ Error sending email via SMTP:", error);
    throw new Error(
      "Failed to send email: " + (error instanceof Error ? error.message : String(error))
    );
  }
}