import { prisma } from "@/lib/prisma";
import { sendCybersecurityFollowUpEmail } from "./email-templates";

/**
 * Process and send scheduled cybersecurity follow-up emails
 * This should be called by a cron job or scheduled task
 * 
 * Email schedule:
 * - Day 0: Welcome email (sent immediately on submission)
 * - Day 2: Follow-up email 1
 * - Day 5: Follow-up email 2
 * - Day 10: Follow-up email 3
 * - Day 14: Follow-up email 4
 */
export async function processCybersecurityEmailSequence(): Promise<void> {
  const now = new Date();
  
  // Find submissions that are due for follow-up emails
  // Only process if:
  // 1. Email sequence has started
  // 2. Next email date is in the past or now
  // 3. Haven't sent all 4 follow-up emails yet
  // 4. Call hasn't been booked (sequence should stop when user engages)
  const dueSubmissions = await prisma.cybersecurityAssessmentSubmission.findMany({
    where: {
      emailSequenceStarted: true,
      nextEmailDate: {
        lte: now,
      },
      emailSequenceStep: {
        lt: 4, // Only process if we haven't sent all 4 follow-up emails
      },
      callBooked: false, // Stop sequence when call is booked
    },
  });

  console.log(`Found ${dueSubmissions.length} cybersecurity submissions due for follow-up emails`);

  for (const submission of dueSubmissions) {
    try {
      const nextStep = submission.emailSequenceStep + 1;
      
      console.log(`Processing email ${nextStep} for submission ${submission.id} (${submission.email})`);
      
      // Send the follow-up email
      await sendCybersecurityFollowUpEmail(submission, nextStep);

      // Calculate next email date based on the schedule
      // Day 2, 5, 10, 14 from creation date
      const nextEmailDate = calculateNextEmailDate(submission.createdAt, nextStep);

      // Update submission with next email date
      // If we've sent all 4 follow-up emails, set nextEmailDate to null
      await prisma.cybersecurityAssessmentSubmission.update({
        where: { id: submission.id },
        data: {
          nextEmailDate: nextStep < 4 ? nextEmailDate : null,
          // Note: emailSequenceStep and lastEmailSentAt are updated in sendCybersecurityFollowUpEmail
        },
      });

      console.log(`✅ Sent follow-up email ${nextStep} to ${submission.email}`);
    } catch (error) {
      console.error(`❌ Error sending follow-up email to ${submission.email}:`, error);
      // Continue with other submissions even if one fails
    }
  }

  console.log(`Processed ${dueSubmissions.length} cybersecurity email sequences`);
}

/**
 * Calculate the next email date based on the schedule
 * @param createdAt - The date the assessment was submitted
 * @param currentStep - The current email step (1-4)
 * @returns The date when the next email should be sent
 */
function calculateNextEmailDate(createdAt: Date, currentStep: number): Date {
  const nextEmailDate = new Date(createdAt);
  
  // Email schedule: Day 2, 5, 10, 14
  const daysFromCreation = [2, 5, 10, 14];
  
  // If we just sent step 1, next email is at day 5 (index 1)
  // If we just sent step 2, next email is at day 10 (index 2)
  // If we just sent step 3, next email is at day 14 (index 3)
  // If we just sent step 4, no more emails (handled by caller)
  
  if (currentStep < 4) {
    const daysToAdd = daysFromCreation[currentStep]; // currentStep is 1-based, array is 0-based
    nextEmailDate.setDate(nextEmailDate.getDate() + daysToAdd);
  }
  
  return nextEmailDate;
}

/**
 * Initialize email sequence for a new submission
 * This should be called immediately after assessment submission
 * @param submissionId - The ID of the submission
 */
export async function initializeCybersecurityEmailSequence(submissionId: string): Promise<void> {
  const submission = await prisma.cybersecurityAssessmentSubmission.findUnique({
    where: { id: submissionId },
  });

  if (!submission) {
    throw new Error(`Submission ${submissionId} not found`);
  }

  // Calculate the date for the first follow-up email (Day 2)
  const firstFollowUpDate = new Date(submission.createdAt);
  firstFollowUpDate.setDate(firstFollowUpDate.getDate() + 2);

  // Update submission to start the email sequence
  await prisma.cybersecurityAssessmentSubmission.update({
    where: { id: submissionId },
    data: {
      emailSequenceStarted: true,
      emailSequenceStep: 0, // Welcome email is step 0, follow-ups are 1-4
      nextEmailDate: firstFollowUpDate,
    },
  });

  console.log(`✅ Initialized email sequence for submission ${submissionId}, first follow-up scheduled for ${firstFollowUpDate.toISOString()}`);
}

/**
 * Stop email sequence when user books a call
 * @param submissionId - The ID of the submission
 */
export async function stopCybersecurityEmailSequence(submissionId: string): Promise<void> {
  await prisma.cybersecurityAssessmentSubmission.update({
    where: { id: submissionId },
    data: {
      callBooked: true,
      callBookedAt: new Date(),
      nextEmailDate: null, // Clear next email date to stop sequence
    },
  });

  console.log(`✅ Stopped email sequence for submission ${submissionId} (call booked)`);
}
