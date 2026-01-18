"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  BarChart3, 
  Users, 
  GraduationCap, 
  Cog, 
  LogOut, 
  Menu, 
  X,
  UserPlus,
  LayoutDashboard
} from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token && pathname !== "/admin/login") {
      router.push("/admin/login");
    }
  }, [router, pathname]);

  const handleLogout = async () => {
    try {
      localStorage.removeItem("admin_token");
      await fetch("/api/admin/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = "/admin/login";
    }
  };

  // Don't show sidebar on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const sidebarItems = [
    {
      name: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      description: "Overview & Statistics"
    },
    {
      name: "Assessments",
      href: "/admin/assessments",
      icon: BarChart3,
      description: "AI & Cybersecurity Assessments"
    },
    {
      name: "Leads",
      href: "/admin/leads",
      icon: UserPlus,
      description: "Lead Management & CRM"
    },
    {
      name: "Contacts",
      href: "/admin/contacts",
      icon: Users,
      description: "Contact Form Submissions"
    },
    {
      name: "Internship",
      href: "/admin/internship",
      icon: GraduationCap,
      description: "Internship Applications"
    },
    {
      name: "Automation Analyses",
      href: "/admin/automation-analyses",
      icon: Cog,
      description: "AI Automation Opportunity Analyses"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-card border-r-2 border-white/30
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/20">
            <div>
              <h1 className="text-xl font-bold text-white">Admin Panel</h1>
              <p className="text-sm text-muted-foreground">AnixAI Dashboard</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-2">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive 
                      ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-white border border-white/30' 
                      : 'text-muted-foreground hover:text-white hover:bg-muted/50'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <div className="flex-1">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">{item.description}</div>
                  </div>
                </Link>
              );
            })}
            
            {/* Logout Button */}
            <div className="pt-2 mt-2 border-t border-white/20">
              <Button
                onClick={handleLogout}
                variant="destructive"
                className="w-full justify-start text-muted-foreground hover:text-white hover:bg-red-700"
              >
                <LogOut className="w-5 h-5 mr-3" />
                <div className="flex-1 text-left">
                  <div className="font-medium">Logout</div>
                </div>
              </Button>
            </div>
          </nav>

          {/* Spacer to push content up */}
          <div className="flex-1"></div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col min-h-screen lg:ml-64">
        {/* Mobile Header */}
        <header className="lg:hidden bg-card border-b border-white/20 p-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold">Admin Panel</h1>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}