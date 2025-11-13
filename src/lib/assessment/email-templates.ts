import { sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import type { Segment } from "@/types/assessment";

interface AssessmentSubmission {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  totalScore: number;
  scorePercentage: number;
  segment: Segment;
}

/**
 * Send welcome email with assessment results
 */
export async function sendAssessmentWelcomeEmail(
  submission: AssessmentSubmission
): Promise<void> {
  const segmentContent = getSegmentEmailContent(submission.segment);
  const resultsUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/ai-readiness-assessment/results?id=${submission.id}`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your AI Readiness Assessment Results</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f4f4f4; padding: 20px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <tr>
                <td style="padding: 20px; background-color: #1a73e8; border-top-left-radius: 8px; border-top-right-radius: 8px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Your AI Readiness Assessment Results</h1>
                </td>
              </tr>
              <tr>
                <td style="padding: 30px;">
                  <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">Dear ${submission.firstName},</p>
                  <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
                    Thank you for completing the AI & GenAI Readiness Assessment. Your results are ready!
                  </p>
                  
                  <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h2 style="color: #333333; font-size: 20px; margin: 0 0 10px;">${segmentContent.headline}</h2>
                    <p style="color: #666666; font-size: 14px; margin: 0 0 10px;">Your Score: ${submission.totalScore}/50 (${submission.scorePercentage}%)</p>
                    <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 10px 0 0;">${segmentContent.message}</p>
                  </div>

                  <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 20px 0;">
                    ${segmentContent.emailBody}
                  </p>

                  <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 30px 0;">
                    <tr>
                      <td style="border-radius: 4px; background-color: #1a73e8;">
                        <a href="${resultsUrl}" style="display: inline-block; padding: 12px 24px; color: #ffffff; font-size: 16px; text-decoration: none; border-radius: 4px;">View Full Results</a>
                      </td>
                    </tr>
                  </table>

                  <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 20px 0;">
                    ${segmentContent.cta}
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 20px; background-color: #f8f9fa; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; text-align: center;">
                  <p style="color: #666666; font-size: 14px; margin: 0;">© 2025 Anix AI. All rights reserved.</p>
                  <p style="color: #666666; font-size: 14px; margin: 5px 0;"><a href="mailto:info@anixai.io" style="color: #1a73e8; text-decoration: none;">info@anixai.io</a> | <a href="https://anixai.io" style="color: #1a73e8; text-decoration: none;">anixai.io</a></p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
Dear ${submission.firstName},

Thank you for completing the AI & GenAI Readiness Assessment. Your results are ready!

${segmentContent.headline}
Your Score: ${submission.totalScore}/50 (${submission.scorePercentage}%)

${segmentContent.message}

${segmentContent.emailBody}

View your full results: ${resultsUrl}

${segmentContent.cta}

Best regards,
The Anix AI Team
  `;

  await sendEmail({
    to: submission.email,
    subject: `Your AI Readiness Assessment Results - ${submission.segment} Segment`,
    text,
    html,
  });
}

/**
 * Send follow-up email (Day 2, 5, 10, or 14)
 */
export async function sendFollowUpEmail(
  submission: AssessmentSubmission,
  emailStep: number
): Promise<void> {
  const emailContent = getFollowUpEmailContent(submission.segment, emailStep);
  const resultsUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/ai-readiness-assessment/results?id=${submission.id}`;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${emailContent.subject}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f4f4f4; padding: 20px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <tr>
                <td style="padding: 30px;">
                  <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">Dear ${submission.firstName},</p>
                  ${emailContent.body}
                  <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 30px 0;">
                    <tr>
                      <td style="border-radius: 4px; background-color: #1a73e8;">
                        <a href="${emailContent.ctaLink}" style="display: inline-block; padding: 12px 24px; color: #ffffff; font-size: 16px; text-decoration: none; border-radius: 4px;">${emailContent.ctaText}</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="padding: 20px; background-color: #f8f9fa; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; text-align: center;">
                  <p style="color: #666666; font-size: 14px; margin: 0;">© 2025 Anix AI. All rights reserved.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  await sendEmail({
    to: submission.email,
    subject: emailContent.subject,
    text: emailContent.textBody,
    html,
  });

  // Update last email sent timestamp
  await prisma.assessmentSubmission.update({
    where: { id: submission.id },
    data: {
      lastEmailSentAt: new Date(),
      emailSequenceStep: emailStep,
    },
  });
}

function getSegmentEmailContent(segment: Segment) {
  switch (segment) {
    case "RED":
      return {
        headline: "Your AI Readiness Score: RED",
        message:
          "Your assessment reveals weak foundations in AI & GenAI strategy, data infrastructure, and organizational readiness.",
        emailBody:
          "Without immediate action, you risk falling behind competitors who are already leveraging AI for competitive advantage. The good news is that with the right strategy and support, you can build a strong foundation quickly.",
        cta:
          "I'd like to invite you to a complimentary AI Readiness Strategy Call where we can discuss your specific situation and create a roadmap for the next 90 days.",
      };
    case "AMBER":
      return {
        headline: "Your AI Readiness Score: AMBER",
        message:
          "You've made good progress with AI & GenAI initiatives, but there's a lack of cohesion across your organization.",
        emailBody:
          "Fragmented efforts without proper governance and alignment are limiting your ability to scale and realize full value. Consolidating your AI portfolio under a unified strategy can unlock significant value.",
        cta:
          "I'd like to invite you to schedule an AI Portfolio & Roadmap Review where we can help you consolidate and scale your AI initiatives.",
      };
    case "GREEN":
      return {
        headline: "Your AI Readiness Score: GREEN",
        message:
          "You have solid foundations in place for AI & GenAI success. Your organization demonstrates strong strategy, infrastructure, and governance.",
        emailBody:
          "The next step is to unlock untapped potential and accelerate impact across more use cases and business functions. Multi-agent AI and advanced automation could unlock significant value.",
        cta:
          "I'd like to invite you to apply for a CXO AI Strategy & Architecture Session where we can explore advanced opportunities for your organization.",
      };
  }
}

function getFollowUpEmailContent(segment: Segment, step: number) {
  // Day 2: "What AI leaders do differently"
  if (step === 1) {
    return {
      subject: "What AI Leaders Do Differently",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Based on your ${segment} readiness score, I wanted to share what we've observed about organizations that successfully scale AI & GenAI.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Top-performing AI organizations share three common traits:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>They have a clear, board-aligned AI strategy with measurable outcomes</li>
          <li>They invest in both technology AND people (skills, governance, change management)</li>
          <li>They start with quick wins but think long-term about platform and scale</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Would you like to discuss how these principles apply to your organization?
        </p>
      `,
      textBody: `Based on your ${segment} readiness score, I wanted to share what we've observed about organizations that successfully scale AI & GenAI. Top-performing AI organizations share three common traits: 1) Clear, board-aligned AI strategy, 2) Investment in both technology AND people, 3) Quick wins with long-term platform thinking. Would you like to discuss how these apply to your organization?`,
      ctaText: "Schedule a Call",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=assessment-followup`,
    };
  }

  // Day 5: Case study story
  if (step === 2) {
    return {
      subject: "How [Company] Transformed Their AI Readiness",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          A client of ours started with a ${segment} readiness score similar to yours. Within 90 days, they:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>Developed a clear AI strategy aligned with business goals</li>
          <li>Identified and prioritized 5 high-impact use cases</li>
          <li>Built a Center of Excellence with standardized processes</li>
          <li>Launched their first production AI solution</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          The key was having the right partner to guide them through the process. Would you like to learn more about their journey?
        </p>
      `,
      textBody: `A client started with a ${segment} readiness score similar to yours. Within 90 days, they developed a clear AI strategy, identified 5 high-impact use cases, built a Center of Excellence, and launched their first production AI solution. The key was having the right partner. Would you like to learn more?`,
      ctaText: "Learn More",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=assessment-case-study`,
    };
  }

  // Day 10: Urgency + warning signs
  if (step === 3) {
    return {
      subject: "The Cost of Waiting on AI",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          While you're considering your next steps, your competitors are moving forward. Here are warning signs that it's time to act:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>Competitors are launching AI-powered products or services</li>
          <li>Your team is asking for AI tools but you don't have a strategy</li>
          <li>You're seeing AI opportunities but lack the skills to execute</li>
          <li>Previous AI initiatives stalled or failed</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          The longer you wait, the harder it becomes to catch up. Let's discuss how to get started.
        </p>
      `,
      textBody: `While you're considering next steps, competitors are moving forward. Warning signs: competitors launching AI products, team asking for AI tools without strategy, seeing opportunities but lacking skills, previous initiatives stalled. The longer you wait, the harder it becomes. Let's discuss how to get started.`,
      ctaText: "Get Started",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=assessment-urgency`,
    };
  }

  // Day 14: Soft close + long-term nurture
  if (step === 4) {
    return {
      subject: "Staying Connected on Your AI Journey",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          I know you're busy, and I respect that timing is everything when it comes to strategic initiatives.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Whether you're ready to move forward now or in the future, I'd like to stay connected. I'll send you occasional insights about AI & GenAI trends, case studies, and best practices that might be relevant to your organization.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          In the meantime, if you have any questions or want to discuss your AI readiness assessment results, I'm here to help.
        </p>
      `,
      textBody: `I know timing is everything. Whether you're ready now or in the future, I'd like to stay connected. I'll send occasional AI insights and case studies. If you have questions about your assessment results, I'm here to help.`,
      ctaText: "Stay Connected",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=assessment-nurture`,
    };
  }

  // Default fallback
  return {
    subject: "AI Readiness Follow-up",
    body: `<p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">Thank you for your interest in AI readiness. We're here to help when you're ready.</p>`,
    textBody: "Thank you for your interest. We're here to help when you're ready.",
    ctaText: "Contact Us",
    ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us`,
  };
}

