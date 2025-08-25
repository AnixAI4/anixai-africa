import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HomeHero() {
  const logos = [
    {
      src: "https://ext.same-assets.com/839307342/2938846462.png",
      alt: "NVMS",
    },
    {
      src: "https://ext.same-assets.com/839307342/2256489587.png",
      alt: "Trapeze",
    },
    {
      src: "https://ext.same-assets.com/839307342/279625952.png",
      alt: "Synervoz",
    },
    {
      src: "https://ext.same-assets.com/839307342/1496873731.png",
      alt: "Nown",
    },
    {
      src: "https://ext.same-assets.com/839307342/491640340.png",
      alt: "Landmark",
    },
  ];

  const repeatCount = 6;
  const repeatedLogos = Array(repeatCount).fill(logos).flat();

  return (
    <>
      <section className="relative md:min-h-[92vh] md:flex md:items-center overflow-hidden pt-20 pb-16 md:py-20">
        {/* Background Video - Hidden on mobile for performance */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="video-background hidden md:block"
          poster="https://ext.same-assets.com/839307342/2437992869.webp"
        >
          <source src="/videos/hero-background.mp4" type="video/mp4" />
        </video>




































        








































































































        {/* Mobile fallback background image */}
        <div
          className="mobile-fallback-bg absolute inset-0 bg-cover bg-center md:hidden"
          style={{
            backgroundImage: `url('https://ext.same-assets.com/839307342/2437992869.webp')`,
          }}
        />

        {/* Desktop fallback background image (if video fails to load) */}
        <div
          className="absolute inset-0 bg-cover bg-center -z-10"
          style={{
            backgroundImage: `url('https://ext.same-assets.com/839307342/2437992869.webp')`,
          }}
        />

        {/* Dark gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/50 z-1"></div>

        <div className="container px-4 md:px-8 relative z-10">
          <div className="flex flex-col items-center text-center max-w-5xl mx-auto">
            {/* Animated badge */}
            <div
              className="animate-fade-in-up opacity-0 mb-6"
              style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}
            >
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-purple-200 border border-purple-500/30 backdrop-blur-sm">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                AI Solutions That Deliver Results
              </span>
            </div>

           
            <h1
              className="text-3xl sm:text-3xl lg:text-4xl text-gray-300 mb-10 max-w-4xl leading-relaxed animate-fade-in-up opacity-0"
              style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}
            >
              Transform your business with AI that drives{" "}
              <span className="text-gradient bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent font-semibold">
                measurable growth
              </span>{" "}
              and delivers real ROI
            </h1>

            {/* CTA Button with enhanced styling */}
            <div
              className="animate-fade-in-scale opacity-0"
              style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}
            >
              <Link href="/contact-us">
                <Button className="relative bg-gradient-to-r from-purple-600 to-blue-600 text-white px-10 py-5 rounded-full text-xl font-semibold hover:scale-105 transition-all duration-300 animate-pulse-glow group overflow-hidden">
                  <span className="relative z-10 flex items-center">
                    Get Started Today
                    <svg
                      className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </Link>
            </div>

            {/* Stats or key points */}
            <div
              className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-8 animate-fade-in-up opacity-0"
              style={{ animationDelay: "1s", animationFillMode: "forwards" }}
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-white bg-clip-text text-transparent">
                  10x
                </div>
                <div className="text-gray-300 text-sm mt-1">
                  Faster Implementation
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white bg-clip-text text-transparent">
                  95%
                </div>
                <div className="text-gray-300 text-sm mt-1">
                  Client Satisfaction
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white bg-clip-text text-transparent">
                  $2M+
                </div>
                <div className="text-gray-300 text-sm mt-1">
                  Revenue Generated
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client Logos and New Section */}
      <div className="mt-16 mb-12 overflow-hidden">
        <p className="text-sm text-muted-foreground text-center mb-8">
          Trusted by the world's most ambitious brands
        </p>
        <div className="relative">
          <div className="flex animate-slide whitespace-nowrap">
            {repeatedLogos.map((logo, index) => (
              <div
                key={`${logo.alt}-${index}`}
                className="flex-shrink-0 mx-4 md:mx-6"
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={120}
                  height={40}
                  className="h-8 w-auto grayscale opacity-70 hover:opacity-100 hover:grayscale-0 transition-all duration-300"
                />
              </div>
            ))}
          </div>
        </div>

        {/* New Section */}
        <div className="container px-4 md:px-8 mt-16 lg:mt-[16vh]">
          <h2 className="text-xl sm:text-2xl lg:text-3xl leading-tight mb-6 text-white text-center lg:px-28">
            We empower clients with Generative AI models and agents that drive
            impactful growth and enhance ROI.
          </h2>
          <p className="text-base sm:text-lg lg:text-lg text-gray-300 max-w-3xl mx-auto">
            We assist data-driven companies in enhancing operational efficiency,
            reducing costs, and creating new revenue streams through the
            implementation of Generative AI solutions.
          </p>
          <p className="text-base sm:text-lg lg:text-lg text-gray-300 max-w-3xl mx-auto mt-4">
            Our AI experts can develop AI solutions from pilot to production
            within weeks, not years. Our development approach merges clear
            strategies, deep industry knowledge, and technical expertise to
            accelerate progress.
          </p>
        </div>
      </div>
    </>
  );
}
