import Link from "next/link";
import Image from "next/image";

const footerLinks = [
  {
    title: "About Us",
    links: [
      { label: "Overview", href: "/about-us" },
      { label: "Team", href: "/team" },
      { label: "Customers", href: "/customers" },
      { label: "Careers", href: "/careers" },
      { label: "Contact Us", href: "/contact" }, // Updated to match the actual route
    ],
  },
  {
    title: "Artificial Intelligence",
    links: [
      { label: "AI Development Services", href: "/services/ai-development" },
      { label: "Generative AI Development", href: "/services/generative-ai-development" },
      { label: "AI Chatbot Development", href: "/services/ai-chatbot-development" },
      { label: "AI Consulting Services", href: "/services/ai-consulting-services" },
      { label: "Machine Learning Services", href: "/services/ml-development" },
      { label: "AI POC Development", href: "/services/ai-poc-development" },
      { label: "MLOps Consulting Services", href: "/services/mlops-consulting-services" },
      { label: "Computer Vision Development", href: "/services/computer-vision-development" },
      { label: "AI Automation Services", href: "/services/ai-automation-services" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Enterprise AI Development", href: "/services/enterprise-ai-development" },
      { label: "Enterprise Generative AI", href: "/services/enterprise-generative-ai" },
      { label: "Generative AI Consulting", href: "/services/generative-ai-consulting" },
      { label: "AI Agents Development", href: "/services/ai-agent-development" },
      { label: "Generative AI Integration", href: "/services/generative-ai-integration" },
      { label: "LLM Development Services", href: "/services/llm-development" },
      { label: "Adaptive AI Development", href: "/services/adaptive-ai-development" },
      { label: "ChatGPT Development", href: "/services/chatgpt-developers" },
      { label: "ChatGPT Integration", href: "/services/chatgpt-integration-services" },
    ],
  },
  {
    title: "Industries",
    links: [
      { label: "Healthcare", href: "/industries/healthcare" },
      { label: "Retail", href: "/industries/retail" },
      { label: "Fintech", href: "/industries/fintech" },
      { label: "SaaS", href: "/industries/saas" },
      { label: "Travel", href: "/industries/travel" },
      { label: "Fitness", href: "/industries/fitness" },
      { label: "Insurance", href: "/industries/insurance" },
      { label: "Construction", href: "/industries/construction" },
      { label: "Manufacturing", href: "/industries/manufacturing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Media Kit", href: "/media-kit" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Careers", href: "/careers" },
      { label: "Support", href: "/support" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Sitemap", href: "/sitemap" },
    ],
  },
];

const socialLinks = [
  { 
    name: "LinkedIn", 
    href: "https://www.linkedin.com/company/anix-ai/", 
    ariaLabel: "Follow Anix AI on LinkedIn" 
  },
  { 
    name: "Twitter", 
    href: "https://x.com/Anix_ai_io?t=08jmsgQzKJyPn3SxArqtTA&s=08", 
    ariaLabel: "Follow Anix AI on Twitter" 
  },
  { 
    name: "Instagram", 
    href: "https://www.instagram.com/anixai_io?igsh=MW8yaHljdDNyMjZxcQ==", 
    ariaLabel: "Follow Anix AI on Instagram" 
  },
  { 
    name: "Facebook", 
    href: "https://www.facebook.com/share/1EbUdz3qP1/", 
    ariaLabel: "Follow Anix AI on Facebook" 
  },
];

export function Footer() {
  return (
    <footer className="bg-background border-t border-border/40 pt-12 pb-6">
      <div className="container px-4 md:px-8">
        <div className="flex flex-col md:flex-row justify-between mb-12">
          <div className="mb-10 md:mb-0 md:max-w-[300px]">
            <Link href="/" className="inline-block mb-6">
              <Image
                src="/images/anixlogo.png"
                alt="Anix AI Logo"
                width={180}
                height={45}
                className="h-20 w-auto"
              />
            </Link>
            <p className="text-sm text-muted-foreground mb-4">
              A Generative AI company helping businesses enhance efficiency & productivity with cutting-edge AI solutions.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-anixai-blue"
                  aria-label={social.ariaLabel}
                >
                  {social.name === "LinkedIn" ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  ) : social.name === "Twitter" ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                    </svg>
                  ) : social.name === "Instagram" ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  ) : social.name === "Facebook" ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  ) : null}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8">
            {footerLinks.map((column) => (
              <div key={column.title} className="mb-6">
                <h3 className="text-sm font-semibold mb-4">{column.title}</h3>
                <ul className="space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-xs text-muted-foreground hover:text-anixai-blue transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border/40 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs text-muted-foreground mb-4 md:mb-0">
            Anix AI Inc. | Copyright 2024 | Privacy Policy | Sitemap
          </p>
          <div className="flex space-x-4">
            <button
              className="text-muted-foreground hover:text-white transition-colors"
              aria-label="Information"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </svg>
            </button>
            <button
              className="text-muted-foreground hover:text-white transition-colors"
              aria-label="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6M9 9l6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}