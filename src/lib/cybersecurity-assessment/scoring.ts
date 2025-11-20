import type { CyberSegment, CybersecurityAssessmentFormData, CyberSegmentContent } from "@/types/cybersecurity-assessment";

/**
 * Calculate total score from Q1-Q15
 * @param formData Cybersecurity assessment form data
 * @returns Total score (range: 15-60)
 */
export function calculateScore(formData: Pick<CybersecurityAssessmentFormData, "q1Score" | "q2Score" | "q3Score" | "q4Score" | "q5Score" | "q6Score" | "q7Score" | "q8Score" | "q9Score" | "q10Score" | "q11Score" | "q12Score" | "q13Score" | "q14Score" | "q15Score">): number {
  return (
    formData.q1Score +
    formData.q2Score +
    formData.q3Score +
    formData.q4Score +
    formData.q5Score +
    formData.q6Score +
    formData.q7Score +
    formData.q8Score +
    formData.q9Score +
    formData.q10Score +
    formData.q11Score +
    formData.q12Score +
    formData.q13Score +
    formData.q14Score +
    formData.q15Score
  );
}

/**
 * Calculate score percentage
 * @param totalScore Total score (15-60)
 * @returns Percentage (0-100)
 */
export function calculatePercentage(totalScore: number): number {
  return Math.round((totalScore / 60) * 100);
}

/**
 * Determine segment based on total score
 * @param totalScore Total score (15-60)
 * @returns Segment (RED, AMBER, or GREEN)
 */
export function determineSegment(totalScore: number): CyberSegment {
  if (totalScore >= 15 && totalScore <= 29) {
    return "RED"; // Critical security gaps (15-29)
  } else if (totalScore >= 30 && totalScore <= 44) {
    return "AMBER"; // Partial coverage (30-44)
  } else if (totalScore >= 45 && totalScore <= 60) {
    return "GREEN"; // Strong posture (45-60)
  }
  // Fallback to RED for edge cases
  return "RED";
}

/**
 * Get segment-specific content for results page
 * @param segment Segment (RED, AMBER, or GREEN)
 * @returns Segment-specific content
 */
export function getSegmentContent(segment: CyberSegment): CyberSegmentContent {
  switch (segment) {
    case "RED":
      return {
        headline: "Your AI-Cybersecurity Readiness Score: RED – Critical security gaps expose you to AI/LLM threats.",
        message:
          "Your assessment reveals significant vulnerabilities in your AI and LLM security posture. Without immediate action, you face heightened risks of data breaches, model manipulation, and compliance violations that could severely impact your AI initiatives and business operations.",
        insights: [
          "Your AI/LLM infrastructure lacks fundamental security hardening, leaving systems vulnerable to attacks.",
          "Access controls and authentication mechanisms for AI systems are inadequate or non-existent.",
          "Sensitive data used in AI/LLM workloads is not properly protected, creating compliance and privacy risks.",
          "There is no governance framework or incident response plan specific to AI security threats.",
          "Security monitoring and threat detection for AI systems are not in place.",
        ],
        recommendations: [
          "Immediately implement infrastructure hardening for all AI/LLM environments (network segmentation, encryption, HSM/KMS).",
          "Deploy strong authentication and access controls (SSO/MFA, RBAC, API security) for all AI systems.",
          "Establish data protection measures including PII/PHI/IP classification, data masking, and secure data pipelines.",
          "Create an AI security governance framework with policies, compliance tracking, and audit trails.",
          "Implement security monitoring, logging, and incident response procedures specific to AI/LLM threats.",
          "Conduct immediate security assessments and penetration testing of existing AI deployments.",
          "Provide security training for teams working with AI/LLM systems.",
        ],
        primaryCTA: {
          text: "Book an Urgent AI Security Assessment",
          href: "/contact-us?source=cyber-assessment-red",
        },
        secondaryCTA: {
          text: "🔥 Critical? Call Us Now: +91 932 474 4953",
          href: "tel:+919324744953",
        },
      };

    case "AMBER":
      return {
        headline: "Your AI-Cybersecurity Readiness Score: AMBER – Partial security coverage with inconsistent implementation.",
        message:
          "You've implemented some AI security measures, but coverage is incomplete and inconsistent across your AI/LLM workloads. Gaps in your security posture create vulnerabilities that attackers could exploit. Strengthening and standardizing your approach is essential to protect your AI investments.",
        insights: [
          "Security controls exist for some AI systems but are not consistently applied across all workloads.",
          "Governance policies are documented but enforcement and monitoring are inconsistent.",
          "Some data protection measures are in place, but sensitive data handling needs improvement.",
          "Incident response capabilities exist but are not specifically tailored to AI/LLM security threats.",
        ],
        recommendations: [
          "Standardize security controls across all AI/LLM environments to eliminate coverage gaps.",
          "Strengthen authentication and access management with consistent enforcement of SSO/MFA and RBAC.",
          "Enhance data protection with comprehensive PII/PHI/IP handling, encryption, and secure data lifecycle management.",
          "Develop AI-specific incident response playbooks and conduct regular security drills.",
          "Implement continuous security monitoring and automated threat detection for AI systems.",
          "Establish a regular cadence of security assessments and penetration testing for AI workloads.",
          "Create a centralized AI security dashboard for visibility across all deployments.",
        ],
        primaryCTA: {
          text: "Schedule an AI Security Maturity Review",
          href: "/contact-us?source=cyber-assessment-amber",
        },
        secondaryCTA: {
          text: "🔥 Urgent? Call Us Now: +91 932 474 4953",
          href: "tel:+919324744953",
        },
      };

    case "GREEN":
      return {
        headline: "Your AI-Cybersecurity Readiness Score: GREEN – Strong security posture with opportunities for optimization.",
        message:
          "You have established robust security foundations for your AI and LLM workloads. Your organization demonstrates strong infrastructure hardening, access controls, data protection, and governance. The next step is to optimize your security operations, stay ahead of emerging threats, and ensure your security scales with your AI ambitions.",
        insights: [
          "You have comprehensive security controls in place, but there's potential to optimize and automate further.",
          "Advanced threat detection and AI-specific security monitoring could enhance your defensive capabilities.",
          "Emerging AI security threats (adversarial attacks, model poisoning, prompt injection) require specialized defenses.",
        ],
        recommendations: [
          "Implement advanced AI security monitoring with ML-based threat detection and anomaly detection.",
          "Deploy specialized defenses against AI-specific attacks (adversarial examples, model extraction, prompt injection).",
          "Establish a continuous security improvement program with regular red team exercises focused on AI systems.",
          "Develop thought leadership in AI security and contribute to industry best practices.",
          "Explore zero-trust architecture and advanced encryption techniques for AI workloads.",
          "Build strategic partnerships with AI security vendors and research institutions.",
          "Create an AI security center of excellence to share knowledge and drive innovation.",
        ],
        primaryCTA: {
          text: "Apply for a CXO AI Security Strategy Session",
          href: "/contact-us?source=cyber-assessment-green",
        },
        secondaryCTA: {
          text: "🔥 Urgent? Call Us Now: +91 932 474 4953",
          href: "tel:+919324744953",
        },
      };

    default:
      return getSegmentContent("RED");
  }
}
