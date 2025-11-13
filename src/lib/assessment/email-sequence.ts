import { prisma } from "@/lib/prisma";
import { sendFollowUpEmail } from "./email-templates";

/**
 * Process and send scheduled follow-up emails
 * This should be called by a cron job or scheduled task
 */
export async function processEmailSequence(): Promise<void> {
  const now = new Date();
  
  // Find submissions that are due for follow-up emails
  const dueSubmissions = await prisma.assessmentSubmission.findMany({
    where: {
      emailSequenceStarted: true,
      nextEmailDate: {
        lte: now,
      },
      // Only process if we haven't sent all 4 follow-up emails
      emailSequenceStep: {
        lt: 4,
      },
    },
  });

  for (const submission of dueSubmissions) {
    try {
      const nextStep = submission.emailSequenceStep + 1;
      
      // Send the follow-up email
      await sendFollowUpEmail(submission, nextStep);

      // Calculate next email date based on step
      const nextEmailDate = new Date(submission.createdAt);
      const daysToAdd = [2, 5, 10, 14][nextStep - 1] || 14; // Day 2, 5, 10, 14
      nextEmailDate.setDate(nextEmailDate.getDate() + daysToAdd);

      // Update submission with next email date
      await prisma.assessmentSubmission.update({
        where: { id: submission.id },
        data: {
          nextEmailDate: nextStep < 4 ? nextEmailDate : null, // No more emails after step 4
        },
      });

      console.log(`Sent follow-up email ${nextStep} to ${submission.email}`);
    } catch (error) {
      console.error(`Error sending follow-up email to ${submission.email}:`, error);
      // Continue with other submissions even if one fails
    }
  }
}


