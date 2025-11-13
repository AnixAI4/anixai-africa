-- CreateEnum
CREATE TYPE "Segment" AS ENUM ('RED', 'AMBER', 'GREEN');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CXO', 'CTO_CIO', 'DIRECTOR', 'HEAD_OF_AI_DIGITAL', 'ENTERPRISE_ARCHITECT', 'OTHER');

-- CreateEnum
CREATE TYPE "Industry" AS ENUM ('TELECOM', 'BFSI', 'MANUFACTURING', 'EDUCATION', 'GOVERNMENT', 'LOGISTICS', 'OTHER');

-- CreateEnum
CREATE TYPE "CurrentReality" AS ENUM ('JUST_EXPLORING', 'FEW_PILOTS', 'SOME_IN_PRODUCTION', 'CORE_PRODUCTS_PROCESSES', 'AI_NATIVE');

-- CreateEnum
CREATE TYPE "DesiredReality" AS ENUM ('CLEAR_STRATEGY', 'THREE_TO_FIVE_SOLUTIONS', 'CENTER_OF_EXCELLENCE', 'MULTI_AGENT_AUTOMATION', 'AI_NATIVE_ORGANISATION');

-- CreateEnum
CREATE TYPE "PreferredSolution" AS ENUM ('SELF_PACED_PLAYBOOKS', 'EXECUTIVE_WORKSHOPS', 'HANDS_ON_CONSULTING', 'END_TO_END_PROGRAMME', 'NOT_SURE');

-- CreateTable
CREATE TABLE "AssessmentSubmission" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "industry" "Industry" NOT NULL,
    "q1Score" INTEGER NOT NULL,
    "q2Score" INTEGER NOT NULL,
    "q3Score" INTEGER NOT NULL,
    "q4Score" INTEGER NOT NULL,
    "q5Score" INTEGER NOT NULL,
    "q6Score" INTEGER NOT NULL,
    "q7Score" INTEGER NOT NULL,
    "q8Score" INTEGER NOT NULL,
    "q9Score" INTEGER NOT NULL,
    "q10Score" INTEGER NOT NULL,
    "currentReality" "CurrentReality" NOT NULL,
    "desiredReality" "DesiredReality" NOT NULL,
    "obstacles" TEXT[],
    "preferredSolution" "PreferredSolution" NOT NULL,
    "openComments" TEXT,
    "totalScore" INTEGER NOT NULL,
    "scorePercentage" DOUBLE PRECISION NOT NULL,
    "segment" "Segment" NOT NULL,
    "emailSequenceStarted" BOOLEAN NOT NULL DEFAULT false,
    "emailSequenceStep" INTEGER NOT NULL DEFAULT 0,
    "nextEmailDate" TIMESTAMP(3),
    "lastEmailSentAt" TIMESTAMP(3),
    "callBooked" BOOLEAN NOT NULL DEFAULT false,
    "callBookedAt" TIMESTAMP(3),
    "marketingConsent" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "AssessmentSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactSubmission" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "interest" TEXT NOT NULL,
    "aiJourneyStage" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "replied" BOOLEAN NOT NULL DEFAULT false,
    "repliedAt" TIMESTAMP(3),

    CONSTRAINT "ContactSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AssessmentSubmission_email_idx" ON "AssessmentSubmission"("email");

-- CreateIndex
CREATE INDEX "AssessmentSubmission_segment_idx" ON "AssessmentSubmission"("segment");

-- CreateIndex
CREATE INDEX "AssessmentSubmission_createdAt_idx" ON "AssessmentSubmission"("createdAt");

-- CreateIndex
CREATE INDEX "AssessmentSubmission_industry_idx" ON "AssessmentSubmission"("industry");

-- CreateIndex
CREATE INDEX "ContactSubmission_email_idx" ON "ContactSubmission"("email");

-- CreateIndex
CREATE INDEX "ContactSubmission_createdAt_idx" ON "ContactSubmission"("createdAt");

-- CreateIndex
CREATE INDEX "ContactSubmission_replied_idx" ON "ContactSubmission"("replied");
