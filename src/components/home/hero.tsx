"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HomeHero() {
  const companies = [
    {
      name: "Birla Corporation Limited",
      icon: "https://birlacorporation.com/images/birla-logo.jpg",
    },
    {
      name: "Somaiya University",
      icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrPXC3NBQH8t_Ud4WH6asvzARNBdvUEwrsYQ&s",
    },
    {
      name: "Government College of Engineering, Amravati",
      icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTawxw3YO4xQbt9rcxHBDMaYaJPaf9vslNzWw&s",
    },
    {
      name: "Fr. Conceicao Rodrigues College of Engineering",
      icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxj3oEBk55kSRXEShYka4CG-Vjeo6Y8UYaAA&s",
    },
    {
      name: "Government Polytechnic Colleges",
      icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTus7U_Y28K9zpZid0oNyk_gf_BLEkbB4NrMg&s",
    },
    {
      name: "Pragati Computers",
      icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRGceRBPPcBHDLw6WfjKZqOl8VKrAcsT6kGMA&s",
    },
  ];

  return (
    <>
      <style jsx>{`
        @keyframes scroll-horizontal {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-scroll-horizontal {
          animation: scroll-horizontal 25s linear infinite;
          display: flex;
          width: fit-content;
        }

        .animate-scroll-horizontal:hover {
          animation-play-state: paused;
        }

        .scroll-container {
          overflow: hidden;
          width: 100%;
        }
      `}</style>

      <section className="relative md:min-h-[92vh] md:flex md:items-center overflow-hidden max-sm:pt-10 pt-20 pb-16 md:py-20">
        {/* Background Video - Hidden on mobile for performance */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="video-background hidden md:block"
          poster="/images/image.png"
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
            backgroundImage: `url('/images/image.png')`,
          }}
        />

        {/* Dark gradient overlay for readability - Hidden on mobile */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/50 z-1 hidden md:block"></div>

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
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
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
                          strokeWidth="2"
                          d="M17 8l4 4m0 0l-4 4m4-4H3"
                        />
                      </svg>
                    </span>
                  </Button>
                </Link>

                {/* New CTA: AI Assessments */}
                <Link href="/ai-assessments">
                  <Button
                    variant="outline"
                    className="rounded-full border-white/20 bg-background/40 backdrop-blur-sm text-white px-10 py-5 text-xl font-semibold hover:bg-background/60"
                  >
                    Explore AI Assessments
                  </Button>
                </Link>
              </div>
            </div>
            {/* Stats or key points */}
            <div
              className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-8 animate-fade-in-up opacity-0"
              style={{ animationDelay: "1s", animationFillMode: "forwards" }}
            >
              <div className="text-center">
                <div className="text-4xl font-bold text-white bg-clip-text text-transparent">
                  10x
                </div>
                <div className="text-gray-300 text-base mt-1">
                  Faster Implementation
                </div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-white bg-clip-text text-transparent">
                  95%
                </div>
                <div className="text-gray-300 text-base mt-1">
                  Client Satisfaction
                </div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-white bg-clip-text text-transparent">
                  $2M+
                </div>
                <div className="text-gray-300 text-base mt-1">
                  Revenue Generated
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client Companies Section - Infinite Horizontal Scroll */}
      <div className="mt-8 md:mt-16 mb-12">
        <p className="text-2xl text-muted-foreground text-center mb-12">
          Trusted by leading organizations and institutions
        </p>
        <div className="scroll-container">
          <div className="animate-scroll-horizontal">
            {/* First set of companies */}
            {companies.map((company, index) => (
              <div
                key={`first-${company.name}-${index}`}
                className="group relative flex-shrink-0 mx-3"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                <div className="relative h-full px-6 py-4 bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-xl hover:border-purple-500/30 transition-all duration-300 flex flex-col items-center justify-center min-h-[120px] w-[200px] text-center">
                  <div className="mb-3 opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                    <Image
                      src={company.icon}
                      alt={company.name}
                      width={64}
                      height={64}
                      className="w-16 h-16 object-contain"
                    />
                  </div>
                  <span className="text-gray-200 font-semibold text-sm leading-tight group-hover:text-white transition-colors duration-300">
                    {company.name}
                  </span>
                </div>
              </div>
            ))}
            {/* Duplicate set for seamless loop */}
            {companies.map((company, index) => (
              <div
                key={`second-${company.name}-${index}`}
                className="group relative flex-shrink-0 mx-3"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                <div className="relative h-full px-6 py-4 bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-xl hover:border-purple-500/30 transition-all duration-300 flex flex-col items-center justify-center min-h-[120px] w-[200px] text-center">
                  <div className="mb-3 opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                    <Image
                      src={company.icon}
                      alt={company.name}
                      width={64}
                      height={64}
                      className="w-16 h-16 object-contain"
                    />
                  </div>
                  <span className="text-gray-200 font-semibold text-sm leading-tight group-hover:text-white transition-colors duration-300">
                    {company.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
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
    </>
  );
}
