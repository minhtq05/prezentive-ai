"use client";

import DashboardSidebar, {
  DashboardHeader,
} from "@/components/dashboard-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import React from "react";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="size-full flex items-center justify-center bg-sidebar-primary-foreground">
      <div className="relative max-w-[1200px] size-full">
        <SidebarProvider
          style={
            {
              "--sidebar-width": "calc(var(--spacing) * 72)",
              "--header-height": "calc(var(--spacing) * 12)",
              position: "relative",
            } as React.CSSProperties
          }
        >
          <DashboardSidebar variant="inset" />
          <SidebarInset>
            <DashboardHeader />
            {children}
          </SidebarInset>
        </SidebarProvider>
      </div>
    </div>
  );
};

export default DashboardLayout;
