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
  const logoUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/images/anixlogo.png`;
  
  // Segment color scheme
  const segmentColors = {
    RED: { primary: '#EF4444', secondary: '#FEE2E2', accent: '#DC2626' },
    AMBER: { primary: '#F59E0B', secondary: '#FEF3C7', accent: '#D97706' },
    GREEN: { primary: '#10B981', secondary: '#D1FAE5', accent: '#059669' }
  };
  const colors = segmentColors[submission.segment];

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your AI Readiness Assessment Results</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      </style>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh;">
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px;">
        <tr>
          <td align="center">
            <!-- Main Container -->
            <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
              
              <!-- Logo Header -->
              <tr>
                <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #1e293b 0%, #334155 100%);">
                  // <img src="${logoUrl}" alt="Anix AI" style="height: 50px; width: auto; margin-bottom: 20px;" />
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">Your AI Readiness Results</h1>
                  <p style="color: #cbd5e1; font-size: 14px; margin: 10px 0 0;">Personalized insights for ${submission.company}</p>
                </td>
              </tr>

              <!-- Score Badge -->
              <tr>
                <td style="padding: 0; text-align: center; transform: translateY(-30px);">
                  <div style="display: inline-block; background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.accent} 100%); padding: 25px 40px; border-radius: 50px; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
                    <p style="color: #ffffff; font-size: 16px; margin: 0; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">${submission.segment} Segment</p>
                    <p style="color: #ffffff; font-size: 42px; margin: 10px 0 0; font-weight: 700; line-height: 1;">${submission.scorePercentage}%</p>
                    <p style="color: rgba(255,255,255,0.9); font-size: 14px; margin: 5px 0 0;">${submission.totalScore}/50 Points</p>
                  </div>
                </td>
              </tr>

              <!-- Content -->
              <tr>
                <td style="padding: 0 40px 40px;">
                  <p style="color: #1e293b; font-size: 18px; line-height: 1.6; margin: 0 0 20px; font-weight: 500;">Hi ${submission.firstName},</p>
                  
                  <p style="color: #475569; font-size: 16px; line-height: 1.7; margin: 0 0 25px;">
                    Thank you for completing the <strong>AI & GenAI Readiness Assessment</strong>. We've analyzed your responses and prepared a comprehensive report tailored to your organization.
                  </p>
                  
                  <!-- Key Finding Box -->
                  <div style="background: linear-gradient(135deg, ${colors.secondary} 0%, ${colors.secondary} 100%); border-left: 4px solid ${colors.primary}; padding: 25px; border-radius: 12px; margin: 30px 0;">
                    <h2 style="color: ${colors.accent}; font-size: 20px; margin: 0 0 15px; font-weight: 700;">📊 ${segmentContent.headline}</h2>
                    <p style="color: #1e293b; font-size: 15px; line-height: 1.7; margin: 0;">${segmentContent.message}</p>
                  </div>

                  <!-- Main Message -->
                  <div style="background: #f8fafc; padding: 25px; border-radius: 12px; margin: 25px 0;">
                    <p style="color: #334155; font-size: 15px; line-height: 1.7; margin: 0;">
                      ${segmentContent.emailBody}
                    </p>
                  </div>

                  <!-- CTA Button -->
                  <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 35px auto; text-align: center;" width="100%">
                    <tr>
                      <td align="center">
                        <a href="${resultsUrl}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 50px; box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4); transition: transform 0.2s;">
                          📈 View Full Assessment Report
                        </a>
                      </td>
                    </tr>
                  </table>

                  <!-- Next Steps -->
                  <div style="background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
                    <h3 style="color: #5b21b6; font-size: 18px; margin: 0 0 15px; font-weight: 600;">🚀 Next Steps</h3>
                    <p style="color: #6b21a8; font-size: 15px; line-height: 1.7; margin: 0;">
                      ${segmentContent.cta}
                    </p>
                  </div>

                  <!-- Social Proof / Trust Badge -->
                  <div style="text-align: center; padding: 20px 0; border-top: 2px solid #f1f5f9; margin-top: 30px;">
                    <p style="color: #64748b; font-size: 13px; margin: 0 0 10px;">Trusted by leading organizations worldwide</p>
                    <p style="color: #94a3b8; font-size: 12px; margin: 0;">⭐ AI Strategy & Implementation Experts</p>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding: 30px 40px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); text-align: center;">
                  <img src="${logoUrl}" alt="Anix AI" style="height: 35px; width: auto; margin-bottom: 15px; opacity: 0.9;" />
                  <p style="color: #cbd5e1; font-size: 14px; margin: 0 0 10px; font-weight: 500;">Anix AI - Your AI Transformation Partner</p>
                  <p style="color: #94a3b8; font-size: 13px; margin: 0 0 15px;">
                    <a href="mailto:info@anixaiafrica.com" style="color: #60a5fa; text-decoration: none; margin: 0 10px;">✉️ info@anixaiafrica.com</a> | 
                    <a href="https://anixaiafrica.com" style="color: #60a5fa; text-decoration: none; margin: 0 10px;">🌐 anixaiafrica.com</a>
                  </p>
                  <p style="color: #64748b; font-size: 12px; margin: 15px 0 0;">© 2025 Anix AI. All rights reserved.</p>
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
  const logoUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/images/anixlogo.png`;
  
  // Different color schemes for each email type
  const emailColors = [
    { primary: '#8b5cf6', secondary: '#f3e8ff', gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' }, // Day 2 - Purple
    { primary: '#06b6d4', secondary: '#cffafe', gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' }, // Day 5 - Cyan
    { primary: '#f59e0b', secondary: '#fef3c7', gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }, // Day 10 - Amber
    { primary: '#10b981', secondary: '#d1fae5', gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }  // Day 14 - Green
  ];
  const colors = emailColors[emailStep - 1];

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${emailContent.subject}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      </style>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: ${colors.gradient};">
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background: ${colors.gradient}; padding: 40px 20px;">
        <tr>
          <td align="center">
            <!-- Main Container -->
            <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
              
              <!-- Logo & Header -->
              <tr>
                <td style="padding: 40px 40px 30px; text-align: center; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);">
                  // <img src="${logoUrl}" alt="Anix AI" style="height: 45px; width: auto; margin-bottom: 20px;" />
                  <div style="display: inline-block; background: ${colors.gradient}; padding: 8px 20px; border-radius: 50px; margin-bottom: 15px;">
                    <p style="color: #ffffff; font-size: 12px; margin: 0; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px;">Day ${[2, 5, 10, 14][emailStep - 1]} Follow-Up</p>
                  </div>
                  <h1 style="color: #ffffff; margin: 10px 0 0; font-size: 26px; font-weight: 700; line-height: 1.3; letter-spacing: -0.5px;">${emailContent.subject}</h1>
                </td>
              </tr>

              <!-- Hero Image/Icon Section -->
              <tr>
                <td style="padding: 0; background: ${colors.secondary}; text-align: center;">
                  <div style="padding: 40px 20px; font-size: 60px;">
                    ${['🎯', '📈', '⚠️', '🤝'][emailStep - 1]}
                  </div>
                </td>
              </tr>

              <!-- Main Content -->
              <tr>
                <td style="padding: 40px;">
                  <p style="color: #1e293b; font-size: 18px; line-height: 1.6; margin: 0 0 20px; font-weight: 500;">Hi ${submission.firstName},</p>
                  
                  ${emailContent.body}

                  <!-- CTA Button -->
                  <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 35px auto;" width="100%">
                    <tr>
                      <td align="center">
                        <a href="${emailContent.ctaLink}" style="display: inline-block; padding: 18px 45px; background: ${colors.gradient}; color: #ffffff; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 50px; box-shadow: 0 10px 25px ${colors.primary}40; transition: transform 0.2s;">
                          ${emailContent.ctaText} →
                        </a>
                      </td>
                    </tr>
                  </table>

                  <!-- Additional Info Box -->
                  <div style="background: ${colors.secondary}; border-left: 4px solid ${colors.primary}; padding: 20px 25px; border-radius: 8px; margin: 30px 0;">
                    <p style="color: #1e293b; font-size: 14px; line-height: 1.7; margin: 0;">
                      <strong style="color: ${colors.primary};">💡 Remember:</strong> Your AI readiness score was <strong>${submission.scorePercentage}%</strong> (${submission.segment} Segment). 
                      <a href="${resultsUrl}" style="color: ${colors.primary}; text-decoration: none; font-weight: 600;">View your full assessment →</a>
                    </p>
                  </div>

                  <!-- Signature -->
                  <div style="margin-top: 40px; padding-top: 30px; border-top: 2px solid #f1f5f9;">
                    <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 10px;">
                      Best regards,<br/>
                      <strong style="color: #1e293b;">The Anix AI Team</strong>
                    </p>
                    <p style="color: #94a3b8; font-size: 13px; margin: 0;">
                      Empowering organizations with AI & GenAI excellence
                    </p>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding: 30px 40px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); text-align: center;">
                  <img src="${logoUrl}" alt="Anix AI" style="height: 30px; width: auto; margin-bottom: 15px; opacity: 0.9;" />
                  <p style="color: #94a3b8; font-size: 13px; margin: 0 0 12px;">
                    <a href="mailto:info@anixaiafrica.com" style="color: #60a5fa; text-decoration: none; margin: 0 8px;">✉️ info@anixaiafrica.com</a> | 
                    <a href="https://anixaiafrica.com" style="color: #60a5fa; text-decoration: none; margin: 0 8px;">🌐 anixaiafrica.com</a>
                  </p>
                  <p style="color: #64748b; font-size: 12px; margin: 0;">© 2025 Anix AI. All rights reserved.</p>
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
      subject: "How Gainova Transformed Their AI Readiness",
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

