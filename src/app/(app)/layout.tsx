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
import { Logo } from "@/components/logo"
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
        <SidebarHeader className="h-14 items-center gap-2 border-b border-sidebar-border p-2">
          {logoUrl ? (
             <img src={logoUrl} alt="Company Logo" className="size-8 shrink-0" />
          ) : (
            <Logo className="size-8 shrink-0 text-sidebar-foreground" />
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
