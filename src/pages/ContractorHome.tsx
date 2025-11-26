
import { useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppContractorSidebar } from "@/components/AppContractorSidebar";
import Header from "@/components/Header";
import { DashboardMetrics } from "@/components/DashboardMetrics";
import ProjectMap from "@/components/ProjectMap";


const ContractorHome = () => {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-[#FBFDFF] dark:bg-[#042F6B]">
        <AppContractorSidebar />
        <div className="flex-1 flex flex-col">
          <Header  />
          <main className="flex-1 p-8">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold">Contractor Dashboard</h1>
                <p className="text-muted-foreground">View your project metrics and insights</p>
              </div>
            </div>
            <div className="mb-4">
            <DashboardMetrics />
            </div>
            <div className="glass-card rounded-xl p-6">
                <h2 className="text-2xl font-semibold mb-4 text-[#042F6B] dark:text-[#86A2FD]">
                  Project Locations
                </h2>
                <div className="rounded-lg overflow-hidden">
                  <ProjectMap />
                </div>
              </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default ContractorHome;
