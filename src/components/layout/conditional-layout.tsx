"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import Chatbot from "@/components/Chatbot/Chatbot";
import GoToTop from "@/components/home/go-to-top";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    // Admin routes: no header, footer, chatbot, or go-to-top
    return <main className="flex-1">{children}</main>;
  }

  // Regular routes: include all components
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Chatbot />
      <GoToTop />
      <Footer />
    </>
  );
}