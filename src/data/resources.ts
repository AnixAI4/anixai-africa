export interface Resource {
  id: string;
  imageSrc: string;
  alt: string;
  title: string;
  description: string;
  downloadUrl: string;
  topicsCovered: string[];
}

export const resources: Resource[] = [
  {
    id: "1",
    imageSrc: "https://res.cloudinary.com/dozqti9cs/image/upload/v1757255792/Screenshot_2025-09-07_200529_nfqfzs.png",
    alt: "eBook Cover: Scaling AI Projects from Pilot to Production",
    title: "Scaling AI Projects: From Pilot to Production",
    description: "A comprehensive guide to successfully scaling AI initiatives from experimental pilots to enterprise-wide production systems. This eBook covers the critical foundations needed for AI maturity, including strategy alignment, organizational readiness, data infrastructure, and responsible AI governance. Learn how to navigate the complex journey from proof-of-concept to measurable business value.",
    downloadUrl: "/pdfs/rs1.pdf",
    topicsCovered: [
      "Foundations of AI Maturity: Strategy, People & Data",
      "From Use Case to Business Value", 
      "From Pilot to Production: Processes & Platforms",
      "Responsible AI: Governance, Ethics & Trust",
      "Operationalizing AI at Scale",
      "Future Trends & Strategic Planning",
    ],
  },
  {
    id: "2",
    imageSrc: "https://res.cloudinary.com/dozqti9cs/image/upload/v1757255812/Screenshot_2025-09-07_200607_vnzb5d.png",
    alt: "Guide Cover: How to Identify High-Impact AI Use Cases", 
    title: "How to Identify High-Impact AI Use Cases",
    description: "This practical guide helps organizations systematically identify and prioritize AI use cases that deliver maximum business impact. Learn frameworks for evaluating feasibility versus impact, proven high-impact AI applications across industries, and strategies for aligning AI initiatives with strategic business objectives to ensure optimal ROI.",
    downloadUrl: "/pdfs/rs2.pdf",
    topicsCovered: [
      "Aligning AI Use Cases with Business Objectives",
      "Targeting Bottlenecks and Pain Points", 
      "Feasibility vs. Impact Framework",
      "Proven High-Impact AI Applications",
      "Estimating Potential Business Value",
      "Ensuring Data Availability and Quality",
    ],
  },
];