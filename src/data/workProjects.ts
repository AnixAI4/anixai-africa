export interface Feature {
  headline: string;
  description: string;
}

export interface Result {
  headline: string;
  description: string;
}

export interface Testimonial {
  personName: string;
  personTitle: string;
  personImage: string;
  personImageAlt: string;
  quote: string;
}

export interface Solution {
  headline: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

export interface WorkProject {
  id: string;
  slug: string;
  headline: string;
  description: string;
  tags: string[];
  imageSrc: string;
  imageAlt: string;
  keyFeatures: Feature[];
  results: Result[];
  testimonial: Testimonial;
  similarSolutions: Solution[];
}

export const workProjects: WorkProject[] = [
  {
    id: "1",
    slug: "gainova-ai-ecosystem",
    headline: "GAINOVA: Empowering the AI Ecosystem",
    description:
      "Anix AI developed GAINOVA, an international community platform bridging industries, universities, and students to accelerate innovation and collaboration in Artificial Intelligence (AI) and Generative AI (GenAI). As a comprehensive web-based SaaS platform, GAINOVA fosters a scalable, accessible, and collaborative ecosystem for global AI stakeholders.",
    tags: ["AI Platform", "Community Building", "SaaS", "Collaboration"],
    imageSrc:
      "https://res.cloudinary.com/dozqti9cs/image/upload/v1757257396/Screenshot_2025-09-07_203246_zugha6.png",
    imageAlt: "GAINOVA AI Ecosystem Platform",
    keyFeatures: [
      {
        headline: "Global Collaboration Hub",
        description:
          "GAINOVA connects students, universities, and industries worldwide, creating a unified platform for knowledge sharing, project collaboration, and networking. This global reach enables cross-border innovation and accelerates AI development through diverse perspectives and expertise.",
      },
      {
        headline: "Comprehensive Learning Platform",
        description:
          "The platform offers hands-on learning through real-world projects, innovation hubs for experimentation, and AI-focused courses with certifications. Users can access cutting-edge training materials, participate in collaborative projects, and earn industry-recognized credentials.",
      },
      {
        headline: "Innovation & Development Tools",
        description:
          "GAINOVA provides standardized open-source AI tools, research publications platform, MVP development capabilities, and open APIs for scalable AI agent systems. These tools enable users to build, test, and deploy AI solutions efficiently within the ecosystem.",
      },
    ],
    results: [
      {
        headline: "Enhanced Global Connectivity",
        description:
          "GAINOVA successfully bridged the gap between academic institutions and industry partners, facilitating meaningful collaborations that have led to innovative AI research projects and real-world applications across multiple sectors.",
      },
      {
        headline: "Accelerated Learning & Development",
        description:
          "The platform's comprehensive learning resources and hands-on project opportunities have enabled thousands of users to develop practical AI skills, with many participants securing career advancement and leadership opportunities in the AI field.",
      },
      {
        headline: "Sustainable Innovation Focus",
        description:
          "By aligning AI innovation with global sustainability goals, GAINOVA has fostered the development of environmentally conscious AI solutions that address climate change, resource optimization, and sustainable development challenges.",
      },
    ],
    testimonial: {
      personName: "Dr. Aniket Mhala",
      personTitle: "Director of AI Innovation",
      personImage:
        "https://res.cloudinary.com/dozqti9cs/image/upload/v1757259709/Screenshot_2025-09-07_210916_kpjedo.png",
      personImageAlt: "Dr. Aniket Mhala, Director of AI Innovation",
      quote:
        "GAINOVA has revolutionized how we approach AI collaboration in our organization. The platform's comprehensive ecosystem has enabled us to connect with global talent, accelerate our research initiatives, and develop sustainable AI solutions that make a real impact. It's truly transformed our innovation capabilities.",
    },
    similarSolutions: [
      {
        headline: "AI Training & Certification Platform",
        description:
          "Build comprehensive AI education platforms that offer structured learning paths, hands-on projects, industry certifications, and mentorship programs to upskill teams and prepare them for AI-driven roles in the modern workplace.",
        imageSrc:
          "https://markovate.com/wp-content/uploads/2024/12/CodmanAI-case-study-home.webp",
        imageAlt: "AI Training & Certification Platform",
      },
      {
        headline: "Collaborative Research Networks",
        description:
          "Develop platforms that connect researchers, institutions, and industry partners to facilitate knowledge sharing, joint research projects, and innovation partnerships that accelerate scientific discovery and technological advancement.",
        imageSrc:
          "https://markovate.com/wp-content/uploads/2024/08/shopspot-thumbnail-v3.webp",
        imageAlt: "Collaborative Research Networks",
      },
      {
        headline: "Open Source AI Development Hub",
        description:
          "Create comprehensive development environments with standardized APIs, open-source tools, testing frameworks, and deployment capabilities that enable developers to build, share, and scale AI solutions efficiently within collaborative ecosystems.",
        imageSrc:
          "https://markovate.com/wp-content/uploads/2024/01/croft-logo-thumbnail.webp",
        imageAlt: "Open Source AI Development Hub",
      },
    ],
  },
];
