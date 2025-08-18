"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
} from "@/components/ui/sidebar"
import { SidebarNav } from "@/components/sidebar-nav"
import { Skeleton } from "@/components/ui/skeleton"

function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isVerified, setIsVerified] = React.useState(false);

  React.useEffect(() => {
    const isAuthenticated = sessionStorage.getItem("isAuthenticated");
    if (isAuthenticated !== 'true') {
      router.replace('/login');
    } else {
      setIsVerified(true);
    }
  }, [router]);

  if (!isVerified) {
    // You can show a loading spinner here
    return (
       <div className="flex items-center justify-center min-h-screen">
          <div className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] w-[250px] rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
       </div>
    );
  }

  return <>{children}</>;
}


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [companyName, setCompanyName] = React.useState("BodyBill");
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    const storedInfo = localStorage.getItem("businessInfo");
    if (storedInfo) {
      try {
        const info = JSON.parse(storedInfo);
        if (info.companyName) {
          setCompanyName(info.companyName);
        }
        if (info.logo) {
          setLogoUrl(info.logo);
        }
      } catch (error) {
        console.error("Failed to parse business info from localStorage", error);
      }
    }
  }, []);

  return (
    <AuthGuard>
      <SidebarProvider>
        <Sidebar variant="sidebar" collapsible="icon">
          <SidebarHeader className="h-14 flex-row items-center gap-2 border-b border-sidebar-border p-2">
            {logoUrl ? (
               <img src={logoUrl} alt="Company Logo" className="size-8 shrink-0" />
            ) : (
               <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-8 shrink-0 text-sidebar-foreground"
              >
                <path d="M15 6.343a4 4 0 0 1 0 5.314" />
                <path d="M18.657 3a8 8 0 0 1 0 12.714" />
                <path d="M18 8a4 4 0 0 0-4-4h-2a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h2a4 4 0 0 0 4-4Z" />
                <path d="M8 12h4" />
              </svg>
            )}
            <span className="text-lg font-semibold text-sidebar-foreground">
              {companyName}
            </span>
          </SidebarHeader>
          <SidebarContent className="flex flex-col">
            <SidebarNav />
          </SidebarContent>
        </Sidebar>

        <SidebarRail />

        <SidebarInset>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  )
}
