import { ReactNode } from "react";

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import Header from "@/components/Header";
import { AppSubHeader } from "@/components/AppSubHeader";

interface LayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: LayoutProps) => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        {/* <AppSidebar /> */}
        <div className="flex-1 flex flex-col">
          <Header  />
          <AppSubHeader/>
          <main className="p-7 px-[15%]">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;