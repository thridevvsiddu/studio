"use client"

import * as React from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { SidebarNav } from "@/components/sidebar-nav"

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
        <SidebarContent>
          <SidebarNav />
        </SidebarContent>
        <SidebarFooter className="p-2">
          <div className="flex items-center gap-2">
            <Avatar className="size-8">
              <AvatarImage src="https://placehold.co/40x40.png" alt="User" data-ai-hint="person avatar"/>
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col text-sm">
              <span className="font-semibold text-sidebar-foreground">Admin User</span>
              <span className="text-sidebar-foreground/70">admin@bodybill.com</span>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarRail />

      <SidebarInset>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
