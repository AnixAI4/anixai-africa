import { HomeHero } from "@/components/home/hero";
import { AISolutions } from "@/components/home/ai-solutions";
import { ServicesSection } from "@/components/home/services-section";
import { StatsSection } from "@/components/home/stats-section";
import { BlogPreview } from "@/components/home/blog-preview";
import { CTASection } from "@/components/home/cta-section";
import { WhyUs } from "@/components/home/Why-us";
import { OurProcess } from "@/components/home/OurProcess";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <>
      <HomeHero />
      <AISolutions />
      <ServicesSection />
      <WhyUs />
      <StatsSection />
      {/* Assessment Overview Section */}
      <section className="py-10 sm:py-20 bg-background">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl md:text-4xl font-bold mb-6 text-white">
              AI & GenAI Readiness Assessment
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              In under 3 minutes, benchmark your organisation’s readiness across strategy,
              data, technology, people, and governance — and get tailored recommendations
              for your next 90 days.
            </p>
            <div className="flex justify-center">
              <Link href="/ai-readiness-assessment">
                <Button className="bg-gradient rounded-full text-white px-8 py-6 text-lg hover:opacity-90">
                  Start the Assessment
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <OurProcess />
      <BlogPreview />
      <CTASection />
    </>
  );
}
