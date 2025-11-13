import type { Segment, AssessmentFormData, SegmentContent } from "@/types/assessment";

/**
 * Calculate total score from Q1-Q10
 * @param formData Assessment form data
 * @returns Total score (range: 10-50)
 */
export function calculateScore(formData: Pick<AssessmentFormData, "q1Score" | "q2Score" | "q3Score" | "q4Score" | "q5Score" | "q6Score" | "q7Score" | "q8Score" | "q9Score" | "q10Score">): number {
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
    formData.q10Score
  );
}

/**
 * Calculate score percentage
 * @param totalScore Total score (10-50)
 * @returns Percentage (0-100)
 */
export function calculatePercentage(totalScore: number): number {
  return Math.round((totalScore / 50) * 100);
}

/**
 * Determine segment based on total score
 * @param totalScore Total score (10-50)
 * @returns Segment (RED, AMBER, or GREEN)
 */
export function determineSegment(totalScore: number): Segment {
  if (totalScore >= 10 && totalScore <= 24) {
    return "RED"; // Low Readiness (0-48%)
  } else if (totalScore >= 25 && totalScore <= 37) {
    return "AMBER"; // Emerging Readiness (50-74%)
  } else if (totalScore >= 38 && totalScore <= 50) {
    return "GREEN"; // High Readiness (76-100%)
  }
  // Fallback to RED for edge cases
  return "RED";
}

/**
 * Get segment-specific content for results page
 * @param segment Segment (RED, AMBER, or GREEN)
 * @returns Segment-specific content
 */
export function getSegmentContent(segment: Segment): SegmentContent {
  switch (segment) {
    case "RED":
      return {
        headline: "Your AI Readiness Score: RED – You're at risk of falling behind competitors.",
        message:
          "Your assessment reveals weak foundations in AI & GenAI strategy, data infrastructure, and organizational readiness. Without immediate action, you risk falling behind competitors who are already leveraging AI for competitive advantage.",
        insights: [
          "Your organization lacks a clear, documented AI & GenAI strategy that leadership understands and supports.",
          "Data, cloud, and GenAI platforms are not adequately set up to support scalable AI initiatives.",
          "There's a gap in skills, governance, and operating models needed for successful AI adoption.",
        ],
        recommendations: [
          "Develop a clear, board-aligned AI & GenAI vision and strategy within the next 30 days.",
          "Conduct a comprehensive technology assessment to identify gaps in your data and platform infrastructure.",
          "Build or acquire the right mix of AI skills through training, hiring, or partnerships.",
          "Establish policies and guardrails for responsible AI (privacy, bias, security, compliance).",
          "Define an operating model that clarifies ownership of AI strategy, platforms, and use cases.",
        ],
        primaryCTA: {
          text: "Book an AI Readiness Strategy Call",
          href: "/contact-us?source=assessment-red",
        },
        secondaryCTA: {
          text: "Download the AI Readiness Playbook",
          href: "/resources/ai-readiness-playbook",
        },
      };

    case "AMBER":
      return {
        headline: "Your AI Readiness Score: AMBER – You've started, but there's fragmented progress.",
        message:
          "You've made good progress with AI & GenAI initiatives, but there's a lack of cohesion across your organization. Fragmented efforts without proper governance and alignment are limiting your ability to scale and realize full value.",
        insights: [
          "You have some AI/GenAI activity, but it's not aligned under a unified strategy and roadmap.",
          "Governance and operating models are inconsistent, leading to duplicated efforts and missed opportunities.",
          "ROI measurement and business impact tracking are not systematic across initiatives.",
        ],
        recommendations: [
          "Consolidate your AI portfolio under a unified strategy with clear priorities and success metrics.",
          "Establish a Center of Excellence or standardized platform to reduce fragmentation.",
          "Implement systematic ROI measurement and business impact tracking for all AI initiatives.",
          "Create a structured plan for user adoption, training, and culture change.",
          "Align leadership and define clear ownership of AI strategy, platforms, and use cases.",
        ],
        primaryCTA: {
          text: "Schedule an AI Portfolio & Roadmap Review",
          href: "/contact-us?source=assessment-amber",
        },
        secondaryCTA: {
          text: "Request a 90-Day AI Scale-Up Plan",
          href: "/contact-us?source=assessment-amber-plan",
        },
      };

    case "GREEN":
      return {
        headline: "Your AI Readiness Score: GREEN – You're well-positioned to scale AI & GenAI impact.",
        message:
          "You have solid foundations in place for AI & GenAI success. Your organization demonstrates strong strategy, infrastructure, and governance. The next step is to unlock untapped potential and accelerate impact across more use cases and business functions.",
        insights: [
          "You have a clear AI strategy and strong foundations, but there's potential to scale impact further.",
          "Multi-agent AI and advanced automation could unlock significant value in complex processes.",
          "There are opportunities to embed AI more deeply into core products and operations.",
        ],
        recommendations: [
          "Explore multi-agent AI solutions to automate complex decision flows and processes.",
          "Identify and prioritize high-impact use cases that can drive measurable business outcomes.",
          "Consider advanced AI architectures and platforms to support enterprise-scale deployment.",
          "Build strategic partnerships to accelerate innovation and access cutting-edge capabilities.",
          "Develop thought leadership and share success stories to attract top AI talent.",
        ],
        primaryCTA: {
          text: "Apply for a CXO AI Strategy & Architecture Session",
          href: "/contact-us?source=assessment-green",
        },
        secondaryCTA: {
          text: "Explore a Multi-Agent Pilot with Anix AI",
          href: "/contact-us?source=assessment-green-pilot",
        },
      };

    default:
      return getSegmentContent("RED");
  }
}


