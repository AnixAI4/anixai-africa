import { sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import type { AutomationAnalysisResult } from "@/types/automation-opportunity";

interface AutomationAnalysisSubmission {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  analysis: AutomationAnalysisResult;
  createdAt: string;
}

/**
 * Send welcome email with automation analysis results
 */
export async function sendAutomationAnalysisWelcomeEmail(
  submission: AutomationAnalysisSubmission
): Promise<void> {
  const resultsUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/ai-automation-opportunity-finder/results?id=${submission.id}`;
  const logoUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/images/anixlogo.png`;
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your AI Automation Opportunity Analysis Results</title>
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
                  <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">Your Automation Analysis Results</h1>
                  <p style="color: #cbd5e1; font-size: 14px; margin: 10px 0 0;">AI-powered insights for ${submission.company}</p>
                </td>
              </tr>

              <!-- Results Summary Badge -->
              <tr>
                <td style="padding: 0; text-align: center; transform: translateY(-30px);">
                  <div style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 25px 40px; border-radius: 50px; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
                    <p style="color: #ffffff; font-size: 16px; margin: 0; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Analysis Complete</p>
                    <p style="color: #ffffff; font-size: 42px; margin: 10px 0 0; font-weight: 700; line-height: 1;">${submission.analysis.executiveSummary.totalOpportunities}</p>
                    <p style="color: rgba(255,255,255,0.9); font-size: 14px; margin: 5px 0 0;">Opportunities Identified</p>
                  </div>
                </td>
              </tr>

              <!-- Content -->
              <tr>
                <td style="padding: 0 40px 40px;">
                  <p style="color: #1e293b; font-size: 18px; line-height: 1.6; margin: 0 0 20px; font-weight: 500;">Hi ${submission.firstName},</p>
                  
                  <p style="color: #475569; font-size: 16px; line-height: 1.7; margin: 0 0 25px;">
                    Thank you for using our <strong>AI Automation Opportunity Finder</strong>. We've analyzed your business processes and identified significant opportunities for automation and efficiency improvements.
                  </p>
                  
                  <!-- Key Findings Box -->
                  <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border-left: 4px solid #10b981; padding: 25px; border-radius: 12px; margin: 30px 0;">
                    <h2 style="color: #059669; font-size: 20px; margin: 0 0 15px; font-weight: 700;">🎯 Key Findings</h2>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                      <div style="text-align: center; padding: 15px; background: rgba(255,255,255,0.7); border-radius: 8px;">
                        <div style="font-size: 24px; font-weight: 700; color: #059669;">${submission.analysis.executiveSummary.totalOpportunities}</div>
                        <div style="font-size: 12px; color: #065f46;">Total Opportunities</div>
                      </div>
                      <div style="text-align: center; padding: 15px; background: rgba(255,255,255,0.7); border-radius: 8px;">
                        <div style="font-size: 24px; font-weight: 700; color: #059669;">${submission.analysis.executiveSummary.highPriorityCount}</div>
                        <div style="font-size: 12px; color: #065f46;">High Priority</div>
                      </div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: rgba(255,255,255,0.7); border-radius: 8px;">
                      <div style="font-size: 28px; font-weight: 700; color: #059669;">${formatCurrency(submission.analysis.executiveSummary.estimatedAnnualSavings)}</div>
                      <div style="font-size: 12px; color: #065f46;">Estimated Annual Savings</div>
                    </div>
                  </div>

                  <!-- ROI Highlight -->
                  <div style="background: #f8fafc; padding: 25px; border-radius: 12px; margin: 25px 0;">
                    <h3 style="color: #334155; font-size: 18px; margin: 0 0 15px; font-weight: 600;">💰 ROI Projection</h3>
                    <p style="color: #334155; font-size: 15px; line-height: 1.7; margin: 0;">
                      Our analysis shows a potential <strong>${formatPercentage(submission.analysis.roiAnalysis.totalROIProjection)} total ROI</strong> 
                      with an expected payback period of <strong>${submission.analysis.roiAnalysis.scenarios.expected.paybackPeriod} months</strong>.
                    </p>
                  </div>

                  <!-- Recommended Starting Point -->
                  <div style="background: linear-gradient(135def, #ede9fe 0%, #ddd6fe 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
                    <h3 style="color: #5b21b6; font-size: 18px; margin: 0 0 15px; font-weight: 600;">🚀 Recommended Starting Point</h3>
                    <p style="color: #6b21a8; font-size: 15px; line-height: 1.7; margin: 0;">
                      ${submission.analysis.executiveSummary.recommendedStartingPoint}
                    </p>
                  </div>

                  <!-- CTA Button -->
                  <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 35px auto; text-align: center;" width="100%">
                    <tr>
                      <td align="center">
                        <a href="${resultsUrl}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; font-size: 16px; font-weight: 600; text-decoration: none; border-radius: 50px; box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4); transition: transform 0.2s;">
                          📊 View Complete Analysis Report
                        </a>
                      </td>
                    </tr>
                  </table>

                  <!-- Next Steps -->
                  <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 25px; border-radius: 12px; margin: 30px 0;">
                    <h3 style="color: #92400e; font-size: 18px; margin: 0 0 15px; font-weight: 600;">📋 Next Steps</h3>
                    <ul style="color: #a16207; font-size: 14px; line-height: 1.6; margin: 0; padding-left: 20px;">
                      ${submission.analysis.executiveSummary.nextSteps.map(step => `<li style="margin-bottom: 8px;">${step}</li>`).join('')}
                    </ul>
                  </div>

                  <!-- Social Proof / Trust Badge -->
                  <div style="text-align: center; padding: 20px 0; border-top: 2px solid #f1f5f9; margin-top: 30px;">
                    <p style="color: #64748b; font-size: 13px; margin: 0 0 10px;">Trusted by leading organizations for AI & automation strategy</p>
                    <p style="color: #94a3b8; font-size: 12px; margin: 0;">⭐ AI Strategy & Implementation Experts</p>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding: 30px 40px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); text-align: center;">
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

Thank you for using our AI Automation Opportunity Finder. Your analysis is complete!

Key Findings:
- Total Opportunities: ${submission.analysis.executiveSummary.totalOpportunities}
- High Priority Opportunities: ${submission.analysis.executiveSummary.highPriorityCount}
- Estimated Annual Savings: ${formatCurrency(submission.analysis.executiveSummary.estimatedAnnualSavings)}
- Total ROI Projection: ${formatPercentage(submission.analysis.roiAnalysis.totalROIProjection)}

Recommended Starting Point:
${submission.analysis.executiveSummary.recommendedStartingPoint}

Next Steps:
${submission.analysis.executiveSummary.nextSteps.map((step, index) => `${index + 1}. ${step}`).join('\n')}

View your complete analysis: ${resultsUrl}

Best regards,
The Anix AI Team
  `;

  await sendEmail({
    to: submission.email,
    subject: `Your AI Automation Analysis Results - ${submission.analysis.executiveSummary.totalOpportunities} Opportunities Identified`,
    text,
    html,
  });
}

/**
 * Send follow-up email for automation analysis
 */
export async function sendAutomationAnalysisFollowUpEmail(
  submission: AutomationAnalysisSubmission,
  emailStep: number
): Promise<void> {
  const emailContent = getAutomationFollowUpEmailContent(emailStep);
  const resultsUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/ai-automation-opportunity-finder/results?id=${submission.id}`;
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
                      <strong style="color: ${colors.primary};">💡 Remember:</strong> Your automation analysis identified <strong>${submission.analysis.executiveSummary.totalOpportunities} opportunities</strong> with potential savings of <strong>${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(submission.analysis.executiveSummary.estimatedAnnualSavings)}</strong> annually. 
                      <a href="${resultsUrl}" style="color: ${colors.primary}; text-decoration: none; font-weight: 600;">View your full analysis →</a>
                    </p>
                  </div>

                  <!-- Signature -->
                  <div style="margin-top: 40px; padding-top: 30px; border-top: 2px solid #f1f5f9;">
                    <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 10px;">
                      Best regards,<br/>
                      <strong style="color: #1e293b;">The Anix AI Team</strong>
                    </p>
                    <p style="color: #94a3b8; font-size: 13px; margin: 0;">
                      Empowering organizations with AI & automation excellence
                    </p>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="padding: 30px 40px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); text-align: center;">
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

  // Update last email sent timestamp in database
  await prisma.automationAnalysis.update({
    where: { id: submission.id },
    data: {
      // Note: We would need to add these fields to the schema
      // lastEmailSentAt: new Date(),
      // emailSequenceStep: emailStep,
    },
  });
}

/**
 * Send shared analysis email to specified recipients
 */
export async function sendSharedAutomationAnalysisEmail(
  submission: AutomationAnalysisSubmission,
  recipients: string[],
  message?: string
): Promise<void> {
  const resultsUrl = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/ai-automation-opportunity-finder/results?id=${submission.id}`;
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Shared: AI Automation Analysis for ${submission.company}</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600;">AI Automation Analysis</h1>
          <p style="color: rgba(255,255,255,0.9); font-size: 14px; margin: 10px 0 0;">Shared by ${submission.firstName} ${submission.lastName}</p>
        </div>

        <!-- Content -->
        <div style="padding: 30px;">
          ${message ? `
            <div style="background-color: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; margin-bottom: 25px; border-radius: 4px;">
              <p style="color: #0c4a6e; margin: 0; font-size: 14px;"><strong>Message:</strong></p>
              <p style="color: #0c4a6e; margin: 10px 0 0; font-size: 14px;">${message}</p>
            </div>
          ` : ''}

          <h2 style="color: #1e293b; font-size: 20px; margin: 0 0 20px;">Analysis Summary for ${submission.company}</h2>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 25px;">
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; text-align: center;">
              <div style="font-size: 28px; font-weight: 700; color: #059669; margin-bottom: 5px;">${submission.analysis.executiveSummary.totalOpportunities}</div>
              <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Total Opportunities</div>
            </div>
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; text-align: center;">
              <div style="font-size: 28px; font-weight: 700; color: #059669; margin-bottom: 5px;">${submission.analysis.executiveSummary.highPriorityCount}</div>
              <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">High Priority</div>
            </div>
          </div>

          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 25px;">
            <div style="font-size: 32px; font-weight: 700; color: #059669; margin-bottom: 5px;">${formatCurrency(submission.analysis.executiveSummary.estimatedAnnualSavings)}</div>
            <div style="font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Estimated Annual Savings</div>
          </div>

          <div style="background-color: #fffbeb; border: 1px solid #fbbf24; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
            <h3 style="color: #92400e; font-size: 16px; margin: 0 0 10px;">🎯 Recommended Starting Point</h3>
            <p style="color: #a16207; font-size: 14px; margin: 0; line-height: 1.5;">${submission.analysis.executiveSummary.recommendedStartingPoint}</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${resultsUrl}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: 600; font-size: 14px;">
              View Complete Analysis Report
            </a>
          </div>

          <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
            <p style="color: #64748b; font-size: 12px; margin: 0;">
              This analysis was generated by Anix AI's Automation Opportunity Finder<br/>
              <a href="https://anixaiafrica.com" style="color: #667eea; text-decoration: none;">Learn more about our AI solutions</a>
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
AI Automation Analysis for ${submission.company}
Shared by ${submission.firstName} ${submission.lastName}

${message ? `Personal Message: ${message}\n\n` : ''}

Analysis Summary:
- Total Opportunities: ${submission.analysis.executiveSummary.totalOpportunities}
- High Priority Opportunities: ${submission.analysis.executiveSummary.highPriorityCount}
- Estimated Annual Savings: ${formatCurrency(submission.analysis.executiveSummary.estimatedAnnualSavings)}

Recommended Starting Point:
${submission.analysis.executiveSummary.recommendedStartingPoint}

View the complete analysis: ${resultsUrl}

Generated by Anix AI's Automation Opportunity Finder
Learn more: https://anixaiafrica.com
  `;

  // Send to all recipients
  for (const recipient of recipients) {
    await sendEmail({
      to: recipient,
      subject: `Shared: AI Automation Analysis for ${submission.company}`,
      text,
      html,
    });
  }
}

function getAutomationFollowUpEmailContent(step: number) {
  // Day 2: Implementation strategy
  if (step === 1) {
    return {
      subject: "Your Automation Implementation Strategy",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          I wanted to follow up on your automation analysis and share some insights about successful implementation strategies.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Organizations that successfully implement automation typically follow these principles:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>Start with high-impact, low-complexity opportunities (quick wins)</li>
          <li>Build internal capabilities alongside technology implementation</li>
          <li>Establish clear governance and change management processes</li>
          <li>Measure and communicate early successes to build momentum</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Would you like to discuss how these principles apply to your specific opportunities?
        </p>
      `,
      textBody: `I wanted to follow up on your automation analysis and share insights about successful implementation strategies. Organizations that succeed typically: 1) Start with high-impact, low-complexity opportunities, 2) Build internal capabilities alongside technology, 3) Establish clear governance processes, 4) Measure and communicate early successes. Would you like to discuss how these apply to your opportunities?`,
      ctaText: "Schedule Strategy Call",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=automation-followup`,
    };
  }

  // Day 5: ROI maximization
  if (step === 2) {
    return {
      subject: "Maximizing Your Automation ROI",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Your analysis showed significant potential for cost savings and efficiency gains. Here's how to maximize your ROI:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li><strong>Phase your implementation:</strong> Start with quick wins to generate early returns</li>
          <li><strong>Invest in training:</strong> Ensure your team can maintain and optimize automated processes</li>
          <li><strong>Monitor continuously:</strong> Track performance metrics to identify optimization opportunities</li>
          <li><strong>Scale strategically:</strong> Use learnings from initial implementations to expand successfully</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          The key is balancing speed to value with sustainable, scalable implementation.
        </p>
      `,
      textBody: `Your analysis showed significant ROI potential. To maximize returns: 1) Phase implementation starting with quick wins, 2) Invest in team training, 3) Monitor performance continuously, 4) Scale strategically using initial learnings. The key is balancing speed to value with sustainable implementation.`,
      ctaText: "Explore ROI Strategies",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=automation-roi`,
    };
  }

  // Day 10: Implementation urgency
  if (step === 3) {
    return {
      subject: "The Cost of Delayed Automation",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          While you're evaluating your automation opportunities, your competitors may already be implementing similar solutions.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Consider the opportunity cost of waiting:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>Every month of delay means continued inefficiencies and higher costs</li>
          <li>Your team continues to spend time on repetitive tasks instead of strategic work</li>
          <li>Competitors implementing automation gain cost and speed advantages</li>
          <li>Technology costs typically decrease over time, but the opportunity cost increases</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          The best time to start was yesterday. The second best time is now.
        </p>
      `,
      textBody: `While you're evaluating opportunities, competitors may already be implementing. Consider the opportunity cost: continued inefficiencies, team time on repetitive tasks, competitive disadvantages, increasing opportunity costs. The best time to start was yesterday. The second best time is now.`,
      ctaText: "Start Implementation",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=automation-urgency`,
    };
  }

  // Day 14: Partnership opportunity
  if (step === 4) {
    return {
      subject: "Partnership for Automation Success",
      body: `
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          I understand that timing and resources are important considerations for any automation initiative.
        </p>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          Whether you're ready to move forward now or planning for the future, I'd like to stay connected and continue providing value through:
        </p>
        <ul style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px; padding-left: 20px;">
          <li>Industry insights and automation trends</li>
          <li>Case studies from similar organizations</li>
          <li>Updates on new technologies and opportunities</li>
          <li>Best practices for automation implementation</li>
        </ul>
        <p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">
          I'm here to support your automation journey whenever you're ready to take the next step.
        </p>
      `,
      textBody: `I understand timing and resources are important considerations. Whether you're ready now or planning for the future, I'd like to stay connected and provide value through industry insights, case studies, technology updates, and best practices. I'm here to support your automation journey whenever you're ready.`,
      ctaText: "Stay Connected",
      ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us?source=automation-partnership`,
    };
  }

  // Default fallback
  return {
    subject: "Automation Opportunity Follow-up",
    body: `<p style="color: #333333; font-size: 16px; line-height: 1.5; margin: 0 0 20px;">Thank you for your interest in automation opportunities. We're here to help when you're ready.</p>`,
    textBody: "Thank you for your interest. We're here to help when you're ready.",
    ctaText: "Contact Us",
    ctaLink: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/contact-us`,
  };
}