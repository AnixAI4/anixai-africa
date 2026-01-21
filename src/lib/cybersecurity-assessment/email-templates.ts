import { sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import type { CyberSegment } from "@/types/cybersecurity-assessment";

interface CybersecurityAssessmentSubmission {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  totalScore: number;
  scorePercentage: number;
  segment: CyberSegment;
}

/**
 * Send welcome email with cybersecurity assessment results
 */
export async function sendCybersecurityWelcomeEmail(
  submission: CybersecurityAssessmentSubmission
): Promise<void> {
  const segmentContent = getCyberSegmentEmailContent(submission.segment);
  const resultsUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/ai-cybersecurity-assessment/results?id=${submission.id}`;
  const logoUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/images/anixlogo.png`;
  
  // Segment color scheme
  const segmentColors = {
    RED: { primary: '#DC2626', secondary: '#FEE2E2', accent: '#B91C1C' },
    AMBER: { primary: '#F59E0B', secondary: '#FEF3C7', accent: '#D97706' },
    GREEN: { primary: '#059669', secondary: '#D1FAE5', accent: '#047857' }
  };
  const colors = segmentColors[submission.segment];

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your AI-Cybersecurity Readiness Assessment Results</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      </style>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); min-height: 100vh;">
      <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 40px 20px;">
        <tr>
          <td align="center">
            <!-- Main Container -->
            <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.4);">
              
              <!-- Logo Header -->
              <tr>
                <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);">
                  <img src="${logoUrl}" alt="Anix AI" style="height: 50px; width: auto; margin-bottom: 20px;" />
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">🔒 Your AI-Cybersecurity Results</h1>
                  <p style="color: #cbd5e1; font-size: 14px; margin: 10px 0 0;">Security Assessment for ${submission.company}</p>
                </td>
              </tr>

              <!-- Score Badge -->
              <tr>
                <td style="padding: 0; text-align: center; transform: translateY(-30px);">
                  <div style="display: inline-block; background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.accent} 100%); padding: 25px 40px; border-radius: 50px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
                    <p style="color: #ffffff; font-size: 16px; margin: 0; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">${submission.segment} Segment</p>
                    <p style="color: #ffffff; font-size: 42px; margin: 10px 0 0; font-weight: 700; line-height: 1;">${submission.scorePercentage}%</p>
                    <p style="color: rgba(255,255,255,0.9); font-size: 14px; margin: 5px 0 0;">${submission.totalScore}/60 Points</p>
                  </div>
                </td>
              </tr>

              <!-- Content -->
              <tr>
                <td style="padding: 0 40px 40px;">
                  <p style="color: #1e293b; font-size: 18px; line-height: 1.6; margin: 0 0 20px; font-weight: 500;">Hi ${submission.firstName},</p>
                  
                  <p style="color: #475569; font-size: 16px; line-height: 1.7; margin: 0 0 25px;">
                    Thank you for completing the <strong>AI-Cybersecurity Readiness Assessment</strong>. We've analyzed your organization's security posture for AI and LLM workloads and prepared a comprehensive report.
                  </p>
                  
                  <!-- Key Finding Box -->
                  <div style="background: linear-gradient(135deg, ${colors.secondary} 0%, ${colors.secondary} 100%); border-left: 4px solid ${colors.primary}; padding: 25px; border-radius: 12px; margin: 30px 0;">
                    <h2 style="color: ${colors.accent}; font-size: 20px; margin: 0 0 15px; font-weight: 700;">🛡️ ${segmentContent.headline}</h2>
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
                        <a href="${resultsUrl}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 50px; box-shadow: 0 10px 25px rgba(220, 38, 38, 0.4); transition: transform 0.2s;">
                          🔒 View Full Security Assessment
                        </a>
                      </td>
                    </tr>
                  </table>

                  <!-- Next Steps -->
                  <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
                    <h3 style="color: #92400e; font-size: 18px; margin: 0 0 15px; font-weight: 600;">⚡ Next Steps</h3>
                    <p style="color: #b45309; font-size: 15px; line-height: 1.7; margin: 0;">
                      ${segmentContent.cta}
                    </p>
                  </div>

                  <!-- Security Badge -->
                  <div style="text-align: center; padding: 20px 0; border-top: 2px solid #f1f5f9; margin-top: 30px;">
                    <p style="color: #64748b; font-size: 13px; margin: 0 0 10px;">🔐 Securing AI & LLM Workloads for Leading Organizations</p>
                    <p style="color: #94a3b8; font-size: 12px; margin: 0;">⭐ AI Security & Compliance Experts</p>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding: 30px 40px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); text-align: center;">
                  <img src="${logoUrl}" alt="Anix AI" style="height: 35px; width: auto; margin-bottom: 15px; opacity: 0.9;" />
                  <p style="color: #cbd5e1; font-size: 14px; margin: 0 0 10px; font-weight: 500;">Anix AI - Your AI Security Partner</p>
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

Thank you for completing the AI-Cybersecurity Readiness Assessment. Your results are ready!

${segmentContent.headline}
Your Score: ${submission.totalScore}/60 (${submission.scorePercentage}%)

${segmentContent.message}

${segmentContent.emailBody}

View your full results: ${resultsUrl}

${segmentContent.cta}

Best regards,
The Anix AI Team
  `;

  await sendEmail({
    to: submission.email,
    subject: `Your AI-Cybersecurity Assessment Results - ${submission.segment} Segment`,
    text,
    html,
  });
}

/**
 * Send follow-up email (Day 2, 5, 10, or 14)
 */
export async function sendCybersecurityFollowUpEmail(
  submission: CybersecurityAssessmentSubmission,
  emailStep: number
): Promise<void> {
  const emailContent = getCyberFollowUpEmailContent(submission.segment, emailStep);
  const resultsUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/ai-cybersecurity-assessment/results?id=${submission.id}`;
  const logoUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/images/anixlogo.png`;
  
  // Different color schemes for each email type
  const emailColors = [
    { primary: '#dc2626', secondary: '#fee2e2', gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)' }, // Day 2 - Red
    { primary: '#ea580c', secondary: '#ffedd5', gradient: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)' }, // Day 5 - Orange
    { primary: '#ca8a04', secondary: '#fef9c3', gradient: 'linear-gradient(135deg, #ca8a04 0%, #a16207 100%)' }, // Day 10 - Yellow
    { primary: '#059669', secondary: '#d1fae5', gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)' }  // Day 14 - Green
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
                  <img src="${logoUrl}" alt="Anix AI" style="height: 45px; width: auto; margin-bottom: 20px;" />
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
                    ${['🔒', '🛡️', '⚠️', '🤝'][emailStep - 1]}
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
                      <strong style="color: ${colors.primary};">🔐 Remember:</strong> Your AI-Cybersecurity readiness score was <strong>${submission.scorePercentage}%</strong> (${submission.segment} Segment). 
                      <a href="${resultsUrl}" style="color: ${colors.primary}; text-decoration: none; font-weight: 600;">View your full assessment →</a>
                    </p>
                  </div>

                  <!-- Signature -->
                  <div style="margin-top: 40px; padding-top: 30px; border-top: 2px solid #f1f5f9;">
                    <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 10px;">
                      Best regards,<br/>
                      <strong style="color: #1e293b;">The Anix AI Security Team</strong>
                    </p>
                    <p style="color: #94a3b8; font-size: 13px; margin: 0;">
                      Securing AI & LLM workloads for the future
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
  await prisma.cybersecurityAssessmentSubmission.update({
    where: { id: submission.id },
    data: {
      lastEmailSentAt: new Date(),
      emailSequenceStep: emailStep,
    },
  });
}

function getCyberSegmentEmailContent(segment: CyberSegment) {
  switch (segment) {
    case "RED":
      return {
        headline: "Critical Security Gaps Detected",
        message:
          "Your assessment reveals significant vulnerabilities in AI/LLM security infrastructure, access controls, and data protection measures.",
        emailBody:
          "Without immediate action, your organization faces elevated risk of data breaches, model poisoning, and compliance violations. AI and LLM systems require specialized security controls that traditional cybersecurity may not address. The good news is that with focused effort and expert guidance, you can establish robust security foundations quickly.",
        cta:
          "I'd like to invite you to a complimentary AI Security Strategy Call where we can discuss your specific vulnerabilities and create a 90-day security hardening roadmap.",
      };
    case "AMBER":
      return {
        headline: "Partial Security Coverage with Gaps",
        message:
          "You've implemented some AI security controls, but coverage is inconsistent and key areas remain vulnerable.",
        emailBody:
          "Fragmented security measures without comprehensive governance create blind spots that attackers can exploit. Your AI/LLM workloads need unified security architecture, consistent policy enforcement, and continuous monitoring. Consolidating your security posture can significantly reduce risk while enabling safer AI innovation.",
        cta:
          "I'd like to invite you to schedule an AI Security Architecture Review where we can help you consolidate controls and close critical gaps.",
      };
    case "GREEN":
      return {
        headline: "Strong Security Posture",
        message:
          "You have solid security foundations for AI/LLM workloads with strong infrastructure hardening, access controls, and governance.",
        emailBody:
          "Your organization demonstrates mature security practices. The next step is optimizing for emerging threats, advanced attack vectors, and evolving compliance requirements. Zero-trust architectures, advanced threat detection, and automated security testing can further strengthen your posture.",
        cta:
          "I'd like to invite you to apply for an Advanced AI Security Optimization Session where we can explore cutting-edge security capabilities for your organization.",
      };
  }
}

function getCyberFollowUpEmailContent(segment: CyberSegment, step: number) {
  // Day 2: "Critical AI Security Threats"
  if (step === 1) {
    return {
      subject: "The Top AI Security Threats You Need to Know",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Based on your ${segment} security readiness score, I wanted to share the most critical threats facing AI and LLM systems today.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Organizations with strong AI security practices address these five threat vectors:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li><strong>Prompt Injection & Jailbreaking:</strong> Attackers manipulating LLM behavior through crafted inputs</li>
          <li><strong>Data Poisoning:</strong> Compromising training data to corrupt model behavior</li>
          <li><strong>Model Theft & IP Leakage:</strong> Extracting proprietary models or sensitive training data</li>
          <li><strong>Insecure API Access:</strong> Weak authentication and authorization for AI services</li>
          <li><strong>Supply Chain Attacks:</strong> Compromised dependencies, libraries, or pre-trained models</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Would you like to discuss how these threats apply to your specific AI workloads?
        </p>
      `,
      textBody: `Based on your ${segment} security readiness score, I wanted to share the most critical threats facing AI and LLM systems: 1) Prompt Injection & Jailbreaking, 2) Data Poisoning, 3) Model Theft & IP Leakage, 4) Insecure API Access, 5) Supply Chain Attacks. Would you like to discuss how these apply to your AI workloads?`,
      ctaText: "Schedule Security Review",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=cyber-assessment-followup`,
    };
  }

  // Day 5: Case study
  if (step === 2) {
    return {
      subject: "How a Healthcare Provider Secured Their AI Systems",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          A healthcare client of ours started with a ${segment} security readiness score similar to yours. Within 90 days, they:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>Implemented zero-trust architecture for all AI/LLM API access</li>
          <li>Deployed automated prompt injection detection and filtering</li>
          <li>Established secure model training pipelines with data validation</li>
          <li>Achieved HIPAA compliance for AI-powered clinical decision support</li>
          <li>Reduced security incidents by 87% while accelerating AI deployment</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          The key was having expert guidance to navigate the unique security challenges of AI systems. Would you like to learn more about their security transformation?
        </p>
      `,
      textBody: `A healthcare client started with a ${segment} security readiness score similar to yours. Within 90 days, they implemented zero-trust architecture, deployed prompt injection detection, established secure training pipelines, achieved HIPAA compliance, and reduced incidents by 87%. Would you like to learn more?`,
      ctaText: "Read Case Study",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=cyber-case-study`,
    };
  }

  // Day 10: Urgency + warning signs
  if (step === 3) {
    return {
      subject: "The Cost of Delaying AI Security",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          While you're evaluating your security options, threat actors are actively targeting AI systems. Here are warning signs that it's time to act:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li><strong>Increasing AI adoption without security review:</strong> New LLM integrations deployed without threat modeling</li>
          <li><strong>Sensitive data in AI training:</strong> PII, PHI, or IP being used without proper controls</li>
          <li><strong>Public AI APIs without hardening:</strong> ChatGPT, Claude, or other LLMs accessed without security layers</li>
          <li><strong>Compliance pressure:</strong> Auditors asking about AI security controls you don't have</li>
          <li><strong>Previous security incidents:</strong> Data leaks, unauthorized access, or model manipulation</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          The average cost of an AI-related security breach is $4.5M and growing. The longer you wait, the greater your exposure. Let's discuss how to secure your AI systems now.
        </p>
      `,
      textBody: `While you're evaluating options, threat actors are targeting AI systems. Warning signs: AI adoption without security review, sensitive data in training, public APIs without hardening, compliance pressure, previous incidents. Average AI breach cost: $4.5M. Let's discuss securing your systems now.`,
      ctaText: "Secure Your AI Now",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=cyber-urgency`,
    };
  }

  // Day 14: Soft close + long-term nurture
  if (step === 4) {
    return {
      subject: "Staying Connected on Your AI Security Journey",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          I know securing AI systems is complex, and timing matters when it comes to strategic security initiatives.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Whether you're ready to move forward now or need more time, I'd like to stay connected. I'll send you occasional insights about:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>Emerging AI security threats and attack techniques</li>
          <li>Best practices for securing LLM applications</li>
          <li>Compliance updates (GDPR, HIPAA, SOC 2 for AI)</li>
          <li>Case studies from organizations like yours</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          In the meantime, if you have any questions about your AI-Cybersecurity assessment results or need guidance on specific security challenges, I'm here to help.
        </p>
      `,
      textBody: `I know securing AI is complex and timing matters. Whether you're ready now or need time, I'd like to stay connected. I'll send insights about emerging threats, LLM security best practices, compliance updates, and case studies. If you have questions about your assessment, I'm here to help.`,
      ctaText: "Stay Connected",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=cyber-nurture`,
    };
  }

  // Default fallback
  return {
    subject: "AI-Cybersecurity Follow-up",
    body: `<p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">Thank you for your interest in AI security. We're here to help when you're ready.</p>`,
    textBody: "Thank you for your interest. We're here to help when you're ready.",
    ctaText: "Contact Us",
    ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us`,
  };
}
