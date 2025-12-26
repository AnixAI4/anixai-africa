-- CreateEnum
CREATE TYPE "CyberIndustry" AS ENUM ('TELECOM', 'BFSI', 'MANUFACTURING', 'EDUCATION', 'GOVERNMENT', 'HEALTHCARE', 'TECHNOLOGY', 'OTHER');

-- CreateEnum
CREATE TYPE "CyberRole" AS ENUM ('CXO', 'CTO_CIO', 'CISO', 'DIRECTOR', 'SECURITY_DIRECTOR', 'HEAD_OF_AI_DIGITAL', 'ENTERPRISE_ARCHITECT', 'OTHER');

-- CreateEnum
CREATE TYPE "CyberSegment" AS ENUM ('RED', 'AMBER', 'GREEN');

-- CreateTable
CREATE TABLE "CybersecurityAssessmentSubmission" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "role" "CyberRole" NOT NULL,
    "industry" "CyberIndustry" NOT NULL,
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
    "q11Score" INTEGER NOT NULL,
    "q12Score" INTEGER NOT NULL,
    "q13Score" INTEGER NOT NULL,
    "q14Score" INTEGER NOT NULL,
    "q15Score" INTEGER NOT NULL,
    "openComments" TEXT,
    "totalScore" INTEGER NOT NULL,
    "scorePercentage" DOUBLE PRECISION NOT NULL,
    "segment" "CyberSegment" NOT NULL,
    "emailSequenceStarted" BOOLEAN NOT NULL DEFAULT false,
    "emailSequenceStep" INTEGER NOT NULL DEFAULT 0,
    "nextEmailDate" TIMESTAMP(3),
    "lastEmailSentAt" TIMESTAMP(3),
    "callBooked" BOOLEAN NOT NULL DEFAULT false,
    "callBookedAt" TIMESTAMP(3),

    CONSTRAINT "CybersecurityAssessmentSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "automation_analyses" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "industry" TEXT NOT NULL,
    "processData" JSONB NOT NULL,
    "analysisResults" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'processing',
    "processingStartedAt" TIMESTAMP(3),
    "processingCompletedAt" TIMESTAMP(3),

    CONSTRAINT "automation_analyses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CybersecurityAssessmentSubmission_createdAt_idx" ON "CybersecurityAssessmentSubmission"("createdAt");

-- CreateIndex
CREATE INDEX "CybersecurityAssessmentSubmission_email_idx" ON "CybersecurityAssessmentSubmission"("email");

-- CreateIndex
CREATE INDEX "CybersecurityAssessmentSubmission_industry_idx" ON "CybersecurityAssessmentSubmission"("industry");

-- CreateIndex
CREATE INDEX "CybersecurityAssessmentSubmission_segment_idx" ON "CybersecurityAssessmentSubmission"("segment");

-- CreateIndex
CREATE INDEX "automation_analyses_createdAt_idx" ON "automation_analyses"("createdAt");

-- CreateIndex
CREATE INDEX "automation_analyses_email_idx" ON "automation_analyses"("email");

-- CreateIndex
CREATE INDEX "automation_analyses_industry_idx" ON "automation_analyses"("industry");

-- CreateIndex
CREATE INDEX "automation_analyses_status_idx" ON "automation_analyses"("status");